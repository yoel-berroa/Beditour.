"""Crea el video animado siguiente (o el indicado).
  python3 crear.py salida/ [--clave saona-en] [--historial historial.json]   → salida/<id>.mp4 y salida/ultimo.json
  python3 crear.py --muestra carpeta --clave X                                → solo fotogramas, sin voz
  --estilo viejo | auto | pegatinas | collage | show | trazo | liquido | cristal   → sin indicarlo, manda el archivo ESTILO"""
import sys,json,base64,subprocess,os,datetime,hashlib,difflib,re,unicodedata
from pathlib import Path
import numpy as np
from playwright.sync_api import sync_playwright
import guiones
sys.path.insert(0,str(Path(__file__).resolve().parent/'estilos'))
import elegir
aqui=Path(__file__).resolve().parent;FPS=30;arg=lambda n:sys.argv[sys.argv.index(n)+1] if n in sys.argv else None
fuente=base64.b64encode((aqui/'fuentes/Poppins-Bold.ttf').read_bytes()).decode()
html='<style>@font-face{font-family:Poppins;font-weight:100 900;src:url(data:font/ttf;base64,'+fuente+')}</style><body style="margin:0;background:#000"><canvas id="c" width="1080" height="1920"></canvas><script>'+(aqui/'motor.js').read_text()+'</script>'
nuevos=aqui/'estilos'
def estilo_pedido():
 """«viejo» dibuja como siempre; «auto» elige el estilo que mejor le va al video."""
 f=aqui/'ESTILO';e=arg('--estilo') or next((l.strip() for l in f.read_text().splitlines() if l.strip() and not l.startswith('#')),'viejo') if f.exists() or arg('--estilo') else 'viejo'
 if e not in ('viejo','auto',*elegir.ESTILOS):raise SystemExit('Estilo desconocido: '+e)
 return e
def b64(f):return base64.b64encode(Path(f).read_bytes()).decode()
def pagina_nueva(w,spec):
 import cv2,retoque
 b=w.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);p=b.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)))
 motor=(aqui/'motor.js').read_text();antes="c=document.getElementById('c'),x=c.getContext"
 if antes not in motor:raise SystemExit('motor.js cambió: revisar estilos')
 motor=motor.replace(antes,"c=document.getElementById('c');let x=c.getContext")
 tipos=''.join('@font-face{font-family:%s;src:url(data:font/ttf;base64,%s)}'%(n,b64(nuevos/'fuentes'/(n+'.ttf'))) for n in ('Anton','Comic'))
 p.set_content(html.split('<script>')[0].replace('<style>','<style>'+tipos)+'<script>'+motor+'\n'+(nuevos/'estilos.js').read_text()+'</script>')
 p.evaluate("async()=>{for(const f of ['800 40px Poppins','40px Anton','40px Comic'])await document.fonts.load(f)}")
 if err:raise SystemExit('Error de dibujo: '+err[0])
 web=aqui.parent.parent;I={}
 for f in {q for e in spec['escenas'] for q in [e['foto'],*e.get('fotos',[]),*(r['foto'] for r in e.get('tramos',[]))] if not q.startswith('d:')}:
  if not re.fullmatch(r'assets/[A-Za-z0-9/_-]+\.(webp|jpe?g)',f):raise SystemExit('Foto no válida: '+f)
  # Cada foto lleva solo el retoque que le falta (estilos/retoque.py); el original no cambia.
  m,_=retoque.retocar(cv2.imread(str(web/f)));I[f]='data:image/jpeg;base64,'+base64.b64encode(cv2.imencode('.jpg',m,[cv2.IMWRITE_JPEG_QUALITY,94])[1]).decode()
  k=540/max(m.shape[:2]);m=cv2.GaussianBlur(cv2.resize(m,None,fx=k,fy=k,interpolation=cv2.INTER_AREA),(0,0),7);I['b:'+f]='data:image/jpeg;base64,'+base64.b64encode(cv2.imencode('.jpg',m)[1]).decode()
 for f in {q for e in spec['escenas'] for q in e['fig']}|{'bus'}:I['f:'+f]='data:image/png;base64,'+b64(nuevos/'figuras'/(f+'.png'))
 I['t:kraft']='data:image/jpeg;base64,'+b64(nuevos/'texturas/kraft.jpg');I['t:diario']='data:image/png;base64,'+b64(nuevos/'texturas/diario.png')
 p.evaluate("async([f,s])=>{window.spec=s;window.IMG={};for(const k in f){const i=new Image();i.src=f[k];await i.decode();IMG[k]=i}}",[I,spec])
 for t in (nuevos/'transiciones').glob('*.glsl'):p.evaluate('([n,s])=>shader(n,s)',[t.stem,t.read_text()])
 return b,p
def pagina(w,spec):
 if spec.get('estilo'):return pagina_nueva(w,spec)
 b=w.chromium.launch();p=b.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)));p.set_content(html)
 p.evaluate("async()=>{await document.fonts.load('700 40px Poppins')}")
 if err:raise SystemExit('Error de dibujo: '+err[0])
 fotos={e['foto']:'data:image/webp;base64,'+base64.b64encode((aqui.parent.parent/e['foto']).read_bytes()).decode() for e in spec['escenas'] if re.fullmatch(r'assets/[a-z0-9/-]+\.webp',e.get('foto',''))}
 p.evaluate("async f=>{window.FOTOS={};for(const k in f){const i=new Image();i.src=f[k];await i.decode();FOTOS[k]=i}}",fotos)
 p.evaluate("s=>{window.spec=s}",spec);return b,p
