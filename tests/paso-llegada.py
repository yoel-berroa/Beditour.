"""«Recógeme / voy por mi cuenta» sale solo en el paso del hotel, y el mínimo desde Santo Domingo no tranca a quien va por su cuenta."""
import os,sys
from pathlib import Path
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'scripts'));os.environ.setdefault('LOCAL','1')
import revision_botones as r
from playwright.sync_api import sync_playwright
VIS="[...document.querySelectorAll('.d-res .bf-how,.d-res input[name=transport]')].filter(e=>(e.closest('label')||e).offsetParent&&(e.matches('.bf-how')||!e.closest('.bf-how'))).length"
with sync_playwright() as pw:
 m,d=r.EQUIPOS.get(os.getenv('DISPOSITIVO',''),('chromium','Pixel 7'));b=getattr(pw,m).launch();o=dict(pw.devices[d]);o.pop('default_browser_type',None)
 casos=[s for s in r.TOURS if s not in r.DELF]+['isla-saona-desde-bayahibe','isla-saona-desde-santo-domingo','isla-catalina-desde-bayahibe','isla-catalina-desde-santo-domingo','saona-vip-desde-bayahibe','saona-vip-desde-santo-domingo','santo-domingo-desde-bayahibe','samana-desde-bayahibe']
 for s in casos:
  x=b.new_context(**o,locale='es-DO');p=x.new_page();p.set_default_timeout(8000);err=[];p.on('pageerror',lambda e:err.append(str(e)));p.route('**/*',r.handle)
  p.goto('https://beditours.com/'+s);p.wait_for_timeout(1300);r.abrir(p);sd=s.endswith('-santo-domingo') and '-desde-' in s
  r.zona(p,'bay' if s.endswith('bayahibe') else 'sd' if sd else 'pc');p.wait_for_timeout(400)
  if sd:
   while int(p.evaluate("[...document.querySelectorAll('.d-res .qty-value,.d-res .quantity-control input,.d-res .quantity-control output')].reduce((n,e)=>n+(+(e.value||e.textContent)||0),0)"))>2:p.locator('.d-res [data-delta="-1"]:not([disabled])').first.click()
  assert p.evaluate(VIS)==0,(s,'la llegada sale en el primer paso')
  if s in('lancha-privada','barco-privado'):p.locator('input[name=destino]').first.check();p.locator('input[name="group-size"]').first.check()
  elif s in('buggy','jet-ski-punta-cana'):p.locator('.buggy-unit [data-delta="1"]').first.click()
  elif s.startswith('samana'):p.locator('.sam-versions label').first.click()
  if os.getenv('FOTOS') and sd:p.screenshot(path=f"{os.environ['FOTOS']}/llega-{s}-1.png")
  r.paso(p,2);p.wait_for_timeout(300)
  if s not in('lancha-privada','barco-privado'):assert p.evaluate(VIS)>=1,(s,'falta la pregunta en el paso del hotel')
  if sd:
   if os.getenv('FOTOS'):p.screenshot(path=f"{os.environ['FOTOS']}/llega-{s}-2.png")
   assert p.locator('.d-minimo').is_visible(),s;r.tap(p,'.d-res-pie button.d-coral');p.wait_for_timeout(300);assert p.get_attribute('.d-res','data-paso')=='2',s
   p.locator('.d-res .bf-card[data-d="2"] .bf-how label').nth(1).click();p.wait_for_timeout(400);assert not p.locator('.d-minimo').is_visible(),s;r.paso(p,3)
  assert not err,(s,err);print('ok',s,flush=True);x.close()
print('Llegada solo en el paso del hotel OK')
