"""Delfines: un hotel fuera de las hojas solo puede ir por su cuenta y ve llegada e inicio. Diseño real, sin red ni reservas."""
import os,sys
from pathlib import Path
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'scripts'));os.environ.setdefault('LOCAL','1')
import revision_botones as r
from playwright.sync_api import sync_playwright
H=['8:30 AM','9:30 AM','10:30 AM','11:30 AM','1:10 PM','2:10 PM']
with sync_playwright() as pw:
 m,d=r.EQUIPOS.get(os.getenv('DISPOSITIVO',''),('chromium','Pixel 7'));b=getattr(pw,m).launch();o=dict(pw.devices[d]);o.pop('default_browser_type',None)
 for lang,s in [('','delfines-punta-cana'),('','delfines-explorer-punta-cana')]+[('/'+l,'delfines-punta-cana') for l in('en','fr','pt','it','de')]:
  x=b.new_context(**o,locale='es-DO');p=x.new_page();p.set_default_timeout(8000);err=[];p.on('pageerror',lambda e:err.append(str(e)));p.route('**/*',r.handle)
  p.goto('https://beditours.com'+lang+'/'+s);p.wait_for_timeout(1300);r.abrir(p);r.zona(p,'pc');p.wait_for_timeout(300)
  q='#q1' if 'explorer' in s else '#q0'
  if p.input_value(q)=='0':p.locator(q).evaluate("e=>{e.value=1;e.dispatchEvent(new Event('input',{bubbles:true}))}")
  r.paso(p,2);h=p.locator('#hotel');a=p.locator('#df-outside')
  for modo in('boton','boton','boton','escrito'):
   h.click();h.fill('Casa Pepe');p.wait_for_timeout(600)
   if modo=='boton':r.tap(p,'#matches button:last-child')
   else:h.evaluate('e=>e.blur()')
   p.wait_for_timeout(600);assert a.is_visible(),(lang,s,modo);t=a.inner_text().replace('\u00a0',' ');assert all(z in t for z in H),t
   if os.getenv('FOTOS') and not lang:p.screenshot(path=f"{os.environ['FOTOS']}/{s}-{modo}.png")
   r.tap(p,'.d-res-pie button.d-coral');p.wait_for_timeout(900);assert p.get_attribute('.d-res','data-paso')=='2',(s,modo,'deja seguir con recogida')
   if modo=='boton':r.tap(p,'#df-outside .bt-hotel-back');a.wait_for(state='hidden',timeout=4000)
  h.evaluate('e=>e.blur()');p.wait_for_timeout(500);r.tap(p,'#df-outside .bt-hotel-solo');p.wait_for_timeout(500)
  assert p.evaluate("document.querySelector('input[name=bf-origin]:checked').value")=='own' and not h.is_visible(),s
  t=p.evaluate("document.getElementById('slots').textContent").replace('\u00a0',' ');assert all(z in t for z in H),t
  if os.getenv('FOTOS') and not lang:p.screenshot(path=f"{os.environ['FOTOS']}/{s}-cuenta.png")
  assert not err,err;print('ok',lang,s,flush=True);x.close()
print('Delfines: solo los hoteles de sus hojas OK')
