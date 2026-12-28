"""Fotogramas sueltos en una lámina: python3 ver.py <guion> <carpeta ya montada> <salida.jpg> <visual@segundos> …  Ej.: z:pies@2.5"""
import sys,os
a=sys.argv;L=a[4:];sal=a[3];A=os.path.dirname(os.path.abspath(__file__))+'/';sys.argv=['x',a[1],a[2],'no']
exec(open(A+'render.py').read().split('with sync_playwright() as w:')[0].replace('__file__',repr(A+'render.py')))
import io;from PIL import Image
with sync_playwright() as w:
 br,p,er=pagina(w);T=p.evaluate("TOMAS.map(q=>[q.a,q.b,q.v])");im=[]
 for l in L:
  v,s=l.split('@');q=[t for t in T if t[2]==v][0];print(v,round(q[1]-q[0],1));im.append(Image.open(io.BytesIO(foto(p,q[0]+float(s)))).resize((960,540)))
 W=Image.new('RGB',(1920,540*((len(im)+1)//2)))
 for i,m in enumerate(im):W.paste(m,(i%2*960,i//2*540))
 W.save(sal);print(er);br.close()
