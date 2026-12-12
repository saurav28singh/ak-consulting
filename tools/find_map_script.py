import re

with open('vrc_raw.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Let's inspect the script tag containing oum-init-map
script_m = re.search(r'<script[^>]*id=["\']oum-init-map["\'][^>]*>(.*?)</script>', html, re.DOTALL)
if script_m:
    print("Found script inner text length:", len(script_m.group(1)))
    print(script_m.group(1)[:500])
else:
    # maybe src attribute?
    m2 = re.search(r'<script[^>]*id=["\']oum-init-map["\'][^>]*>', html)
    if m2:
        print("Script tag:", m2.group(0))

# Let's search for map container
map_div = re.search(r'<div[^>]*id=["\']map-[^"\']+["\'][^>]*>', html)
if map_div:
    print("Map container:", map_div.group(0))
