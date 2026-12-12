const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const screenshotDir = path.join(__dirname, 'test_screenshots');
if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });

async function runCheck() {
  const debugPort = 9346;
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${debugPort}`,
    '--window-size=1440,900',
    'http://localhost:8099/index.html'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const targetsRes = await fetch(`http://127.0.0.1:${debugPort}/json`);
    const targets = await targetsRes.json();
    const pageTarget = targets.find(t => t.type === 'page');
    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);

    let msgId = 1;
    const callbacks = new Map();
    const consoleErrors = [];

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        consoleErrors.push(msg.params.args.map(a => a.value || JSON.stringify(a)).join(' '));
      } else if (msg.method === 'Runtime.exceptionThrown') {
        consoleErrors.push(msg.params.exceptionDetails.text);
      }
      if (msg.id && callbacks.has(msg.id)) {
        const { resolve, reject } = callbacks.get(msg.id);
        callbacks.delete(msg.id);
        if (msg.error) reject(msg.error);
        else resolve(msg.result);
      }
    };

    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    const sendCDP = (method, params = {}) => new Promise((resolve, reject) => {
      const id = msgId++;
      callbacks.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

    await sendCDP('Runtime.enable');
    await sendCDP('Page.enable');
    await new Promise(r => setTimeout(r, 900));

    await sendCDP('Runtime.evaluate', {
      expression: `
        document.documentElement.style.scrollBehavior = 'auto';
        document.getElementById('subsidiaries').scrollIntoView({ behavior: 'instant', block: 'start' });
      `
    });
    await new Promise(r => setTimeout(r, 450));

    const audit = await sendCDP('Runtime.evaluate', {
      expression: `(() => {
        const cardNames = Array.from(document.querySelectorAll('#subsidiaries .subsidiary-name')).map(el => el.textContent.trim());
        const desktopMenu = Array.from(document.querySelectorAll('.nav-item:nth-child(4) .dropdown-menu li a')).map(el => el.textContent.trim());
        const mobileMenu = Array.from(document.querySelectorAll('.mobile-submenu .mobile-sublink')).filter(el => el.getAttribute('href') === '#subsidiaries').map(el => el.textContent.trim());
        openProjectModal('hotel');
        const modalText = document.getElementById('projectModalBody')?.innerText || '';
        const hasModalVrc = /\\bVRC\\b/i.test(modalText);
        const modalHasAkHotel = modalText.includes('AK Consulting Hotels Private Limited');
        if (typeof closeProjectModal === 'function') closeProjectModal();
        else document.getElementById('projectModal')?.classList.remove('active');
        return {
          cardCount: cardNames.length,
          cardNames,
          cardsWithVrc: cardNames.filter(n => /\\bVRC\\b/i.test(n)),
          desktopMenuWithVrc: desktopMenu.filter(n => /\\bVRC\\b/i.test(n)),
          mobileMenuWithVrc: mobileMenu.filter(n => /\\bVRC\\b/i.test(n)),
          modalHasAkHotel,
          hasModalVrc,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth
        };
      })()`,
      returnByValue: true
    });
    console.log('Subsidiaries Audit:', JSON.stringify(audit.result.value, null, 2));

    const deskShot = await sendCDP('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(screenshotDir, 'subsidiaries_desktop.png'), Buffer.from(deskShot.data, 'base64'));

    await sendCDP('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await sendCDP('Runtime.evaluate', {
      expression: `document.getElementById('subsidiaries').scrollIntoView({ behavior: 'instant', block: 'start' });`
    });
    await new Promise(r => setTimeout(r, 400));
    const mobOverflow = await sendCDP('Runtime.evaluate', {
      expression: `({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth })`,
      returnByValue: true
    });
    console.log('Mobile 390px:', JSON.stringify(mobOverflow.result.value));
    const mobShot = await sendCDP('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(screenshotDir, 'subsidiaries_mobile_390.png'), Buffer.from(mobShot.data, 'base64'));

    console.log('Console Errors:', consoleErrors.length, consoleErrors);
    ws.close();
  } finally {
    chrome.kill();
  }
}

runCheck();
