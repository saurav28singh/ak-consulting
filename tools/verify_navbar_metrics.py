import subprocess
import json
import os
import time
import http.server
import socketserver
import threading
import urllib.request

PORT = 8093
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

httpd = socketserver.TCPServer(("", PORT), Handler)
server_thread = threading.Thread(target=httpd.serve_forever, daemon=True)
server_thread.start()
time.sleep(0.5)

# Script to inject into page to measure layout
eval_script = """
(() => {
  const header = document.querySelector('.site-header');
  const container = document.querySelector('.header-container');
  const logo = document.querySelector('.logo-img');
  const nav = document.querySelector('.main-nav');
  const navList = document.querySelector('.nav-list');
  const links = Array.from(document.querySelectorAll('.nav-link'));
  const btn = document.querySelector('.btn-enquire');
  const toggle = document.querySelector('.menu-toggle');
  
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
  
  // Check if any link wrapped onto multiple lines
  // If all links have approximately same top position (+- 3px), they are on a single row!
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
    toggleVisible: toggle ? window.getComputedStyle(toggle).display !== 'none' : false,
    navVisible: nav ? window.getComputedStyle(nav).display !== 'none' : false,
    singleRow: singleRow,
    linkCount: links.length,
    linkMetrics: linkMetrics
  };
})()
"""

widths = [1440, 1280, 1024, 768, 390, 360]
results = {}

# We will run chrome headless with remote debugging to fetch eval_script
import socket

for w in widths:
    port_debug = 9333
    h = 900
    cmd = [
        CHROME,
        "--headless=new",
        f"--remote-debugging-port={port_debug}",
        f"--window-size={w},{h}",
        f"http://localhost:{PORT}/index.html"
    ]
    proc = subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.2)
    
    try:
        # Get websocket URL
        tabs_url = f"http://127.0.0.1:{port_debug}/json"
        req = urllib.request.urlopen(tabs_url, timeout=3)
        tabs = json.loads(req.read().decode())
        ws_url = tabs[0]["webSocketDebuggerUrl"]
        
        # Connect to websocket using simple python
        import urllib.request
        # Python standard library doesn't have ws client, let's use node or python websocket
    except Exception as e:
        print("Error connecting CDP:", e)
    finally:
        proc.terminate()
        proc.wait()

httpd.shutdown()
