import re

with open('vrc_raw.html', 'r', encoding='utf-8') as f:
    html = f.read()

idx = html.find("CFO's INSIGHT")
if idx != -1:
    print(html[idx-200:idx+2500])
