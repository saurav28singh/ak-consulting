import re

files = ['index.html', 'styles.css', 'script.js']
total = 0
for f in files:
    with open(f, 'r', encoding='utf-8') as fp:
        lines = fp.readlines()
    for i, line in enumerate(lines):
        if re.search(r'VRC\s+Group', line, re.I):
            print(f"Match in {f}:{i+1} -> {line.strip()}")
            total += 1

if total == 0:
    print("SUCCESS: 0 occurrences of 'VRC Group' found in index.html, styles.css, or script.js.")
else:
    print(f"Total remaining 'VRC Group' matches: {total}")
