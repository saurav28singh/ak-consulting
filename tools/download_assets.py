import re
import urllib.request
import os

with open('vrc_raw.html', 'r', encoding='utf-8') as f:
    html = f.read()

os.makedirs('assets/images', exist_ok=True)

# Find all image URLs
img_urls = set(re.findall(r'https?://www\.vrcgroup\.in/wp-content/uploads/[^"\'\s)]+\.(?:png|jpg|jpeg|webp|svg)', html, re.I))
print(f"Found {len(img_urls)} unique upload images")

mapping = {}

for url in img_urls:
    filename = url.split('/')[-1]
    local_path = os.path.join('assets/images', filename)
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
        with urllib.request.urlopen(req, timeout=10) as resp:
            content = resp.read()
            with open(local_path, 'wb') as out_f:
                out_f.write(content)
        mapping[url] = f'assets/images/{filename}'
        print(f"Downloaded {filename} ({len(content)} bytes)")
    except Exception as e:
        print(f"Failed {filename}: {e}")

with open('image_mapping.json', 'w') as f:
    import json
    json.dump(mapping, f, indent=2)

print("Done downloading assets!")
