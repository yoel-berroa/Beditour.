"""Fotos livianas para el celular (orden del propietario, 27-dic-2026). La foto original no cambia: es la que se abre al ampliar.
  python scripts/fotos.py            crea en assets/m las versiones de 480, 700 y 900 px que falten de las fotos usadas en la web
  python scripts/fotos.py medir      además mide con qué ancho se ve cada foto en celular y en computadora (scripts/i18n/fotos.json)
scripts/i18n/build.py pone solo el srcset de cada foto que tenga versiones. Después de añadir fotos nuevas: este programa y el build."""
import re,sys,json,glob
from pathlib import Path
R=Path(__file__).resolve().parents[1];J=R/'scripts/i18n/fotos.json';ANCHOS=(320,480,700,900)
def nombre(src,w):return 'assets/m/'+re.sub(r'\.\w+$','',src.removeprefix('assets/')).replace('/','_')+f'-{w}.webp'
def paginas():return [f for f in sorted(R.glob('*.html')) if f.stem not in('admin-reservas','confirmar','verificar','pago','hoy','foto')]
def usadas():
 r={}
 for f in paginas():
  for t in re.findall(r'<img\b[^>]*>',f.read_text()):
   m=re.search(r'\ssrc="/?(assets/[^"]+\.(?:webp|jpe?g))"',t)
   if m:r.setdefault(m[1],set()).add(f.stem)
 return r
def crear():
 from PIL import Image,ImageOps
 (R/'assets/m').mkdir(exist_ok=True);n=0
 for src in sorted(usadas()):
  im=None
  for w in ANCHOS:
   d=R/nombre(src,w)
   if d.exists():continue
   if im is None:im=ImageOps.exif_transpose(Image.open(R/src)).convert('RGB')
   if im.width<w*1.1:continue
   im.resize((w,round(im.height*w/im.width)),Image.LANCZOS).save(d,'WEBP',quality=64,method=6);n+=1
   if d.stat().st_size>(R/src).stat().st_size*.9:d.unlink();n-=1
 print(n,'fotos livianas nuevas')
 portadas()
def portadas():
 """La portada grande (la que ven computadoras y pantallas muy finas) baja una copia liviana; la original queda para ampliar."""
 from PIL import Image,ImageOps
 n=0
 for f in paginas():
  m=re.search(r'<img\b[^>]*fetchpriority="high"[^>]*>',f.read_text());q=m and re.search(r'\ssrc="/?(assets/[^"]+\.(?:webp|jpe?g))"',m[0])
  if not q or (R/q[1]).stat().st_size<90000:continue
  d=R/nombre(q[1],'full')
  if d.exists():continue
  im=ImageOps.exif_transpose(Image.open(R/q[1])).convert('RGB');w=min(im.width,1280)
  peso=(R/q[1]).stat().st_size*.75
  for calidad,ancho in((64,w),(52,w),(44,w)):
   im.resize((ancho,round(im.height*ancho/im.width)),Image.LANCZOS).save(d,'WEBP',quality=calidad,method=6)
   if d.stat().st_size<=peso:n+=1;break
  else:d.unlink()
 print(n,'portadas livianas nuevas')
def escribe(M):
 from PIL import Image
 U=usadas();G={}
 for src in sorted(U):
  small=[w for w in ANCHOS if (R/nombre(src,w)).exists()]
  if small:G[src]=[Image.open(R/src).width,small]
 M={'_':G,**{k:v for k,v in sorted(M.items()) if k!='_'}}
 J.write_text('{\n'+',\n'.join(json.dumps(k)+':'+json.dumps(v,ensure_ascii=False,separators=(',',':')) for k,v in M.items())+'\n}\n')
def medir():
 import threading,http.server,functools
 from PIL import Image
 from playwright.sync_api import sync_playwright
 class H(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a):pass
 srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(R)));threading.Thread(target=srv.serve_forever,daemon=True).start();u=f'http://127.0.0.1:{srv.server_port}/';M={}
 with sync_playwright() as p:
  b=p.chromium.launch()
  for k,vw in enumerate((390,1280)):
   q=b.new_page(viewport={'width':vw,'height':900},locale='es-DO');q.route('**/*',lambda r:r.continue_() if r.request.url.startswith(u) and 'medicion' not in r.request.url and not r.request.url.endswith('.mp4') else r.abort())
   for f in paginas():
    q.goto(u+f.name,wait_until='load')
    for s,w,h in q.evaluate("[...document.images].map(i=>{const r=i.getBoundingClientRect();return[decodeURI(new URL(i.src).pathname.slice(1)),r.width,r.height]})"):
     if w<1 or not (R/s).exists():continue
     # Una foto recortada (object-fit: cover) necesita el ancho que cubre también el alto.
     n=Image.open(R/s).size;w=max(w,h*n[0]/n[1]);c=M.setdefault(f.stem,{}).setdefault(s,[0,0]);c[k]=max(c[k],round(w*100/390) if k==0 else round(w))
  b.close()
 for v in M.values():
  for c in v.values():c[0]=min(c[0] or 100,120);c[1]=c[1] or 800
 escribe(M);print(len(M),'páginas medidas')
if __name__=='__main__':
 crear()
 if 'medir' in sys.argv:medir()
 else:escribe(json.loads(J.read_text()) if J.exists() else {})
