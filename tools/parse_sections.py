import re

with open('vrc_raw.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Extract headings in order
print("--- ALL HEADINGS ---")
headings = re.findall(r'<(h[1-6])[^>]*>(.*?)</\1>', html, re.DOTALL | re.I)
for tag, text in headings:
    clean = re.sub(r'<[^>]+>', ' ', text)
    clean = re.sub(r'\s+', ' ', clean).strip()
    if clean:
        print(f"[{tag.upper()}] {clean}")

# Find background images (e.g. url(...))
print("\n--- BACKGROUND IMAGES ---")
bg_imgs = re.findall(r'url\([\'"]?(https?://[^\'")\s]+)[\'"]?\)', html)
for bg in set(bg_imgs):
    print("BG:", bg)

# Let's inspect sections or elementor containers
print("\n--- HERO SLIDER CONTENT ---")
# Look for slider text
sliders = re.findall(r'<(?:div|section)[^>]*class=["\'][^"\']*(?:swiper-slide|slider|slide|hero)[^"\']*["\'][^>]*>(.*?)</(?:div|section)>', html, re.DOTALL | re.I)
print(f"Found {len(sliders)} slider blocks")

# Let's extract paragraphs
print("\n--- KEY PARAGRAPHS ---")
paras = re.findall(r'<p[^>]*>(.*?)</p>', html, re.DOTALL | re.I)
for p in paras[:30]:
    clean = re.sub(r'<[^>]+>', ' ', p)
    clean = re.sub(r'\s+', ' ', clean).strip()
    if len(clean) > 25:
        print(f"- {clean}\n")
