"""Run at project root. Validates and optionally refreshes sitemap.xml and robots.txt.
Use --write only after a review of the declared editorial inventory.
"""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit
import re, json, sys
from xml.etree import ElementTree as XML
origin='https://beditours.com'
langs=['es','en','fr','pt','it','de']
private={'/pago','/admin-reservas',*('/'+l+'/pago' for l in langs[1:])}
class Page(HTMLParser):
 def __init__(self,filename):
  super().__init__()
  self.filename=filename
  self.s=filename.read_text()
  self.tags=[]
  self.feed(self.s)
  self.path='/' if filename.stem=='index' else '/'+filename.stem
  if filename.parent.name in langs[1:]:self.path='/'+filename.parent.name+self.path
  self.url=origin+self.path
  self.lang=self.first('html').get('lang','')
  self.alts={a.get('hreflang'):a.get('href') for a in self.get('link') if a.get('rel')=='alternate' and a.get('hreflang')}
  self.title=re.search(r'<title>(.*?)</title>',self.s,re.S)[1]
  self.desc=next(a['content'] for a in self.get('meta') if a.get('name')=='description')
  self.ids=set(a.get('id') for _,a in self.tags)
 def handle_starttag(self,tag,attrs):self.tags.append((tag,dict(attrs)))
 def get(self,tag):return [a for t,a in self.tags if t==tag]
 def first(self,tag):return self.get(tag)[0]
 def check(self):
  assert len(self.get('h1'))==1 and self.title and self.desc and self.lang,self.path
  assert [t.get('href') for t in self.get('link') if t.get('rel')=='canonical']==[self.url],self.url
  assert not any('noindex' in a.get('content','') for a in self.get('meta') if a.get('name')=='robots'),self.path
  structured=re.findall(r'<script type="application/ld\+json">(.*?)</script>',self.s,re.S)
  assert structured and all(json.loads(j).get('@context')=='https://schema.org' for j in structured)
  for img in self.get('img'):
   assert 'alt' in img and int(img['width'])>0 and int(img['height'])>0,(self.path,img)
  for a in self.get('a'):
   u=urlsplit(urljoin(self.url,a.get('href','')))
   if u.netloc!='beditours.com' or u.path.startswith('/assets/') or u.path in private:continue
   assert u.path in pages,(self.path,u.path)
   if u.fragment:assert u.fragment in pages[u.path].ids,(self.path,u.fragment)
  if True:
   assert set(self.alts)==set(langs+['x-default'])
   assert self.alts.get(self.lang)==self.url and 'x-default' in self.alts
   for lang,url in self.alts.items():
    target=pages[urlsplit(url).path]
    assert target.url==url and (lang=='x-default' or target.lang==lang) and target.alts==self.alts
pages={p.path:p for p in (Page(f) for f in sorted([*Path('.').glob('*.html'),*(p for l in langs[1:] for p in Path(l).glob('*.html'))]) if f.stem not in ('admin-reservas','pago','confirmar','verificar','404','hoy','foto'))}
for p in pages.values():p.check()
assert len({p.title for p in pages.values()})==len(pages)
assert len({p.desc for p in pages.values()})==len(pages)
for name in [p.lstrip('/') for p in private]:
 h=Path(name+'.html').read_text()
 assert 'noindex' in h and '/medicion.js' not in h
routes_literal=re.search(r'const routes=(\[.*?\]);',Path('supabase/functions/growth-cycle/controller.ts').read_text())[1]
if '...excursionPages' in routes_literal:
 excursion_literal=re.search(r'const respaldo=(\[.*?\]);',Path('supabase/functions/growth-cycle/optimizer.ts').read_text())[1]
 routes_literal=routes_literal.replace('...excursionPages',excursion_literal[1:-1])
