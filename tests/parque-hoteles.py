"""Adventure Park: un hotel fuera de la hoja del parque solo puede ir por su cuenta, y ve las horas de llegada. Diseño real, sin red ni reservas."""
import os,sys
from pathlib import Path
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'scripts'));os.environ.setdefault('LOCAL','1')
import revision_botones as r
from playwright.sync_api import sync_playwright
H={'dia':['8:30 AM','11:30 AM','1:30 PM'],'full':['8:30 AM','11:30 AM'],'noche':['5:30 PM'],'mar':['8:30 AM']}
casos=[('','zip-line-punta-cana','dia'),('','bavaro-adventure-park-punta-cana','full'),('','polaris-de-noche-punta-cana','noche'),('','catamaran-privado-punta-cana','mar'),('','sacred-river-punta-cana','dia')]+[('/'+l,'zip-line-punta-cana','dia') for l in('en','fr','pt','it','de')]
with sync_playwright() as pw:
 m,d=r.EQUIPOS.get(os.getenv('DISPOSITIVO',''),('chromium','Pixel 7'));b=getattr(pw,m).launch();o=dict(pw.devices[d]);o.pop('default_browser_type',None)
 for lang,s,k in casos:
  x=b.new_context(**o,locale='es-DO');p=x.new_page();p.set_default_timeout(8000);err=[];p.on('pageerror',lambda e:err.append(str(e)));p.route('**/*',r.handle)
  p.goto('https://beditours.com'+lang+'/'+s);p.wait_for_timeout(1300);r.abrir(p);r.zona(p,'pc');p.wait_for_timeout(300);r.paso(p,2)
  h=p.locator('#bt-pickup')
  for modo in('boton','escrito'):
   h.click();p.wait_for_timeout(200)
   if modo=='boton':
    tot=p.locator('.bt-hotel-opt').count();assert tot==97,(s,tot);r.tap(p,'.bt-hotel-no')
   else:h.fill('Casa Pepe');h.evaluate('e=>e.blur()')
   p.wait_for_timeout(500);a=p.locator('.bt-hotel-help');assert a.is_visible(),(lang,s,modo)
   t=a.inner_text().replace('\u00a0',' ');assert all(z in t for z in H[k]) and t.replace(' ',' ').count(':30')>=len(H[k]) and not any(z in t for z in {'8:30 AM','11:30 AM','1:30 PM','5:30 PM'}-set(H[k])),(s,t)
   if os.getenv('FOTOS') and not lang:p.screenshot(path=f"{os.environ['FOTOS']}/parque-{s}-{modo}.png")
   r.tap(p,'.d-res-pie button.d-coral');p.wait_for_timeout(300);assert p.get_attribute('.d-res','data-paso')=='2',(s,modo,'deja seguir con recogida')
   if modo=='boton':r.tap(p,'.bt-hotel-help button:not(.bt-hotel-solo)');p.wait_for_timeout(200);assert not a.is_visible() or p.input_value('#bt-pickup')==''
  h.evaluate('e=>e.blur()');p.wait_for_timeout(300);r.tap(p,'.bt-hotel-solo');p.wait_for_timeout(500)
  assert p.evaluate("document.querySelector('input[name=transport]:checked').value")=='own' and not a.is_visible(),(s,'no quedó por su cuenta')
  v=p.evaluate("[...document.querySelectorAll('#turnos label:not([hidden]) [data-hora]')].map(x=>x.textContent)");assert len(v)==len(H[k]) and all(z in y for z,y in zip(H[k],v)),(s,v)
  assert p.evaluate("calc().trip")==0 and not err,(s,err)
  if os.getenv('FOTOS') and not lang:p.screenshot(path=f"{os.environ['FOTOS']}/parque-{s}-cuenta.png")
  print('ok',lang,s,flush=True);x.close()
print('Parque: solo los hoteles de su hoja OK')
