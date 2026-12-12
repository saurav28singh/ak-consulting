const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const screenshotDir = path.join(__dirname, 'test_screenshots');
if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });

async function runCheck() {
  const debugPort = 9368;
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${debugPort}`,
    '--window-size=1440,900',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    'http://localhost:8099/index.html'
  ]);

  await new Promise(r => setTimeout(r, 2500));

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
    await new Promise(r => setTimeout(r, 2500));

    await sendCDP('Runtime.evaluate', {
      expression: `
        document.documentElement.style.scrollBehavior = 'auto';
        document.getElementById('presence').scrollIntoView({ behavior: 'instant', block: 'start' });
      `
    });
    await new Promise(r => setTimeout(r, 1500));

    const audit = await sendCDP('Runtime.evaluate', {
      expression: `(() => {
        const sec = document.getElementById('presence');
        const cards = Array.from(sec.querySelectorAll('.state-chip')).map(c => ({
          name: c.querySelector('.state-chip-name')?.textContent.trim(),
          desc: c.querySelector('.state-chip-desc')?.textContent.trim(),
          active: c.classList.contains('active')
        }));
        const markerCount = Object.keys(markersMap || {}).length;
        const markerNames = Object.keys(markersMap || {});
        const polylineCount = document.querySelectorAll('#vrcMap path.leaflet-interactive').length;
        const oldStatesRegex = /Punjab|Rajasthan|Gujarat|Odisha|Bihar|Manipur|Jammu|Goa|Madhya Pradesh|Active Operating States|Across India|12\\+ strategic/i;
        const hasOldText = oldStatesRegex.test(sec.innerText);

        return {
          heading: sec.querySelector('.section-title')?.textContent.trim(),
          description: sec.querySelector('.section-desc')?.textContent.trim(),
          panelHeading: sec.querySelector('.states-header')?.textContent.trim(),
          cardCount: cards.length,
          cards,
          markerCount,
          markerNames,
          polylineCount,
          hasOldText,
          initialZoom: mapInstance ? mapInstance.getZoom() : null,
          initialCenter: mapInstance ? mapInstance.getCenter() : null,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth
        };
      })()`,
      returnByValue: true
    });
    console.log('Presence Audit (1440px):', JSON.stringify(audit.result.value, null, 2));
    fs.writeFileSync(path.join(screenshotDir, 'presence_desktop_1440.png'), Buffer.from((await sendCDP('Page.captureScreenshot', { format: 'png' })).data, 'base64'));

    // Test clicking Gurugram card -> zooms map & opens popup
    await sendCDP('Runtime.evaluate', {
      expression: `
        document.querySelector('.state-chip[data-location="Gurugram, Haryana"]').click();
      `
    });
    await new Promise(r => setTimeout(r, 1500));
    const afterCardClick = await sendCDP('Runtime.evaluate', {
      expression: `({
        activeCard: document.querySelector('.state-chip.active')?.dataset.location,
        zoomAfterClick: mapInstance ? mapInstance.getZoom() : null,
        popupTitle: document.querySelector('#vrcMap .map-popup-title')?.textContent.trim() || null
      })`,
      returnByValue: true
    });
    console.log('After Gurugram Card Click:', JSON.stringify(afterCardClick.result.value));
    fs.writeFileSync(path.join(screenshotDir, 'presence_gurugram_selected.png'), Buffer.from((await sendCDP('Page.captureScreenshot', { format: 'png' })).data, 'base64'));

    // Test clicking Noida map marker directly -> highlights Noida card & updates popup
    await sendCDP('Runtime.evaluate', {
      expression: `
        markersMap['Noida, Uttar Pradesh'].fire('click');
        markersMap['Noida, Uttar Pradesh'].openPopup();
      `
    });
    await new Promise(r => setTimeout(r, 1300));
    const afterMarkerClick = await sendCDP('Runtime.evaluate', {
      expression: `({
        activeCardAfterMarkerClick: document.querySelector('.state-chip.active')?.dataset.location,
        zoomAfterMarkerClick: mapInstance ? mapInstance.getZoom() : null,
        popupTitleAfterMarkerClick: document.querySelector('#vrcMap .map-popup-title')?.textContent.trim() || null
      })`,
      returnByValue: true
    });
    console.log('After Noida Marker Click:', JSON.stringify(afterMarkerClick.result.value));

    // Reset back to All NCR before responsive viewport shots
    await sendCDP('Runtime.evaluate', {
      expression: `document.getElementById('resetNcrMapBtn').click();`
    });
    await new Promise(r => setTimeout(r, 1200));

    // Responsive checks
    for (const [w, h, shot] of [
      [1024, 900, null],
      [768, 900, 'presence_tablet_768.png'],
      [390, 844, 'presence_mobile_390.png'],
      [320, 720, null]
    ]) {
      await sendCDP('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w <= 768 });
      await sendCDP('Runtime.evaluate', {
        expression: `
          window.dispatchEvent(new Event('resize'));
          document.getElementById('presence').scrollIntoView({ behavior: 'instant', block: 'start' });
        `
      });
      await new Promise(r => setTimeout(r, 700));
      const ov = await sendCDP('Runtime.evaluate', {
        expression: `({ width: ${w}, scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth })`,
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