# Toda excursión con reserva está en la lista del SEO; una nueva entra sola con scripts/i18n/build.py.
sys.path.insert(0,'scripts/seo');import excursiones
assert sorted(json.loads(excursion_literal))==['/'+x for x in excursiones.paginas()]==[x['page'] for x in json.loads(excursiones.F.read_text())],'Falta ejecutar scripts/i18n/build.py: lista de excursiones del SEO'
# Los precios para buscadores deben coincidir con los que ve el cliente.
for name in ['isla-saona','isla-saona-desde-santo-domingo','isla-saona-desde-bayahibe','isla-catalina-desde-bayahibe','isla-catalina-desde-santo-domingo','saona-vip-desde-bayahibe','saona-vip-desde-santo-domingo','santo-domingo-desde-bayahibe','samana-desde-bayahibe','saona-vip-4-playas','isla-catalina','santo-domingo','samana','buggy','jet-ski-punta-cana','buggy-vip-punta-cana','polaris-punta-cana','zip-line-punta-cana','paseo-a-caballo-punta-cana','sacred-river-punta-cana','polaris-de-noche-punta-cana','sacred-river-de-noche-punta-cana','catamaran-privado-punta-cana','bavaro-adventure-park-punta-cana','lancha-privada','barco-privado','delfines-punta-cana','delfines-funtastic-punta-cana','delfines-explorer-punta-cana','delfines-royal-excellence-punta-cana']:
 for prefix in ['/',*('/'+l+'/' for l in langs[1:])]:
  p=pages[prefix+name];nodes=[n for d in map(json.loads,re.findall(r'<script type="application/ld\+json">(.*?)</script>',p.s,re.S)) for n in d.get('@graph',[d])]
  trip=next(n for n in nodes if n['@type']=='TouristTrip');product=next(n for n in nodes if n['@type']=='Product')
  body=re.sub(r'<script type="application/ld\+json">.*?</script>','',p.s,flags=re.S)
  assert product['url']==p.url and product['name']==trip['name'] and all(o['priceCurrency']=='USD' for o in trip['offers'])
  for value in [*(o['price'] for o in trip['offers']),*(product['offers'][k] for k in ('price','lowPrice','highPrice') if k in product['offers'])]:
   assert re.search(r'(?<![0-9])('+str(value)+'|'+format(value,',')+r')(?![0-9])',body),(p.path,value)
for path,p in pages.items():
 if '/guia-' not in path:continue
 if not path.endswith('/guia-preguntas-frecuentes'):assert p.s.count('class="bt-resumen"')==1 and p.s.count('class="bt-faq"')==1,path
 faq=[d for d in map(json.loads,re.findall(r'<script type="application/ld\+json">(.*?)</script>',p.s,re.S)) for d in d.get('@graph',[d]) if d.get('@type')=='FAQPage']
 assert len(faq)==1 and len(faq[0]['mainEntity'])>=3 and all(q['name'] and q['acceptedAnswer']['text'] for q in faq[0]['mainEntity']),path
inventory=set(json.loads(routes_literal))
linked={a.get('href','') for a in pages['/guias'].get('a') if re.fullmatch('/guia-[a-z0-9-]{1,100}',a.get('href',''))}
assert {p for p in pages if p.startswith('/guia-')}==linked
inventory.update(linked)
from datetime import date
entries=json.loads(Path('scripts/i18n/publicaciones.json').read_text())
assert len({date.fromisoformat(e['date']) for e in entries})==len(entries)
assert len({e['path'] for e in entries})==len(entries)
assert all(re.fullmatch('/guia-[a-z0-9-]{1,100}',e['path']) for e in entries)
assert set(pages)==inventory|{'/'+l+p for l in langs[1:] for p in inventory}
sitemap=Path('sitemap.xml')
robots=Path('robots.txt')
policy='User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n'
if '--write' in sys.argv:
 ns='http://www.sitemaps.org/schemas/sitemap/0.9'
 xhtml='http://www.w3.org/1999/xhtml'
 XML.register_namespace('xhtml',xhtml)
 root=XML.Element('urlset',xmlns=ns)
 for path in sorted(pages):
  item=XML.SubElement(root,'url')
  XML.SubElement(item,'loc').text=origin+path
  for lang,href in pages[path].alts.items():XML.SubElement(item,'{'+xhtml+'}link',rel='alternate',hreflang=lang,href=href)
 XML.indent(root)
 sitemap.write_text('<?xml version="1.0" encoding="UTF-8"?>\n'+XML.tostring(root,encoding='unicode')+'\n')
 if robots.exists() and robots.read_text().strip()!=policy.strip():raise ValueError('Custom robots policy requires manual review')
 robots.write_text(policy)
locs=[i.text for i in XML.parse(sitemap).findall('.//{*}loc')]
assert sorted(locs)==sorted(p.url for p in pages.values())
for item in XML.parse(sitemap).findall('.//{*}url'):
 page=pages[urlsplit(item.find('{*}loc').text).path]
 assert {a.get('hreflang'):a.get('href') for a in item.findall('{*}link')}==page.alts
assert robots.read_text().strip()==policy.strip()
print(len(pages),'public pages validated; no private routes in sitemap')
# Un id repetido deja botones sin acción (pasó en Delfines el 25/12/2026).
from collections import Counter
for f in [*Path('.').glob('*.html'),*Path('.').glob('??/*.html')]:
 body=re.sub(r'<script[\s\S]*?</script>','',f.read_text());dup=[k for k,n in Counter(re.findall(r'\sid="([^"]+)"',body)).items() if n>1];assert not dup,(f.name,dup)
# Cada precio escrito en una guía dice de qué ficha sale (scripts/guias/precios.json), para que se actualice solo.
import sys;sys.path.insert(0,'scripts/guias')
import precios;falta=precios.estructura(precios.P.ROOT);assert not falta,'\n'.join(falta)