def foto(p,t,nuevo=False):
 if nuevo:return base64.b64decode(p.evaluate('t=>nuevo(t)',t))
 return base64.b64decode(p.evaluate("t=>{frame(spec,t);return c.toDataURL('image/jpeg',.93).split(',')[1]}",t))
def plano(s):return re.sub('[^a-z0-9 ]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
def entendible(wav,dicho,l):
 """Vuelve a transcribir la voz: si no se parece a lo escrito, el video no sale."""
 from faster_whisper import WhisperModel
 from scipy.io import wavfile
 from scipy.signal import resample_poly
 a=resample_poly(wavfile.read(wav)[1].astype(np.float32)/32768,160,441).astype(np.float32)
 seg,_=WhisperModel('small',device='cpu',compute_type='int8').transcribe(a,language=l,initial_prompt='Bedi, Beditours, Bayahíbe, Saona, Samaná, Punta Cana.');oido=' '.join(s.text.strip() for s in seg)
 return max(difflib.SequenceMatcher(None,plano(d).replace(' ',''),plano(oido).replace(' ',''),autojunk=False).ratio() for d in dicho),oido
def main():
 his=Path(arg('--historial') or 'historial.json');usados=json.loads(his.read_text()) if his.exists() else []
 clave=arg('--clave')
 G=guiones.todos();clave=clave or guiones.rotacion(usados=usados,G=G)
 if clave not in G:clave,G=guiones.siguiente(usados)
 g=G[clave];l=g['idioma'];spec={'escenas':[dict(e) for e in g['escenas']]}
 est=estilo_pedido()
 if est!='viejo':elegir.vestir(spec,g,elegir.elegir(clave,G,usados) if est=='auto' else est,arg('--comienzo') or elegir.turno(usados));print('Estilo:',spec['estilo'])
 if '--muestra' in sys.argv:
  d=Path(arg('--muestra'));d.mkdir(parents=True,exist_ok=True);a=0
  for e in spec['escenas']:e['dur']=3.2
  with sync_playwright() as w:
   b,p=pagina(w,spec)
   for i,e in enumerate(spec['escenas']):(d/f'{i}.jpg').write_bytes(foto(p,a+2.3,'estilo' in spec));a+=3.2
   b.close()
  return
 import voz,musica
 from scipy.io import wavfile
 out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True);hoy=datetime.date.today().isoformat();vid=clave+datetime.datetime.now().strftime('-%Y%m%d-%H%M')
 a=0;voces=[]
 for e in spec['escenas']:
  v=voz.narrar(e['voz'],l);e['dv']=round(len(v)/44100,2);h=e['escena']=='gancho';e['dur']=round(max(2.2 if h else 2.8,(.12 if h else .5)+len(v)/44100+(1.7 if e['escena']=='cierre' else .35 if h else .55))*FPS)/FPS;voces.append((a+(.12 if h else .5),v));a+=e['dur']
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
  tasa=['-preset','medium','-crf','22','-maxrate','2200k','-bufsize','4400k'] if 'estilo' not in spec else ['-preset','slow','-crf','21','-maxrate',f'{int(min(6000,17.2e6*8/1000/dur-150))}k','-bufsize','6000k']
  f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',str(FPS),'-i','-','-i',str(out/'m.wav'),'-map','0:v','-map','1:a','-vf','scale=out_range=tv,format=yuv420p','-c:v','libx264',*tasa,'-g','60','-c:a','aac','-b:a','128k','-ar','44100','-shortest','-movflags','+faststart',tmp],stdin=subprocess.PIPE)
  for i in range(round(dur*FPS)):f.stdin.write(foto(p,i/FPS,'estilo' in spec))
  f.stdin.close();r=f.wait();b.close()
 if r:raise SystemExit('ffmpeg falló')
 os.replace(tmp,mp4);(out/'m.wav').unlink();n=mp4.stat().st_size
 red='\n\n'+('Reserva en Beditours.com o escríbenos por WhatsApp: +1 829 977 2410.' if l=='es' else 'Book at Beditours.com or message us on WhatsApp: +1 829 977 2410.')+'\n'+g['tags']+' #Beditours'
 (out/'ultimo.json').write_text(json.dumps(dict(id=vid,clave=clave,fecha=hoy,archivo=mp4.name,bytes=n,sha256=hashlib.sha256(mp4.read_bytes()).hexdigest(),segundos=round(dur,1),idioma=l,tour=g['tour'],ruta=g['ruta'],estilo=spec.get('estilo','viejo'),gancho=spec.get('gancho'),fotos=[[e['escena'],r['motivo'],r['foto']] for e in spec['escenas'] for r in e.get('tramos',[])],titulo=g['titulo'],caption=g['caption']+red,claridad=round(nota,2),dice=dicho,oido=oido),ensure_ascii=False,indent=1))
 (out/'historial.json').write_text(json.dumps([*usados,clave],ensure_ascii=False));print(mp4,round(n/1e6,1),'MB',round(dur,1),'s')
 if nota<.78 or not 6<dur<115 or n>19_000_000:raise SystemExit('El video no pasó el control de calidad')
main()
