import re

with open('vrc_raw.html', 'r', encoding='utf-8') as f:
    html = f.read()

css_urls = re.findall(r'href=["\'](https?://[^"\']+\.css[^"\']*)["\']', html)
for u in css_urls:
    if any(k in u for k in ['global', 'post-', 'elementor/css', 'custom']):
        print(u)
