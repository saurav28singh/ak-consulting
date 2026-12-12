const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const screenshotDir = path.join(__dirname, 'test_screenshots');
if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });

async function runCheck() {
  const debugPort = 9371;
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

    // Scroll to #sectors so crane sequence starts
    await sendCDP('Runtime.evaluate', {
      expression: `
        document.documentElement.style.scrollBehavior = 'auto';
        document.getElementById('sectors').scrollIntoView({ behavior: 'instant', block: 'start' });
      `
    });

    // Capture mid-lift screenshot around ~1.9s into the lift
    await new Promise(r => setTimeout(r, 1950));
    const midLift = await sendCDP('Runtime.evaluate', {
      expression: `({
        pendingCount: document.querySelectorAll('#sectorsGrid .sector-card.crane-pending').length,
        installedCount: document.querySelectorAll('#sectorsGrid .sector-card.crane-installed').length,
        canvasVisible: getComputedStyle(document.getElementById('sectorsCraneCanvas')).display !== 'none' &&
                       parseFloat(getComputedStyle(document.getElementById('sectorsCraneCanvas')).opacity) > 0.5
      })`,
      returnByValue: true
    });
    console.log('Mid-lift state (~2s):', JSON.stringify(midLift.result.value));
    fs.writeFileSync(path.join(screenshotDir, 'crane_mid_lift_desktop.png'), Buffer.from((await sendCDP('Page.captureScreenshot', { format: 'png' })).data, 'base64'));

    // Wait for all 5 cards to complete installation (5 * 1.45s = 7.25s + buffer -> +6.5s)
    await new Promise(r => setTimeout(r, 6500));

    const completedAudit = await sendCDP('Runtime.evaluate', {
      expression: `(() => {
        const sec = document.getElementById('sectors');
        const headerRect = sec.querySelector('.sectors-header').getBoundingClientRect();
        const gridRect = document.getElementById('sectorsGrid').getBoundingClientRect();
        const bgCanvas = document.getElementById('sectorsCraneBgCanvas');
        const fgCanvas = document.getElementById('sectorsCraneCanvas');
        const cards = Array.from(sec.querySelectorAll('.sector-card'));
        const gridCols = getComputedStyle(document.getElementById('sectorsGrid')).gridTemplateColumns.split(' ').filter(Boolean).length;
        const cardWidths = cards.map(c => Math.round(c.getBoundingClientRect().width));
        const cardHeights = cards.map(c => Math.round(c.getBoundingClientRect().height));
        const allVertical = cards.every(c => {
          const r = c.getBoundingClientRect();
          const m = c.querySelector('.sector-media').getBoundingClientRect();
          const b = c.querySelector('.sector-body').getBoundingClientRect();
          return b.top >= m.bottom - 1 && r.height >= r.width;
        });
        return {
          heading: sec.querySelector('.sectors-heading')?.textContent.trim(),
          lead: sec.querySelector('.sectors-lead')?.textContent.trim(),
          cardCount: cards.length,
          gridCols,
          cardWidths,
          cardHeights,
          allVertical,
          titles: cards.map(c => c.querySelector('.sector-title')?.textContent.trim()),
          pendingCount: cards.filter(c => c.classList.contains('crane-pending')).length,
          installedCount: cards.filter(c => c.classList.contains('crane-installed')).length,
          allBodiesVisible: cards.every(c => parseFloat(getComputedStyle(c.querySelector('.sector-body')).opacity) > 0.9),
          brokenImgs: cards.map(c => c.querySelector('img')).filter(i => !i || !i.complete || i.naturalWidth === 0).map(i => i?.src || 'missing'),
          bgCanvasVisible: bgCanvas && getComputedStyle(bgCanvas).display !== 'none' && bgCanvas.width > 0 && bgCanvas.height > 0,
          fgCanvasVisible: fgCanvas && getComputedStyle(fgCanvas).display !== 'none' && fgCanvas.width > 0 && fgCanvas.height > 0,
          skyGapPx: Math.round(gridRect.top - headerRect.bottom),
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth
        };
      })()`,
      returnByValue: true
    });
    console.log('Completed Audit (1440px):', JSON.stringify(completedAudit.result.value, null, 2));
    fs.writeFileSync(path.join(screenshotDir, 'crane_completed_desktop.png'), Buffer.from((await sendCDP('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    await sendCDP('Runtime.evaluate', { expression: `window.scrollBy(0, 420);` });
    await new Promise(r => setTimeout(r, 300));
    fs.writeFileSync(path.join(screenshotDir, 'crane_completed_row2_desktop.png'), Buffer.from((await sendCDP('Page.captureScreenshot', { format: 'png' })).data, 'base64'));

    // Responsive checks while crane remains visible
    for (const [w, h, shot] of [
      [1024, 900, null],
      [768, 900, 'crane_completed_tablet_768.png'],
      [390, 844, 'crane_completed_mobile_390.png'],
      [320, 720, null]
    ]) {
      await sendCDP('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w <= 768 });
      await sendCDP('Runtime.evaluate', {
        expression: `
          window.dispatchEvent(new Event('resize'));
          document.getElementById('sectors').scrollIntoView({ behavior: 'instant', block: 'start' });
        `
      });
      await new Promise(r => setTimeout(r, 600));
      const ov = await sendCDP('Runtime.evaluate', {
        expression: `(() => {
          const headerRect = document.querySelector('#sectors .sectors-header').getBoundingClientRect();
          const gridRect = document.getElementById('sectorsGrid').getBoundingClientRect();
          const fgCanvas = document.getElementById('sectorsCraneCanvas');
          const gridCols = getComputedStyle(document.getElementById('sectorsGrid')).gridTemplateColumns.split(' ').filter(Boolean).length;
          return {
            width: ${w},
            gridCols,
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
            skyGapPx: Math.round(gridRect.top - headerRect.bottom),
            fgCanvasActive: fgCanvas && getComputedStyle(fgCanvas).display !== 'none' && fgCanvas.width > 0
          };
        })()`,
        returnByValue: true
      });
      console.log(`Viewport ${w}px:`, JSON.stringify(ov.result.value));
      if (shot) {
        fs.writeFileSync(path.join(screenshotDir, shot), Buffer.from((await sendCDP('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
      }
    }

    console.log('Console Errors:', consoleErrors.length, consoleErrors);
    console.log('Failed Requests:', failedReqs.length, failedReqs);
    ws.close();
  } finally {
    chrome.kill();
  }
}

runCheck().catch(err => {
  console.error(err);
  process.exit(1);
});
