"""Lista de videos: excursiones.json, guias.json (un resumen de cada guía) y las preguntas frecuentes publicadas en la web (así los datos siempre son los de la página)."""
import json,re,html,random,sys,unicodedata
from pathlib import Path
aqui=Path(__file__).resolve().parent;web=aqui.parent.parent
TEMAS=[ # (patrón sobre la pregunta en español, escena de la respuesta, ruta, tour, chip es, chip en)
 (r'delf|programa|turno|sab(er|es) nadar\?$','delfin','/delfines-punta-cana','Delfines en Punta Cana','Nado con delfines','Dolphin swim'),
 (r'fuera de la temporada','cascada','/samana','Samaná','Samaná','Samaná'),
 (r'ballena','ballena','/samana','Samaná','Samaná','Samaná'),
 (r'ropa llevo al buggy','maleta','/buggy','Buggy','Buggy','Buggy'),
 (r'llevo a Saona','maleta','/isla-saona','Isla Saona','Isla Saona','Saona Island'),
 (r'buggy|ATV','buggy','/buggy','Buggy','Buggy','Buggy'),
 (r'viaje por carretera a Samaná|sale y se regresa de Samaná','camino','/samana','Samaná','Samaná','Samaná'),
 (r'Samaná|El Limón','cascada','/samana','Samaná','Samaná','Samaná'),
 (r'Santo Domingo','ciudad','/santo-domingo','Santo Domingo','Santo Domingo','Santo Domingo'),
 (r'snorkeling','arrecife','/isla-catalina','Isla Catalina','Isla Catalina','Catalina Island'),
 (r'Catalina','playa','/isla-catalina','Isla Catalina','Isla Catalina','Catalina Island'),
 (r'VIP','arrecife','/saona-vip-4-playas','Saona Vip 4 playas','Saona VIP','Saona VIP'),
 (r'barco privado','lancha','/barco-privado','Barco privado','Barco privado','Private boat'),
 (r'privad|para el grupo','lancha','/lancha-privada','Lancha privada','Excursión privada','Private excursion'),
 (r'Punta Cana a Bayahíbe|desde Punta Cana','camino','/isla-saona','Isla Saona','Isla Saona','Saona Island'),
 (r'regresa de Isla Saona','regreso','/isla-saona','Isla Saona','Isla Saona','Saona Island'),
 (r'Saona','catamaran','/isla-saona','Isla Saona','Isla Saona','Saona Island'),
 (r'recog|hospedo','hotel','/','General','Recogida en tu hotel','Hotel pickup'),
 (r'días no hay|llueve|cancelar','calendario','/','General','Antes de reservar','Before you book'),
 (r'reservo|efectivo|tarjeta|pagan','pago','/','General','Reservas y pagos','Booking and payment'),
 (r'.','playa','/','General','Antes de viajar','Before you travel')]
TAGS={'General':'#PuntaCana #ConsejosDeViaje #RepublicaDominicana'}
def texto(s):return re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>','',s))).strip()
def preguntas(l):
 s=(web/('en/' if l=='en' else '')/'guia-preguntas-frecuentes.html').read_text()
 return [(texto(a),texto(b)) for a,b in re.findall(r'<h3[^>]*>(.*?)</h3>\s*<p>(.*?)</p>',s,re.S)]
PRECIO=re.compile(r'US\$|RD\$|\$\s*\d|\d\s*(?:d[oó]lares|dollars|pesos|USD|DOP)\b',re.I)
def sin_precios(q,a):
 """Los videos no dicen precios (propietario, 27-dic-2026). Quita las frases con un importe; None si la pregunta es sobre el precio."""
 if PRECIO.search(q) or re.search(r'cu[aá]nto cuesta|precio|how much|price',q,re.I):return None
 return ' '.join(f for f in re.split(r'(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡0-9])',a) if not PRECIO.search(f))
def con_precio(g):
 return bool(PRECIO.search(' '.join([g['titulo'],g['caption'],*(str(v) for e in g['escenas'] for v in e.values())])))
