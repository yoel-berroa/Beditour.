"""Mapa del proyecto: qué hay en cada archivo y dónde está cada función, también las de la base de datos.
  python3 scripts/devcore.py donde recibo telegram     → archivos y funciones, con su línea
  python3 scripts/mapa.py --escribir           → .devcore/INDICE.md (lo hace solo devcore.py refresh)
Se lee del código en el momento; no hay que mantenerlo a mano."""
import re,subprocess,sys,collections
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import indice
R=indice.R
# Solo lo que el propio archivo no explica en su primer comentario.
NOTA={'.github/beditours-notifications/dispatcher.ts':'Bot de Telegram: envía avisos y reparte tareas (función beditours-dispatch)','.github/beditours-notifications/operations.ts':'Bot de Telegram: recibe botones y comandos del propietario (función beditours-operations)','supabase/functions/create-reservation/index.ts':'Crea la reserva desde el formulario de la web','supabase/functions/growth-cycle/index.ts':'Motor SEO: ciclo de crecimiento','supabase/functions/saona-availability/index.ts':'Disponibilidad y precios para el calendario','supabase/functions/social-cycle/index.ts':'Publicador de redes: crea, envía a Telegram y publica en Facebook e Instagram','supabase/functions/social-cycle/creative.ts':'Diseño de las fotos de redes: texto sobre la tarjeta','supabase/functions/paypal-live/index.ts':'Pagos reales con PayPal','scripts/video/estilos/estilos.js':'Dibujo de los seis estilos de video y gancho','scripts/video/motor.js':'Dibujos animados y la cotorra Bedi','scripts/video/guiones.py':'Guiones de los videos: excursiones y preguntas frecuentes','scripts/video/excursiones.json':'Textos de los videos de excursiones','reservar.js':'Formulario de reserva de las excursiones','delfines.js':'Formulario de delfines','pago.js':'Página de pago','control.js':'Panel del administrador','idiomas.js':'Cambio de idioma','medicion.js':'Estadísticas propias de visitas','scripts/i18n/translations.json':'Todas las traducciones, por texto en español','salidas.js':'Lugar de salida y calendario del formulario','salidas.css':'Estilo de salida y calendario','social.js':'Panel: redes sociales','contacto.css':'Estilo del bloque de contacto','delfines.css':'Estilo de delfines','idiomas.css':'Estilo del selector de idioma','resenas.css':'Estilo de las reseñas','sitemap.xml':'Mapa del sitio para buscadores','robots.txt':'Permisos para buscadores e IAs','scripts/video/estilos/catalogo.json':'Ficha de cada foto: qué lugar es y qué muestra','scripts/video/estilos/ganchos.json':'Ganchos de los videos por excursión: pregunta y fotos','scripts/i18n/publicaciones.json':'Fecha en que salió cada guía','supabase/functions/growth-cycle/analysis.ts':'Motor SEO: análisis','supabase/functions/social-cycle/fixtures.ts':'Muestras para las pruebas privadas de redes','supabase/functions/paypal-sandbox-checkout/index.ts':'Pagos de prueba de PayPal','.github/beditours-notifications/events.mjs':'Textos de los avisos de reserva','.github/beditours-notifications/test.mjs':'Prueba de los avisos','_headers':'Cabeceras y seguridad de Cloudflare'}
GRUPOS=[('Web (español; los otros idiomas se generan)',r'^[^/]+\.(html|js|css)$|^(_headers|robots.txt|sitemap.xml)$'),('Bot de Telegram y avisos',r'^\.github/beditours-notifications/'),('Funciones de Supabase',r'^supabase/functions/'),('Videos y fotos de redes',r'^scripts/(video|social)/'),('Guías, idiomas y herramientas',r'^scripts/'),('Tareas automáticas de GitHub',r'^\.github/workflows/'),('Memoria y reglas',r'^(\.devcore/|supabase/[^/]+\.md$|AGENTS\.md)'),('Pruebas',r'^tests/')]
FUERA=re.compile(r'vendor/|/archive/|gitignore|scripts/mapa\.py|INDICE\.md|LICEN|OFL|\.(webp|png|jpe?g|ttf|glsl|ico)$|^(en|fr|pt|it|de|assets)/|cola/')
def archivos():return [f for f in sorted(subprocess.run(['git','ls-files','-co','--exclude-standard'],cwd=R,capture_output=True,text=True).stdout.split('\n')) if f and not FUERA.search(f) and (R/f).is_file()]
def que_es(f,s):
 if f in NOTA:return NOTA[f]
 if f.endswith('.html'):m=re.search(r'<title>(.*?)</title>',s,re.S);return indice.limpio(m[1]) if m else ''
 if f.endswith('.md'):m=re.search(r'^#+ (.+)',s,re.M);return m[1] if m else ''
 if f.endswith('.yml'):m=re.search(r'^name: (.+)',s,re.M);c=re.search(r'^# (.+)',s,re.M);return (m[1] if m else '')+(': '+c[1] if c else '')
 for l in s.split('\n')[:6]:
  m=re.match(r'\s*(?:"""|//|--|#(?!!)|/\*+)\s*(.{12,})',l)
  if m:return re.split(r'(?<=[a-záéíóú0-9)»])[.:] ',m[1].strip(' */"'))[0][:170]
 return ''
