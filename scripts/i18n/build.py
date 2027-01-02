"""Build reviewed static localized pages and UI scripts from the Spanish source.
Requires Python 3 and lxml; runtime is static, with no translation service or fees.
Run from any directory: python scripts/i18n/build.py
"""
from pathlib import Path
import re,sys,json,html as esc
from urllib.parse import quote,unquote,urlsplit,urlunsplit
from lxml import html
from xml.etree import ElementTree as XML
ROOT=Path(__file__).resolve().parents[2]; D=Path(__file__).parent
SITE='https://beditours.com'; LANGS=['es','en','fr','pt','it','de']
NAMES=['Español','English','Français','Português','Italiano','Deutsch']
# Medidas de cada foto (scripts/fotos.py): con ellas cada celular baja una foto de su tamaño y no la grande.
FOTOS=json.loads((D/'fotos.json').read_text()) if (D/'fotos.json').exists() else {}
# Reseñas reales de Google debajo del título (orden del propietario, 27-dic-2026). Mismo texto que resenas.js; «[…]» marca un recorte.
RESENAS={'alex':('Alex','El tour a la Isla Saona estuvo muy bonito, la pasamos genial con mis amigos. El tiempo se pasa volando, es muy buena experiencia.','es'),
'carmen':('Carmen','Genial¡¡ tripulación magnifica....se pasa muy bien.. Muy bien precio...he ido a Saona con ellos 3 veces...','es'),
'aguacate':('Aguacate verde','Hemos hecho una excursión a Isla Catalina con Bedi Tour y ha sido fantástico en sus atenciones y trato del personal. […]','es'),
'wilma':('Wilma','Hoy hice una excursión a Samana me encantó el personal muy amable','es'),
'nestor':('Nestor','Muy buena experiencia, buena planificación escogiendo los sitios turísticos, ya que son los más relevantes de la ciudad','es'),
'eunice':('Eunice','Excelente servicio, la persona que atiende para coordinar las excursiones es sumamente amable […] y responde rápido. […]','es'),
'alberto':('Alberto','Muy buen servicio. Amables y puntuales. […]','es'),
'agencia':('EtHiOgTz','Es una agencia de viajes muy profesionales, puntuales y atentos a todos las.dudas que tuvimos, los recomiendo mucho […]','es'),
'collin':('Collin',"It's definitely a 5 stars excursion. The sea is so beautiful and the staffs are caring. […]",'en')}
RESENA={'/':'eunice','/isla-saona':'alex','/isla-saona-desde-bayahibe':'alex','/isla-saona-desde-santo-domingo':'alex','/saona-vip-4-playas':'carmen','/isla-catalina':'aguacate','/isla-catalina-desde-bayahibe':'aguacate','/isla-catalina-desde-santo-domingo':'aguacate','/saona-vip-desde-bayahibe':'carmen','/saona-vip-desde-santo-domingo':'carmen','/santo-domingo-desde-bayahibe':'nestor','/samana':'wilma','/samana-desde-bayahibe':'wilma','/santo-domingo':'nestor','/lancha-privada':'eunice','/barco-privado':'eunice','/catamaran-privado-punta-cana':'agencia','/buggy':'agencia','/bavaro-adventure-park-punta-cana':'agencia'}
LANG_LABEL={'es':'Idioma','en':'Language','fr':'Langue','pt':'Idioma','it':'Lingua','de':'Sprache'}
SCRIPTS=['delfines.js','reservar.js','salidas.js','telefono.js','pago.js','medicion.js','parque.js']
TR=json.loads((D/'translations.json').read_text())
TEXT=TR['text']; DYN=TR['dynamic']
PAGES=sorted(p for p in ROOT.glob('*.html') if p.stem not in ('admin-reservas','404','confirmar','verificar','hoy','foto'))
PATHS={'/' if p.stem=='index' else '/'+p.stem:p for p in PAGES}
PUBLIC=[p for p in PATHS if p!='/pago']
# Locale-independent proper nouns, brand/product names and currency.
KEEP=set(['Beditour','Beditours','WhatsApp','PayPal','beditours.com','Buggy','Saona','Catalina','Santo Domingo','Samaná','Punta Cana','Bayahíbe','Bayahibe','Saona Vip 4 playas','Santo Domingo City Tour','Santa Bárbara de Samaná','Cayo Levantado','Canto de la Playa','Playa El Toro','Playa Abanico','Buggy VIP','Polaris VIP','Zip Line','Sacred River','Jungle River','Premium','Regular',*NAMES])
DAYS={'en':['Mo','Tu','We','Th','Fr','Sa','Su'],'fr':['Lu','Ma','Me','Je','Ve','Sa','Di'],'pt':['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'],'it':['Lu','Ma','Me','Gi','Ve','Sa','Do'],'de':['Mo','Di','Mi','Do','Fr','Sa','So']}
def localized(path,lang):
 return path if lang=='es' else '/'+lang+path
