"""Elige el día en el formulario tal como lo sirve la web de pruebas (simulador incluido). DISPOSITIVO=iphone|android|…"""
import os,sys,subprocess,time
from pathlib import Path
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'scripts'));os.environ.setdefault('LOCAL','1')
from revision_botones import EQUIPOS,abrir,zona,tap
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['node',str(R/'tests/pruebas-servidor.mjs')]);time.sleep(1);mal=[]
V="()=>{const f=document.querySelector('.sal-field input[type=date]');return [f.value,f.validationMessage,document.querySelectorAll('.d-dias button').length]}"
try:
 with sync_playwright() as pw:
  engine,device=EQUIPOS.get(os.getenv('DISPOSITIVO',''),('chromium','iPhone 13'));b=getattr(pw,engine).launch();d=dict(pw.devices[device]);d.pop('default_browser_type',None)
  for s in ['isla-saona','isla-catalina','santo-domingo','samana','buggy','zip-line-punta-cana','polaris-de-noche-punta-cana','delfines-punta-cana','jet-ski-punta-cana','lancha-privada','saona-vip-4-playas']:
   x=b.new_context(**d,locale='es-DO',timezone_id='America/Santo_Domingo');p=x.new_page();p.set_default_timeout(8000);js=[];p.on('pageerror',lambda e:js.append(str(e)))
   try:
    p.goto('http://localhost:8123/'+s);p.wait_for_timeout(1200)
    if not mal and s=='isla-saona':print('formato',repr(p.evaluate("new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Santo_Domingo',dateStyle:'short',timeStyle:'medium'}).format(new Date())")))
    abrir(p);zona(p,'pc');p.wait_for_timeout(600)
    if s=='lancha-privada':p.locator('input[name=destino]').first.check();p.locator('input[name="group-size"]').first.check()
    elif s in('buggy','jet-ski-punta-cana'):p.locator('.buggy-unit [data-delta="1"]').first.click()
    elif s=='delfines-punta-cana':p.locator('.d-res-cuerpo button').filter(has_text='+').locator('visible=true').first.click()
    elif s=='samana':p.locator('.sam-versions label').first.click()
    p.locator('.d-res-pie button.d-coral').click();p.wait_for_selector('.d-res[data-paso="2"]')
    if s=='delfines-punta-cana':
     p.get_by_text('Primero elige tu hotel.').wait_for()
     if os.getenv('FOTOS'):p.screenshot(path=f"{os.environ['FOTOS']}/dia-sin-hotel.png")
     p.locator('#hotel').fill('Majestic Mirage');p.locator('.d-dias button').nth(1).wait_for(timeout=250)
    p.wait_for_timeout(1500)
    # Con el hotel a medio escribir y la lista abierta, el toque en el día también tiene que valer.
    h=p.locator('#hotel,#bt-pickup,#customer-pickup').locator('visible=true').first
    if h.count():
     h.click();h.press_sequentially(' maj' if s=='delfines-punta-cana' else 'maj',delay=40) if s!='delfines-punta-cana' else None
     p.wait_for_timeout(300);q=p.locator('.d-dias button').nth(4);v=q.get_attribute('data-v')
     (q.tap if d.get('has_touch') else q.click)();p.wait_for_timeout(700)
     if p.evaluate(V)[0]!=v:raise Exception('el toque con la lista de hoteles abierta no eligió el día: '+str(p.evaluate(V)))
    p.locator('.d-dias button').nth(2).click();p.wait_for_timeout(1300);a=p.evaluate(V)
    p.locator('.sal-input button').locator('visible=true').click();p.wait_for_selector('.salidas-modal[open],dialog[open]')
    p.locator('dialog[open] button:not([disabled]):not(.past)').filter(has_text='20').first.click();p.wait_for_timeout(1300);c=p.evaluate(V)
    ok=bool(a[0]) and bool(c[0]) and a[0]!=c[0] and (s!='samana' or a[0][5:]>='01-15') and not a[1] and not js
    print('ok' if ok else 'FALLA',s,a,c,js,flush=True)
    if not ok:mal.append(s)
   except Exception as e:mal.append(s);print('FALLA',s,str(e)[:300],js,p.evaluate("[document.querySelector('.d-res')?.dataset.paso,document.querySelector('.d-res-pie')?.innerText]"),flush=True)
   if os.getenv('FOTOS'):p.screenshot(path=f"{os.environ['FOTOS']}/dia-{s}.png")
   x.close()
finally:srv.kill()
if mal:sys.exit('Sin día: '+', '.join(mal))
print('Elegir el día OK')
