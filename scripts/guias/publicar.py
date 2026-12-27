"""Cola de guías: se preparan una vez por semana y cada mañana se publica una, sin IA y sin credenciales.
  python scripts/guias/publicar.py validar     prueba toda la cola en una copia temporal (no cambia nada)
  python scripts/guias/publicar.py lista       reescribe .devcore/GUIAS_SEMANA.md
  python scripts/guias/publicar.py publicar    publica la siguiente en esta copia y escribe estado.json
Opciones: --fecha AAAA-MM-DD   --sin-web (no consulta la web publicada; solo para pruebas)
Cada guía son dos archivos en scripts/guias/cola: <ruta>.html (español) y <ruta>.json. Formato en scripts/guias/README.md."""
import sys,re,json,subprocess,shutil,tempfile,datetime,urllib.request
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];LANGS=['en','fr','pt','it','de'];SITE='https://beditours.com'
arg=lambda n:sys.argv[sys.argv.index(n)+1] if n in sys.argv else None
TOURS={'isla-saona':'Isla Saona','saona-vip-4-playas':'Saona VIP','isla-catalina':'Isla Catalina','santo-domingo':'Santo Domingo','samana':'Samaná','buggy':'Buggy','jet-ski-punta-cana':'Jet ski','buggy-vip-punta-cana':'Buggy VIP','polaris-punta-cana':'Polaris','zip-line-punta-cana':'Zip line','paseo-a-caballo-punta-cana':'Paseo a caballo','sacred-river-punta-cana':'Sacred River','polaris-de-noche-punta-cana':'Polaris de noche','sacred-river-de-noche-punta-cana':'Sacred River de noche','catamaran-privado-punta-cana':'Catamarán privado','bavaro-adventure-park-punta-cana':'Adventure Park','isla-saona-desde-santo-domingo':'Saona desde Santo Domingo','isla-saona-desde-bayahibe':'Saona desde Bayahíbe','isla-catalina-desde-bayahibe':'Catalina desde Bayahíbe','isla-catalina-desde-santo-domingo':'Catalina desde Santo Domingo','saona-vip-desde-bayahibe':'Saona VIP desde Bayahíbe','saona-vip-desde-santo-domingo':'Saona VIP desde Santo Domingo','santo-domingo-desde-bayahibe':'Santo Domingo desde Bayahíbe','samana-desde-bayahibe':'Samaná desde Bayahíbe','lancha-privada':'Lancha privada','barco-privado':'Barco privado','delfines-punta-cana':'Delfines'}
MARCA=re.compile(r'\{\{precio:([a-z0-9-]+):([^{}*]+?)(?:\*(\d))?\}\}')
class Retenida(Exception):pass
def hoy():return arg('--fecha') or (datetime.datetime.now(datetime.timezone.utc)-datetime.timedelta(hours=4)).date().isoformat()
def pide(ok,m):
 if not ok:raise Retenida(m)
def trae(u):
 with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Beditours-guias','Cache-Control':'no-cache'}),timeout=30) as r:return r.read().decode()
def ofertas(s):
 for d in map(json.loads,re.findall(r'<script type="application/ld\+json">(.*?)</script>',s,re.S)):
  for x in d.get('@graph',[d]):
   if x.get('@type')=='TouristTrip':return {o['name']:o['price'] for o in x['offers']}
 return {}
def visible(s):
 from lxml import html as H
 d=H.document_fromstring(s)
 for e in d.xpath('//script|//style'):e.drop_tree()
 return re.sub(r'\s+',' ',' '.join(d.itertext()))
def dinero(n,l):
 s=f'{n:,}'
 if l in('es','en'):return 'US$'+s
 if l in('pt','it'):return 'US$'+s.replace(',','.')
 return s.replace(',',' ' if l=='fr' else '.')+' US$'