def trozos(s,m=150):
 """Frases completas; junta las cortas y parte las largas en un punto y coma o en una coma."""
 fr=re.split(r'(?<=[.!?;])\s+(?=[A-ZÁÉÍÓÚÑ¿¡0-9])',s.replace('p. m.','p.m.').replace('a. m.','a.m.'));r=[]
 for f in fr:
  while len(f)>m+45:
   k=max(f.rfind(q,40,m) for q in ('; ',', ',': '))
   if k<0:break
   r.append(f[:k+1]);f=f[k+2:]
  if r and len(r[-1])+len(f)<m*.62 and r[-1][-1] in '.!?':r[-1]+=' '+f
  else:r.append(f)
 return [f.rstrip(';,') for f in r]
def todos(cola=False):
 """{clave: guion}. Clave estable para el historial."""
 G={};E=json.loads((aqui/'excursiones.json').read_text());faq={l:preguntas(l) for l in ('es','en')}
 plano={l:' '.join(a+' '+b for a,b in faq[l]) for l in faq}
 for k,v in E.items():
  if k=='_':continue
  for l in ('es','en'):
   g=v[l]
   ficha=web/('en/' if l=='en' else '')/(v['ruta'].strip('/')+'.html')
   datos=plano[l]+(' '+texto(re.sub(r'<(script|style)\b.*?</\1>',' ',ficha.read_text(),flags=re.S)) if ficha.exists() else '')
   if any(d not in datos for d in g['verifica']) or l=='en' and k+'-es' not in G:continue
   n=0;esc=[]
   for e in g['escenas']:
    e=dict(e)
    if e['escena'] not in ('inicio','cierre'):n+=1;e['n']=n
    esc.append(e)
   G[f'{k}-{l}']=dict(tipo='excursion',idioma=l,tour=v['tour'],ruta=v['ruta'],titulo=g['escenas'][0]['titulo'],caption=g['caption'],tags=v['tags'],escenas=esc)
 # Un video por guía publicada, con lo que se investigó para escribirla.
 L=[(k,v,web/(k+'.html')) for k,v in json.loads((aqui/'guias.json').read_text()).items() if k!='_']
 # cola=True: también las guías que esperan su día (para probarlas antes).
 if cola:L+=[(f.stem,json.loads(f.read_text())['video'],f.with_suffix('.html')) for f in sorted((web/'scripts/guias/cola').glob('*.json')) if 'video' in json.loads(f.read_text())]
 for k,v,pag in L:
  if not pag.exists():continue
  dice=texto(re.sub(r'<(script|style)\b.*?</\1>',' ',pag.read_text(),flags=re.S))
  if any(d not in dice for l in ('es','en') for d in v[l]['verifica']):continue
  for l in ('es','en'):
   g=v[l];n=0;esc=[]
   for e in g['escenas']:
    e=dict(e)
    if e['escena']!='inicio':n+=1;e['n']=n
    esc.append(e)
   esc.append(dict(escena='cierre',titulo='¿Quieres saber más?' if l=='es' else 'Want to know more?',precio='Lee la guía' if l=='es' else 'Read the guide',voz='La guía completa está en Beditours.com. Si tienes dudas, escríbenos por WhatsApp.' if l=='es' else 'The full guide is at Beditours.com. If you have questions, message us on WhatsApp.'))
   G['g-'+k.removeprefix('guia-')[:70]+'-'+l]=dict(tipo='guia',idioma=l,tour=v['tour'],ruta=v['ruta'],titulo=g['escenas'][0]['titulo'],caption=g['caption']+('\n📖 Guía completa: beditours.com/' if l=='es' else '\n📖 Full guide: beditours.com/en/')+k,tags=v['tags'],escenas=esc)
 if len(faq['es'])!=len(faq['en']):faq['en']=[]
 et={v['tour']:v['tags'] for k,v in E.items() if k!='_'}
 for i,(q,a) in enumerate(faq['es']):
  tema=next(t for t in TEMAS if re.search(t[0],q,re.I))
  if re.search('Funtastic|Explorer',a):tema=TEMAS[0]
  for l in ('es','en'):
   if i>=len(faq[l]):continue
   Q,A=faq[l][i]
   A=sin_precios(Q,A)
   if A is None or not 34<=len(A)<=470:continue
   chip=tema[4 if l=='es' else 5];voz=Q
   if tema[2]=='/delfines-punta-cana' and not re.search('delf|dolphin',Q,re.I):voz=chip+'. '+Q
   # clave por el texto en español: si la pregunta cambia de sitio, el historial sigue valiendo
   k='p-'+re.sub('[^a-z0-9]+','-',q.lower().translate(str.maketrans('áéíóúñ','aeioun'))).strip('-')[:60]+'-'+l
   G[k]=dict(tipo='pregunta',idioma=l,tour=tema[3],ruta=tema[2],titulo=Q,caption='❓ '+Q+'\n'+A,tags=et.get(tema[3],TAGS['General'] if l=='es' else '#PuntaCana #TravelTips #DominicanRepublic'),
    escenas=[dict(escena='pregunta',titulo=Q,tema=chip,voz=voz)]+[dict(escena=tema[1],parrafo=t,voz=t,horas=0) for t in trozos(A)]+[dict(escena='cierre',titulo='¿Tienes otra pregunta?' if l=='es' else 'Any other questions?',precio='Escríbenos' if l=='es' else 'Message us',voz='Si tienes otra pregunta, escríbenos por WhatsApp. O reserva en Beditours.com.' if l=='es' else 'If you have another question, message us on WhatsApp. Or book at Beditours.com.')])
 # Segunda vuelta: preguntas nuevas de la misma excursión, las mismas que llevan ese día las historias y el carrusel (propietario, 2-ene-2027).
 for v in vuelta2().values():
  g=v['video'];l=v['idioma'];x=E[v['clave']];n=0;esc=[]
  for e in g['escenas']:
   e=dict(e)
   if e['escena'] not in ('inicio','cierre'):n+=1;e['n']=n
   if e['escena']=='cierre':e['precio']='Reserva' if l=='es' else 'Book'
   esc.append(e)
  G[f"v2-{v['clave']}-{l}"]=dict(tipo='vuelta',idioma=l,tour=x['tour'],ruta=x['ruta'],titulo=g['titulo'],caption=g['caption'],tags=x['tags'],escenas=esc)
 return {k:g for k,g in G.items() if not con_precio(g)}