def url(path,lang):return SITE+localized(path,lang)
def translate(s,lang,missing=None):
 if s is None:return None
 key=s.strip()
 if not key:return s
 if key in TEXT:v=TEXT[key][lang]
 elif key+MARCA in TEXT:v=TEXT[key+MARCA][lang].removesuffix(MARCA)
 elif key.startswith('+ '):v='+ '+translate(key[2:],lang,missing)
 elif key in KEEP or re.match(r'^\+?US\$[\d,.]+$',key) or not any(c.isalpha() for c in key):return s
 elif missing is not None:missing.add(key);return s
 else:return s
 return s[:len(s)-len(s.lstrip())]+v+s[len(s.rstrip()):]
def tr_attr(v,lang,missing):
 if v in TEXT:return TEXT[v][lang]
 if v in KEEP:return v
 for prefix in ['Ver foto completa: ','Ampliar foto: ','Fotografías de ']:
  if v.startswith(prefix):
   q=v[len(prefix):]
   if q in TEXT:return TEXT[prefix][lang]+TEXT[q][lang]
   if q in KEEP:return TEXT[prefix][lang]+q
 return translate(v,lang,missing)
# Mensajes de WhatsApp ya escritos: se traducen enteros o por su plantilla con el nombre de la excursión.
WA={'Hola, Beditours. Me gustaría saber más sobre la excursión en jet ski.':{'en':'Hello, Beditours. I would like to know more about the jet ski tour.','fr':'Bonjour, Beditours. J’aimerais en savoir plus sur l’excursion en jet ski.','pt':'Olá, Beditours. Gostaria de saber mais sobre o passeio de jet ski.','it':'Salve, Beditours. Vorrei saperne di più sull’escursione in moto d’acqua.','de':'Hallo, Beditours. Ich möchte mehr über den Jetski-Ausflug erfahren.'},
'Hola, Beditours. Me gustaría recibir información sobre sus excursiones.':{'en':'Hello, Beditours. I would like information about your tours.','fr':'Bonjour, Beditours. J’aimerais recevoir des informations sur vos excursions.','pt':'Olá, Beditours. Gostaria de receber informações sobre seus passeios.','it':'Salve, Beditours. Vorrei ricevere informazioni sulle vostre escursioni.','de':'Hallo, Beditours. Ich hätte gern Informationen über Ihre Ausflüge.'},
'Hola, Beditours. Necesito ayuda con el pago de mi reserva.':{'en':'Hello, Beditours. I need help with the payment for my booking.','fr':'Bonjour, Beditours. J’ai besoin d’aide pour le paiement de ma réservation.','pt':'Olá, Beditours. Preciso de ajuda com o pagamento da minha reserva.','it':'Salve, Beditours. Ho bisogno di aiuto con il pagamento della mia prenotazione.','de':'Hallo, Beditours. Ich brauche Hilfe bei der Zahlung meiner Buchung.'}}
MAS={'en':'Hello, Beditours. I would like to know more about: ','fr':'Bonjour, Beditours. J’aimerais en savoir plus sur : ','pt':'Olá, Beditours. Gostaria de saber mais sobre: ','it':'Salve, Beditours. Vorrei saperne di più su: ','de':'Hallo, Beditours. Ich möchte mehr erfahren über: '}
def whatsapp(href,lang,missing):
 base,_,text=href.partition('?text=');text=unquote(text)
 if text in WA:new=WA[text][lang]
 else:
  m=re.fullmatch(r'Hola, Beditours\. Me gustaría saber más sobre(?: la excursión|:) (.+)\.',text)
  if not m:missing.add(text);return href
  new=MAS[lang]+activity(m[1],lang,missing)+'.'
 return base+'?text='+quote(new,safe='')
