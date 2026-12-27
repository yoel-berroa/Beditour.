"""Las guías publicadas siguen los precios de las fichas (orden del propietario, 27-dic-2026).
  python scripts/guias/precios.py revisar      compara (no cambia nada); sale con 1 si algo no cuadra
  python scripts/guias/precios.py actualizar   pone los precios del momento en las guías, en los seis idiomas
  python scripts/guias/precios.py ver ruta     precios de una guía, en orden, con su origen
Opciones: --sin-web (no espera a que la ficha publicada sea igual que la del repositorio).
precios.json dice de dónde sale cada precio de cada guía, en el orden en que aparece en la página:
  isla-saona:Adulto (9+ años)          el precio de esa ficha (nombre de «offers»)
  A*2 {+} B {-} C    cuentas;   A/20   por persona, redondeado hacia arriba;   min(A | B)   el más bajo
  suplemento:isla-saona-desde-bayahibe  el «Se suman US$…» de esa ficha
«iguales»: precios que la guía presenta como iguales; si dejan de serlo, esa guía no se toca y se avisa.
Si se añade, quita o mueve un precio en una guía, hay que cambiar también su lista."""
import sys,re,json,math,html as esc,datetime
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import publicar as P
MIL=r'\d{1,3}(?:[.,\u00a0\u202f ]\d{3})+|\d+'
MONTO=re.compile(r'US\$[\s\u00a0]?('+MIL+r')(?![\d])|(?<![\d.,])('+MIL+r')([\s\u00a0\u202f]?)US\$')
LD=re.compile(r'<script type="application/ld\+json">.*?</script>',re.S)
UNIDAD=re.compile(r'>([^<]*)<|(?:content|alt|title|aria-label|placeholder)="([^"]*)"')
num=lambda m:int(re.sub(r'\D','',m[1] or m[2]))
def montos(t):return [num(m) for m in MONTO.finditer(t)]
def pone(t,nuevos,l):
 """Cambia los precios de t, en orden, sin tocar el formato que ya tenía."""
 it=iter(nuevos)
 def f(m):
  n=next(it)
  if n==num(m):return m[0]
  v=m[1] or m[2];sep=re.sub(r'\d','',v)[:1] or {'es':',','en':',','pt':'.','it':'.','de':'.','fr':'\u202f'}[l];s=f'{n:,}'.replace(',',sep);return m[0].replace(v,s)
 return MONTO.sub(f,t)
def traduce(viejo,nuevo,tr,l):
 """Lleva el cambio a una traducción: por orden si los precios van igual que en español; si no, por su valor."""
 a,b,c=montos(viejo),montos(nuevo),montos(tr)
 if a==c:return pone(tr,b,l)
 d={}
 for x,y in zip(a,b):
  P.pide(d.setdefault(x,y)==y,'no se sabe qué precio cambiar en la traducción: '+tr[:60])
 P.pide(set(c)==set(a),'la traducción no lleva los mismos precios: '+tr[:60]);return pone(tr,[d[x] for x in c],l)
class Precios(P.Datos):
 """Sin exigir la revisión diaria de reservas: basta con que la ficha publicada y la del repositorio sean iguales."""
 def ficha(s,t):
  if t not in s.c:
   P.pide(t in P.TOURS,'excursión desconocida: '+t);o=P.ofertas((s.root/(t+'.html')).read_text());P.pide(o,'la ficha de '+P.TOURS[t]+' no tiene precios')
   if s.web:P.pide(P.ofertas(P.trae(P.SITE+'/'+t))==o,'la ficha publicada de '+P.TOURS[t]+' todavía tiene otros precios')
   s.c[t]=o
  return s.c[t]
 def valor(s,f):
  m=re.fullmatch(r'min\((.*)\)',f.strip())
  if m:return min(s.valor(x) for x in m[1].split(' | '))
  r=0;signo=1
  for x in re.split(r' \{([+-])\} ',f):
   if x in '+-':signo=1 if x=='+' else -1;continue
   m=re.fullmatch(r'(.+?)(?:([*/])(\d+))?',x.strip());ref,n=m[1],int(m[3] or 1);t,k=ref.split(':',1)
   if t=='suplemento':
    q=re.search(r'Se suman US\$([\d,]+)',(s.root/(k+'.html')).read_text());P.pide(q,'la ficha /'+k+' ya no dice el suplemento');v=int(q[1].replace(',',''))
   else:
    o=s.ficha(t);P.pide(k in o,f'{P.TOURS[t]} ya no tiene el precio «{k}»');v=o[k]
   r+=signo*(v*n if m[2]!='/' else math.ceil(v/n))
  return int(r)
