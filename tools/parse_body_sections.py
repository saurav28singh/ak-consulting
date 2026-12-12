import re

with open('vrc_raw.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Split header and body
header_end = html.find('</header>')
if header_end != -1:
    body = html[header_end:]
else:
    body = html

print("Body length:", len(body))

# Find all headings in body
body_headings = re.findall(r'<(h[1-6])[^>]*>(.*?)</\1>', body, re.DOTALL | re.I)
for tag, text in body_headings:
    clean = re.sub(r'<[^>]+>', ' ', text)
    clean = re.sub(r'\s+', ' ', clean).strip()
    print(f"[{tag.upper()}] {clean}")

# Find sections and inspect each
print("\n--- SECTIONS IN BODY ---")
sections = re.findall(r'<section[^>]+class=["\']([^"\']*)["\'][^>]*>(.*?)</section>', body, re.DOTALL)
print(f"Total sections: {len(sections)}")

for i, (cls, content) in enumerate(sections):
    clean = re.sub(r'<[^>]+>', ' ', content)
    clean = re.sub(r'\s+', ' ', clean).strip()
    if len(clean) > 30:
        print(f"\n--- SECTION {i} ({cls[:60]}) ---")
        print(clean[:300] + ("..." if len(clean) > 300 else ""))
