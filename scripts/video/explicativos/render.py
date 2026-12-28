import sys,json,base64,subprocess,os,glob
from playwright.sync_api import sync_playwright
A=os.path.dirname(os.path.abspath(__file__));R=A+'/../';sys.path[:0]=[A+'/guiones',A];sys.dont_write_bytecode=True
# Uso: python render.py <guion> <carpeta con spec.json, f/ (fotos) y pis/ (piscina natural)> muestra | portada <png> | <parte> <de cuántas>
g=__import__(sys.argv[1]);os.chdir(sys.argv[2]);sys.argv=['x',*sys.argv[3:]]
ESC=open(A+'/escena-'+getattr(g,'ESCENA',g.SALIDA[6:])+'.js').read()
_d=A+'/escena-'+getattr(g,'ESCENA','')+'-dibujos.js'
if os.path.exists(_d):ESC+=open(_d).read()
if hasattr(g,'DIBUJOS'):ESC+=open(A+'/escena-'+g.DIBUJOS+'-dibujos.js').read()
for es,tr in g.U.items():
 assert "'"+es+"'" in ESC,es;ESC=ESC.replace("'"+es+"'",json.dumps(tr,ensure_ascii=False))
S=json.load(open('spec.json'));NP=len(glob.glob('pis/*.jpg'));b=lambda f:base64.b64encode(open(f,'rb').read()).decode()
def pagina(w):
 br=w.chromium.launch();p=br.new_page();er=[];p.on('pageerror',lambda e:er.append(str(e)))
 mo=open(R+'motor.js').read();a="c=document.getElementById('c'),x=c.getContext";assert a in mo;mo=mo.replace(a,"c=document.getElementById('c');let x=c.getContext").replace('W=1080,H=1920,c=','W=1080,H=1920;const c=') if False else mo.replace(a,"c=document.getElementById('c');let x=c.getContext")
 p.set_content('<style>@font-face{font-family:Poppins;font-weight:100 900;src:url(data:font/ttf;base64,'+b(R+'fuentes/Poppins-Bold.ttf')+')}body{margin:0}</style><canvas id=c width=1080 height=1920 style="display:none"></canvas><canvas id=v width=1920 height=1080></canvas><script>'+mo+'\nconst NP='+str(NP)+';\n'+ESC+'</script>')
 if er:raise SystemExit(er[0])
 p.evaluate("()=>document.fonts.load('700 40px Poppins')")
 for f in glob.glob('f/*.jpg'):p.evaluate('([k,u])=>carga(k,u)',[os.path.basename(f)[:-4],'data:image/jpeg;base64,'+b(f)])
 for i in range(1,NP+1):p.evaluate('([k,u])=>carga(k,u)',[f'p{i}','data:image/jpeg;base64,'+b(f'pis/{i:04d}.jpg')])
 p.evaluate('s=>{window.spec=s;prepara()}',S);return br,p,er
def foto(p,t,q=.94):return base64.b64decode(p.evaluate("([t,q])=>{cuadro(t);return cv.toDataURL('image/jpeg',q).split(',')[1]}",[t,q]))
with sync_playwright() as w:
 br,p,er=pagina(w)
 if sys.argv[1]=='muestra':
  os.makedirs('mu',exist_ok=True)
  for f in glob.glob('mu/*'):os.remove(f)
  T=p.evaluate("TOMAS.map(q=>[q.a,q.b,q.v])")
  for i,(a,z,v) in enumerate(T):open(f'mu/{i:02d}.jpg','wb').write(foto(p,a+(z-a)*.72))
  print(len(T),er)
 else:
  k,n=int(sys.argv[1]),int(sys.argv[2]);N=round(S['dur']*30);a,z=N*k//n,N*(k+1)//n;t=f'parte{k}.tmp.mp4'
  f=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','scale=out_range=tv,format=yuv420p','-c:v','libx264','-preset','fast','-b:v',f"{min(6000,int(92e6*8/S['dur']/1000-200))}k",'-maxrate','8000k','-bufsize','12000k','-g','60','-threads','1',t],stdin=subprocess.PIPE)
  for i in range(a,z):f.stdin.write(foto(p,i/30))
  f.stdin.close();assert f.wait()==0 and not er,er;os.replace(t,f'parte{k}.mp4');print('ok',k)
 br.close()