def mapa(root):return json.loads((root/'scripts/guias/precios.json').read_text())
def guias(root):return sorted(p.stem for p in root.glob('guia-*.html'))
def estructura(root):
 """Cada precio de cada guía tiene origen. No mira si el valor está al día."""
 M=mapa(root);r=[]
 for g in guias(root):
  n=len(montos(LD.sub('',(root/(g+'.html')).read_text())));k=len(M.get(g,{}).get('precios',[]))
  if n!=k:r.append(f'/{g}: tiene {n} precios y precios.json dice de dónde salen {k} (python scripts/guias/precios.py ver {g})')
 return r
def cambios(root,D):
 """{guía: [precios que deben salir]} de las que no están al día, y avisos de lo que no se puede comprobar."""
 M=mapa(root);r={};avisos=[]
 for g in guias(root):
  try:
   hay=montos(LD.sub('',(root/(g+'.html')).read_text()));m=M.get(g,{});P.pide(len(hay)==len(m.get('precios',[])),'su lista de precios no coincide con la página')
   for q in m.get('iguales',[]):P.pide(len({D.valor(x) for x in q})==1,'dice que dos excursiones cuestan lo mismo y ya no es así; hay que reescribir esa parte')
   v=[D.valor(x) for x in m.get('precios',[])]
   if v!=hay:r[g]=v
  except P.Retenida as e:avisos.append(f'/{g}: {e}')
 return r,avisos
def aplica(root,g,v,dia):
 """Escribe los precios en la página en español y en sus traducciones. Devuelve lo que cambió."""
 f=root/(g+'.html');s=f.read_text();T=root/'scripts/i18n/translations.json';tr=json.loads(T.read_text());X=tr['text'];it=iter(v);dif=[];trozos=[];fin=0
 bloques=[m.span() for m in LD.finditer(s)]
 def unidad(m):
  viejo=m[1] if m[1] is not None else m[2]
  if not montos(viejo):return m[0]
  n=[next(it) for _ in montos(viejo)];nuevo=pone(viejo,n,'es')
  if nuevo==viejo:return m[0]
  a,b=esc.unescape(viejo).strip(),esc.unescape(nuevo).strip();dif.append((a,b))
  if a in X:X[b]={**X.get(b,{}),**{l:traduce(a,b,X[a][l],l) for l in P.LANGS}}
  return m[0].replace(viejo,nuevo)
 for a,b in bloques+[(len(s),len(s))]:trozos.append(UNIDAD.sub(unidad,s[fin:a]));trozos.append(s[a:b]);fin=b
 s=''.join(trozos);P.pide(next(it,None) is None and montos(LD.sub('',s))==v,'no se pudieron cambiar todos los precios')
 def ld(m):
  q=m[0]
  for a,b in dif:q=q.replace(json.dumps(a,ensure_ascii=False)[1:-1],json.dumps(b,ensure_ascii=False)[1:-1])
  return re.sub(r'("dateModified":")[\d-]+','\\g<1>'+dia,q)
 f.write_text(LD.sub(ld,s));T.write_text(json.dumps(tr,ensure_ascii=False,indent=2));return dif
def actualiza(root,D,dia):
 """Prueba en una copia; solo toca root si la web entera queda bien."""
 import shutil
 r,avisos=cambios(root,D);hechas=[]
 for g,v in r.items():
  c=P.copia(root)
  try:aplica(c,g,v,dia);P.construye(c)
  except P.Retenida as e:avisos.append(f'/{g}: {e}');continue
  finally:shutil.rmtree(c)
  dif=aplica(root,g,v,dia);P.construye(root);hechas.append(g);print(g);[print('  -',a,'\n  +',b) for a,b in dif]
 if hechas:
  p=root/'.devcore/CHANGELOG.md';s=p.read_text();i=s.index('\n- ')+1;p.write_text(s[:i]+f"- {dia} · Precios puestos al día solos en {len(hechas)} guías, seis idiomas: {', '.join('/'+g for g in hechas)}.\n"+s[i:])
 return hechas,avisos
if __name__=='__main__':
 a=sys.argv[1] if len(sys.argv)>1 else '';R=P.ROOT;D=Precios(R,'--sin-web' not in sys.argv)
 if a=='ver':
  g=sys.argv[2];s=LD.sub('',(R/(g+'.html')).read_text());m=mapa(R).get(g,{}).get('precios',[])
  for i,q in enumerate(MONTO.finditer(s)):print(i+1,q[0],'←',m[i] if i<len(m) else '¿?','|',re.sub('<[^>]+>',' ',s[max(0,q.start()-60):q.end()+20]))
 elif a=='revisar':
  r,av=cambios(R,D);[print('VIEJO',g) for g in r];[print('AVISO',x) for x in av];print(len(guias(R)),'guías revisadas');sys.exit(bool(r or av))
 elif a=='actualizar':
  h,av=actualiza(R,D,P.hoy());[print('AVISO',x) for x in av];(R/'precios-estado.json').write_text(json.dumps(dict(fecha=P.hoy(),guias=h,avisos=av),ensure_ascii=False))
 else:sys.exit(__doc__)
