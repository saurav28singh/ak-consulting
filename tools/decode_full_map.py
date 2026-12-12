import re, base64

with open('vrc_raw.html', 'r', encoding='utf-8') as f:
    html = f.read()

m = re.search(r'id=["\']oum-init-map["\'][^>]*src=["\']data:text/javascript;base64,([^"\']+)["\']', html)
if m:
    b64_data = m.group(1)
    print("Found b64, length:", len(b64_data))
    decoded = base64.b64decode(b64_data).decode('utf-8', errors='ignore')
    with open('map_locations_decoded.js', 'w', encoding='utf-8') as f_out:
        f_out.write(decoded)
    print("Decoded length:", len(decoded))
    print("Preview:\n", decoded[:1000])
