#!/usr/bin/env python3
"""Une cada texto de las fichas en español con su figurita (figuras.svg) mediante data-f, y el tipo de cada lista con data-t.
Se puede repetir sin miedo: solo escribe lo que falta o cambió. Después: python3 scripts/i18n/build.py. Con --falta lista lo que quedó sin figurita."""
import re,sys,html
from pathlib import Path
from bs4 import BeautifulSoup
R=Path(__file__).resolve().parent.parent
FIG=set(re.findall(r'symbol id="(\w+)"',(R/'figuras.svg').read_text()))
# La primera regla que coincide manda.
REGLAS=[(re.compile(a,re.I),f) for a,f in [
 (r'^¿?a qu[eé] hora','reloj'),(r'^efectivo (paga|$)','billete'),(r'^tarjeta','tarjeta'),(r'^paypal','cartera'),
 (r'experiencia de noche','luna'),(r'^(primer|segundo|tercer) turno|^por la mañana','reloj'),
 (r'^us\$|: us\$|no pagan\.$','billete'),(r'^salimos','calendario'),(r'^embarcamos','muelle'),(r'^embarque en bayah','faro'),
 (r'no hay m[ií]nimo|menos de 6|hacen falta','grupo'),(r'c[oó]mo llego|^traslado|^rec[oó]geme','bus'),
 (r'bebidas en el','vaso'),(r'^\+ catamar','cat'),(r'^animaci[oó]n y','nota'),(r'entrada al parque','boleto'),
 (r'^adultos','adulto'),(r'^hay que saber nadar','nadar'),(r'cami[oó]n','camion'),(r'^frutas','fruta'),(r'full access\?|hacer en el parque','guia'),
 (r'^(con )?avistamiento de ballenas|ballena','ballena'),(r'embaraz','embarazo'),(r'vegetarian|comida','plato'),
 (r'condici[oó]n de salud|movilidad reducida','corazon'),(r'llueve|mal tiempo','lluvia'),
 (r'c[oó]digo de reserva','codigo'),(r'edad m[ií]nima para conducir|licencia|para conducir','licencia'),
 (r'peso m[aá]ximo','peso'),(r'estatura|mide menos|miden 1 metro','altura'),
 (r'precio normal|m[ií]nimo 15|personas por grupo|^\d+ a \d+ personas|cu[aá]nt[ao]s (personas )?va|tama[nñ]o de tu grupo|personas caben|para una pareja|dos personas|precio del buggy','grupo'),
 (r'menores|ni[nñ]os|edad|beb[eé]s','nino'),(r'^adultos','adulto'),(r'^de 0 a 3','bebe'),(r'^de 4 a 8','nino'),
 (r'se suman us|taxi|transporte|recog|vuelta a tu hotel|regreso a(l| tu) hotel|regreso a (santo domingo|punta cana|bayah)','bus'),
 (r'dinero|cu[aá]ndo se paga|reserva y se paga|quieres pagar|se paga|^pago|^efectivo','billete'),
 (r'^tarjeta','tarjeta'),(r'^paypal','cartera'),
 (r'confirma al momento|turno no est','calendario'),
 (r'polaris de noche','luna'),(r'sacred river de noche','rio'),
 (r'full access con buggy|solo buggy|^\+ buggy','buggy'),(r'full access con polaris|solo polaris|^\+ polaris','buggy'),
 (r'zip ?line','zip'),(r'caballo|rancho y camino','caballo'),(r'sacred river|jungle river','rio'),
 (r'buggy|polaris|elige tu unidad','buggy'),(r'jet ski','jet'),
 (r'cañitas|muelle|embarque|cayo de los p','muelle'),
 (r'catuano y manglares|manglar','arbol'),(r'snorkel|arrecife','snorkel'),
 (r'santuario de tortugas|mano juan','tortuga'),
 (r'cena|almuerzo y|almuerzo','plato'),(r'bebidas en el','vaso'),
 (r'c[oó]cteles|barra libre|bebidas','copa'),(r'vino','vino'),(r'aperitivos','plato'),(r'fiesta','fiesta'),
 (r'm[uú]sica|animaci[oó]n','nota'),
 (r'foto','camara'),(r'casillero','casillero'),(r'consumos|recuerdos','regalo'),
 (r'traje de baño|^¿?qu[eé] llevo al (jet|cat)','traje'),(r'protector solar','sol'),(r'sombreros?','sombrero'),
 (r'ropa','ropa'),(r'calzado','zapato'),(r'bolsa|bolsos|qu[eé] llev|no llevar','bolsa'),(r'tel[eé]fonos','celular'),(r'chanclas','chancla'),
 (r'laberinto$','laberinto'),(r'pueblo dominicano|casitas|rancho|casas hist','casa'),
 (r'cenote','cenote'),(r'cascada|salto el lim','cascada'),
 (r'saber nadar|no s[eé] nadar|en el agua|vientre|empuje','nadar'),(r'delf[ií]n|programas?|señas|saltan|funtastic|explorer|royal','delfin'),
 (r'sale solo|hora|turno|¿cu[aá]nto dura','reloj'),
 (r'qu[eé] d[ií]a|cu[aá]ndo vienes|cu[aá]ndo es la temporada','calendario'),(r'tus datos','datos'),
 (r'te hospedas','hotel'),(r'llegas al|quieres llegar|directo','bus'),
 (r'recorrido|regreso por la costa|navegaci|catamar','cat'),
 (r'playa|piscina natural|isla|canto de la|cayo|costa','estrella'),
 (r'tres ojos','cenote'),(r'catedral|hospital','iglesia'),(r'malec[oó]n','palmera'),
 (r'seguridad|equipo|protocolos','casco'),(r'snack','galleta'),(r'gu[ií]a','guia'),(r'entrada','boleto'),
 (r'desde punta cana|^punta cana','palmera'),(r'desde bayah|^bayah','faro'),(r'santo domingo|faro|palacio|pante[oó]n|parque col|plaza|alc[aá]zar|damas|zona colonial','monumento'),
 (r'por mi cuenta','guia'),(r'acompañante','adulto'),(r'actividades|paquete|combo|experiencia|combinar|actividad|visita|desde d[oó]nde','guia'),
 (r'privad','lancha'),(r'incluid|incluy','escudo'),(r'cancel','escudo')]]
