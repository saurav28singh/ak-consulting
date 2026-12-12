import re

with open('vrc_raw.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Let's inspect all Elementor widgets/sections
sections = re.findall(r'<div[^>]+class=["\'][^"\']*elementor-widget-container[^"\']*["\'][^>]*>(.*?)</div>\s*</div>', html, re.DOTALL)
print(f"Total widget containers: {len(sections)}")

# Let's inspect the slider images & text
slides = re.findall(r'<div[^>]+class=["\'][^"\']*swiper-slide[^"\']*["\'][^>]*>(.*?)</div>(?=\s*<div[^>]+class=["\'][^"\']*swiper-slide|\s*</div>\s*</div>)', html, re.DOTALL)
print(f"Swiper slides: {len(slides)}")
for i, s in enumerate(slides):
    txt = re.sub(r'<[^>]+>', ' ', s)
    txt = re.sub(r'\s+', ' ', txt).strip()
    img = re.findall(r'src=["\']([^"\']+)["\']|url\([\'"]?([^"\']+)[\'"]?\)', s)
    print(f"Slide {i}: text={txt[:100]}... imgs={img}")

# Let's inspect projects / portfolio
projects = re.findall(r'<(?:article|div)[^>]+class=["\'][^"\']*(?:project|portfolio|item|card|post)[^"\']*["\'][^>]*>(.*?)</(?:article|div)>', html, re.DOTALL | re.I)
print(f"Project elements: {len(projects)}")

# Let's see all text inside the main content
main_match = re.search(r'<main[^>]*>(.*?)</main>', html, re.DOTALL | re.I)
if not main_match:
    main_match = re.search(r'<div[^>]+class=["\'][^"\']*(?:site-content|page-content|elementor)[^"\']*["\'][^>]*>(.*?)<footer', html, re.DOTALL | re.I)

print("Found main content:", bool(main_match))
