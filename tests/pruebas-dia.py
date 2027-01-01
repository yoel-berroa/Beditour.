"""Elige el día en el formulario tal como lo sirve la web de pruebas (simulador incluido). DISPOSITIVO=iphone|android|…"""
import os,sys,subprocess,time,socket
from pathlib import Path
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'scripts'));os.environ.setdefault('LOCAL','1')
from revision_botones import EQUIPOS,abrir,zona,tap
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['node',str(R/'tests/pruebas-servidor.mjs')]);mal=[]
# El servidor puede tardar en arrancar: se espera a que responda.
for _ in range(100):
 try:socket.create_connection(('localhost',8123),.3).close();break
 except OSError:time.sleep(.2)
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
    # Hotel a medio escribir con la lista abierta: el aviso va encima del campo y la lista se ve entera.
    h=p.locator('#hotel,#bt-pickup,#customer-pickup').locator('visible=true').first;h.click();h.press_sequentially('maj',delay=40);p.wait_for_timeout(300)
    if os.getenv('FOTOS'):p.screenshot(path=f"{os.environ['FOTOS']}/dia-{s}-hotel.png")
    h.fill('Majestic Mirage');h.evaluate('e=>e.blur()');p.wait_for_timeout(400)
    p.locator('.d-res-pie button.d-coral').click();p.wait_for_selector('.d-res[data-paso="3"]');p.wait_for_timeout(1000)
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