def activity(name,lang,missing):
 # «Buggy VIP + Paseo a caballo»: cada actividad por separado; los nombres propios quedan igual.
 return name if name in KEEP else translate(name,lang,missing) if name in TEXT else ' + '.join(translate(x,lang,missing) for x in name.split(' + '))
def local_href(href,lang,link=True):
 # Absolute assets fix relative references in nested language directories.
 if href.startswith('assets/'):return '/'+href
 if href.startswith('#') or not href:return href
 u=urlsplit(href)
 if u.scheme and u.netloc!='beditours.com':return href
 if u.netloc and u.netloc!='beditours.com':return href
 path=u.path
 if not path.startswith('/'):path='/'+path
 if path.endswith('.html'):path=path[:-5]
 if path=='/index':path='/'
 if link and path in PATHS:return urlunsplit((u.scheme,u.netloc,localized(path,lang),u.query,u.fragment))
 return href
def nav(path,lang):
 links=''.join(f'<a href="{localized(path,l)}" hreflang="{l}" lang="{l}" data-bt-language="{l}"'+(' aria-current="page"' if l==lang else '')+'>'+n+'</a>' for l,n in zip(LANGS,NAMES))
 # Un solo botón; los enlaces siguen en la página para Google y para quien navega sin JavaScript.
 return '<details class="bt-language"><summary aria-label="'+LANG_LABEL[lang]+': '+NAMES[LANGS.index(lang)]+'"><span aria-hidden="true">🌐</span> '+lang.upper()+'</summary><nav aria-label="'+LANG_LABEL[lang]+'">'+links+'</nav></details>'
def review(raw,path,lang):
 # Solo la portada y las excursiones: las que ya llevan la sección completa de reseñas abajo.
 if 'id="resenas"' not in raw or path.startswith('/guia'):return raw
 k='collin' if path=='/' and lang!='es' else RESENA.get(path,'alberto')
 name,text,rl=RESENAS[k]
 card='<!-- bt-i18n-review:start --><figure class="bt-top-review"><div><span class="bt-stars" role="img" aria-label="'+TEXT['5 de 5 estrellas'][lang]+'">★★★★★</span><a href="#resenas">'+TEXT['Reseña de Google'][lang]+'</a></div><blockquote lang="'+rl+'">'+esc.escape(text,quote=False)+'</blockquote><figcaption>'+name+'</figcaption></figure><!-- bt-i18n-review:end -->'
 if path=='/':a,b='</section>','</section>'+card
 elif path.startswith('/delfines-'):a='<section class="bt-inc"';b=card+a
 else:a,b='</h1>','</h1>'+card
 return raw.replace(a,b,1)
