import re
import json

with open('vrc_raw.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Let's inspect counters: elementor-counter-number
counters = re.findall(r'<span[^>]+class=["\'][^"\']*elementor-counter-number[^"\']*["\'][^>]*data-to-value=["\']([^"\']+)["\'][^>]*>([^<]*)</span>(?:\s*<span[^>]+class=["\'][^"\']*elementor-counter-number-suffix[^"\']*["\']>([^<]*)</span>)?', html)
print("Counters found (data-to-value, text, suffix):", counters)

# Let's search counter titles
counter_blocks = re.findall(r'<div[^>]+class=["\'][^"\']*elementor-counter[^"\']*["\'][^>]*>(.*?)</div>\s*</div>', html, re.DOTALL)
for cb in counter_blocks:
    num = re.search(r'data-to-value=["\']([^"\']+)["\']', cb)
    suffix = re.search(r'class=["\'][^"\']*elementor-counter-number-suffix[^"\']*["\']>([^<]*)<', cb)
    title = re.search(r'class=["\'][^"\']*elementor-counter-title[^"\']*["\']>([^<]*)<', cb)
    print(f"Counter: {num.group(1) if num else ''}{suffix.group(1) if suffix else ''} -> {title.group(1).strip() if title else ''}")

# Let's inspect the sections around "Decades of Proven Excellence" and other why choose us
for heading in ["Decades of Proven Excellence", "Expertise Across 100+ Projects", "Specialization in Highways", "Pioneers in Silos Development", "Financial and Resource Strength"]:
    idx = html.find(heading)
    if idx != -1:
        chunk = html[idx:idx+800]
        clean = re.sub(r'<[^>]+>', ' ', chunk)
        clean = re.sub(r'\s+', ' ', clean).strip()
        print(f"\nSection [{heading}]:\n{clean[:300]}")

# Let's inspect Featured Projects
feat_idx = html.find("Featured")
if feat_idx != -1:
    chunk = html[feat_idx:feat_idx+4000]
    print("\nFeatured chunk:")
    for card in re.findall(r'<(?:div|article)[^>]+class=["\'][^"\']*(?:project|grid-item|post|item)[^"\']*["\'][^>]*>(.*?)</(?:div|article)>', chunk, re.DOTALL | re.I):
        txt = re.sub(r'<[^>]+>', ' ', card)
        txt = re.sub(r'\s+', ' ', txt).strip()
        img = re.findall(r'src=["\']([^"\']+)["\']', card)
        print("Project card:", txt, img)

# Let's inspect Sustainability
sust_idx = html.find("Corporate Sustainability")
if sust_idx != -1:
    chunk = html[sust_idx:sust_idx+2500]
    clean = re.sub(r'<[^>]+>', ' ', chunk)
    clean = re.sub(r'\s+', ' ', clean).strip()
    print("\nSustainability chunk:\n", clean[:600])

# Let's inspect Testimonials
test_idx = html.find("What our clients say")
if test_idx != -1:
    chunk = html[test_idx:test_idx+2500]
    clean = re.sub(r'<[^>]+>', ' ', chunk)
    clean = re.sub(r'\s+', ' ', clean).strip()
    print("\nTestimonials chunk:\n", clean[:800])
