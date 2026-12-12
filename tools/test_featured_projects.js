const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const screenshotDir = path.join(__dirname, 'test_screenshots');
if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });

async function runCheck() {
  const debugPort = 9365;
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${debugPort}`,
    '--window-size=1440,900',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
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
    const failedReqs = [];

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        consoleErrors.push(msg.params.args.map(a => a.value || JSON.stringify(a)).join(' '));
      } else if (msg.method === 'Runtime.exceptionThrown') {
        consoleErrors.push(msg.params.exceptionDetails.text);
      } else if (msg.method === 'Network.loadingFailed') {
        failedReqs.push(`${msg.params.type}: ${msg.params.errorText}`);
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
    await sendCDP('Network.enable');
    await new Promise(r => setTimeout(r, 1000));

    await sendCDP('Runtime.evaluate', {
      expression: `
        document.documentElement.style.scrollBehavior = 'auto';
        document.getElementById('projects').scrollIntoView({ behavior: 'instant', block: 'start' });
      `
    });
    await new Promise(r => setTimeout(r, 700));

    const audit = await sendCDP('Runtime.evaluate', {
      expression: `(() => {
        const sec = document.getElementById('projects');
        const cards = Array.from(sec.querySelectorAll('.project-card'));
        const filterCount = sec.querySelectorAll('.filter-btn').length;
        openProjectModal('m3m_paragon');
        const modalOk = document.getElementById('projectModal').classList.contains('active') &&
                        document.getElementById('projectModalBody').textContent.includes('M3M Paragon');
        closeProjectModal();
        return {
          heading: sec.querySelector('.section-title')?.textContent.trim(),
          filterCount,
          cardCount: cards.length,
          cards: cards.map(c => ({
            name: c.querySelector('.project-name')?.textContent.trim(),
            location: c.querySelector('.project-loc')?.textContent.trim(),
            category: c.querySelector('.project-badge')?.textContent.trim()
          })),
          brokenImgs: cards.map(c => c.querySelector('img')).filter(i => !i || !i.complete || i.naturalWidth === 0).map(i => i?.src || 'missing'),
          modalOk,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth
        };
      })()`,
      returnByValue: true
    });
    console.log('Projects Audit (1440px):', JSON.stringify(audit.result.value, null, 2));
    fs.writeFileSync(path.join(screenshotDir, 'projects_row1_desktop.png'), Buffer.from((await sendCDP('Page.captureScreenshot', { format: 'png' })).data, 'base64'));

    await sendCDP('Runtime.evaluate', { expression: `window.scrollBy(0, 460);` });
    await new Promise(r => setTimeout(r, 350));
    fs.writeFileSync(path.join(screenshotDir, 'projects_row2_desktop.png'), Buffer.from((await sendCDP('Page.captureScreenshot', { format: 'png' })).data, 'base64'));

    for (const [w, h, mob, fname] of [
      [1024, 900, false, null],
      [768, 1024, true, 'projects_tablet_768.png'],
      [390, 844, true, 'projects_mobile_390.png'],
      [320, 680, true, null]
    ]) {
      await sendCDP('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob });
      await sendCDP('Runtime.evaluate', {
        expression: `document.getElementById('projects').scrollIntoView({ behavior: 'instant', block: 'start' });`
      });
      await new Promise(r => setTimeout(r, 400));
      const vp = await sendCDP('Runtime.evaluate', {
        expression: `({ width: ${w}, scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth })`,
        returnByValue: true
      });
      console.log(`Viewport ${w}px:`, JSON.stringify(vp.result.value));
      if (fname) {
        fs.writeFileSync(path.join(screenshotDir, fname), Buffer.from((await sendCDP('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
      }
    }

    console.log('Console Errors:', consoleErrors.length, consoleErrors);
    console.log('Failed Requests:', failedReqs.length, failedReqs);
    ws.close();
  } finally {
    chrome.kill();
  }
}

runCheck();
