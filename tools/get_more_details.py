import re

with open('vrc_raw.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Let's inspect Section 4 in detail
for title in ["Decades of Proven Excellence", "Expertise Across 100+ Projects", "Specialization in Highways", "Pioneers in Silos Development", "Financial and Resource Strength"]:
    pos = html.find(title)
    if pos != -1:
        snippet = html[pos-100:pos+1200]
        # find closest paragraphs or text
        p_matches = re.findall(r'<p[^>]*>(.*?)</p>', snippet, re.DOTALL)
        clean_ps = [re.sub(r'<[^>]+>', ' ', p).strip() for p in p_matches]
        print(f"=== {title} ===")
        print("Paragraphs:", clean_ps)
        if not clean_ps:
            # print raw text
            raw = re.sub(r'<[^>]+>', ' ', snippet)
            raw = re.sub(r'\s+', ' ', raw).strip()
            print("Raw:", raw[:300])

# Let's also check Presence section
pos = html.find("Our Presence")
if pos != -1:
    snippet = html[pos-200:pos+2500]
    raw = re.sub(r'<[^>]+>', ' ', snippet)
    raw = re.sub(r'\s+', ' ', raw).strip()
    print("\n=== Presence Section ===")
    print(raw[:1000])
