"""Freno activo con el diseño real: en cada formulario la casilla se ve en la pantalla de reserva, no la tapa nada, y la reserva termina.
DISPOSITIVO=iphone|iphone-chico|android|computadora|mac. Turnstile simulado, sin red ni reservas."""
import os,sys
os.environ['LOCAL']='1'
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import revision_botones as r
STUB="window.turnstile={render:(el,o)=>{el.innerHTML='<button type=button id=casilla style=\"width:100%;height:65px\">Soy una persona</button>';el.firstChild.onclick=()=>o.callback('COMPROBANTE');return 'w'},remove(){},reset(){}}"
base=r.handle;pedidas=[];vistas=[];ahora=''
def handle(route):
 q=route.request
 if q.url.startswith('https://challenges.cloudflare.com/'):return route.fulfill(content_type='text/javascript',body=STUB)
 if q.url.endswith('/create-reservation') and q.method=='POST' and not q.post_data_json.get('action') and not q.post_data_json.get('human'):
  pedidas.append(q.post_data_json);return route.fulfill(status=428,headers=r.H,json=dict(ok=False,code='HUMAN',message='x'))
 return base(route)
tap0=r.tap
def tap(p,sel):
 n=len(pedidas);tap0(p,sel)
 if not sel.startswith('.d-res-pie'):return
 for _ in range(15):
  if len(pedidas)>n:break
  p.wait_for_timeout(100)
 else:return
 p.wait_for_selector('#casilla');p.wait_for_timeout(500)
 if os.getenv('FOTO')==ahora:p.screenshot(path='/tmp/freno-pantalla.png')
 v=p.evaluate("""()=>{const b=document.getElementById('casilla').getBoundingClientRect(),q=document.querySelector('#bt-humano p').getBoundingClientRect(),e=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
  return {dentro:b.top>=0&&b.bottom<=innerHeight&&b.left>=0&&b.right<=innerWidth&&q.top>=0,libre:e?.id==='casilla',ancho:document.documentElement.scrollWidth<=innerWidth}}""")
 assert all(v.values()),(ahora,v);tap0(p,'#casilla');vistas.append(ahora)
r.handle,r.tap=handle,tap
casos=['isla-saona','isla-saona-desde-santo-domingo','isla-saona-desde-bayahibe','saona-vip-4-playas','isla-catalina','santo-domingo','samana','buggy','jet-ski-punta-cana','zip-line-punta-cana','delfines-funtastic-punta-cana','lancha-privada','barco-privado','catamaran-privado-punta-cana','en:isla-saona','de:isla-catalina']
with sync_playwright() as pw:
 m,d=r.EQUIPOS.get(os.getenv('DISPOSITIVO',''),('chromium',None));b=getattr(pw,m).launch()
 for c in casos:
  ahora=c;lang,_,slug=c.rpartition(':');x=b.new_context(**(dict(pw.devices[d]) if d else dict(viewport=dict(width=360,height=640),has_touch=True)),locale='es-DO');p=x.new_page();p.set_default_timeout(7000);err=[];p.on('pageerror',lambda e:err.append(str(e)));p.route('**/*',handle)
  r.tour(p,slug,lang='/'+lang if lang else '');assert vistas[-1:]==[c] and not err,(c,err)
  a={k:v for k,v in r.sent[-1].items() if k!='human'};assert r.sent[-1]['human']=='COMPROBANTE' and a==pedidas[-1],c
  x.close();print('ok',c,flush=True)
 b.close()
print('Freno con el diseño real OK:',os.getenv('DISPOSITIVO','360x640'))
