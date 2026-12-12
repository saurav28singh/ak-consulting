import re, os

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

imgs = re.findall(r'src=["\'](assets/images/[^"\']+)["\']', html)
bg_imgs = re.findall(r'url\([\'"]?(assets/images/[^\'"]+)[\'"]?\)', html)

all_imgs = set(imgs + bg_imgs)
print(f"Total local image references: {len(all_imgs)}")
missing = [img for img in all_imgs if not os.path.exists(img)]
if missing:
    print("Missing images:", missing)
else:
    print("All referenced images exist locally on disk! 100% OK.")

# Check script.js image references too
with open('script.js', 'r', encoding='utf-8') as f:
    js = f.read()

js_imgs = re.findall(r'assets/images/[a-zA-Z0-9_.-]+', js)
print(f"JS image references: {len(js_imgs)}")
js_missing = [img for img in set(js_imgs) if not os.path.exists(img)]
if js_missing:
    print("Missing JS images:", js_missing)
else:
    print("All JS referenced images exist! 100% OK.")
