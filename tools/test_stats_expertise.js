const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const screenshotDir = path.join(__dirname, 'test_screenshots');
if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });

async function runCheck() {
  const debugPort = 9360;
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${debugPort}`,
    '--window-size=1440,900',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    'http://localhost:8099/index.html'
  ]);

  await new Promise(r => setTimeout(r, 2200));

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
    await new Promise(r => setTimeout(r, 1200));

    // Hero + Stats bar verification
    const statsData = await sendCDP('Runtime.evaluate', {
      expression: `({
        statsBarCount: document.querySelectorAll('.hero-stats-bar').length,
        duplicateExpertiseCount: document.querySelectorAll('#expertise').length,
        stats: Array.from(document.querySelectorAll('.hero-stats-bar .stat-card')).map(c => ({
          value: c.querySelector('.stat-value')?.textContent.trim(),
          label: c.querySelector('.stat-label')?.textContent.trim()
        }))
      })`,
      returnByValue: true
    });
    console.log('Homepage Stats Audit:', JSON.stringify(statsData.result.value, null, 2));
    fs.writeFileSync(path.join(screenshotDir, 'stats_hero_desktop.png'), Buffer.from((await sendCDP('Page.captureScreenshot', { format: 'png' })).data, 'base64'));

    // Scroll to #sectors (Areas of Expertise) & wait for all 5 cards + permanent crane
    await sendCDP('Runtime.evaluate', {
      expression: `
        document.documentElement.style.scrollBehavior = 'auto';
        document.getElementById('sectors').scrollIntoView({ behavior: 'instant', block: 'start' });
      `
    });
    await new Promise(r => setTimeout(r, 8800)); // 5 * 1.55s = 7.75s

    const expAudit = await sendCDP('Runtime.evaluate', {
      expression: `(() => {
        const cards = Array.from(document.querySelectorAll('#sectorsGrid .sector-card'));
        const bgCanvas = document.getElementById('sectorsCraneBgCanvas');
        const fgCanvas = document.getElementById('sectorsCraneCanvas');
        return {
          heading: document.querySelector('.sectors-heading')?.textContent.trim(),
          totalCards: cards.length,
          installedCount: cards.filter(c => c.classList.contains('crane-installed')).length,
          pendingCount: cards.filter(c => c.classList.contains('crane-pending')).length,
          titles: cards.map(c => c.querySelector('.sector-title')?.textContent.trim()),
          brokenImgs: cards.map(c => c.querySelector('img')).filter(i => !i || !i.complete || i.naturalWidth === 0).map(i => i?.src || 'missing'),
          bgCanvasActive: bgCanvas?.classList.contains('active') && getComputedStyle(bgCanvas).opacity === '1',
          fgCanvasActive: fgCanvas?.classList.contains('active') && getComputedStyle(fgCanvas).opacity === '1',
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth
        };
      })()`,
      returnByValue: true
    });
    console.log('Areas of Expertise (1440px):', JSON.stringify(expAudit.result.value, null, 2));
    fs.writeFileSync(path.join(screenshotDir, 'expertise_desktop.png'), Buffer.from((await sendCDP('Page.captureScreenshot', { format: 'png' })).data, 'base64'));

    for (const [w, h, mob, fname] of [
      [1024, 900, false, null],
      [768, 1024, true, 'expertise_tablet_768.png'],
      [390, 844, true, 'expertise_mobile_390.png'],
      [320, 680, true, null]
    ]) {
      await sendCDP('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob });
      await sendCDP('Runtime.evaluate', {
        expression: `document.getElementById('sectors').scrollIntoView({ behavior: 'instant', block: 'start' });`
      });
      await new Promise(r => setTimeout(r, 450));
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
