import re
import json

with open('vrc_raw.html', 'r', encoding='utf-8') as f:
    html = f.read()

header_end = html.find('</header>')
body = html[header_end:]

sections = re.findall(r'<section[^>]+class=["\']([^"\']*)["\'][^>]*>(.*?)</section>', body, re.DOTALL)

for i, (cls, content) in enumerate(sections):
    clean = re.sub(r'<[^>]+>', ' ', content)
    clean = re.sub(r'\s+', ' ', clean).strip()
    imgs = re.findall(r'src=["\']([^"\']+)["\']|url\([\'"]?([^"\']+)[\'"]?\)', content)
    flat_imgs = [i[0] or i[1] for i in imgs if (i[0] or i[1]) and not (i[0] or i[1]).endswith('.svg')]
    print(f"==================== SECTION {i} ====================")
    print("Class:", cls[:60])
    print("Text:\n", clean)
    print("Images:", flat_imgs)
    print("\n")
