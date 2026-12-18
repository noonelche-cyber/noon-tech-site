"""Rebuilds sitemap.xml from the site's pages and adds a canonical link to every indexable page that lacks one.

Every index.html is listed unless it carries <meta name="robots" content="noindex"> (the KUKU purchase and
product pages, driven by ?c= / ?d=). lastmod is the date of the page's last commit. hreflang alternates are
taken from the page's own <link rel="alternate" hreflang> tags. Run from the repository root:
  python3 scripts/sitemap.py
"""
import html, os, re, subprocess
from urllib.parse import quote

BASE = 'https://noontech.noonselection.com/'
pages = []
for root, dirs, files in os.walk('.'):
    dirs[:] = sorted(d for d in dirs if not d.startswith('.'))
    if 'index.html' in files: pages.append(os.path.join(root, 'index.html')[2:])

def url(p):
    d = os.path.dirname(p)
    return BASE + (quote(d) + '/' if d else '')

def lastmod(p):
    return subprocess.run(['git', 'log', '-1', '--format=%cs', '--', p], capture_output=True, text=True).stdout.strip()

out, added = [], 0
for p in sorted(pages, key=lambda p: (p.count('/'), p)):
    s = open(p, encoding='utf-8').read()
    if re.search(r'<meta name="robots" content="noindex', s): continue
    u = url(p)
    if 'rel="canonical"' not in s:
        s = s.replace('<meta charset="utf-8">', f'<meta charset="utf-8"><link rel="canonical" href="{u}">', 1)
        open(p, 'w', encoding='utf-8').write(s); added += 1
    alt = ''.join(f'<xhtml:link rel="alternate" hreflang="{h}" href="{html.escape(href)}"/>'
                  for h, href in re.findall(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">', s) if h != 'x-default')
    out.append(f'<url><loc>{html.escape(u)}</loc><lastmod>{lastmod(p) or "2026-12-18"}</lastmod>{alt}</url>')

with open('sitemap.xml', 'w', encoding='utf-8') as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n')
    f.write('\n'.join(out) + '\n</urlset>\n')
print(f'{len(out)} pages dans le sitemap, canonical ajoutée à {added} page(s)')