def cual(t):
 t=re.sub(r'^[\d.\s✓✔]+(?=[^\d\s])','',t) if not re.match(r'\d+ (a|min|delf)',t) else t
 return next((f for r,f in REGLAS if r.search(t)),None)
def limpio(e):return re.sub(r'\s+',' ',html.unescape(re.sub(r'<svg.*?</svg>|<[^>]+>',' ',e,flags=re.S))).strip()
falta={}
def pon(tag,t,donde):
 """Añade o corrige data-f en la etiqueta de apertura."""
 f=cual(t);tag=re.sub(r' data-f="[^"]*"','',tag)
 if not f:falta.setdefault(t[:90],donde);return tag
 assert f in FIG,f
 return tag[:-1]+f' data-f="{f}">'
def ficha(p):
 s=o=p.read_text()
 def tipo(m):
  t=limpio(m[2]);k='si' if re.match(r'(La excursión incluye|¿Qué (está incluido|incluye))',t) else 'no' if re.match('No incluye|Qué no llevar',t) else 'ojo' if re.match('Condiciones|Quién puede',t) else ''
  return m[0] if not k or 'data-t=' in m[1] else f'<h2{m[1]} data-t="{k}">{m[2]}</h2>'
 s=re.sub(r'<h2([^>]*)>(.*?)</h2>',tipo,s,flags=re.S)
 s=re.sub(r'<h2([^>]*)>(¿?Qué llevar\??)</h2>',lambda m:m[0] if 'data-f=' in m[1] else f'<h2{m[1]} data-f="bolsa">{m[2]}</h2>',s)
 # Pasos del itinerario y de Full Access, títulos de cada paso de la reserva y preguntas.
 def h3(m):return pon(m[1],limpio(m[2]),p.name)+m[2]+'</h3>'
 s=re.sub(r'(<h3[^>]*>)((?:(?!</h3>).)*)</h3>',lambda m:m[0] if re.search('resena|buggy-unit|success|sandbox|receipt',m[1]) or 'registrada' in m[2] or 'Falta pagar' in m[2] or 'Solicitud' in m[2] or 'Disponibilidad' in m[2] else h3(m),s,flags=re.S)
 # Opciones de la reserva.
 for c in ('pq-op','quote-row','tier-item','payment-choice','line','bf-opt'):
  s=re.sub(r'(<(label|div)\b[^>]*class="(?:[^"]* )?'+c+r'(?: [^"]*)?"[^>]*>)(.*?)(?=</\2>)',lambda m:m[0] if 'sandbox' in m[1] or limpio(m[3]) in('No','Sí') else pon(m[1],limpio(m[3]),p.name+' '+c)+m[3],s,flags=re.S)
 # Listas con tipo, qué llevar y programas de delfines: solo li sin h3.
 def lista(m):
  a=m[0]
  if '<h3' in a or 'bt-inc' in s[max(0,m.start()-160):m.start()]:return a
  return re.sub(r'(<li[^>]*>)(.*?)(?=</li>)',lambda x:pon(x[1],limpio(x[2]),p.name+' li')+x[2],a,flags=re.S)
 i=s.find('<main');j=s.find('id="resenas"') if 'id="resenas"' in s else len(s)
 cuerpo=s[i:j];partes=[]
 def lista2(m):
  antes=cuerpo[max(0,m.start()-260):m.start()]
  if '<h3' in m[0] or 'bt-inc"' in antes or 'photo-credits' in antes or 'bt-includes' in antes.rsplit('<section',1)[-1] and False:return m[0]
  return re.sub(r'(<li[^>]*>)(.*?)(?=</li>)',lambda x:pon(x[1],limpio(x[2]),p.name+' li')+x[2],m[0],flags=re.S)
 cuerpo=re.sub(r'<ul[^>]*>(?:(?!<ul).)*?</ul>',lista2,cuerpo,flags=re.S);s=s[:i]+cuerpo+s[j:]
 if s!=o:p.write_text(s);return 1
 return 0
