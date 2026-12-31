"""Índice de datos del negocio: va directo a la respuesta publicada, con su página.
  python3 scripts/indice.py niños gratis delfines     → los datos que mejor contestan
  python3 scripts/indice.py --temas                    → qué hay de cada excursión
Lee la web y las respuestas del propietario en el momento: nunca enseña un dato viejo ni hay que actualizarlo a mano."""
import re,sys,html,unicodedata,math,collections
from pathlib import Path
R=Path(__file__).resolve().parent.parent
FICHAS={'isla-saona':'Isla Saona','saona-vip-4-playas':'Saona VIP','isla-catalina':'Catalina','samana':'Samaná','santo-domingo':'Santo Domingo','buggy':'Buggy','delfines-funtastic-punta-cana':'Delfines · Funtastic','delfines-explorer-punta-cana':'Delfines · Explorer','delfines-royal-excellence-punta-cana':'Delfines · Royal Excellence','delfines-punta-cana':'Delfines','jet-ski-punta-cana':'Jet ski','buggy-vip-punta-cana':'Buggy VIP','polaris-punta-cana':'Polaris','zip-line-punta-cana':'Zip line','paseo-a-caballo-punta-cana':'Paseo a caballo','sacred-river-punta-cana':'Sacred River','polaris-de-noche-punta-cana':'Polaris de noche','sacred-river-de-noche-punta-cana':'Sacred River de noche','catamaran-privado-punta-cana':'Catamarán privado','bavaro-adventure-park-punta-cana':'Adventure Park','isla-saona-desde-santo-domingo':'Saona desde Santo Domingo','isla-saona-desde-bayahibe':'Saona desde Bayahíbe','isla-catalina-desde-bayahibe':'Catalina desde Bayahíbe','isla-catalina-desde-santo-domingo':'Catalina desde Santo Domingo','saona-vip-desde-bayahibe':'Saona VIP desde Bayahíbe','saona-vip-desde-santo-domingo':'Saona VIP desde Santo Domingo','santo-domingo-desde-bayahibe':'Santo Domingo desde Bayahíbe','samana-desde-bayahibe':'Samaná desde Bayahíbe','lancha-privada':'Lancha privada','barco-privado':'Barco privado'}
# Palabras que la gente usa para lo mismo.
IGUAL={'dias':'lunes martes miercoles jueves viernes sabado domingo diario','precio':'cuesta cuanto vale costo pagar pagan pagar us tarifa','gratis':'gratuito gratuita pagan pago','nino':'ninos bebe bebes menor menores hijos chico metro','hora':'horario horarios turno turnos salida regreso recogida','licencia':'conducir manejar conduce','cancelar':'cancelacion reembolso devolver devolvemos dinero','comida':'almuerzo desayuno buffet bebidas vegetarianos','llevar':'ropa llevo maleta','lluvia':'tiempo llueve mal','dia':'dias lunes martes miercoles jueves viernes sabado domingo diario','ballena':'ballenas avistamiento','hotel':'recogida recogen encuentro','embarazada':'embarazadas embarazo','privada':'privadas lancha barco','incluye':'incluido incluida incluidos incluyen'}
VACIAS=set('el la los las un una de del en y o a al que cual cuales como cuanto cuando donde es son se me mi por para con sin hay tiene tienen puedo pueden quiero saber dime si no lo les su sus esta estan'.split())
def plano(s):return unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode()
def raiz(p):return re.sub(r'(es|s)$','',p) if len(p)>4 else p
def palabras(s):return [raiz(p) for p in re.findall(r'[a-z0-9]+',plano(s)) if p not in VACIAS]
GRUPO=collections.defaultdict(set)
for k,v in IGUAL.items():
 g={raiz(p) for p in [k,*v.split()]}
 for p in g:GRUPO[p]|=g
def limpio(s):return re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',s))).strip()
def datos():
 """[(tema, título, texto, dónde)]"""
 D=[]
 for f in [*(R/(k+'.html') for k in FICHAS),R/'guia-preguntas-frecuentes.html',*sorted(R.glob('guia-*.html'))]:
  if f.stem=='guia-preguntas-frecuentes' and any(d[3]=='/'+f.stem for d in D):continue
  s=f.read_text(encoding='utf8');s=s[s.find('<body'):] if '<body' in s else s;s=re.sub(r'<(script|style|nav|footer|svg)\b[\s\S]*?</\1>','',s);sec=sub=''
  for m in re.finditer(r'<(h[1-4]|p|li|tr|summary|dt|dd|label|b)\b[^>]*>([\s\S]*?)</\1>',s):
   t=limpio(m[2])
   if not t:continue
   if m[1] in('h1','h2'):sec,sub=t,''
   elif m[1] in('h3','h4','summary','dt'):sub=t
   elif len(t)>12 or 'US$' in t:D.append((FICHAS.get(f.stem,sec if 'frecuentes' in f.stem else limpio(re.search(r'<h1[^>]*>([\s\S]*?)</h1>',s)[1]) if '<h1' in s else f.stem),sub or sec,t,'/'+f.stem))
 s=(R/'.devcore/PREGUNTAS_GUIA.md').read_text()
 for l in s[s.index('## Respondidas'):].splitlines():
  if l.startswith('- '):D.append(('Respuesta del propietario',l[2:12],l[15:],'.devcore/PREGUNTAS_GUIA.md'))
 v=set();return [d for d in D if not (d[2] in v or v.add(d[2]))]
def busca(q,n=6):
 D=datos();P=[(set(palabras(d[0]+' '+d[1])),collections.Counter(palabras(d[2]))) for d in D];df=collections.Counter(p for a,b in P for p in a|set(b));N=len(D);Q=set(palabras(q));r=[];TEMA={p for t in FICHAS.values() for p in palabras(t)}
 for d,(a,b) in zip(D,P):
  t=0;ok=0;T=set(palabras(d[1]))
  for p in Q:
   w=math.log(1+N/(1+df[p]))*(2.2 if p in TEMA else 1);x=1 if p in b else .9 if p in a else .45 if GRUPO.get(p,set())&(a|set(b)) else 0
   t+=w*x*(1.5 if p in T else 1);ok+=x>0
  if ok:r.append((t*(ok/len(Q))**2*(1.15 if len(d[2])<330 else .8)*(1.1 if d[3].strip('/') in FICHAS or 'frecuentes' in d[3] else 1),d))
 return [d for _,d in sorted(r,key=lambda x:-x[0])[:n]]
if __name__=='__main__':
 A=sys.argv[1:]
 if not A:print(__doc__)
 elif A[0]=='--temas':
  c=collections.OrderedDict()
  for d in datos():c.setdefault((d[0],d[3]),[]).append(d[1])
  for (t,p),v in c.items():print(f"{t} ({p}): "+' · '.join(dict.fromkeys(x for x in v if x)))
 else:
  for t,s,x,p in busca(' '.join(A)):print(f'• [{t} · {s}] {x[:420]}  → {p}')