class Datos:
 """Precios del momento. Los de la ficha tienen que ser los mismos en el repositorio y en la web publicada,
 y la excursión tiene que haber pasado la revisión diaria (la que compara la web con lo que cobra la reserva)."""
 def __init__(s,root,web):s.root=root;s.web=web;s.c={};s.r=None
 def ficha(s,t):
  if t in s.c:return s.c[t]
  pide(t in TOURS,'excursión desconocida: '+t);aqui=ofertas((s.root/(t+'.html')).read_text());pide(aqui,'la ficha de '+TOURS[t]+' no tiene precios')
  if s.web:
   pide(ofertas(trae(SITE+'/'+t))==aqui,'los precios de '+TOURS[t]+' no son iguales en la web y en el repositorio')
   if s.r is None:s.r=json.loads(trae('https://github.com/yoel-berroa/Beditour./releases/download/revision-diaria/botones.json'))
   edad=datetime.datetime.now(datetime.timezone.utc)-datetime.datetime.fromisoformat(s.r['when']);pide(edad<datetime.timedelta(hours=48),'la revisión diaria de precios tiene más de dos días')
   mal=[i for i in s.r['items'] if i['name'].startswith(TOURS[t]) and i.get('error')];ok=[i for i in s.r['items'] if i['name']==TOURS[t]]
   pide(ok and not mal,'la última revisión de reservas de '+TOURS[t]+' no salió bien')
  s.c[t]=aqui;return aqui
 def pon(s,txt,l):
  def f(m):
   o=s.ficha(m[1]);pide(m[2] in o,f'{TOURS[m[1]]} ya no tiene el precio «{m[2]}»');return dinero(o[m[2]]*int(m[3] or 1),l)
  r=MARCA.sub(f,txt);pide('{{' not in r,'marca sin rellenar: '+r[max(0,r.find('{{')):][:60]);return r
def cola(root):
 L=[]
 for f in sorted((root/'scripts/guias/cola').glob('*.json')):
  g=json.loads(f.read_text());g['slug']=f.stem;h=f.with_suffix('.html');g['html']=h.read_text() if h.exists() else '';L.append(g)
 return sorted(L,key=lambda g:(g.get('orden',50),g['slug']))
def elige(L,dia):
 """Primero la que tenga esa fecha (tema fijado por el propietario); después, por orden. Una fecha futura espera."""
 return [g for g in L if g.get('fecha') and g['fecha']<=dia]+[g for g in L if not g.get('fecha')]
def revisa(root,g):
 """Formato, sin precios escritos a mano, sin repetir tema y con los datos de la web todavía iguales."""
 s=g['slug'];pide(re.fullmatch('guia-[a-z0-9-]{1,100}',s),'ruta no válida');pide(g['html'],'falta la página');pide(not (root/(s+'.html')).exists(),'esa guía ya existe')
 for k in ('titulo','motivo','frase','tarjeta','textos'):pide(g.get(k),'falta '+k)
 pide(all(x['slug']==s or x.get('frase','').lower()!=g['frase'].lower() for x in cola(root)),'el tema está repetido en la cola')
 pide(len(g['titulo'])<=160 and len(g['motivo'])<=500,'título o motivo demasiado largo');t=g['tarjeta']
 pide(all(t.get(k) for k in('texto','img','alt','width','height')) and (root/t['img'].lstrip('/')).exists(),'la tarjeta no está completa')
 pide('bt-i18n-' not in g['html'] and 'FAQPage' not in g['html'],'la página lleva partes que pone el programa');pide('{{fecha}}' in g['html'],'falta {{fecha}}')
 todo=MARCA.sub('',g['html']+json.dumps([g['textos'],t,g['titulo'],g['motivo']],ensure_ascii=False))
 m=re.search(r'US\$\s?\d[\d.,]*|\d[\d.,]*[\s\u00a0\u202f]?(?:US\$|USD|d[óo]lares|dollars|Dollar)',todo);pide(not m,'lleva un precio escrito a mano: '+(m[0] if m else ''))
 for k,v in g['textos'].items():
  pide(set(v)==set(LANGS) and all(str(x).strip() for x in v.values()),'traducción incompleta: '+k[:60])
  a=sorted(MARCA.findall(k));pide(all(sorted(MARCA.findall(x))==a for x in v.values()),'una traducción no lleva los mismos datos: '+k[:60])
 C=g.get('comprobar',[]);paginas={}
 for c in C:
  p=c['pagina'].strip('/') or 'index';f=root/(p+'.html');paginas.setdefault(p,visible(f.read_text()) if f.exists() else '')
  pide(c['texto'] in paginas[p],f"la web ya no dice «{c['texto']}» en /{p}")
 v=g.get('video')
 if v:
  pide(all(v.get(k) for k in('tour','ruta','tags','es','en')),'el video no está completo')
  for l in('es','en'):
   E=v[l].get('escenas',[]);pide(v[l].get('caption') and isinstance(v[l].get('verifica'),list) and 4<=len(E)<=7 and E[0]['escena']=='inicio' and all(x.get('voz') and x.get('titulo') for x in E),'el video necesita de 4 a 7 escenas con título y voz, empezando por «inicio»')
  pide('{{' not in json.dumps(v) and not re.search(r'US\$|d[óo]lares|dollars',json.dumps(v,ensure_ascii=False)),'el video no puede decir precios')
  pide(all(x in visible(g['html']) for x in v['es']['verifica']),'el video comprueba un texto que la guía no dice')
 base=' '.join([c['texto'] for c in C]+g.get('externos',[]))
 for m in re.finditer(r'\d{1,2}:\d\d|\d+ (?:horas?|minutos?)\b',visible(g['html'])):pide(m[0] in base,f'«{m[0]}» no está en la lista de datos que hay que comprobar')