ROOTF=Path(__file__).resolve().parents[2]
def photos(raw,path):
 sizes=FOTOS.get('index' if path=='/' else path[1:],{})
 def one(m):
  t=re.sub(r'\s(?:srcset|sizes)="[^"]*"','',m[0])
  q=re.search(r'\ssrc="(/?)(assets/[^"]+)"',t)
  if not q or q[2] not in FOTOS.get('_',{}):return t
  full,small=FOTOS['_'][q[2]];vw,px=sizes.get(q[2],[100,800]);vw=min(vw,100)
  base=q[1]+'assets/m/'+re.sub(r'\.\w+$','',q[2][7:]).replace('/','_')
  srcset=', '.join([f'{base}-{w}.webp {w}w' for w in small]+[f'{base}-full.webp {min(full,1280)}w' if (ROOTF/(base.lstrip('/')+'-full.webp')).exists() else f'{q[1]}{q[2]} {full}w'])
  # Pantallas muy densas: con el 70 % de los puntos se ve igual y pesa la mitad.
  s=f'(max-width:760px) and (min-resolution:2.5dppx) {round(vw*.7)}vw, (max-width:760px) {vw}vw, {px}px'
  # La foto principal baja primero: las de más abajo ceden el paso.
  if 'loading="lazy"' in t and 'fetchpriority' not in t:t=t.replace('loading="lazy"','loading="lazy" fetchpriority="low"',1)
  return t.replace(q[0],q[0]+f' srcset="{srcset}" sizes="{s}"',1)
 return re.sub(r'<img\b[^>]*>',one,raw)
def alts(path):
 return ''.join(f'<link rel="alternate" hreflang="{l}" href="{url(path,l)}">' for l in LANGS)+f'<link rel="alternate" hreflang="x-default" href="{url(path,"es")}">'
def clean_source(raw):
 return re.sub(r'<!-- bt-i18n-(head|nav|review):start -->[\s\S]*?<!-- bt-i18n-\1:end -->','',raw)
ICONS='<link rel="icon" href="/favicon.ico?v=2" sizes="32x32"><link rel="icon" href="/icono.svg?v=2" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2">'
def head_block(path,lang):
 return '<!-- bt-i18n-head:start -->'+ICONS+(alts(path) if path!='/pago' else '')+'<link rel="stylesheet" href="/idiomas.css?v=2"><script defer src="/idiomas.js?v=3"></script><link rel="stylesheet" href="/botones.css?v=1"><script defer src="/botones.js?v=1"></script><!-- bt-i18n-head:end -->'
# FAQPage solo con preguntas visibles: sección .bt-faq de cada guía y excursión (.pq-faq en el parque) y página de preguntas frecuentes.
# Va en el mismo bloque que Article (@graph): growth-cycle exige Article en cada bloque de una guía.
def add_faq(raw,path):
 doc=html.document_fromstring(raw)
 scope='//article//h3' if path=='/guia-preguntas-frecuentes' else '//section[contains(@class,"bt-faq") or contains(@class,"pq-faq")]/h3'
 items=[]
 for h in doc.xpath(scope):
  a=h.getnext()
  if a is not None and a.tag=='p':items.append({'@type':'Question','name':h.text_content().strip(),'acceptedAnswer':{'@type':'Answer','text':a.text_content().strip()}})
 if not items:return raw
 def merge(m):
  data=json.loads(m[2]);nodes=[n for n in data.get('@graph',[data]) if n.get('@type')!='FAQPage']
  if not any(n.get('@type') in ('Article','TouristTrip') for n in nodes):return m[0]
  for n in nodes:n.pop('@context',None)
  return m[1]+json.dumps({'@context':'https://schema.org','@graph':[*nodes,{'@type':'FAQPage','mainEntity':items}]},ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+m[3]
 return re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)',merge,raw,flags=re.S)
# Google corta los títulos largos: en esos se quita la marca del final (la muestra él aparte).
# Las páginas en medición por la tarea de los martes no se tocan hasta que tengan resultado.
MARCA=' | Beditours'
EN_MEDICION={'/catamaran-privado-punta-cana','/lancha-privada','/samana','/buggy','/guia-mejor-epoca-para-ir-a-punta-cana'}
def titulo_corto(raw,path):
 if path in EN_MEDICION:return raw
 return re.sub(r'<title>(.*?)</title>',lambda m:'<title>'+m[1].removesuffix(MARCA)+'</title>' if len(esc.unescape(m[1]))>65 else m[0],raw,count=1,flags=re.S)
