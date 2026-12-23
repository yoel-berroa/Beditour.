"""Crea el video animado siguiente (o el indicado).
  python3 crear.py salida/ [--clave saona-en] [--historial historial.json]   → salida/<id>.mp4 y salida/ultimo.json
  python3 crear.py --muestra carpeta --clave X                                → solo fotogramas, sin voz"""
import sys,json,base64,subprocess,os,datetime,hashlib,difflib,re,unicodedata
from pathlib import Path
import numpy as np
from playwright.sync_api import sync_playwright
import guiones
aqui=Path(__file__).resolve().parent;FPS=30;arg=lambda n:sys.argv[sys.argv.index(n)+1] if n in sys.argv else None
fuente=base64.b64encode((aqui/'fuentes/Poppins-Bold.ttf').read_bytes()).decode()
html='<style>@font-face{font-family:Poppins;font-weight:100 900;src:url(data:font/ttf;base64,'+fuente+')}</style><body style="margin:0;background:#000"><canvas id="c" width="1080" height="1920"></canvas><script>'+(aqui/'motor.js').read_text()+'</script>'
def pagina(w,spec):
 b=w.chromium.launch();p=b.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)));p.set_content(html)
 p.evaluate("async()=>{await document.fonts.load('700 40px Poppins')}")
 if err:raise SystemExit('Error de dibujo: '+err[0])
 fotos={e['foto']:'data:image/webp;base64,'+base64.b64encode((aqui.parent.parent/e['foto']).read_bytes()).decode() for e in spec['escenas'] if re.fullmatch(r'assets/[a-z0-9/-]+\.webp',e.get('foto',''))}
 p.evaluate("async f=>{window.FOTOS={};for(const k in f){const i=new Image();i.src=f[k];await i.decode();FOTOS[k]=i}}",fotos)
 p.evaluate("s=>{window.spec=s}",spec);return b,p
def foto(p,t):return base64.b64decode(p.evaluate("t=>{frame(spec,t);return c.toDataURL('image/jpeg',.93).split(',')[1]}",t))
def plano(s):return re.sub('[^a-z0-9 ]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
def entendible(wav,dicho,l):
 """Vuelve a transcribir la voz: si no se parece a lo escrito, el video no sale."""
 from faster_whisper import WhisperModel
 from scipy.io import wavfile
 from scipy.signal import resample_poly
 a=resample_poly(wavfile.read(wav)[1].astype(np.float32)/32768,160,441).astype(np.float32)
 seg,_=WhisperModel('small',device='cpu',compute_type='int8').transcribe(a,language=l,initial_prompt='Beditours, Bayahíbe, Saona, Samaná, Punta Cana.');oido=' '.join(s.text.strip() for s in seg)
 return max(difflib.SequenceMatcher(None,plano(d).replace(' ',''),plano(oido).replace(' ',''),autojunk=False).ratio() for d in dicho),oido
def main():
 his=Path(arg('--historial') or 'historial.json');usados=json.loads(his.read_text()) if his.exists() else []
 clave=arg('--clave')
 if clave:G=guiones.todos()
 else:clave,G=guiones.siguiente(usados)
 g=G[clave];l=g['idioma'];spec={'escenas':[dict(e) for e in g['escenas']]}
 if '--muestra' in sys.argv:
  d=Path(arg('--muestra'));d.mkdir(parents=True,exist_ok=True);a=0
  for e in spec['escenas']:e['dur']=3.2
  with sync_playwright() as w:
   b,p=pagina(w,spec)
   for i,e in enumerate(spec['escenas']):(d/f'{i}.jpg').write_bytes(foto(p,a+2.3));a+=3.2
   b.close()
  return
 import voz,musica
 from scipy.io import wavfile
 out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True);hoy=datetime.date.today().isoformat();vid=clave+datetime.datetime.now().strftime('-%Y%m%d-%H%M')
 a=0;voces=[]
 for e in spec['escenas']:
  v=voz.narrar(e['voz'],l);e['dur']=round(max(2.8,.5+len(v)/44100+(1.7 if e['escena']=='cierre' else .55))*FPS)/FPS;voces.append((a+.5,v));a+=e['dur']
 dur=a;pista=np.zeros(int(a*44100)+44100)
 for t,v in voces:i=int(t*44100);pista[i:i+len(v)]+=v
 rms=np.array([np.sqrt(np.mean(pista[i*1470:i*1470+1470]**2)) for i in range(round(a*FPS))]);spec['boca']=[round(float(x),2) for x in np.clip((rms-.025)/.2,0,1)]
 wavfile.write(str(out/'voz.wav'),44100,(np.clip(pista,-1,1)*30000).astype(np.int16))
 dicho=' '.join(voz.hablado(e['voz'],l) for e in spec['escenas']);nota,oido=entendible(str(out/'voz.wav'),[dicho,' '.join(e['voz'] for e in spec['escenas'])],l);print('Claridad de la voz:',round(nota,2));print('DICE:',dicho);print('SE OYE:',oido)
 cortes=list(np.cumsum([e['dur'] for e in spec['escenas'][:-1]]));tema=sum(map(ord,clave))%3
 musica.crear(str(out/'m.wav'),dur,cortes,tema,pista)
 mp4=out/f'{vid}.mp4';tmp=str(out/'t.tmp.mp4')
 with sync_playwright() as w:
  b,p=pagina(w,spec)
  f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',str(FPS),'-i','-','-i',str(out/'m.wav'),'-map','0:v','-map','1:a','-vf','scale=out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf','22','-maxrate','2200k','-bufsize','4400k','-g','60','-c:a','aac','-b:a','128k','-ar','44100','-shortest','-movflags','+faststart',tmp],stdin=subprocess.PIPE)
  for i in range(round(dur*FPS)):f.stdin.write(foto(p,i/FPS))
  f.stdin.close();r=f.wait();b.close()
 if r:raise SystemExit('ffmpeg falló')
 os.replace(tmp,mp4);(out/'m.wav').unlink();n=mp4.stat().st_size
 red='\n\n'+('Reserva en Beditours.com o escríbenos por WhatsApp: +1 829 977 2410.' if l=='es' else 'Book at Beditours.com or message us on WhatsApp: +1 829 977 2410.')+'\n'+g['tags']+' #Beditours'
 (out/'ultimo.json').write_text(json.dumps(dict(id=vid,clave=clave,fecha=hoy,archivo=mp4.name,bytes=n,sha256=hashlib.sha256(mp4.read_bytes()).hexdigest(),segundos=round(dur,1),idioma=l,tour=g['tour'],ruta=g['ruta'],titulo=g['titulo'],caption=g['caption']+red,claridad=round(nota,2),dice=dicho,oido=oido),ensure_ascii=False,indent=1))
 (out/'historial.json').write_text(json.dumps([*usados,clave],ensure_ascii=False));print(mp4,round(n/1e6,1),'MB',round(dur,1),'s')
 if nota<.78 or not 6<dur<115 or n>19_000_000:raise SystemExit('El video no pasó el control de calidad')
main()
