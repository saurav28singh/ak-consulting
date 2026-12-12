import json, re

with open('map_locations_decoded.js', 'r', encoding='utf-8') as f:
    text = f.read()

m = re.search(r'oum_all_locations\s*=\s*(\[.*?\]);', text, re.DOTALL)
if m:
    locs = json.loads(m.group(1))
    print(f"Total locations: {len(locs)}")
    for l in locs:
        print(f"- {l.get('title')}: lat={l.get('lat')}, lng={l.get('lng')}")
