import re

with open('vrc_raw.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Let's write out all text content cleanly by elementor sections
containers = re.findall(r'<div[^>]+class=["\'][^"\']*(?:elementor-element|e-con)[^"\']*["\'][^>]*>(.*?)</div>', html, re.DOTALL)
print(f"Total elementor elements: {len(containers)}")

# Let's extract the stats section details
stats = re.findall(r'<div[^>]+class=["\'][^"\']*(?:elementor-counter|counter)[^"\']*["\'][^>]*>(.*?)</div>', html, re.DOTALL)
print(f"Stats containers: {len(stats)}")
for s in stats:
    txt = re.sub(r'<[^>]+>', ' ', s)
    txt = re.sub(r'\s+', ' ', txt).strip()
    print("Stat:", txt)

# Let's search for "250M", "100+", "13+" context
for m in re.finditer(r'(250M|100\+|13\+|1996)', html):
    start = max(0, m.start() - 200)
    end = min(len(html), m.end() + 200)
    clean = re.sub(r'<[^>]+>', ' ', html[start:end])
    clean = re.sub(r'\s+', ' ', clean).strip()
    print("Context around match:", clean)
    print("-" * 50)