def vuelta2():
 return {k:v for k,v in json.loads((web/'scripts/social/vuelta2.json').read_text()).items() if k!='_'}
def orden(G):
 """Excursión, guía, pregunta, alternando español e inglés. El mismo tema no sale seguido en los dos idiomas."""
 T=('excursion','guia','pregunta');cola={}
 for l in ('es','en'):
  c={t:[k for k,g in G.items() if g['tipo']==t and g['idioma']==l] for t in T}
  if l=='en':c['excursion']=c['excursion'][4:]+c['excursion'][:4];c['guia']=c['guia'][4:]+c['guia'][:4]
  c['pregunta'].sort();random.Random(11 if l=='es' else 29).shuffle(c['pregunta']);cola[l]=c
 r=[];n=0
 while any(v for c in cola.values() for v in c.values()):
  l=('es','en')[n%2];t=T[n%3];n+=1
  for q in (t,*T):
   if cola[l][q]:r.append(cola[l][q].pop(0));break
 return r
# --- Lo más buscado primero (orden del propietario, 29-dic-2026) ---
# demanda.json: frases que se buscan en Google y Bing, con nivel de 1 a 5. La renueva cada lunes la tarea semanal de guías (demanda.sql).
VACIAS=set('a al con de del desde el en es for from go how in into is isla island it la las lo los me near of on or para por que se the time to un una what when where which y can i do my at an and are bay dominican republic republica dominicana punta cana bavaro tour tours excursion excursions excursiones trip trips best mejor mejores swim swimming nadar nado experience day'.split())
IGUALES={'dolphin':'delfin','dolphins':'delfin','delfines':'delfin','whale':'ballena','whales':'ballena','ballenas':'ballena','catamaran':'catamaran','yacht':'barco','boat':'barco','private':'privada','privado':'privada','privados':'privada','privadas':'privada','snorkel':'snorkel','snorkeling':'snorkel',
 'cenotes':'cenote','cave':'cenote','pack':'llevar','llevo':'llevar','wear':'llevar','rain':'lluvia','raining':'lluvia','rainy':'lluvia','llueve':'lluvia','weather':'lluvia','clima':'lluvia','season':'epoca','visit':'epoca','kids':'familia','family':'familia','ninos':'familia','horse':'caballo','riding':'caballo','atv':'buggy','dune':'buggy',
 'attractions':'hacer','things':'hacer','see':'ver','waterfall':'cascada','limon':'cascada','safe':'seguro','safety':'seguro','reserve':'reservar','reservo':'reservar','book':'reservar'}
