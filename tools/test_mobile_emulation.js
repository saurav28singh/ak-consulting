const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PORT = 8095;
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';
  const filePath = path.join(__dirname, '..', reqPath);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    const mime = ext === '.html' ? 'text/html' : (ext === '.css' ? 'text/css' : (ext === '.js' ? 'application/javascript' : 'application/octet-stream'));
    res.writeHead(200, { 'Content-Type': mime });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

server.listen(PORT, async () => {
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    '--remote-debugging-port=9340',
    '--disable-gpu',
    `http://localhost:${PORT}/index.html`
  ]);

  await new Promise(r => setTimeout(r, 1500));

  try {
    const tabsRes = await fetch('http://127.0.0.1:9340/json');
    const tabs = await tabsRes.json();
    const ws = new WebSocket(tabs[0].webSocketDebuggerUrl);
    await new Promise(res => ws.onopen = res);

    const mobileSizes = [
      { w: 768, h: 1024, name: '768px Tablet' },
      { w: 390, h: 844, name: '390px iPhone' },
      { w: 360, h: 740, name: '360px Android' }
    ];

    for (const size of mobileSizes) {
      // Set precise mobile device metrics override
      await sendCDP(ws, "Emulation.setDeviceMetricsOverride", {
        width: size.w,
        height: size.h,
        deviceScaleFactor: 2,
        mobile: true
      });

      await new Promise(r => setTimeout(r, 200));

      const res = await sendCDP(ws, "Runtime.evaluate", {
        expression: `(() => {
          const header = document.querySelector('.site-header');
          const container = document.querySelector('.header-container');
          const logo = document.querySelector('.logo-img');
          const toggle = document.querySelector('.menu-toggle');
          const nav = document.querySelector('.main-nav');
          const btn = document.querySelector('.btn-enquire');

          return {
            windowWidth: window.innerWidth,
            docScrollWidth: document.documentElement.scrollWidth,
            bodyScrollWidth: document.body.scrollWidth,
            hasHorizontalScroll: document.documentElement.scrollWidth > window.innerWidth,
            headerHeight: header ? Math.round(header.getBoundingClientRect().height) : 0,
            containerWidth: container ? Math.round(container.getBoundingClientRect().width) : 0,
            logoWidth: logo ? Math.round(logo.getBoundingClientRect().width) : 0,
            toggleVisible: toggle ? window.getComputedStyle(toggle).display !== 'none' : false,
            desktopNavVisible: nav ? window.getComputedStyle(nav).display !== 'none' : false,
            headerBtnVisible: btn ? window.getComputedStyle(btn).display !== 'none' : false
          };
        })()`,
        returnByValue: true
      });

      console.log(`=== ${size.name} (${size.w}x${size.h}) ===`);
      console.log(res.result.value);
      console.log('');
    }

    ws.close();
    chrome.kill();
  } catch (err) {
    console.error(err);
  } finally {
    server.close();
    process.exit(0);
  }
});

function sendCDP(ws, method, params) {
  return new Promise((resolve, reject) => {
    const id = Math.floor(Math.random() * 100000);
    const handler = (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.id === id) {
        ws.removeEventListener('message', handler);
        if (msg.error) reject(msg.error);
        else resolve(msg.result);
      }
    };
    ws.addEventListener('message', handler);
    ws.send(JSON.stringify({ id, method, params }));
  });
}