# Una tarjeta nueva que no esté en TARJETA: sus figuritas del inicio salen de lo que dice «Todo esto está incluido» en su ficha.
EMOJI={'🚐':'bus','⛵':'cat','🏝':'estrella','🏖':'estrella','🍽':'plato','🥤':'vaso','🍹':'copa','🍷':'vino','🧭':'guia','🤿':'snorkel','🐢':'tortuga','🎟':'boleto','☕':'cafe','🚤':'lancha','🛻':'camion','🐴':'caballo','🏁':'buggy','⛑':'casco','💧':'cenote','🏊':'cascada','🐬':'delfin','🦜':'ave','🦭':'foca','🍪':'galleta','🪂':'zip','🎶':'nota','🎉':'fiesta'}
PROPIA={'jet-ski':['jet'],'buggy-vip':['buggy'],'polaris-punta':['buggy'],'zip-line':['zip'],'paseo-a':['caballo'],'sacred-river-punta':['rio'],'polaris-de':['buggy','luna'],'sacred-river-de':['rio','luna']}
# Lo esencial de cada tarjeta, con una palabra que se lee debajo. Cuatro como máximo; el detalle completo está en la ficha.
TARJETA={
 '/isla-saona':'bus:Transporte | cat:En barco | plato:Almuerzo | vaso:Bebidas',
 '/saona-vip-4-playas':'bus:Transporte | snorkel:Snorkel | tortuga:Mano Juan | plato:Almuerzo',
 '/isla-catalina':'bus:Transporte | lancha:En barco | snorkel:Snorkel | plato:Almuerzo',
 '/santo-domingo':'bus:Transporte | boleto:Entradas | plato:Almuerzo',
 '/samana':'bus:Transporte | lancha:En barco | caballo:A caballo | plato:Almuerzo',
 '/buggy':'bus:Transporte | buggy:Buggy | estrella:Playa | cenote:Cenote',
 '/delfines-funtastic-punta-cana':'bus:Transporte | delfin:Delfines | ave:Aves | foca:Foca',
 '/jet-ski-punta-cana':'jet:Jet ski | bus:Transporte | galleta:Snack | guia:Guías',
 '/bavaro-adventure-park-punta-cana':'buggy:Buggy o Polaris | zip:Zip line | caballo:Caballo | rio:Río',
 '/buggy-vip-punta-cana':'buggy:Buggy | bus:Transporte | cenote:Cenote | plato:Almuerzo',
 '/polaris-punta-cana':'buggy:Polaris | bus:Transporte | cenote:Cenote | plato:Almuerzo',
 '/zip-line-punta-cana':'zip:6 líneas | bus:Transporte | cenote:Cenote | plato:Almuerzo',
 '/paseo-a-caballo-punta-cana':'caballo:Caballo | bus:Transporte | cenote:Cenote | plato:Almuerzo',
 '/sacred-river-punta-cana':'rio:Río | bus:Transporte | cenote:Cenote | plato:Almuerzo',
 '/polaris-de-noche-punta-cana':'buggy:Polaris | bus:Transporte | plato:Cena | copa:Barra libre',
 '/sacred-river-de-noche-punta-cana':'rio:Río | bus:Transporte | plato:Cena | copa:Barra libre',
 '/catamaran-privado-punta-cana':'bus:Transporte | snorkel:Snorkel | copa:Barra libre | nota:Música',
 '/lancha-privada':'bus:Transporte | guia:Guía | plato:Almuerzo | copa:Bebidas',
 '/barco-privado':'bus:Transporte | guia:Guía | plato:Almuerzo | copa:Bebidas',
}
def inicio():
 p=R/'index.html';s=o=p.read_text();s=re.sub(r'<ul class="d-figs">.*?</ul>','',s,flags=re.S)
 def tarjeta(m):
  c=m[0];hs=re.findall(r'href="(/[^"]+)"',c)
  if not hs or 'data-category' not in c:return c
  corta=next((TARJETA[x] for x in hs if x in TARJETA),None)
  if corta:
   L=[x.split(':') for x in corta.split(' | ')];assert len(L)<=4
   return c.replace('<div class="tour-price">','<ul class="d-figs">'+''.join(f'<li data-f="{k}">{html.escape(w)}</li>' for k,w in L)+'</ul><div class="tour-price">',1)
  h=next((x for x in hs if 'delfines-punta-cana' in x),hs[0]);f=BeautifulSoup((R/(h.strip('/')+'.html')).read_text(),'html.parser');L=[]
  for li in f.select('.bt-inc li'):
   e,t=[x.get_text() for x in li.find_all('span')[:2]];k=next((v for q,v in EMOJI.items() if e.startswith(q)),None)
   if k:L.append((k,t))
   else:falta[e+' '+t]='tarjeta '+h
  if not L:L=[('lancha','')]+[(x['data-f'],x.get_text()) for x in f.select('.bt-includes li[data-f]') if x['data-f'] in('bus','guia','estrella','snorkel','plato','copa')]
  vistos=set();L=[x for x in L if not(x[0] in vistos or vistos.add(x[0]))]
  L=[(a,'') for a in next((v for q,v in PROPIA.items() if h.startswith('/'+q)),[])]+L
  u='<ul class="d-figs">'+''.join(f'<li data-f="{k}">{html.escape(t,quote=False)}</li>' if t else f'<li data-f="{k}" aria-hidden="true"></li>' for k,t in L[:7])+'</ul>'
  return c.replace('<div class="tour-price">',u+'<div class="tour-price">',1)
 s=re.sub(r'<article[^>]*class="tour".*?</article>',tarjeta,s,flags=re.S)
 if s!=o:p.write_text(s)