def palabras(s):
 s=unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode()
 return {IGUALES.get(w,w) for w in re.findall(r'[a-z0-9]+',s) if w not in VACIAS and len(w)>1}
def demanda():
 try:return [(palabras(q),float(n)) for q,n in json.loads((aqui/'demanda.json').read_text())['frases'].items()]
 except (OSError,ValueError,KeyError):return []
def prioridad():
 try:return json.loads((aqui/'demanda.json').read_text()).get('prioridad') or {}
 except (OSError,ValueError):return {}
def base(clave):return re.sub(r'-(es|en)$','',clave)
def interes(clave,g,D=None):
 """Cuánto se busca el tema de este video: la mejor frase que contesta por completo y, con menos peso, la excursión de la que habla."""
 D=demanda() if D is None else D
 tema=palabras(base(clave).replace('-',' ')+' '+g['titulo']);tour=palabras(g['tour']+' '+g['ruta'].replace('-',' '))
 exacta=max((n for q,n in D if q and q<=tema|tour and q&tema),default=0);general=max((n for q,n in D if q and q<=tour),default=0)
 general=prioridad().get(g['ruta'] if g['tour']=='General' else g['tour'],general) # búsquedas x resultados de las redes
 if g['tour']=='General' and g['ruta'] not in prioridad():general=exacta # guías de Punta Cana: su tema es todo el video
 # Una pregunta suelta de una excursión muy buscada no pasa por delante del video de esa excursión.
 return round(exacta+.5*general+(.6 if g['tipo']!='pregunta' else 0),3)
# Orden de excursiones por día, igual que bt_social.tema_rotacion (propietario, 31-dic-2026).
ROTACION=['zipline','saona','buggy','ciudad','delfines','samana','sacred','privada','polaris','catalina','caballo','barco','sacrednoche','vip','jetski','parque','buggyvip','polarisnoche']
def rotacion(hoy=None,usados=(),G=None):
 """Clave del video de la excursión que toca dentro de 6 días: lo que ya está en cola va delante.
 Primera vuelta, el guion de siempre; segunda, preguntas nuevas (vuelta2.json); después, el guion menos usado de esa excursión."""
 import datetime
 n=((hoy or datetime.date.today())+datetime.timedelta(6)-datetime.date(2027,1,1)).days
 b=ROTACION[n%len(ROTACION)];l=('es','en')[n%2];v=n//len(ROTACION);G=G or todos()
 if v>1:
  r=json.loads((aqui/'excursiones.json').read_text())[b]['ruta'];op=[k for k,g in G.items() if g['ruta']==r and g['idioma']==l]
  if op:return min(op,key=lambda k:(list(usados).count(k),g_orden(G[k]),k))
 # Si falta en un idioma, sale en el otro: nunca un video de otra cosa.
 op=[q+b+'-'+i for q in (('v2-','') if v==1 else ('',)) for i in (l,'en' if l=='es' else 'es')]
 return next((k for k in op if k in G),op[0])
def g_orden(g):return ('pregunta','guia','vuelta','excursion').index(g['tipo'])
def siguiente(usados):
 """El tema más buscado entre los que faltan. Alterna idioma, no repite excursión al día siguiente y reparte las que ya salieron hace poco."""
 G=todos();o=orden(G);libres=[k for k in o if k not in usados]
 if not libres:usados.clear();libres=o
 D=demanda();rec=[k for k in usados[-14:] if k in G];ult=G[rec[-1]] if rec else None
 # Nunca seguidos: misma excursión ni el mismo guion en el otro idioma antes de una semana.
 op=[k for k in libres if not ult or G[k]['tour']!=ult['tour'] or ult['tour']=='General'];op=[k for k in op if base(k) not in {base(u) for u in rec[-7:]}] or op or libres
 op=[k for k in op if not ult or G[k]['idioma']!=ult['idioma']] or op
 def valor(k):
  veces=sum(1/(i+1) for i,u in enumerate(reversed(rec)) if G[u]['tour']==G[k]['tour'])
  return interes(k,G[k],D)-2.2*veces
 return max(op,key=lambda k:(valor(k),-o.index(k))),G
if __name__=='__main__':
 G=todos();o=orden(G);print(len(o),'videos');
 u=[]
 for i in range(int(sys.argv[1]) if len(sys.argv)>1 else 30):k,_=siguiente(u);u.append(k);print(i+1,interes(k,G[k]),k,'|',G[k]['tour'])
