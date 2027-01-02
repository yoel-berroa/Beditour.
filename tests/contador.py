"""Contador encima del total: figuritas, personas o capacidad máxima, y el taxi cuando se añade. Sin red ni reservas."""
import os,sys
from pathlib import Path
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'scripts'));os.environ.setdefault('LOCAL','1')
import revision_botones as r
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 m,d=r.EQUIPOS.get(os.getenv('DISPOSITIVO',''),('chromium','Pixel 7'));b=getattr(pw,m).launch();o=dict(pw.devices[d]);o.pop('default_browser_type',None)
 for s,z,want in [('isla-saona','pc',['2','Van 3 personas']),('buggy','pc',['2','Capacidad máxima: 6 personas']),('jet-ski-punta-cana','pc',['1','Capacidad máxima: 2 personas']),('isla-catalina-desde-bayahibe','bay',['Van 3 personas','Taxi incluido'])]:
  x=b.new_context(**o,locale='es-DO');p=x.new_page();p.set_default_timeout(9000);p.route('**/*',r.handle);p.goto('https://beditours.com/'+s);p.wait_for_timeout(1200);r.abrir(p);r.zona(p,z);p.wait_for_timeout(600)
  if p.locator('[data-vehicle]').count():
   r.tap(p,'[data-vehicle=double][data-delta="1"]')
   if s=='buggy':p.locator('.buggy-unit .qty-btn[data-delta="1"]').last.click()
  else:r.tap(p,'.qty-btn[data-group=baby][data-delta="1"]')
  p.wait_for_timeout(400);t=p.inner_text('.d-cuenta');assert all(w in t for w in want) and ('Taxi' in t)==(z=='bay'),(s,t)
  r.paso(p,2);assert p.is_visible('.d-cuenta')
  if z=='bay':p.locator('.bf-how label:has(input[value=own]):visible').first.click();p.wait_for_timeout(400);assert 'Taxi' not in p.inner_text('.d-cuenta'),'el taxi sigue si va por su cuenta'
  print('ok',s,flush=True);x.close()
print('Contador OK')
