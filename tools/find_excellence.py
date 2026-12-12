import re

with open('vrc_raw.html', 'r', encoding='utf-8') as f:
    html = f.read()

m = re.search(r'Decades.*?Excellence', html, re.I)
if m:
    print("Found match:", m.group(0), "at", m.start())
    print("Around:", html[m.start()-100:m.end()+1500])
else:
    print("Not found")

# Also find all Leaflet / map scripts or markers
maps = re.findall(r'oum_all_locations|leaflet|L\.map|marker', html, re.I)
print("Map keywords in html:", set(maps))
for line in html.splitlines():
    if any(k in line.lower() for k in ['odisha', 'bihar', 'punjab', 'gujarat', 'rajasthan']):
        if len(line) < 300:
            print("Location line:", line.strip())
