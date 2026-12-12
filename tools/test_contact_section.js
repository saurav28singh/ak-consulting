const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const screenshotDir = path.join(__dirname, 'test_screenshots');
if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });

async function runCheck() {
  const debugPort = 9347;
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
        document.getElementById('contact').scrollIntoView({ behavior: 'instant', block: 'center' });
      `
    });
    await new Promise(r => setTimeout(r, 450));

    const audit = await sendCDP('Runtime.evaluate', {
      expression: `(() => {
        const contact = document.getElementById('contact');
        const hqText = contact.querySelector('.hq-card')?.innerText || '';
        const telLinks = Array.from(document.querySelectorAll('a[href^="tel:"]')).map(a => ({ href: a.getAttribute('href'), text: a.textContent.trim() }));
        const mailLinks = Array.from(document.querySelectorAll('a[href^="mailto:"]')).map(a => ({ href: a.getAttribute('href'), text: a.textContent.trim() }));
        const form = document.getElementById('contactForm');
        return {
          hqText,
          hasOldVrcInHq: /vrc|paschim vihar|110063|35459900|vrcgroup\\.in/i.test(hqText),
          hasRegisteredAk: hqText.includes('Registered: AK Consulting'),
          hasAddress: hqText.includes('Shop No. 62, High Street Market, Koyal Vihar, Sector 52'),
          telLinks,
          mailLinks,
          formPresent: !!form,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth
        };
      })()`,
      returnByValue: true
    });
    console.log('Contact Audit (1440px):', JSON.stringify(audit.result.value, null, 2));

    const deskShot = await sendCDP('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(screenshotDir, 'contact_desktop.png'), Buffer.from(deskShot.data, 'base64'));

    for (const [w, h, mob] of [[768, 1024, true], [390, 844, true], [360, 800, true]]) {
      await sendCDP('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob });
      await sendCDP('Runtime.evaluate', {
        expression: `document.getElementById('contact').scrollIntoView({ behavior: 'instant', block: 'start' });`
      });
      await new Promise(r => setTimeout(r, 400));
      const vp = await sendCDP('Runtime.evaluate', {
        expression: `({ width: ${w}, scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth })`,
        returnByValue: true
      });
      console.log(`Viewport ${w}px:`, JSON.stringify(vp.result.value));
      if (w === 390) {
        const mobShot = await sendCDP('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(path.join(screenshotDir, 'contact_mobile_390.png'), Buffer.from(mobShot.data, 'base64'));
      }
    }

    console.log('Console Errors:', consoleErrors.length, consoleErrors);
    ws.close();
  } finally {
    chrome.kill();
  }
}

runCheck();
