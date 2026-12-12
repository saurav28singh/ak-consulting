const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PORT = 8097;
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
    '--remote-debugging-port=9345',
    '--window-size=1440,900',
    '--disable-gpu',
    `http://localhost:${PORT}/index.html`
  ]);

  await new Promise(r => setTimeout(r, 1500));

  try {
    const tabsRes = await fetch('http://127.0.0.1:9345/json');
    const tabs = await tabsRes.json();
    const ws = new WebSocket(tabs[0].webSocketDebuggerUrl);
    await new Promise(res => ws.onopen = res);

    const res = await sendCDP(ws, "Runtime.evaluate", {
      expression: `(() => {
        const dropdownItems = Array.from(document.querySelectorAll('.nav-item.has-dropdown'));
        return dropdownItems.map(item => {
          const link = item.querySelector('.nav-link');
          const menu = item.querySelector('.dropdown-menu');
          const linksInside = menu ? menu.querySelectorAll('a').length : 0;
          return {
            title: link ? link.textContent.trim() : '',
            hasMenu: !!menu,
            isMegamenu: menu ? menu.classList.contains('megamenu') : false,
            itemsCount: linksInside
          };
        });
      })()`,
      returnByValue: true
    });

    console.log("Desktop Dropdown Menus Verified:", res.result.value);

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