FUN=re.compile(r'^\s*(?:export )?(?:async )?(?:def|function|class) (\w+)|^(?:export )?const (\w+)=(?:async ?)?\(?[\w,:=<>\[\]\s]*\)?=>|create (?:or replace )?(?:function|view|table)(?: if not exists)? ([\w.]+)',re.M|re.I)
def funciones(f,s):return [(next(g for g in m.groups() if g),s.count('\n',0,m.start())+1+(m[0][:len(m[0])-len(m[0].lstrip())].count('\n'))) for m in FUN.finditer(s)] if re.search(r'\.(py|ts|js|mjs|sql)$',f) else []
def todo():
 for f in archivos():
  try:s=(R/f).read_text(encoding='utf8')
  except UnicodeDecodeError:continue
  yield f,s
def busca(q,n=12):
 Q=set(indice.palabras(q));P=[];base={}
 trozos=lambda t:set(indice.palabras(re.sub(r'([a-z])([A-Z])',r'\1 \2',t).replace('_',' ').replace('-',' ').replace('/',' ').replace('.',' ')))
 for f,s in todo():
  d=que_es(f,s);a=trozos(f)|trozos(d);c=set(indice.palabras(s)) if len(s)<400000 else set()
  ok=[p for p in Q if p in a or p in c];p=sum(3 if x in a else .6 for x in ok)*(len(ok)/len(Q))**2
  if p and not f.startswith(('supabase/migrations/','.devcore/CHANGELOG','tests/')):P.append((p*(.6 if f.endswith(('.json','.md')) else 1),f'{f} — {d}'))
  for g,l in funciones(f,s):
   h=trozos(g);k=[x for x in Q if x in h]
   if k:
    t=(3.2*len(k)*(len(k)/len(Q))**1.5,f'{f}:{l} — {"base de datos" if f.endswith(".sql") else "función"} {g}')
    # De la base de datos solo vale la definición más reciente.
    if f.endswith('.sql'):base[g]=t
    elif not f.startswith('tests/'):P.append(t)
 return [t for _,t in sorted([*P,*base.values()],key=lambda x:-x[0])[:n]]
def escribir():
 A=list(todo());L=['# Índice del proyecto','','Lo escribe `python3 scripts/devcore.py refresh`; no se edita a mano.','','- **Un dato del negocio** (precio, regla, horario): `python3 scripts/devcore.py dato palabras`','- **Dónde está algo en el código o en la base de datos**: `python3 scripts/devcore.py donde palabras`',''];v=set()
 for t,p in GRUPOS:
  F=[(f,que_es(f,s)) for f,s in A if f not in v and re.search(p,f)];v|={f for f,_ in F}
  if t=='Pruebas':L+=['## Pruebas','',' · '.join(Path(f).name for f,_ in F),''];continue
  L+=['## '+t,'']+[f'- `{f}`'+(' — '+d if d else '') for f,d in F]+['']
 E=collections.defaultdict(list)
 for f,s in A:
  if f.startswith('supabase/migrations/'):
   for m in re.finditer(r'create table(?: if not exists)? (\w+)\.(\w+)',s,re.I):E[m[1].lower()].append(m[2])
 L+=['## Tablas de la base de datos','']+[f'- **{k}**: '+', '.join(sorted(set(x))) for k,x in sorted(E.items())]+['']
 (R/'.devcore/INDICE.md').write_text('\n'.join(L),encoding='utf8');return len(v)
if __name__=='__main__':
 q=sys.argv[1:]
 if not q:print(__doc__)
 elif q==['--escribir']:print(escribir(),'archivos en el índice')
 else:print('\n'.join('• '+t for t in busca(' '.join(q))))
