import subprocess
import os
import time
import http.server
import socketserver
import threading

PORT = 8092
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
os.makedirs("test_screenshots", exist_ok=True)

# Start local server
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass # Suppress logging

httpd = socketserver.TCPServer(("", PORT), Handler)
server_thread = threading.Thread(target=httpd.serve_forever, daemon=True)
server_thread.start()
time.sleep(0.5)

widths = [
    (1440, 900, "1440px_desktop"),
    (1280, 800, "1280px_desktop"),
    (1024, 768, "1024px_desktop"),
    (768, 1024, "768px_tablet"),
    (390, 844, "390px_mobile"),
    (360, 740, "360px_mobile")
]

url = f"http://localhost:{PORT}/index.html"

for w, h, name in widths:
    out_img = os.path.abspath(f"test_screenshots/navbar_{name}.png")
    cmd = [
        CHROME,
        "--headless=new",
        f"--window-size={w},{h}",
        "--hide-scrollbars",
        f"--screenshot={out_img}",
        url
    ]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(f"Captured {name}: {w}x{h} -> exists: {os.path.exists(out_img)}, size: {os.path.getsize(out_img) if os.path.exists(out_img) else 0}")

httpd.shutdown()
print("All screenshots captured successfully!")
