"""Corre las pruebas del formulario sin la capa del diseño nuevo (diseno.js/diseno.css), en una copia temporal.
El diseño solo mueve y esconde piezas; aquí se comprueba que precios, reservas y avisos de fondo siguen iguales.
parque.py no va aquí: prueba la reserva por pasos, con el diseño.
python tests/plano.py [prueba.py …]"""
import os,re,shutil,subprocess,sys,tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
R=Path(__file__).resolve().parents[1]
L=sys.argv[1:] or ['botones.py','dolphin-ui.py','formulario.py','salidas-hotel.py','salidas.py','saona-vip.py','ui.py','visitas.py']
with tempfile.TemporaryDirectory() as t:
 d=Path(t)/'web';shutil.copytree(R,d,ignore=shutil.ignore_patterns('.git','node_modules','.wrangler'))
 (d/'diseno.js').write_text('');(d/'diseno.css').write_text('');n=0
 for p in d.rglob('*.html'):
  s=p.read_text();x=s.replace('<script>document.documentElement.classList.add("d")</script>','')
  if x!=s:p.write_text(x);n+=1
 assert n>200,n
 def corre(x):
  r=subprocess.run([sys.executable,'tests/'+x],cwd=d,capture_output=True,text=True,timeout=500);return x,r
 mal=0
 with ThreadPoolExecutor(5) as e:
  for x,r in e.map(corre,L):
   print(('ok    ' if not r.returncode else 'FALLA ')+x);mal+=bool(r.returncode)
   if r.returncode:print('\n'.join((r.stderr or r.stdout).splitlines()[-9:]))
sys.exit(bool(mal))