def pon(root,g,dia,d):
 """Escribe la guía en root como el alta de siempre: página, tarjeta, registro y traducciones."""
 revisa(root,g);s=g['slug'];ruta='/'+s;t=g['tarjeta'];e=lambda x:x.replace('&','&amp;').replace('"','&quot;').replace('<','&lt;')
 P=root/'scripts/i18n/publicaciones.json';reg=json.loads(P.read_text());pide(all(x['date']!=dia for x in reg),'ya hay una guía de ese día')
 pagina=d.pon(g['html'].replace('{{fecha}}',dia),'es');T=root/'scripts/i18n/translations.json';tr=json.loads(T.read_text())
 for k,v in g['textos'].items():tr['text'].setdefault(d.pon(k,'es'),{l:d.pon(v[l],l) for l in LANGS})
 G=root/'guias.html';h=G.read_text();fin='</article></div><div class="related"><a id="guia-cta"';pide(h.count(fin)==1,'no encuentro dónde va la tarjeta')
 tit=e(d.pon(g['titulo'],'es'));card=f'<article class="guide-card"><a href="{ruta}"><img src="{t["img"]}" alt="{e(t["alt"])}" loading="lazy" decoding="async" width="{t["width"]}" height="{t["height"]}"></a><h2><a href="{ruta}">{tit}</a></h2><p>{e(d.pon(t["texto"],"es"))}</p><a href="{ruta}">Leer guía</a></article>'
 (root/(s+'.html')).write_text(pagina);G.write_text(h.replace(fin,'</article>'+card+fin[len('</article>'):]))
 T.write_text(json.dumps(tr,ensure_ascii=False,indent=2));P.write_text(json.dumps([*reg,{'date':dia,'path':ruta}],ensure_ascii=False,separators=(',',':'))+'\n')
 # De dónde sale cada precio, para que la guía los siga cuando cambien (precios.py).
 M=root/'scripts/guias/precios.json';mapa=json.loads(M.read_text());cuerpo=re.sub(r'<script type="application/ld\+json">.*?</script>','',g['html'],flags=re.S)
 lista=[f'{a}:{b}'+(f'*{n}' if n else '') for a,b,n in MARCA.findall(cuerpo)]
 if lista:mapa[s]={'precios':lista}
 M.write_text(json.dumps(mapa,ensure_ascii=False,indent=1)+'\n')
 V=root/'scripts/video/guias.json'
 if g.get('video') and V.exists():
  q=json.loads(V.read_text());q[s]=g['video'];V.write_text(json.dumps(q,ensure_ascii=False,indent=1)+'\n')
 for x in('.html','.json'):(root/'scripts/guias/cola'/(s+x)).unlink()
def construye(root):
 r=subprocess.run([sys.executable,'scripts/i18n/build.py'],cwd=root,capture_output=True,text=True);pide(r.returncode==0,'no se pudo construir la web: '+r.stderr[-200:])
 m=re.search(r'requiring review: (\d+)([\s\S]*)',r.stdout);pide(m and m[1]=='0','faltan traducciones: '+(m[2].strip()[:300] if m else ''))
 r=subprocess.run([sys.executable,'tests/catalog.py'],cwd=root,capture_output=True,text=True);pide(r.returncode==0,'la comprobación del catálogo falló: '+r.stderr.strip()[-200:])
def copia(root):
 d=Path(tempfile.mkdtemp(prefix='guias-'));(d/'scripts/guias/cola').mkdir(parents=True)
 for f in subprocess.run(['git','ls-files','-co','--exclude-standard'],cwd=root,capture_output=True,text=True,check=True).stdout.split('\n'):
  if not f or not (root/f).is_file() or f.startswith(('scripts/video/','assets/social/')):continue
  (d/f).parent.mkdir(parents=True,exist_ok=True)
  if f.startswith('assets/') and not f.startswith('assets/i18n/'):(d/f).symlink_to(root/f)
  else:shutil.copy(root/f,d/f)
 return d
