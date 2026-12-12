import re, base64, json

with open('vrc_raw.html', 'r', encoding='utf-8') as f:
    html = f.read()

b64 = re.search(r'data:text/javascript;base64,([A-Za-z0-9+/=]+)', html)
if b64:
    decoded = base64.b64decode(b64.group(1)).decode('utf-8', errors='ignore')
    loc_match = re.search(r'oum_all_locations\s*=\s*(\[.*?\]);', decoded, re.DOTALL)
    if loc_match:
        locs = json.loads(loc_match.group(1))
        print(f"Total map locations: {len(locs)}")
        for l in locs:
            print(f"- {l.get('title')}: {l.get('lat')}, {l.get('lng')}")
    else:
        print("oum_all_locations not matched")
else:
    print("No base64 found")

# Also find Section 4 content
s4_match = re.search(r'Decades of Proven Excellence', html)
if s4_match:
    idx = s4_match.start()
    print("\n--- Section 4 excerpt ---")
    chunk = html[idx-500:idx+4000]
    items = re.findall(r'<h3[^>]*>(.*?)</h3>\s*<div[^>]*class=["\'][^"\']*elementor-widget-container[^"\']*["\']>(.*?)</div>', chunk, re.DOTALL)
    for h, c in items:
        clean_h = re.sub(r'<[^>]+>', ' ', h).strip()
        clean_c = re.sub(r'<[^>]+>', ' ', c).strip()
        print(f"H3: {clean_h}\nContent: {clean_c}\n")
