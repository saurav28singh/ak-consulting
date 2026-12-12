const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PORT = 8096;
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
  try {
    await runCheck();
  } catch (e) {
    console.error('Error:', e);
    process.exitCode = 1;
  } finally {
    server.close();
    process.exit(0);
  }
});

async function runCheck() {
  const debugPort = 9344;
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${debugPort}`,
    '--window-size=1440,900',
    `http://localhost:${PORT}/index.html`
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
    await new Promise(r => setTimeout(r, 1000));

    // Scroll to #cfo-insight on Desktop 1440
    await sendCDP('Runtime.evaluate', {
      expression: `
        document.documentElement.style.scrollBehavior = 'auto';
        document.getElementById('cfo-insight').scrollIntoView({ behavior: 'instant', block: 'center' });
      `
    });
    await new Promise(r => setTimeout(r, 500));

    const cfoAudit = await sendCDP('Runtime.evaluate', {
      expression: `(() => {
        const sec = document.getElementById('cfo-insight');
        const videos = sec.querySelectorAll('video').length;
        const logo = sec.querySelector('.cfo-brand-logo');
        const portrait = sec.querySelector('.cfo-portrait-img');
        const heading = sec.querySelector('.section-title');
        const quoteEl = sec.querySelector('.cfo-quote');
        const quotePanel = sec.querySelector('.cfo-quote-panel');
        const vrcTagline = sec.querySelector('.cfo-tagline-img');
        const quote = quoteEl?.textContent.trim();
        const author = sec.querySelector('.author-name')?.textContent.trim();
        const title = sec.querySelector('.author-title')?.textContent.trim();
        const hR = heading?.getBoundingClientRect();
        const pR = portrait?.getBoundingClientRect();
        const qR = quotePanel?.getBoundingClientRect();
        return {
          videosInCfoSection: videos,
          hasOldVrcTagline: !!vrcTagline,
          portraitSrc: portrait?.getAttribute('src'),
          portraitLoaded: !!(portrait && portrait.complete && portrait.naturalWidth > 0),
          portraitSize: pR ? { w: Math.round(pR.width), h: Math.round(pR.height) } : null,
          portraitLeftAlignedWithHeading: (hR && pR) ? Math.abs(Math.round(pR.left - hR.left)) <= 2 : false,
          portraitBelowHeading: (hR && pR) ? pR.top > hR.bottom : false,
          portraitZeroOverlapWithQuotePanel: (pR && qR) ? pR.right <= qR.left : false,
          akLogoSrc: logo?.getAttribute('src'),
          akLogoLoaded: !!(logo && logo.complete && logo.naturalWidth > 0),
          akLogoRenderedSize: logo ? { w: logo.clientWidth, h: logo.clientHeight, natW: logo.naturalWidth, natH: logo.naturalHeight } : null,
          author,
          title,
          quoteLength: quote ? quote.length : 0,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth
        };
      })()`,
      returnByValue: true
    });
    console.log('CFO Audit (1440px):', JSON.stringify(cfoAudit.result.value, null, 2));

    const desktopShot = await sendCDP('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(screenshotDir, 'cfo_desktop.png'), Buffer.from(desktopShot.data, 'base64'));

    // Tablet 768px
    await sendCDP('Emulation.setDeviceMetricsOverride', { width: 768, height: 1024, deviceScaleFactor: 1, mobile: true });
    await sendCDP('Runtime.evaluate', { expression: `document.getElementById('cfo-insight').scrollIntoView({ behavior: 'instant', block: 'center' });` });
    await new Promise(r => setTimeout(r, 400));
    const tabletOverflow = await sendCDP('Runtime.evaluate', { expression: `({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth })`, returnByValue: true });
    console.log('Tablet 768px:', JSON.stringify(tabletOverflow.result.value));
    const tabletShot = await sendCDP('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(screenshotDir, 'cfo_tablet_768.png'), Buffer.from(tabletShot.data, 'base64'));

    // Mobile 390px
    await sendCDP('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await sendCDP('Runtime.evaluate', { expression: `document.getElementById('cfo-insight').scrollIntoView({ behavior: 'instant', block: 'center' });` });
    await new Promise(r => setTimeout(r, 400));
    const mobileOverflow = await sendCDP('Runtime.evaluate', { expression: `({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth })`, returnByValue: true });
    console.log('Mobile 390px:', JSON.stringify(mobileOverflow.result.value));
    const mobileShot = await sendCDP('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(screenshotDir, 'cfo_mobile_390.png'), Buffer.from(mobileShot.data, 'base64'));

    console.log('Console Errors:', consoleErrors.length, consoleErrors);
    ws.close();
  } finally {
    chrome.kill();
  }
}