def add_chrome(raw,path,lang):
 raw=titulo_corto(raw,path)
 raw=photos(review(add_faq(raw,path),path,lang),path)
 raw=raw.replace('</head>',head_block(path,lang)+'</head>',1)
 block='<!-- bt-i18n-nav:start -->'+nav(path,lang)+'<!-- bt-i18n-nav:end -->'
 # Payment includes a header; if any future page has none, put the selector before main.
 return raw.replace('</header>',block+'</header>',1) if '</header>' in raw else raw.replace('<main',block+'<main',1)
# Translate only known display literals in JS, never identifiers, request keys or backend codes.
def local_script(src,lang,filename):
 # match exact quoted strings at once, avoiding cascading replacement or character escaping issues
 literals={}
 for k,v in DYN.items():
  if k in ('Idioma: ','Todos','Todas','Punta Cana','Bayahibe','Santo Domingo','Saona','PayPal','WhatsApp','de ','Snorkeling','República Dominicana'):continue
  for q in ("'",'"'):
   literals[q+k+q]=json.dumps(v[lang].replace('\\n','\n'),ensure_ascii=False)
 if literals:
  src=re.sub('|'.join(re.escape(k) for k in sorted(literals,key=len,reverse=True)),lambda m:literals[m[0]],src)
 # translate two controlled HTML fragments (calendar and phone country dialog)
 def fragment(m):
  prefix,content=m.group(1),m.group(2)
  doc=html.fragment_fromstring(content,create_parent='div')
  for e in doc.iter():
   if e.text and e.text.strip():
    key=e.text.strip()
    if key in TEXT:e.text=translate(e.text,lang)
   for k in ('aria-label','placeholder','title'):
    if k in e.attrib:e.set(k,tr_attr(e.get(k),lang,set()))
  if filename=='salidas.js':
   days=doc.xpath('.//div[@class="sal-labels"]/span')
   for e,value in zip(days,DAYS[lang]):e.text=value
  body=''.join(html.tostring(x,encoding='unicode') for x in doc)
  return prefix+json.dumps(body,ensure_ascii=False)+';'
 src=re.sub(r"((?:dlg|dialog)\.innerHTML\s*=\s*)'([^\n]*)';",fragment,src)
 if filename=='salidas.js':
  src=src.replace("new Intl.DateTimeFormat('es-DO',","new Intl.DateTimeFormat("+json.dumps(lang)+",")
 if filename=='telefono.js':
  src=src.replace("let en;","let en, localizedNames;\n  try { localizedNames = new Intl.DisplayNames(["+json.dumps(lang)+"],{type:'region'}); } catch {}")
  src=src.replace("name:plans[iso][1]","name:localizedNames?.of(iso)||plans[iso][1]")
  src=src.replace("plans[iso][1],iso,en?.of(iso),aliases[iso]","plans[iso][1],localizedNames?.of(iso),iso,en?.of(iso),aliases[iso]")
  src=src.replace("const [code, name] = plans[selected];","const [code, originalName] = plans[selected];const name=localizedNames?.of(selected)||originalName;")
  src=src.replace("const name = plans[selected][1];","const name = localizedNames?.of(selected)||plans[selected][1];")
  src=src.replace("result ? plans[result.iso][1] +","result ? (localizedNames?.of(result.iso)||plans[result.iso][1]) +")
  src=src.replace("localeCompare(b.name,'es')","localeCompare(b.name,"+json.dumps(lang)+")")
 if lang=='en':
  # 02/01/2027 se lee al revés en Estados Unidos: en inglés, el mes en letras.
  src=re.sub(r'''([\w.]+)\.split\((['"])-\2\)\.reverse\(\)\.join\((['"])/\3\)''',r"new Date(\1+'T12:00').toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'})",src)
 if filename=='medicion.js':
  # DB's analytics keeps original route identifiers; actual website language is captured separately.
  src=src.replace("location.pathname.replace(/\\.html$/,'')","location.pathname.replace(/^\\/(en|fr|pt|it|de)(?=\\/|$)/,'').replace(/\\.html$/,'')")
  src=src.replace("navigator.language.toLowerCase().slice(0,2)","document.documentElement.lang.toLowerCase().slice(0,2)")
 if filename in ('pago.js','reservar.js') or filename.endswith('.html'):
  # Only literal local payment URLs; keep third-party callback behavior, tokens, and payment method unchanged.
  for prefix in ('"/pago',"'/pago",'"https://beditours.com/pago',"'https://beditours.com/pago"):
   src=src.replace(prefix,prefix.replace('/pago','/'+lang+'/pago'))
 return src
