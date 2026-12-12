import re, base64

with open('vrc_raw.html', 'r', encoding='utf-8') as f:
    html = f.read()

b64 = re.search(r'data:text/javascript;base64,([A-Za-z0-9+/=]+)', html)
if b64:
    decoded = base64.b64decode(b64.group(1)).decode('utf-8', errors='ignore')
    with open('decoded_map.js', 'w', encoding='utf-8') as mf:
        mf.write(decoded)
    print("Wrote decoded_map.js, length:", len(decoded))

# Let's inspect Section 4 exactly
idx = html.find("Decades of Proven Excellence")
with open('section4_raw.html', 'w', encoding='utf-8') as sf:
    sf.write(html[idx-200:idx+3500])
print("Wrote section4_raw.html")