PREG=[(r'con tarjeta','tarjeta'),(r'cu[aá]nto (cuesta|vale|sale)|pagar|m[aá]s barat|precio','billete'),(r'un domingo|diciembre|cu[aá]ntos d[ií]as|c[oó]mo reservo|qu[eé] mes|cu[aá]ndo','calendario'),(r'coche|carro','bus')]
def guia(p):
 """Guías: figurita en cada pregunta y, si todos los puntos de una lista la tienen, también en la lista."""
 s=o=p.read_text();i=s.find('<article');j=s.find('</article>',i);c=s[i:j]
 def h3(m):
  t=limpio(m[2]);f=next((v for r,v in PREG if re.search(r,t,re.I)),None) or cual(t) or 'pregunta';return re.sub(r' data-f="[^"]*"','',m[1])[:-1]+f' data-f="{f}">'+m[2]+'</h3>'
 c=re.sub(r'(<h3[^>]*>)((?:(?!</h3>).)*)</h3>',h3,c,flags=re.S)
 def lista(m):
  L=re.findall(r'<li[^>]*>(.*?)</li>',m[0],flags=re.S);b=[re.search(r'<(?:b|strong)>(.*?)</(?:b|strong)>',x) for x in L]
  F=[cual(limpio(y[1])) if y else None or cual(limpio(x)) for x,y in zip(L,b)]
  if 'bt-resumen' in c[max(0,m.start()-120):m.start()] or not all(F):return re.sub(r'(<li[^>]*?) data-f="[^"]*"',r'\1',m[0])
  k=iter(F);return re.sub(r'<li[^>]*>',lambda x:re.sub(r' data-f="[^"]*"','',x[0])[:-1]+f' data-f="{next(k)}">',m[0])
 c=re.sub(r'<ul[^>]*>(?:(?!<ul).)*?</ul>',lista,c,flags=re.S)
 s=s[:i]+c+s[j:]
 if s!=o:p.write_text(s);return 1
 return 0
g=sum(guia(p) for p in sorted(R.glob('guia-*.html')))
n=sum(ficha(p) for p in sorted(R.glob('*.html')) if p.name!='index.html' and not p.name.startswith('guia') and 'diseno.js' in p.read_text() and re.search('id="(saona|reserva)"',p.read_text()))
inicio();print(g,'guías y',n,'fichas con cambios;',len(falta),'textos sin figurita')
if '--falta' in sys.argv:
 for t,d in falta.items():print(' ·',t,'|',d)
