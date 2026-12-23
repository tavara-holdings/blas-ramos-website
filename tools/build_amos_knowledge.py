#!/usr/bin/env python3
"""Collects the public text of this site into api/_knowledge.js, the only facts AMOS may use. Run after build_pages.py."""
import glob, html, json, re, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
def text(path):
    s = open(path, encoding='utf-8').read()
    s = re.sub(r'<(script|style|nav|footer|form|svg)\b.*?</\1>', ' ', s, flags=re.S | re.I)
    s = re.sub(r'<!--.*?-->', ' ', s, flags=re.S)
    return ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', s)).split())
parts = ['# Site index\n' + open('llms.txt', encoding='utf-8').read(), '# Page /\n' + text('index.html')]
for f in sorted(glob.glob('programs/*/index.html') + glob.glob('services/*/index.html') + glob.glob('speaker/*/index.html') + ['privacy/index.html']):  # Diary stories: titles and summaries come from llms.txt; full text would triple the cost per chat):
    parts.append('# Page /' + f[:-len('index.html')] + '\n' + text(f))
body = '\n\n'.join(parts)
open('api/_knowledge.js', 'w', encoding='utf-8').write('// Built by tools/build_amos_knowledge.py. Do not edit.\nexport default ' + json.dumps(body, ensure_ascii=False) + ';\n')
print('knowledge characters:', len(body))
