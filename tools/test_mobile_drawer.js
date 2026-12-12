const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PORT = 8096;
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
    '--remote-debugging-port=9342',
    '--disable-gpu',
    `http://localhost:${PORT}/index.html`
  ]);

  await new Promise(r => setTimeout(r, 1500));

  try {
    const tabsRes = await fetch('http://127.0.0.1:9342/json');
    const tabs = await tabsRes.json();
    const ws = new WebSocket(tabs[0].webSocketDebuggerUrl);
    await new Promise(res => ws.onopen = res);

    await sendCDP(ws, "Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true
    });

    // 1. Initial State
    let res = await sendCDP(ws, "Runtime.evaluate", {
      expression: `(() => {
        const drawer = document.getElementById('mobileDrawer');
        const overlay = document.getElementById('menuOverlay');
        return {
          drawerActive: drawer.classList.contains('active'),
          overlayActive: overlay.classList.contains('active')
        };
      })()`,
      returnByValue: true
    });
    console.log("Initial state:", res.result.value);

    // 2. Click Menu Toggle to Open
    res = await sendCDP(ws, "Runtime.evaluate", {
      expression: `(() => {
        document.getElementById('menuToggle').click();
        const drawer = document.getElementById('mobileDrawer');
        const overlay = document.getElementById('menuOverlay');
        return {
          drawerActive: drawer.classList.contains('active'),
          overlayActive: overlay.classList.contains('active'),
          bodyOverflow: document.body.style.overflow
        };
      })()`,
      returnByValue: true
    });
    console.log("After clicking hamburger toggle:", res.result.value);

    // 3. Click About Us accordion toggle
    res = await sendCDP(ws, "Runtime.evaluate", {
      expression: `(() => {
        const toggle = document.querySelector('.mobile-dropdown-toggle');
        toggle.click();
        const submenu = toggle.nextElementSibling;
        return {
          toggleActive: toggle.classList.contains('active'),
          submenuOpen: submenu.classList.contains('open'),
          sublinksCount: submenu.querySelectorAll('li').length
        };
      })()`,
      returnByValue: true
    });
    console.log("After tapping About Us accordion:", res.result.value);

    // 4. Click a link in the mobile drawer (e.g. #projects)
    res = await sendCDP(ws, "Runtime.evaluate", {
      expression: `(() => {
        const link = document.querySelector('.mobile-nav-link[href=\"#projects\"]');
        link.click();
        const drawer = document.getElementById('mobileDrawer');
        return {
          drawerActiveAfterClick: drawer.classList.contains('active')
        };
      })()`,
      returnByValue: true
    });
    console.log("After clicking #projects link in mobile drawer:", res.result.value);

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
