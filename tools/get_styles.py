import re

with open('vrc_raw.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Look for CSS variables or style tags
styles = re.findall(r'<style[^>]*>(.*?)</style>', html, re.DOTALL)
print(f"Found {len(styles)} style tags")

combined_css = "\n".join(styles)

# Find color codes in hex
colors = set(re.findall(r'#(?:[0-9a-fA-F]{3}){1,2}\b', combined_css))
print("Sample colors found in style tags:", list(colors)[:30])

# Find font families
fonts = set(re.findall(r'font-family:\s*([^;]+);', combined_css, re.I))
print("Font families:", fonts)

# Look for root variables: --e-global-color-...
root_vars = re.findall(r'(--[a-zA-Z0-9_-]+:\s*[^;]+;)', combined_css)
print(f"CSS variables found: {len(root_vars)}")
for v in root_vars[:35]:
    print(v)