def schema(x,lang,path,title,desc,role=None):
 if isinstance(x,list):return [schema(v,lang,path,title,desc) for v in x]
 if isinstance(x,dict):
  ru=x.get('@type')
  out={}
  for k,v in x.items():
   if k=='inLanguage':out[k]=lang
   elif k=='@id' and isinstance(v,str) and (v.endswith('#organization') or v.endswith('#website')):out[k]=v
   elif k=='url' and ru in ('TravelAgency','Organization','WebSite'):out[k]=v
   elif k in ('url','@id','mainEntityOfPage') and isinstance(v,str) and v.startswith(SITE) and not v.startswith(SITE+'/assets/'):
    out[k]=local_href(v,lang)
   elif k in ('description',) and isinstance(v,str):out[k]=translate(v,lang) if v.strip() in TEXT else desc
   elif k in ('name','headline','text','alternateName') and isinstance(v,str):
    out[k]=translate(v,lang) if v.strip() in TEXT or v.strip() in KEEP else title.split('|')[0].strip() if ru in ('TouristTrip','WebPage','Article','Product') else v
   else:out[k]=schema(v,lang,path,title,desc)
  return out
 return x
def build_page(raw,path,lang):
 original=html.document_fromstring(raw)
 doc=html.document_fromstring(raw)
 doc.set('lang',lang)
 # preserve real select values: existing JS and API expect canonical Spanish origin identifiers.
 for e in doc.xpath('//option[not(@value)]'):e.set('value',e.text_content().strip())
 for e in doc.xpath('//select[@name="notice_lang"]/option'):
  if e.get('value')==lang:e.set('selected','selected')
  else:e.attrib.pop('selected',None)
 missing=set()
 for e in doc.iter():
  if not isinstance(e.tag,str):continue
  skip=e.tag in ('script','style','svg') or any(p.tag in ('script','style','svg') for p in e.iterancestors())
  if not skip:
   e.text=translate(e.text,lang,missing)
   e.tail=translate(e.tail,lang,missing)
  # Attributes with accessible/caption text
  for attr in ('aria-label','placeholder','alt','title'):
   if attr in e.attrib:
    k=e.get(attr)
    if k not in TEXT and k.startswith('Ver foto completa: ') and k[19:] in TEXT:pass
    e.set(attr,tr_attr(k,lang,missing))
  if e.tag=='meta':
   k=e.get('name') or e.get('property')
   if k in ('description','og:title','og:description','twitter:title','twitter:description'):e.set('content',translate(e.get('content'),lang,missing))
   elif k=='og:locale':e.set('content',{'en':'en_US','fr':'fr_FR','pt':'pt_BR','it':'it_IT','de':'de_DE'}[lang])
   elif k=='og:url':e.set('content',url(path,lang))
  if e.tag=='link' and e.get('rel')=='canonical':e.set('href',url(path,lang))
  elif e.tag=='a' and e.get('href'):e.set('href',whatsapp(e.get('href'),lang,missing) if e.get('href').startswith('https://wa.me/') and '?text=' in e.get('href') else local_href(e.get('href'),lang))
  if e.tag=='input' and e.get('data-name'):e.set('data-name',activity(e.get('data-name'),lang,missing))
  for a in ('src','poster','href'):
   if e.get(a,'').startswith('assets/'):e.set(a,'/'+e.get(a))
  if e.tag=='script':
   src=e.get('src')
   if src:
    f=urlsplit(src).path.lstrip('/')
    if f in SCRIPTS:e.set('src','/assets/i18n/'+lang+'/'+f+('?' + urlsplit(src).query if urlsplit(src).query else ''))
   elif e.get('type')!='application/ld+json':
    e.text=local_script(e.text or '',lang,PATHS[path].name)
 title=doc.xpath('//title')[0].text
 desc=doc.xpath('//meta[@name="description"]/@content')
 desc=desc[0] if desc else title
 for e in doc.xpath('//script[@type="application/ld+json"]'):
  e.text=json.dumps(schema(json.loads(e.text),lang,path,title,desc),ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
 out=html.tostring(doc,encoding='unicode',method='html',doctype='<!doctype html>')
 return add_chrome(out,path,lang),missing
# Bloques que solo van en la página en español (p. ej. un video narrado en español).
def sin_solo_es(raw):return re.sub(r'<!-- bt-solo-es:start -->[\s\S]*?<!-- bt-solo-es:end -->','',raw)
# Videos explicativos narrados en otros idiomas: el bloque es el de la página en español, con el video y los textos de videos.json.
VIDEOS=json.loads((ROOT/'scripts/i18n/videos.json').read_text())
def con_video(out,raw,path,lang):
 v=VIDEOS['paginas'].get(path.strip('/'),{}).get(lang)
 if not v or not v['id']:return out
 b=re.search(r'<!-- bt-solo-es:start -->([\s\S]*?)<!-- bt-solo-es:end -->',raw)
 if not b:return out # entra solo en cuanto la página en español tenga su video
 b=b[1];T={**VIDEOS['textos'][lang],**v.get('textos',{})};j=json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>',b)[1]);lugar=v['lugar'];q=lambda s:esc.escape(s.replace('{lugar}',lugar))
 j.update(name=T['nombre'].replace('{lugar}',lugar),description=T['cuenta'].replace('{lugar}',lugar),thumbnailUrl=SITE+'/'+v['portada'],uploadDate=v['subido'],duration=v['dura'],embedUrl='https://www.youtube-nocookie.com/embed/'+v['id'],inLanguage=lang)
 viejo=re.search(r'watch\?v=([\w-]+)',b)[1]
 for patron,nuevo in ((r'(<h2 id="bt-video-t">)[^<]*',q(T['titulo'])),(r'(</h2><p>)[^<]*',q(T['bajada'])),(r'(id="bt-video" [^>]*aria-label=")[^"]*',q(T['reproducir'])),(r'(<img src=")[^"]*','/'+v['portada']),(r'(<img [^>]*alt=")[^"]*',q(T['alt'])),(r"(f\.title=')[^']*",T['nombre'].replace('{lugar}',lugar).replace("'","\\'")),(r'(&hl=)\w+',lang),(r'(<script type="application/ld\+json">).*?(?=</script>)',json.dumps(j,ensure_ascii=False,separators=(',',':')))):
  b,n=re.subn(patron,lambda m:m[1]+nuevo,b);assert n==1,(path,lang,patron)
 # La portada es otra: fuera las versiones pequeñas de la española.
 b=re.sub(r'<img [^>]*>',lambda m:re.sub(r'\s(?:srcset|sizes)="[^"]*"','',m[0]),b)
 b=b.replace(viejo,v['id']);
 if path.startswith('/delfines-'): # sin galería: va como en español, antes de «Qué harás con los delfines»
  k=out.index('</ul><h2>',out.index('<section class="story">'))+5;return out[:k]+b+out[k:]
 g=re.findall(r'<section(?: class="[\w-]*gallery"[^>]*| aria-labelledby="jet-gallery-title")>',out);assert len(g)==1,path;k=g[0]
 return out.replace(k,b+k)
def diseno():
 # Toda página nueva (guía de la cola, excursión o salida) toma sola el diseño y sus figuritas.
 quita=re.search(r'<script>document\.documentElement\.classList\.add\("d"\)</script>.*?<script defer src="/diseno\.js\?v=\d+"[^>]*></script>|<link rel="stylesheet" href="/diseno\.css\?v=\d+">.*?<script defer src="/diseno\.js\?v=\d+"[^>]*></script>',(ROOT/'index.html').read_text(),re.S)
 if not quita:return
 for p in PAGES:
  t=p.read_text()
  if p.stem!='pago' and 'diseno.js' not in t and '<main' in t:p.write_text(t.replace('</head>',quita[0]+'</head>',1))
 import subprocess
 subprocess.run([sys.executable,str(ROOT/'scripts/figuras.py')],check=True,stdout=subprocess.DEVNULL)
def main():
 diseno()
 all_missing={}
 for path,p in PATHS.items():
  raw=clean_source(p.read_text())
  p.write_text(add_chrome(raw,path,'es'))
  for lang in LANGS[1:]:
   new,missing=build_page(sin_solo_es(raw),path,lang)
   new=con_video(new,raw,path,lang)
   out=ROOT/lang/p.name;out.parent.mkdir(exist_ok=True)
   out.write_text(new)
   for key in missing:all_missing.setdefault(key,set()).add(p.name)
 for lang in LANGS[1:]:
  dst=ROOT/'assets'/'i18n'/lang;dst.mkdir(parents=True,exist_ok=True)
  for filename in SCRIPTS:(dst/filename).write_text(local_script((ROOT/filename).read_text(),lang,filename))
 # Canonical URL inventory including alternatives, excluding private payment and administration pages.
 ns='http://www.sitemaps.org/schemas/sitemap/0.9';xhtml='http://www.w3.org/1999/xhtml'
 XML.register_namespace('xhtml',xhtml)
 root=XML.Element('urlset',xmlns=ns)
 for path in sorted(PUBLIC):
  for lang in LANGS:
   element=XML.SubElement(root,'url');XML.SubElement(element,'loc').text=url(path,lang)
   for alt in LANGS:XML.SubElement(element,'{'+xhtml+'}link',rel='alternate',hreflang=alt,href=url(path,alt))
   XML.SubElement(element,'{'+xhtml+'}link',rel='alternate',hreflang='x-default',href=url(path,'es'))
 XML.indent(root);(ROOT/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n'+XML.tostring(root,encoding='unicode')+'\n')
 # Duplicate payment privacy headers without altering administrative policy.
 p=ROOT/'_headers';h=p.read_text().split('# bt-i18n-payment:start')[0].rstrip()
 pay=h[h.index('/pago\n'):]
 h+='\n# bt-i18n-payment:start\n'+''.join(pay.replace('/pago','/'+l+'/pago')+'\n' for l in LANGS[1:])+'# bt-i18n-payment:end\n'
 p.write_text(h)
 sys.path.insert(0,str(ROOT/'scripts/seo'));import excursiones
 nuevas=excursiones.actualizar()
 if nuevas:print('Excursiones nuevas en el SEO:',', '.join(x['page'] for x in nuevas))
 print(f'{len(PUBLIC)*len(LANGS)} public pages, {len(LANGS)} private payment routes, localized booking scripts.')
 print('Untranslated nonempty strings requiring review:',len(all_missing))
 for k,v in sorted(all_missing.items()):print(repr(k),','.join(sorted(v)))
if __name__=='__main__':main()
