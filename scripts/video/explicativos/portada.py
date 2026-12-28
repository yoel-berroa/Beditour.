"""Portada del video (1280×720 para YouTube y webp para la página).
Uso, con la carpeta ya armada: python portada.py <guion> <carpeta> "<línea pequeña>" "<título>" "<etiqueta>" <salida.jpg> <salida.webp>"""
import sys,os
_a=sys.argv;L=_a[3:6];J,WB=map(os.path.abspath,_a[6:8]);sys.argv=['x',_a[1],_a[2],'no']
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'render.py')).read().split('with sync_playwright() as w:')[0])
from PIL import Image
import io
with sync_playwright() as w:
 br,p,er=pagina(w)
 p.evaluate("""([a,b,s,foto,izq])=>{x=m;x.setTransform(1,0,0,1,0,0);const i=I[foto],q=Math.max(1920/i.width,1080/i.height);x.drawImage(i,izq?0:1920-i.width*q,(1080-i.height*q)*.55,i.width*q,i.height*q);
 const g=x.createLinearGradient(0,0,1500,0);g.addColorStop(0,'rgba(0,26,63,.94)');g.addColorStop(.42,'rgba(0,26,63,.72)');g.addColorStop(1,'rgba(0,26,63,0)');x.fillStyle=g;x.fillRect(0,0,1920,1080);
 x.shadowColor='rgba(0,20,45,.6)';x.shadowBlur=24;txt(a,90,215,96,'#fff');let z=190;x.font=`700 ${z}px Poppins`;while(x.measureText(b).width>1020){z--;x.font=`700 ${z}px Poppins`}txt(b,84,395,z,'#ffcf48');x.shadowColor='transparent';
 x.font='700 37px Poppins';const n=x.measureText(s).width+72;fill(TQ,()=>rr(90,462,n,88,44));txt(s,126,519,37,NAVY);window.BOCA=.75;_bird(330,872,1.24,1.2083,{wave:true})}""",[*L,getattr(g,"PORTADA","playa-palmeras"),getattr(g,"PORTADA_IZQ",False)])
 im=Image.open(io.BytesIO(base64.b64decode(p.evaluate("()=>cv.toDataURL('image/jpeg',.95).split(',')[1]"))));br.close();assert not er,er
im.resize((1280,720),Image.LANCZOS).save(J,quality=92);im.resize((960,540),Image.LANCZOS).save(WB,quality=80,method=6)
