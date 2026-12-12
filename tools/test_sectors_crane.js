const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PORT = 8098;
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const screenshotDir = path.join(__dirname, 'test_screenshots');
if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });

const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';
  const filePath = path.join(__dirname, '..', reqPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

server.listen(PORT, async () => {
  console.log(`Sectors Crane test server listening on ${PORT}`);
  try {
    await runTests();
  } catch (e) {
    console.error('Test failed:', e);
    process.exitCode = 1;
  } finally {
    server.close();
    process.exit(0);
  }
});

async function runTests() {
  const debugPort = 9342;
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${debugPort}`,
    '--window-size=1440,900',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    `http://localhost:${PORT}/index.html`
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

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        consoleErrors.push(msg.params.args.map(a => a.value || JSON.stringify(a)).join(' '));
      } else if (msg.method === 'Runtime.exceptionThrown') {
        consoleErrors.push(msg.params.exceptionDetails.text + ' ' + (msg.params.exceptionDetails.exception?.description || ''));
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
    await new Promise(r => setTimeout(r, 1200));

    // Scroll straight to #sectors section to trigger 3D crane assembly
    await sendCDP('Runtime.evaluate', {
      expression: `
        document.documentElement.style.scrollBehavior = 'auto';
        document.getElementById('sectors').scrollIntoView({ behavior: 'instant', block: 'start' });
      `
    });

    // Frame 1: ~0.95s into assembly (Card 01 trolley transport!)
    await new Promise(r => setTimeout(r, 950));
    const shot1 = await sendCDP('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(screenshotDir, 'sectors_crane_lifting_1.png'), Buffer.from(shot1.data, 'base64'));
    console.log('Saved sectors_crane_lifting_1.png');

    // Frame 2: ~2.9s later (Row 1 Card 02/03 actively mid-flight in viewport!)
    await new Promise(r => setTimeout(r, 2900));
    const shot2 = await sendCDP('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(screenshotDir, 'sectors_crane_lifting_2.png'), Buffer.from(shot2.data, 'base64'));
    console.log('Saved sectors_crane_lifting_2.png');

    // Wait remaining time for all 13 cards to finish (13 * 1.55s = 20.15s total)
    await new Promise(r => setTimeout(r, 18000));
    const status = await sendCDP('Runtime.evaluate', {
      expression: `(() => {
        const cards = Array.from(document.querySelectorAll('#sectorsGrid .sector-card'));
        const installedCount = cards.filter(c => c.classList.contains('crane-installed')).length;
        const pendingCount = cards.filter(c => c.classList.contains('crane-pending')).length;
        const imgs = cards.map(c => c.querySelector('.sector-media img'));
        const brokenImgs = imgs.filter(i => !i || !i.complete || i.naturalWidth === 0).map(i => i?.src || 'missing');
        const bgCanvas = document.getElementById('sectorsCraneBgCanvas');
        const canvas = document.getElementById('sectorsCraneCanvas');
        const headerRect = document.querySelector('.sectors-header')?.getBoundingClientRect();
        const firstCardRect = cards[0]?.getBoundingClientRect();
        return {
          totalCards: cards.length,
          installedCount,
          pendingCount,
          brokenImgs,
          headerBottom: headerRect ? Math.round(headerRect.bottom) : null,
          firstCardTop: firstCardRect ? Math.round(firstCardRect.top) : null,
          bgCanvasActive: bgCanvas?.classList.contains('active') && getComputedStyle(bgCanvas).opacity === '1',
          fgCanvasActive: canvas?.classList.contains('active') && getComputedStyle(canvas).opacity === '1',
          replayButtonExists: !!document.getElementById('replaySectorsCrane'),
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth
        };
      })()`,
      returnByValue: true
    });
    console.log('Sectors Assembly Completed Status:', JSON.stringify(status.result.value, null, 2));

    const shotDone = await sendCDP('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(screenshotDir, 'sectors_crane_completed_desktop.png'), Buffer.from(shotDone.data, 'base64'));
    console.log('Saved sectors_crane_completed_desktop.png');

    // Scroll away & back to confirm completed cards + standing crane persist without resetting
    await sendCDP('Runtime.evaluate', {
      expression: `document.getElementById('hero')?.scrollIntoView({ behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 300));
    await sendCDP('Runtime.evaluate', {
      expression: `document.getElementById('sectors')?.scrollIntoView({ behavior: 'instant', block: 'start' });`
    });
    await new Promise(r => setTimeout(r, 350));
    const returnStatus = await sendCDP('Runtime.evaluate', {
      expression: `({
        installedAfterReturn: document.querySelectorAll('#sectorsGrid .sector-card.crane-installed').length,
        pendingAfterReturn: document.querySelectorAll('#sectorsGrid .sector-card.crane-pending').length
      })`,
      returnByValue: true
    });
    console.log('Scroll Away & Return Check:', JSON.stringify(returnStatus.result.value));

    // Capture lower rows (Rows 3 & 4 + Crane Foundation Plinth) of desktop portfolio grid
    await sendCDP('Runtime.evaluate', {
      expression: `window.scrollBy(0, 1080);`
    });
    await new Promise(r => setTimeout(r, 350));
    const shotDoneRows = await sendCDP('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(screenshotDir, 'sectors_rows_3_4_desktop.png'), Buffer.from(shotDoneRows.data, 'base64'));
    console.log('Saved sectors_rows_3_4_desktop.png');

    // Check overflow across 1280px, 1024px, 768px, 390px, 360px
    for (const [w, h, mob] of [[1280, 800, false], [1024, 900, false], [768, 1024, true], [390, 844, true], [360, 800, true]]) {
      await sendCDP('Emulation.setDeviceMetricsOverride', {
        width: w,
        height: h,
        deviceScaleFactor: mob ? 2 : 1,
        mobile: mob
      });
      await new Promise(r => setTimeout(r, 250));
      await sendCDP('Runtime.evaluate', {
        expression: `
          document.documentElement.style.scrollBehavior = 'auto';
          document.getElementById('sectors').scrollIntoView({ behavior: 'instant', block: 'start' });
        `
      });
      await new Promise(r => setTimeout(r, 500));
      const vpStatus = await sendCDP('Runtime.evaluate', {
        expression: `({ width: ${w}, scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth })`,
        returnByValue: true
      });
      console.log(`Viewport ${w}px Check:`, JSON.stringify(vpStatus.result.value));
      if (w === 768 || w === 390) {
        const shotVp = await sendCDP('Page.captureScreenshot', { format: 'png' });
        const fname = w === 768 ? 'sectors_tablet_768.png' : 'sectors_crane_mobile_390.png';
        fs.writeFileSync(path.join(screenshotDir, fname), Buffer.from(shotVp.data, 'base64'));
        console.log('Saved', fname);
      }
    }

    console.log('Console Errors:', consoleErrors.length, consoleErrors);
    ws.close();
  } finally {
    chrome.kill();
  }
}
