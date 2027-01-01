"""Saludo especial de Bedi (Año Nuevo). No entra en la cola de las redes: sale en la publicación «videos-prueba».
  python3 crear.py salida/            → salida/saludo-anio-nuevo.mp4
  python3 crear.py --muestra carpeta  → fotogramas sin voz"""
import sys,json,base64,subprocess,re
from pathlib import Path
import numpy as np
from playwright.sync_api import sync_playwright
aqui=Path(__file__).resolve().parent;base=aqui.parent;web=base.parent.parent;sys.path[:0]=[str(base),str(base/'estilos')]
FPS=30;A='assets/'
ESC=[dict(escena='hola',voz='¡Hola! Soy Bedi, la cotorra de Beditours. ¡Feliz año nuevo!'),
 dict(escena='gracias',voz='Gracias por tu cariño, y por confiar en nosotros.',fotos=[A+'parque/zipline-familia.webp',A+'catalina/snorkeling-grupo.webp',A+'buggy/buggies-en-grupo.webp']),
 dict(escena='deseos',voz='Que este año te traiga salud, paz, y mucho amor.'),
 dict(escena='falten',voz='Que nunca te falten el sol, el mar, y la gente que más quieres.',fotos=[A+'saona/originales/playa-palmeras.webp',A+'catalina/barco-aguas-turquesas.webp',A+'catalina/snorkeling-familia.webp']),
 dict(escena='aventura',voz='Y que cada día sea una nueva aventura.',fotos=[A+'parque/zipline-altura.webp',A+'parque/caballos-sendero.webp',A+'samana/cayo-levantado-costa.webp']),
 dict(escena='final',voz='De parte de toda la familia Beditours, ¡feliz dos mil veintisiete!')]
b64=lambda f:base64.b64encode(Path(f).read_bytes()).decode()
def pagina(w,spec):
 import cv2,retoque
 b=w.chromium.launch();p=b.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)))
 motor=(base/'motor.js').read_text();a="c=document.getElementById('c'),x=c.getContext";w0="sin(t*9)*.45-1.15";assert a in motor and w0 in motor
 motor=motor.replace(a,"c=document.getElementById('c');let x=c.getContext").replace(w0,"sin(t*9)*.35+1.45")  # aquí saluda con el ala en alto
 p.set_content('<style>@font-face{font-family:Poppins;font-weight:100 900;src:url(data:font/ttf;base64,'+b64(base/'fuentes/Poppins-Bold.ttf')+')}</style><body style="margin:0"><canvas id="c" width="1080" height="1920"></canvas><script>'+motor+'\n'+(aqui/'anio.js').read_text()+'</script>')
 p.evaluate("async()=>{await document.fonts.load('800 40px Poppins')}")
 I={}
 for f in {q for e in spec['escenas'] for q in e.get('fotos',[])}:
  m,_=retoque.retocar(cv2.imread(str(web/f)));I[f]='data:image/jpeg;base64,'+base64.b64encode(cv2.imencode('.jpg',m,[cv2.IMWRITE_JPEG_QUALITY,93])[1]).decode()
 p.evaluate("async([f,s])=>{window.spec=s;window.IMG={};for(const k in f){const i=new Image();i.src=f[k];await i.decode();IMG[k]=i}prepara()}",[I,spec])
 if err:raise SystemExit('Error de dibujo: '+err[0])
 return b,p
foto=lambda p,t:base64.b64decode(p.evaluate('t=>cuadro(t)',t))
def main():
 spec={'escenas':[dict(e) for e in ESC]}
 if '--muestra' in sys.argv:
  d=Path(sys.argv[-1]);d.mkdir(parents=True,exist_ok=True);a=0
  for e,n in zip(spec['escenas'],(5,4.2,4.4,5,3.8,7)):e['dur']=n;e['dv']=n-(2.8 if e['escena']=='final' else 1)
  with sync_playwright() as w:
   b,p=pagina(w,spec);k=0
   for e in spec['escenas']:
    for q in (.3,.62,.93):(d/f'{k:02d}.jpg').write_bytes(foto(p,a+e['dur']*q));k+=1
    a+=e['dur']
   b.close()
  return
 import voz,musica;from scipy.io import wavfile
 from scipy.signal import butter,sosfilt,resample_poly
 out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True);a=0;V=[]
 for e in spec['escenas']:
  v=voz.narrar(e['voz'],'es');e['dv']=round(len(v)/44100,2);e['dur']=round((.5+len(v)/44100+(3 if e['escena']=='final' else .6))*FPS)/FPS;V.append((a+.5,v));a+=e['dur']
 dur=a;spec['total']=dur;pista=np.zeros(int(a*44100)+44100)
 for t,v in V:i=int(t*44100);pista[i:i+len(v)]+=v
 rms=np.array([np.sqrt(np.mean(pista[i*1470:i*1470+1470]**2)) for i in range(round(a*FPS))]);spec['boca']=[round(float(q),2) for q in np.clip((rms-.025)/.2,0,1)]
 wavfile.write(str(out/'voz.wav'),44100,(np.clip(pista,-1,1)*30000).astype(np.int16))
 from faster_whisper import WhisperModel
 seg,_=WhisperModel('small',device='cpu',compute_type='int8').transcribe(resample_poly(np.clip(pista,-1,1),160,441).astype(np.float32),language='es',initial_prompt='Bedi, Beditours.');print('SE OYE:',' '.join(s.text.strip() for s in seg))
 musica.crear(str(out/'m.wav'),dur,list(np.cumsum([e['dur'] for e in spec['escenas'][:-1]])),2,pista)
 tmp=out/'t.mp4'
 with sync_playwright() as w:
  b,p=pagina(w,spec);F=p.evaluate('FUEGOS')
  # Estallidos suaves, debajo de la voz.
  R,m=wavfile.read(out/'m.wav');m=m.astype(np.float64)/32768;g=np.random.default_rng(3)
  for f in F:
   t=np.arange(int(R*.9))/R;s=sosfilt(butter(2,[70,420],'band',fs=R,output='sos'),g.standard_normal(len(t)))*np.exp(-t*9)*1.3+sosfilt(butter(2,[2500,9000],'band',fs=R,output='sos'),g.standard_normal(len(t))*(g.random(len(t))>.985))*np.exp(-t*3.2)*1.6
   i=int(f[0]*R);s=s[:max(0,len(m)-i)]*.16*f[4];pan=(f[1]/1080-.5)*.7;m[i:i+len(s),0]+=s*(1-pan);m[i:i+len(s),1]+=s*(1+pan)
  wavfile.write(out/'m.wav',R,(np.clip(m,-.98,.98)*32767).astype(np.int16))
  f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',str(FPS),'-i','-','-i',str(out/'m.wav'),'-vf','scale=out_range=tv,format=yuv420p','-c:v','libx264','-preset','slow','-crf','20','-maxrate','4500k','-bufsize','6000k','-g','60','-c:a','aac','-b:a','160k','-ar','44100','-shortest','-movflags','+faststart',str(tmp)],stdin=subprocess.PIPE)
  for i in range(round(dur*FPS)):f.stdin.write(foto(p,i/FPS))
  f.stdin.close();r=f.wait();b.close()
 if r:raise SystemExit('ffmpeg falló')
 tmp.replace(out/'saludo-anio-nuevo.mp4');print(round(dur,1),'s',(out/'saludo-anio-nuevo.mp4').stat().st_size)
main()
