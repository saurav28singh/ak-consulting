const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const screenshotDir = path.join(__dirname, 'test_screenshots');
if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });

async function runAudit() {
  const debugPort = 9352;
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
    await new Promise(r => setTimeout(r, 1500));

    // Eager load all lazy images to inspect brokenImgs honestly
    await sendCDP('Runtime.evaluate', {
      expression: `(() => {
        document.documentElement.style.scrollBehavior = 'auto';
        document.querySelectorAll('img[loading="lazy"]').forEach(img => img.loading = 'eager');
      })()`
    });
    await new Promise(r => setTimeout(r, 1000));

    // 1. Desktop 1440px Sectors 4-col + Hero check
    await sendCDP('Runtime.evaluate', {
      expression: `document.getElementById('sectors').scrollIntoView({ behavior: 'instant', block: 'start' });`
    });
    await new Promise(r => setTimeout(r, 800));
    const sec1440 = await sendCDP('Runtime.evaluate', {
      expression: `(() => {
        const cols = getComputedStyle(document.getElementById('sectorsGrid')).gridTemplateColumns.split(' ').length;
        return { sectorsColsDesktop: cols };
      })()`,
      returnByValue: true
    });
    console.log('Sectors Desktop Grid:', JSON.stringify(sec1440.result.value));
    fs.writeFileSync(path.join(screenshotDir, 'qa_sectors_4col_desktop.png'), Buffer.from((await sendCDP('Page.captureScreenshot', { format: 'png' })).data, 'base64'));

    // 2. Check all 6 viewports for overflow, visible brokenImgs, unlabeledBtns, & megamenu at 1024
    const viewports = [
      { name: '1440', w: 1440, h: 900, mob: false },
      { name: '1280', w: 1280, h: 800, mob: false },
      { name: '1024', w: 1024, h: 900, mob: false },
      { name: '768', w: 768, h: 1024, mob: true },
      { name: '390', w: 390, h: 844, mob: true },
      { name: '320', w: 320, h: 680, mob: true }
    ];

    for (const vp of viewports) {
      await sendCDP('Emulation.setDeviceMetricsOverride', {
        width: vp.w,
        height: vp.h,
        deviceScaleFactor: vp.mob ? 2 : 1,
        mobile: vp.mob
      });
      await new Promise(r => setTimeout(r, 350));

      const report = await sendCDP('Runtime.evaluate', {
        expression: `(() => {
          const vw = window.innerWidth;
          const sw = document.documentElement.scrollWidth;
          const bw = document.body.scrollWidth;
          const visibleOverflow = [];
          document.querySelectorAll('section, footer, header, .container, .card, h1, h2, h3, p, a, button, input, select, table').forEach(el => {
            if (el.offsetParent === null && getComputedStyle(el).position !== 'fixed') return;
            if (el.closest('[aria-hidden="true"]')) return;
            const r = el.getBoundingClientRect();
            if (r.width > 0 && (r.right > vw + 1 || r.left < -1)) {
              const cls = (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.split(' ').slice(0,2).join('.') : '');
              visibleOverflow.push({ tag: el.tagName, cls, left: Math.round(r.left), right: Math.round(r.right), vw });
            }
          });
          const megaRect = document.querySelector('.megamenu')?.getBoundingClientRect();
          const megaInside = megaRect ? (megaRect.left >= 0 && megaRect.right <= vw + 1) : true;
          const brokenImgs = Array.from(document.querySelectorAll('img')).filter(i => i.offsetParent !== null && (!i.complete || i.naturalWidth === 0)).map(i => i.getAttribute('src'));
          const unlabeledBtns = Array.from(document.querySelectorAll('button')).filter(b => b.offsetParent !== null && !b.textContent.trim() && !b.getAttribute('aria-label')).length;
          return {
            vp: vw,
            overflow: sw > vw || bw > vw,
            scrollWidth: sw,
            visibleOverflowCount: visibleOverflow.length,
            visibleOverflow: visibleOverflow.slice(0, 6),
            megaInside,
            brokenImgs,
            unlabeledBtns
          };
        })()`,
        returnByValue: true
      });
      console.log(`QA ${vp.name}px:`, JSON.stringify(report.result.value));
    }

    // 3. Interactive Touch, Drawer, Accordion, Modal, Escape, Testimonials, & Form Validation checks at 390px
    await sendCDP('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await new Promise(r => setTimeout(r, 300));

    const interactiveCheck = await sendCDP('Runtime.evaluate', {
      expression: `(() => {
        // Mobile drawer & accordion check
        document.getElementById('menuToggle').click();
        const drawerOpened = document.getElementById('mobileDrawer').classList.contains('active') && document.body.style.overflow === 'hidden';
        const firstAcc = document.querySelector('.mobile-dropdown-toggle');
        firstAcc.click();
        const accExpanded = firstAcc.getAttribute('aria-expanded') === 'true';
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        const drawerEscClosed = !document.getElementById('mobileDrawer').classList.contains('active') && document.body.style.overflow === '';

        // Testimonials mobile no-overlap check
        document.getElementById('testimonials').scrollIntoView({ behavior: 'instant', block: 'center' });
        const activeTest = document.querySelector('.testimonial-card.active').getBoundingClientRect();
        const testNav = document.querySelector('.testimonial-nav').getBoundingClientRect();
        const testZeroOverlap = activeTest.bottom <= testNav.top + 1;

        // Project modal check on 390px + Escape close
        openProjectModal('shadipur');
        const modalOpen = document.getElementById('projectModal').classList.contains('active');
        const modalGridCols = getComputedStyle(document.querySelector('.project-modal-grid')).gridTemplateColumns.split(' ').length;
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        const modalEscClosed = !document.getElementById('projectModal').classList.contains('active');

        // Contact form invalid -> valid validation check
        const form = document.getElementById('contactForm');
        form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        const invalidStatus = document.getElementById('formStatus').className;
        document.getElementById('contactName').value = 'QA Engineer';
        document.getElementById('contactEmail').value = 'qa@akconsulting.in';
        document.getElementById('contactPhone').value = '7007467817';
        document.getElementById('contactMessage').value = 'Testing highway tender inquiry.';
        form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        const validStatus = document.getElementById('formStatus').className;

        return {
          drawerOpened,
          accExpanded,
          drawerEscClosed,
          testZeroOverlap,
          modalOpen,
          modalGridColsOnMobile: modalGridCols,
          modalEscClosed,
          invalidStatus,
          validStatus
        };
      })()`,
      returnByValue: true
    });
    console.log('Interactive QA (390px):', JSON.stringify(interactiveCheck.result.value, null, 2));

    // Screenshot Testimonials at 390px
    await sendCDP('Runtime.evaluate', {
      expression: `document.getElementById('testimonials').scrollIntoView({ behavior: 'instant', block: 'center' });`
    });
    await new Promise(r => setTimeout(r, 350));
    fs.writeFileSync(path.join(screenshotDir, 'qa_testimonials_390.png'), Buffer.from((await sendCDP('Page.captureScreenshot', { format: 'png' })).data, 'base64'));

    // Screenshot open Project Modal at 390px
    await sendCDP('Runtime.evaluate', { expression: `openProjectModal('shadipur');` });
    await new Promise(r => setTimeout(r, 350));
    fs.writeFileSync(path.join(screenshotDir, 'qa_project_modal_390.png'), Buffer.from((await sendCDP('Page.captureScreenshot', { format: 'png' })).data, 'base64'));

    console.log('Console Errors:', consoleErrors.length, consoleErrors);
    console.log('Failed Requests:', failedReqs.length, failedReqs);
    ws.close();
  } finally {
    chrome.kill();
  }
}

runAudit();
