"""Página /hoy: usa tarjetas, precios y enlaces reales del inicio en los seis idiomas y sigue fuera de Google. Sin red."""
import re
from pathlib import Path
R=Path(__file__).resolve().parents[1];h=(R/'hoy.html').read_text();j=(R/'hoy.js').read_text()
assert 'noindex' in h and '/hoy' not in (R/'sitemap.xml').read_text()
TOP=re.findall(r"'(/[a-z0-9-]+)'",re.search(r'const TOP=\[(.*?)\]',j)[1])
for l in ('','en/','fr/','pt/','it/','de/'):
 s=(R/l/'index.html').read_text();c=re.findall(r'<article class="tour".*?</article>',s,re.S);c=[x for x in c if '<figure' in x];assert len(c)>=10
 for x in c:
  for k in ('<h3','class="price-line"','class="sal-card"','srcset='):assert k in x,(l,k,x[:200])
 for t in TOP:assert any(f'href="{"/"+l if l else "/"}{t[1:]}"' in x for x in c),(l,t)
for r in re.findall(r'href="/([a-z0-9-]+)"',h):assert (R/(r+'.html')).exists(),r
assert 'US$' not in h+j,'los precios salen del inicio, no se escriben aquí'
print('Página /hoy OK')
