"""Retoque a medida de cada foto: mide qué le falta y corrige solo eso, con topes para que se vea natural.
El original no se cambia: se aplica al crear videos y fotos de redes. No altera personas, objetos ni lugares: solo luz, color y nitidez.
  python3 retoque.py            → informe de todas las fotos del catálogo
  python3 retoque.py hoja.jpg   → además, comparación antes / después"""
import json,sys
from pathlib import Path
import cv2,numpy as np
def mide(m):
 q=540/max(m.shape[:2]);p=cv2.resize(m,None,fx=q,fy=q,interpolation=cv2.INTER_AREA) if q<1 else m
 L,a,b=cv2.split(cv2.cvtColor(p,cv2.COLOR_BGR2LAB));a=a.astype(np.float32)-128;b=b.astype(np.float32)-128;c=np.hypot(a,b)
 n1=1080/max(m.shape[:2]);g=cv2.cvtColor(cv2.resize(m,None,fx=n1,fy=n1,interpolation=cv2.INTER_AREA) if n1<1 else m,cv2.COLOR_BGR2GRAY)
 return dict(medio=float(np.median(L)),negro=float(np.percentile(L,1)),blanco=float(np.percentile(L,99)),sombras=float((L<45).mean()),color=float(c.mean()),nitidez=float(cv2.Laplacian(g,cv2.CV_64F).var()))
def receta(d):
 """Qué le hace falta. Vacío = la foto ya está bien y no se toca."""
 r={}
 if d['medio']<100:r['aclarar']=round(min(.22,(100-d['medio'])/100*.45+.04),3)
 elif d['medio']>182:r['oscurecer']=round(min(.12,(d['medio']-182)/100*.4+.03),3)
 n=max(0,min(14,(d['negro']-14)*.6));w=max(0,min(18,(238-d['blanco'])*.6))
 if n>3 or w>4:r['contraste']=(round(n,1),round(w,1))
 if d['color']<22:r['color']=round(min(1.15,1+(22-d['color'])*.014+.03),3)
 elif d['color']>40:r['calmar_color']=round(max(.88,1-(d['color']-40)*.012),3)
 if d['nitidez']<260:r['nitidez']=round(min(.7,.25+(260-d['nitidez'])/260*.5),2)
 return r
def retocar(m):
 """Recibe y devuelve BGR uint8. Devuelve también la receta aplicada."""
 r=receta(mide(m))
 if not r:return m,r
 L,a,b=cv2.split(cv2.cvtColor(m,cv2.COLOR_BGR2LAB));v=np.arange(256,dtype=np.float32)
 if 'contraste' in r:n,w=r['contraste'];v=np.clip((v-n)*255/(255-n-w),0,255)
 g=r.get('aclarar',0)-r.get('oscurecer',0)
 if g:v=255*np.power(v/255,1/(1+g) if g>0 else 1-g)
 L=cv2.LUT(L,v.round().astype(np.uint8))
 s=r.get('color') or r.get('calmar_color') or 1
 if s!=1:
  # Al subir el color, lo que ya es intenso sube menos (así la piel y el mar no se exageran). El tono no se toca: el mar y la arena son los de verdad.
  x=np.arange(256,dtype=np.float32)-128;f=1+(s-1)*(1-np.clip(np.abs(x)/60,0,1)) if s>1 else s;t=np.clip(x*f+128,0,255).round().astype(np.uint8);a,b=cv2.LUT(a,t),cv2.LUT(b,t)
 if 'nitidez' in r:L=cv2.addWeighted(L,1+r['nitidez'],cv2.GaussianBlur(L,(0,0),max(.8,max(m.shape[:2])/1080*1.2)),-r['nitidez'],0)
 return cv2.cvtColor(cv2.merge([L,a,b]),cv2.COLOR_LAB2BGR),r
if __name__=='__main__':
 aqui=Path(__file__).resolve().parent;R=aqui.parent.parent.parent;import collections;C=collections.Counter();P=[]
 for f in json.loads((aqui/'catalogo.json').read_text()):
  m=cv2.imread(str(R/f));o,r=retocar(m);C.update(list(r) or ['sin tocar']);P.append((f,m,o,r));print(f.replace('assets/','').ljust(46),r or 'está bien',{k:round(v) for k,v in mide(m).items()} if '-v' in sys.argv else '')
 print(len(P),'fotos',dict(C))
 if len(sys.argv)>1 and sys.argv[1].endswith('.jpg'):
  P=sorted((p for p in P if p[3]),key=lambda p:-float(cv2.absdiff(p[1],p[2]).mean()))[:24];t=lambda m:cv2.resize(m,(300,200),interpolation=cv2.INTER_AREA)
  F=[np.vstack([t(m),t(o)]) for _,m,o,_ in P];F+=[F[0]*0]*(-len(F)%8);cv2.imwrite(sys.argv[1],np.vstack([np.hstack(F[i:i+8]) for i in range(0,len(F),8)]))
  for p in P:print('  ',p[0].split('/')[-1],p[3])
