"""Validate public OAuth branding documents without expanding the commercial sitemap."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
ROOT=Path(__file__).resolve().parents[1]
class Doc(HTMLParser):
    def __init__(self,file):
        super().__init__(); self.tags=[]; self.feed(file.read_text())
    def handle_starttag(self,tag,attrs): self.tags.append((tag,dict(attrs)))
paths={'/seo-ai/':'index.html','/seo-ai/privacidad':'privacidad.html','/seo-ai/condiciones':'condiciones.html'}
for path,file in paths.items():
    doc=Doc(ROOT/'seo-ai'/file); tags=doc.tags
    assert sum(t=='h1' for t,_ in tags)==1
    assert any(t=='link' and a.get('rel')=='canonical' and a.get('href')=='https://beditours.com'+path for t,a in tags)
    assert any(t=='meta' and a.get('name')=='robots' and a.get('content')=='noindex,follow' for t,a in tags)
    assert not any(t in ('script','form','iframe') for t,_ in tags)
    links=[a.get('href','') for t,a in tags if t=='a']
    assert all(route in links for route in paths)
    for link in links:
        if link.startswith('/seo-ai/'):assert link in paths,link
    assert any(t=='link' and a.get('href')=='/seo-ai/app.css' for t,a in tags)
assert (ROOT/'seo-ai'/'app.css').is_file()
privacy=(ROOT/'seo-ai'/'privacidad.html').read_text()
for phrase in ['webmasters.readonly','Política de datos de usuario','Revocación y contacto','Supabase','100 días','365 días','30 días','yoelberroa59@gmail.com']:
    assert phrase in privacy,phrase
admin=(ROOT/'admin-reservas.html').read_text()
assert all('href="'+route+'"' in admin for route in paths)
assert '/seo-ai/' not in (ROOT/'sitemap.xml').read_text()
assert 'seo-ai/' not in (ROOT/'.assetsignore').read_text()
print('PASS: three linked public OAuth documents; no tracking, credentials form or sitemap expansion; admin notices present.')