def lista(root,dia):
 """Lo que va a salir, en orden. Las fechas son previstas."""
 L=cola(root);f=datetime.date.fromisoformat(dia);hechas={x['date'] for x in json.loads((root/'scripts/i18n/publicaciones.json').read_text())};filas=[]
 for _ in range(90):
  if not L:break
  if f.isoformat() not in hechas:
   c=elige(L,f.isoformat())
   if c:filas.append(f"| {f.strftime('%d/%m/%Y')} | {c[0]['titulo']} | {c[0]['motivo']} |");L.remove(c[0])
  f+=datetime.timedelta(days=1)
 (root/'.devcore/GUIAS_SEMANA.md').write_text('# Guías de la semana\n\nLista automática de lo que va a salir, una por mañana (`scripts/guias/publicar.py lista`). No escribir a mano.\n\n'+('| Día previsto | Guía | Por qué |\n|---|---|---|\n'+'\n'.join(filas) if filas else 'La cola está vacía.')+'\n');return filas
def validar():
 L=cola(ROOT);print(len(L),'guías en cola')
 if not L:return
 d=copia(ROOT);D=Datos(d,'--sin-web' not in sys.argv);f=datetime.date.fromisoformat(hoy())+datetime.timedelta(days=400);mal=0
 try:
  for g in L:
   try:pide(g.get('video'),'falta el guion del video (campo «video», README.md)');pon(d,g,f.isoformat(),D);print('ok   ',g['slug']);f+=datetime.timedelta(days=1)
   except Retenida as e:mal+=1;print('FALLA',g['slug'],'·',e)
  try:construye(d);print('web y catálogo correctos')
  except Retenida as e:mal+=1;print('FALLA',e)
 finally:shutil.rmtree(d)
 sys.exit(bool(mal))
def publicar():
 dia=hoy();web='--sin-web' not in sys.argv;e=dict(fecha=dia,estado='sin-cola',titulo='Hoy no salió ninguna guía',ruta=None,motivo='No quedan guías preparadas en la lista.',avisos=[])
 if any(x['date']==dia for x in json.loads((ROOT/'scripts/i18n/publicaciones.json').read_text())):e.update(estado='ya',motivo='La guía de hoy ya estaba publicada.')
 elif (ROOT/'scripts/guias/PAUSA').exists():e.update(estado='pausa',motivo='La publicación de guías está en pausa.')
 else:
  for g in elige(cola(ROOT),dia):
   # Se prueba entera en una copia: si algo no cuadra, aquí no cambia nada y se pasa a la siguiente.
   c=copia(ROOT)
   try:D=Datos(c,web);pon(c,g,dia,D);construye(c)
   except Retenida as x:e['avisos'].append(g['titulo']+': '+str(x));e.update(estado='retenida',motivo='Las guías preparadas no pasaron la comprobación de datos.');continue
   except Exception as x:e['avisos'].append(g['titulo']+': no se pudo comprobar ('+type(x).__name__+')');e.update(estado='retenida',motivo='No se pudieron comprobar los datos.');continue
   finally:shutil.rmtree(c)
   pon(ROOT,g,dia,D);construye(ROOT);e.update(estado='publicada',titulo=D.pon(g['titulo'],'es'),ruta='/'+g['slug'],motivo=g['motivo'],frase=g['frase']);break
 e['quedan']=len(cola(ROOT))
 try:
  import precios;e['avisos']+=['Precios de '+x for x in precios.cambios(ROOT,precios.Precios(ROOT,False))[1]]
 except Exception as x:e['avisos'].append('No se pudieron revisar los precios de las guías ('+type(x).__name__+')')
 if e['estado']=='publicada':
  p=ROOT/'.devcore/CHANGELOG.md';s=p.read_text();i=s.index('\n- ')+1
  p.write_text(s[:i]+f"- {dia} · Guía del día publicada desde la cola: {e['titulo']} ({e['ruta']}). Búsqueda elegida: {e['frase']}. Quedan {e['quedan']} preparadas.\n"+s[i:]);lista(ROOT,dia)
 (ROOT/'estado.json').write_text(json.dumps(e,ensure_ascii=False,indent=1));print(json.dumps(e,ensure_ascii=False,indent=1))
if __name__=='__main__':
 a=sys.argv[1] if len(sys.argv)>1 else ''
 if a=='validar':validar()
 elif a=='lista':print('\n'.join(lista(ROOT,hoy())) or 'vacía')
 elif a=='publicar':publicar()
 else:sys.exit(__doc__)
