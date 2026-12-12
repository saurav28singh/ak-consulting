const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const PORT = 8097;
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const screenshotDir = path.join(__dirname, 'test_screenshots');
if (!fs.existsSync(screenshotDir)) {
  fs.mkdirSync(screenshotDir, { recursive: true });
}

// Simple Static HTTP server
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
  console.log(`Test server running on port ${PORT}`);
  try {
    await runVerification();
  } catch (err) {
    console.error('Verification error:', err);
  } finally {
    server.close();
    process.exit(0);
  }
});

async function runVerification() {
  const debugPort = 9338;
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${debugPort}`,
    '--window-size=1440,900',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    `http://localhost:${PORT}/index.html`
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const targetsRes = await fetch(`http://127.0.0.1:${debugPort}/json`);
    const targets = await targetsRes.json();
    const pageTarget = targets.find(t => t.type === 'page');

    if (!pageTarget || !pageTarget.webSocketDebuggerUrl) {
      throw new Error('No page target found');
    }

    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    let msgId = 1;
    const callbacks = new Map();
    const consoleLogs = [];
    const consoleErrors = [];

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.method === 'Runtime.consoleAPICalled') {
        const text = msg.params.args.map(a => a.value || JSON.stringify(a)).join(' ');
        if (msg.params.type === 'error') {
          consoleErrors.push(text);
        } else {
          consoleLogs.push(`[${msg.params.type}] ${text}`);
        }
      } else if (msg.method === 'Runtime.exceptionThrown') {
        consoleErrors.push(msg.params.exceptionDetails.text + ' ' + (msg.params.exceptionDetails.exception ? msg.params.exceptionDetails.exception.description : ''));
      }

      if (msg.id && callbacks.has(msg.id)) {
        const { resolve, reject } = callbacks.get(msg.id);
        callbacks.delete(msg.id);
        if (msg.error) reject(msg.error);
        else resolve(msg.result);
      }
    };

    await new Promise((res, rej) => {
      ws.onopen = res;
      ws.onerror = rej;
    });

    const sendCDP = (method, params = {}) => {
      return new Promise((resolve, reject) => {
        const id = msgId++;
        callbacks.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });
    };

    await sendCDP('Runtime.enable');
    await sendCDP('Page.enable');
    await sendCDP('DOM.enable');

    // Wait 3.8 seconds for scripts & 3D truck entrance reveal to settle
    await new Promise(r => setTimeout(r, 3800));

    console.log('\n--- 1. BROWSER CONSOLE CHECK ---');
    console.log(`Console logs (${consoleLogs.length}):`);
    consoleLogs.forEach(l => console.log('  ', l));
    console.log(`Console errors (${consoleErrors.length}):`);
    consoleErrors.forEach(e => console.error('  ERROR: ', e));

    console.log('\n--- 2. THREE.JS 3D HERO VERIFICATION ---');
    const heroCheck = await sendCDP('Runtime.evaluate', {
      expression: `
        (() => {
          const threeLoaded = typeof THREE !== 'undefined';
          const canvas = document.getElementById('hero3dCanvas');
          const hud = document.querySelector('.hero-blueprint-hud');
          const isLoaded = canvas ? canvas.classList.contains('loaded') : false;
          let hasGL = false;
          try {
            hasGL = !!(canvas && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
          } catch(e) {}
          return {
            threeLoaded,
            canvasFound: !!canvas,
            canvasDimensions: canvas ? { width: canvas.width, height: canvas.height, clientW: canvas.clientWidth, clientH: canvas.clientHeight } : null,
            canvasLoadedClass: isLoaded,
            hasGLContext: hasGL,
            hudFound: !!hud
          };
        })()
      `,
      returnByValue: true
    });
    console.log('Hero 3D Status:', JSON.stringify(heroCheck.result.value, null, 2));

    console.log('\n--- 3. 3D PROJECT CARDS & BLUEPRINT VERIFICATION ---');
    const visualCheck = await sendCDP('Runtime.evaluate', {
      expression: `
        (() => {
          const cards = document.querySelectorAll('.project-card');
          const glares = document.querySelectorAll('.card-glare');
          const blueprintShowcase = document.querySelector('.blueprint-tech-showcase');
          const blueprintSvg = document.querySelector('.schematic-vector');
          const map = document.getElementById('vrcMap');
          const mapHasChildren = map ? map.children.length > 0 : false;
          return {
            projectCardCount: cards.length,
            cardGlareCount: glares.length,
            blueprintShowcaseFound: !!blueprintShowcase,
            blueprintSvgFound: !!blueprintSvg,
            leafletMapInitialized: mapHasChildren
          };
        })()
      `,
      returnByValue: true
    });
    console.log('Visual Features Status:', JSON.stringify(visualCheck.result.value, null, 2));

    console.log('\n--- 4. MULTI-VIEWPORT RESPONSIVENESS & OVERFLOW CHECK ---');
    const viewports = [
      { w: 1440, h: 900, label: '1440px Desktop' },
      { w: 1280, h: 800, label: '1280px Laptop' },
      { w: 1024, h: 768, label: '1024px Small Desktop/Tablet Landscape' },
      { w: 768, h: 1024, label: '768px Tablet Portrait' },
      { w: 390, h: 844, label: '390px Mobile (iPhone 14/15)' },
      { w: 360, h: 800, label: '360px Small Android' }
    ];

    for (const vp of viewports) {
      await sendCDP('Emulation.setDeviceMetricsOverride', {
        width: vp.w,
        height: vp.h,
        deviceScaleFactor: 1,
        mobile: vp.w <= 768
      });
      await new Promise(r => setTimeout(r, 500));

      const overflowResult = await sendCDP('Runtime.evaluate', {
        expression: `
          (() => {
            const scrollW = document.documentElement.scrollWidth;
            const innerW = window.innerWidth;
            return {
              scrollWidth: scrollW,
              innerWidth: innerW,
              hasHorizontalScroll: scrollW > innerW
            };
          })()
        `,
        returnByValue: true
      });

      const res = overflowResult.result.value;
      const pass = !res.hasHorizontalScroll;
      console.log(`Viewport ${vp.label} (${vp.w}x${vp.h}): ${pass ? 'PASS (0 overflow)' : 'FAIL'} (scrollWidth: ${res.scrollWidth}, innerWidth: ${res.innerWidth})`);
    }

    // Reset to 1440 desktop and take screenshots
    await sendCDP('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false
    });
    await new Promise(r => setTimeout(r, 600));

    // Capture Hero screenshot (1440px) - Frame A
    const heroShot = await sendCDP('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(screenshotDir, 'hero_3d_desktop.png'), Buffer.from(heroShot.data, 'base64'));
    console.log('\nSaved screenshot: hero_3d_desktop.png');

    // Wait 2.5s and capture Frame B to confirm real horizontal truck translation
    await new Promise(r => setTimeout(r, 2500));
    const motionShot = await sendCDP('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(screenshotDir, 'hero_3d_motion_later.png'), Buffer.from(motionShot.data, 'base64'));
    console.log('Saved screenshot: hero_3d_motion_later.png');

    // Capture 1280px Laptop hero screenshot
    await sendCDP('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 1,
      mobile: false
    });
    await new Promise(r => setTimeout(r, 500));
    const laptopShot = await sendCDP('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(screenshotDir, 'hero_3d_laptop_1280.png'), Buffer.from(laptopShot.data, 'base64'));
    console.log('Saved screenshot: hero_3d_laptop_1280.png');

    // Capture 768px Tablet hero screenshot
    await sendCDP('Emulation.setDeviceMetricsOverride', {
      width: 768,
      height: 1024,
      deviceScaleFactor: 1,
      mobile: true
    });
    await new Promise(r => setTimeout(r, 500));
    const tabletShot = await sendCDP('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(screenshotDir, 'hero_3d_tablet_768.png'), Buffer.from(tabletShot.data, 'base64'));
    console.log('Saved screenshot: hero_3d_tablet_768.png');

    // Capture Mobile hero screenshot BEFORE scrolling down
    await sendCDP('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true
    });
    await new Promise(r => setTimeout(r, 600));
    const mobileShot = await sendCDP('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(screenshotDir, 'hero_3d_mobile_390.png'), Buffer.from(mobileShot.data, 'base64'));
    console.log('Saved screenshot: hero_3d_mobile_390.png');

    // Reset to 1440 before scrolling down to inspect remaining sections
    await sendCDP('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false
    });
    await new Promise(r => setTimeout(r, 400));

    // Scroll to Pillars & Blueprint showcase
    await sendCDP('Runtime.evaluate', {
      expression: `document.getElementById('pillars').scrollIntoView({ behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 600));
    const pillarsShot = await sendCDP('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(screenshotDir, 'pillars_blueprint.png'), Buffer.from(pillarsShot.data, 'base64'));
    console.log('Saved screenshot: pillars_blueprint.png');

    // Scroll to Projects section
    await sendCDP('Runtime.evaluate', {
      expression: `document.getElementById('projects').scrollIntoView({ behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 600));
    const projectsShot = await sendCDP('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(screenshotDir, 'projects_3d_cards.png'), Buffer.from(projectsShot.data, 'base64'));
    console.log('Saved screenshot: projects_3d_cards.png');

    // Scroll to Pan-India Presence map
    await sendCDP('Runtime.evaluate', {
      expression: `document.getElementById('presence').scrollIntoView({ behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 600));
    const presenceShot = await sendCDP('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(screenshotDir, 'presence_map_network.png'), Buffer.from(presenceShot.data, 'base64'));
    console.log('Saved screenshot: presence_map_network.png');

    ws.close();
  } finally {
    chrome.kill();
  }
}
