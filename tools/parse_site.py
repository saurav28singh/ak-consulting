import re
import json

with open('vrc_raw.html', 'r', encoding='utf-8') as f:
    html = f.read()

print("=== TITLE & META ===")
title = re.search(r'<title>(.*?)</title>', html, re.I | re.DOTALL)
print("Title:", title.group(1).strip() if title else "")

print("\n=== STYLESHEETS & FONTS ===")
css_matches = re.findall(r'<link[^>]+href=["\']([^"\']+)["\'][^>]*>', html)
for c in css_matches:
    if any(k in c.lower() for k in ['font', 'css', 'style', 'bootstrap', 'theme']):
        print("CSS/Font:", c)

print("\n=== HEADINGS ===")
headings = re.findall(r'<(h[1-6])[^>]*>(.*?)</\1>', html, re.DOTALL | re.IGNORECASE)
for tag, text in headings:
    clean = re.sub(r'<[^>]+>', ' ', text)
    clean = re.sub(r'\s+', ' ', clean).strip()
    if clean:
        print(f"{tag.upper()}: {clean}")

print("\n=== NAVIGATION / MENU ITEMS ===")
nav_match = re.findall(r'<nav[^>]*>(.*?)</nav>', html, re.DOTALL | re.I)
if nav_match:
    nav_text = nav_match[0]
    menu_items = re.findall(r'<a[^>]+href=["\']([^"\']*)["\'][^>]*>(.*?)</a>', nav_text, re.DOTALL | re.I)
    for href, text in menu_items:
        clean = re.sub(r'<[^>]+>', '', text).strip()
        if clean:
            print(f"Menu: {clean} -> {href}")

print("\n=== IMAGES ===")
imgs = re.findall(r'<img[^>]+src=["\']([^"\']+)["\']([^>]*)', html, re.I)
print(f"Total images found: {len(imgs)}")
for src, rest in imgs[:50]:
    alt = re.search(r'alt=["\']([^"\']*)["\']', rest)
    alt_txt = alt.group(1) if alt else ''
    print(f"Img: {src} | Alt: {alt_txt}")

print("\n=== BUTTONS / CTA ===")
btns = re.findall(r'<(?:a|button)[^>]+class=["\'][^"\']*(?:btn|button)[^"\']*["\'][^>]*>(.*?)</(?:a|button)>', html, re.DOTALL | re.I)
for b in btns:
    clean = re.sub(r'<[^>]+>', ' ', b).strip()
    if clean:
        print("CTA Button:", clean)

print("\n=== CONTACT INFO / FOOTER ===")
phones = set(re.findall(r'(?:\+?91[\s-]?)?[6-9]\d{9}|0\d{2,4}[\s-]?\d{6,8}', html))
emails = set(re.findall(r'[\w\.-]+@[\w\.-]+\.\w+', html))
print("Phones:", phones)
print("Emails:", emails)
