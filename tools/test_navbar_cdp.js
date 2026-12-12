const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PORT = 8094;
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

// Static HTTP server
const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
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
  const widths = [1440, 1280, 1024, 768, 390, 360];
  console.log(`Test server running on port ${PORT}\n`);

  for (const w of widths) {
    await testWidth(w);
  }

  server.close();
  process.exit(0);
});

async function testWidth(width) {
  const debugPort = 9335;
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${debugPort}`,
    `--window-size=${width},900`,
    '--disable-gpu',
    `http://localhost:${PORT}/index.html`
  ]);

  await new Promise(r => setTimeout(r, 1500));

  try {
    // Get debugger websocket url
    const tabsRes = await fetch(`http://127.0.0.1:${debugPort}/json`);
    const tabs = await tabsRes.json();
    const wsUrl = tabs[0].webSocketDebuggerUrl;

    const ws = new WebSocket(wsUrl);
    await new Promise(res => ws.onopen = res);

    // Evaluate layout measurement script
    const result = await sendCDP(ws, "Runtime.evaluate", {
      expression: `(() => {
        const header = document.querySelector('.site-header');
        const container = document.querySelector('.header-container');
        const logo = document.querySelector('.logo-img');
        const nav = document.querySelector('.main-nav');
        const navList = document.querySelector('.nav-list');
        const links = Array.from(document.querySelectorAll('.nav-link'));
        const btn = document.querySelector('.btn-enquire');
        const toggle = document.querySelector('.menu-toggle');
        const mobileDrawer = document.querySelector('.mobile-drawer');

        const headerRect = header ? header.getBoundingClientRect() : null;
        const containerRect = container ? container.getBoundingClientRect() : null;
        const logoRect = logo ? logo.getBoundingClientRect() : null;
        const btnRect = btn ? btn.getBoundingClientRect() : null;
        const toggleRect = toggle ? toggle.getBoundingClientRect() : null;

        const linkMetrics = links.map(l => {
          const r = l.getBoundingClientRect();
          return {
            text: l.textContent.trim(),
            top: Math.round(r.top),
            bottom: Math.round(r.bottom),
            left: Math.round(r.left),
            right: Math.round(r.right),
            width: Math.round(r.width),
            height: Math.round(r.height)
          };
        });

        const linkTops = linkMetrics.map(l => l.top);
        const singleRow = linkTops.length > 0 ? (Math.max(...linkTops) - Math.min(...linkTops) <= 4) : true;

        return {
          windowWidth: window.innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          hasHorizontalScroll: document.documentElement.scrollWidth > window.innerWidth,
          headerHeight: headerRect ? Math.round(headerRect.height) : 0,
          containerWidth: containerRect ? Math.round(containerRect.width) : 0,
          logoWidth: logoRect ? Math.round(logoRect.width) : 0,
          logoHeight: logoRect ? Math.round(logoRect.height) : 0,
          btnWidth: btnRect ? Math.round(btnRect.width) : 0,
          btnHeight: btnRect ? Math.round(btnRect.height) : 0,
          btnText: btn ? btn.textContent.replace(/\\s+/g, ' ').trim() : '',
          navVisible: nav ? window.getComputedStyle(nav).display !== 'none' : false,
          toggleVisible: toggle ? window.getComputedStyle(toggle).display !== 'none' : false,
          singleRow: singleRow,
          linkCount: links.length,
          linkLabels: linkMetrics.map(l => l.text)
        };
      })()`,
      returnByValue: true
    });

    const data = result.result.value;
    console.log(`=== Viewport: ${width}px ===`);
    console.log(`- Header Height: ${data.headerHeight}px (Target: 76-84px)`);
    console.log(`- Container Width: ${data.containerWidth}px`);
    console.log(`- Logo: ${data.logoWidth}px x ${data.logoHeight}px`);
    console.log(`- Desktop Nav Visible: ${data.navVisible}`);
    console.log(`- Hamburger Toggle Visible: ${data.toggleVisible}`);
    console.log(`- Enquire Button: "${data.btnText}", Width: ${data.btnWidth}px, Height: ${data.btnHeight}px`);
    console.log(`- Single Row (No Wrapping): ${data.singleRow}`);
    console.log(`- Horizontal Scroll: ${data.hasHorizontalScroll ? 'FAIL (Scroll detected)' : 'PASS (No horizontal scroll)'}`);
    console.log('');

    ws.close();
  } catch (err) {
    console.error(`Error at ${width}px:`, err.message);
  } finally {
    chrome.kill();
  }
}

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
