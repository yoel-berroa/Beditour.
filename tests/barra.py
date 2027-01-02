"""Barra de arriba: el logo lleva al inicio, se esconde al bajar, vuelve al subir un poco y no aparece con la reserva abierta. Sin red."""
import os,sys
from pathlib import Path
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'scripts'));os.environ.setdefault('LOCAL','1')
import revision_botones as r
from playwright.sync_api import sync_playwright
ve="(()=>{const h=document.querySelector('body>header'),q=h.getBoundingClientRect();return getComputedStyle(h).visibility==='visible'&&q.bottom>20})()"
def rueda(p,y):
 p.evaluate("y=>new Promise(z=>{const a=scrollY,n=8;let i=0;const f=()=>{scrollTo({top:a+y*++i/n,behavior:'instant'});i<n?requestAnimationFrame(f):setTimeout(z,420)};f()})",y)
with sync_playwright() as pw:
 m,d=r.EQUIPOS.get(os.getenv('DISPOSITIVO',''),('chromium','Pixel 7'));b=getattr(pw,m).launch()
 for w in(None,1366):
  o=dict(pw.devices[d]) if not w else {'viewport':{'width':w,'height':768}};o.pop('default_browser_type',None)
  x=b.new_context(**o,locale='es-DO');p=x.new_page();p.set_default_timeout(8000);err=[];p.on('pageerror',lambda e:err.append(str(e)));p.route('**/*',r.handle)
  for u,casa in(('/','/'),('/isla-saona','/'),('/delfines-explorer-punta-cana','/'),('/guia-que-llevar-a-punta-cana','/'),('/excursiones-desde-miches','/'),('/en/isla-saona','/en/'),('/en/','/en/')):
   p.goto('https://beditours.com'+u);p.wait_for_timeout(1100);assert p.evaluate(ve),(u,'inicio')
   rueda(p,900);assert not p.evaluate(ve),(w,u,'no se esconde')
   rueda(p,-40);assert p.evaluate(ve),(w,u,'no vuelve')
   rueda(p,300);assert not p.evaluate(ve),(w,u,'no se vuelve a esconder')
   rueda(p,-5000);assert p.evaluate(ve),(w,u,'arriba')
   if 'saona' in u or 'delfines' in u:
    r.abrir(p);p.wait_for_timeout(500);assert not p.evaluate(ve),(w,u,'aparece con la reserva');p.keyboard.press('Escape');p.wait_for_timeout(200)
    if p.evaluate("document.documentElement.classList.contains('d-abierto')"):p.goto('https://beditours.com'+u);p.wait_for_timeout(900)
    else:rueda(p,-5000)
   a=p.locator('body>header :is(strong>a,a.brand)');q=a.bounding_box();assert q['height']>=44 and q['width']>100,(u,q)
   if u==casa:rueda(p,600);rueda(p,-40)
   p.mouse.click(q['x']+14,q['y']+q['height']/2)
   p.wait_for_timeout(1300);assert p.evaluate('location.pathname')==casa and p.evaluate('scrollY')<5,(w,u,p.url)
   assert not err,(u,err);print('ok',w or 'teléfono',u,flush=True)
  x.close()
print('Barra de arriba OK')
