import re
import urllib.request

with open('vrc_raw.html', 'r', encoding='utf-8') as f:
    html = f.read()

css_urls = re.findall(r'href=["\'](https?://[^"\']+\.css[^"\']*)["\']', html)
print(f"Total CSS files: {len(css_urls)}")

# Download and inspect the first few autoptimize CSS files to extract colors and fonts
for u in css_urls[:10]:
    try:
        req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'})
        css = urllib.request.urlopen(req, timeout=5).read().decode('utf-8', errors='ignore')
        matches = re.findall(r'(--e-global-color-[a-z0-9_-]+:\s*[^;]+;)', css)
        if matches:
            print("Found in", u)
            for m in matches:
                print(" ", m)
        matches_font = re.findall(r'(--e-global-typography-[a-z0-9_-]+:\s*[^;]+;)', css)
        if matches_font:
            for mf in matches_font[:10]:
                print(" ", mf)
    except Exception as e:
        print(f"Error fetching {u}: {e}")
