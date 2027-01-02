"""Selector «¿Dónde te hospedas?»: aviso de otro lugar, excursiones por su cuenta, parque desde Bayahíbe, datos al cambiar de zona y caducidad."""
import re
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parents[1];H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}
def mock(route):
 u=urlparse(route.request.url)
 if u.hostname=='beditours.com':
  p=u.path[1:] or 'index.html';p=p+'index.html' if p.endswith('/') else p;f=R/(p+('' if '.' in p.split('/')[-1] else '.html'))
  return route.fulfill(path=str(f)) if f.is_file() else route.fulfill(status=204)
 if not (u.hostname or '').endswith('.supabase.co'):return route.abort()
 if route.request.method=='OPTIONS':return route.fulfill(json={},headers=H)
 b=route.request.post_data_json or {}
 route.fulfill(json=dict(ok=True,clock='2027-01-02T10:00:00',cutoff='23:59',blocked=[]) if b.get('calendar') else dict(ok=True,enabled=True,configured=True,sales_open=True,available=999),headers=H)
def nueva(b,zona=None,dias=0,ancho=390):
 c=b.new_context(viewport={'width':ancho,'height':800},locale='es-DO');c.route('**/*',mock);p=c.new_page();p.set_default_timeout(8000);p.errs=[];p.on('pageerror',lambda e:p.errs.append(str(e)))
 if zona:c.add_init_script(f"if(!sessionStorage.getItem('ini')){{sessionStorage.setItem('ini',1);localStorage.setItem('d-lugar','{zona}');localStorage.setItem('d-lugar-t',Date.now()-{dias}*864e5)}}")
 return p
ir=lambda p,ruta:(p.goto('https://beditours.com'+ruta,wait_until='domcontentloaded'),p.wait_for_timeout(900))
with sync_playwright() as pw:
 b=pw.chromium.launch()
 for ancho in(390,1280):
  p=nueva(b,ancho=ancho);ir(p,'/');p.click('.d-otro');assert 'wa.me/18299772410?text=' in p.get_attribute('.d-wa','href')
  assert p.evaluate("localStorage.getItem('d-lugar')") is None,'otro lugar no es una zona'
  for k,propias in(('bay',True),('sd',True),('mi',True)):
   p.click(f'.d-lugares button[data-k={k}]');p.wait_for_timeout(200);assert p.locator('.d-propia .tour:visible').count()>0,k
   assert p.evaluate('document.documentElement.scrollWidth')<=ancho+2
  p.click('.d-lugares button[data-k=sd]');assert p.locator('.d-propia .tour:visible a[href*="/santo-domingo"]').count()
  assert p.locator('#excursiones .d-nota-zona:visible',has_text=re.compile("6\\n?.*sin mínimo|6[\\s\\S]*sin mínimo")).count()>=3
  p.click('.d-lugares button[data-k=bay]');assert p.locator('#excursiones .grid').first.locator('.tour:visible a[href*="zip-line"]').count(),'parque desde Bayahíbe'
  assert not p.errs,p.errs
 p=nueva(b,'bay',8);ir(p,'/');assert p.evaluate("localStorage.getItem('d-lugar')") is None,'caduca a los 7 días'
 p=nueva(b,'bay',6);ir(p,'/');assert p.evaluate("localStorage.getItem('d-lugar')")=='bay'
 p=nueva(b,'pc');ir(p,'/isla-catalina#reservar');p.evaluate("()=>{for(const[k,v]of[['#bt-date','2027-01-08'],['#bt-pickup','Majestic Mirage'],['#bt-name','Prueba Interna']]){const e=document.querySelector(k);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}}")
 p.locator('.d-res .d-mizona button').click();p.wait_for_timeout(1800);p.locator('.d-res .d-lugares button').nth(1).click();p.wait_for_timeout(3500)
 assert 'desde-bayahibe' in p.url,p.url
 assert [p.input_value(x) for x in('#bt-date','#bt-pickup','#bt-name')]==['2027-01-08','','Prueba Interna']
 assert not p.errs,p.errs
 # City tour: a quien está en Santo Domingo no se le habla de salir de Punta Cana, y el hotel de la capital ofrece ir por su cuenta.
 for l in('','/en','/fr','/pt','/it','/de'):
  p=nueva(b,'sd');ir(p,l+'/santo-domingo#reservar');p.wait_for_timeout(600);p.locator('.d-res .d-nohay button[data-v=own]').click()
  for q in('h1','.d-datos','.d-res','.bt-inc','.sd-step >> nth=0'):assert 'Punta Cana' not in p.locator(q).first.inner_text(),(l,q)
  assert '10' in p.locator('.d-res').inner_text() and 'Tres Ojos' in p.locator('.d-datos').inner_text();assert not p.errs,p.errs
 p=nueva(b,'pc');ir(p,'/santo-domingo#reservar');assert 'Punta Cana' in p.inner_text('h1');p.locator('.d-res-pie button.d-coral').click();p.locator('#bt-date').evaluate("(e,v)=>{e.value=v;for(const t of ['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))}",'2027-01-08');p.fill('#bt-pickup','Hotel Jaragua');p.evaluate('document.activeElement.blur()')
 p.locator('.d-res button:visible',has_text='Tres Ojos').click();p.wait_for_timeout(300)
 assert p.evaluate("localStorage.getItem('d-lugar')")=='sd' and p.input_value('#bt-date')=='2027-01-08' and 'Punta Cana' not in p.inner_text('h1')
 # Quien llega por su cuenta: ni «te recogemos» ni «desde Punta Cana», con su punto de encuentro; el buggy no deja elegir recogida.
 for k,s,punto in(('mi','isla-saona','muelle de Bayahíbe'),('mi','isla-catalina','La Romana'),('sd','samana','WhatsApp'),('sd','buggy','rancho'),('bay','jet-ski-punta-cana','WhatsApp'),('sd','delfines-punta-cana','Dolphin Explorer'),('sd','zip-line-punta-cana','Bávaro Adventure Park'),('bay','polaris-de-noche-punta-cana','Bávaro Adventure Park')):
  p=nueva(b,k);ir(p,'/'+s+'#reservar');p.wait_for_timeout(600);p.locator('.d-res .d-nohay button[data-v=own]').click();d=p.locator('.d-datos').inner_text()
  assert punto in d and 'Te recogemos' not in d,(s,d);assert 'desde Punta Cana' not in p.inner_text('h1'),s
  assert p.evaluate("[...document.querySelectorAll('.d-res input[name=transport][value=pickup]')].every(r=>{const l=r.closest('label');return !l||!l.offsetParent})"),s
  if 'delfines' in s:assert 'US$135' not in p.locator('.d-res').inner_text()
  if 'zip' in s:
   for _ in range(3):
    p.locator('.d-res-pie button.d-coral').click();p.wait_for_timeout(900)
    if p.locator('.d-mes button[data-v]:enabled:visible').count():p.locator('.d-mes button[data-v]:enabled').nth(3).click()
   w=p.locator('.d-res').inner_text();assert 'Recogida 7' not in w and '8:30 AM' in w
  assert not p.errs,(s,p.errs)
 # Saona, Saona VIP y Catalina con un hotel de la capital: se ofrece la salida desde Santo Domingo y se conservan los datos.
 for s,q,f in(('isla-saona','#customer-pickup','#booking-date'),('saona-vip-4-playas','#bt-pickup','#bt-date'),('isla-catalina','#bt-pickup','#bt-date')):
  p=nueva(b,'pc');ir(p,'/'+s+'#reservar');p.locator('.d-res-pie button.d-coral').click();p.locator(f).evaluate("(e,v)=>{e.value=v;for(const t of ['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))}",'2027-01-08');p.fill(q,'Hotel Jaragua');p.evaluate('document.activeElement.blur()');p.locator('.d-res a:visible[href*="desde-santo-domingo"]').click();p.wait_for_timeout(2500)
  assert 'desde-santo-domingo' in p.url and p.input_value(f)=='2027-01-08' and p.input_value(q)=='Hotel Jaragua' and p.locator('.d-res').is_visible(),p.url
 # Teléfono lento: lo que el cliente toca antes de recuperar los datos no se pierde.
 p=nueva(b);ir(p,'/delfines-punta-cana#reservar');p.locator('.d-res .d-lugares button').nth(0).click();p.wait_for_timeout(1200);p.wait_for_function("!document.getElementById('fields').disabled")
 p.fill('#q0','1');p.fill('#q1','1');p.wait_for_timeout(3500);assert [p.input_value('#q0'),p.input_value('#q1')]==['1','1'],'no pisa lo elegido'
 p.locator('.d-res .d-mizona button').click();p.wait_for_timeout(1500);p.locator('.d-res .d-lugares button').nth(0).click();p.wait_for_timeout(4500);assert [p.input_value('#q0'),p.input_value('#q1')]==['1','1'],'conserva lo elegido en delfines'
 assert not p.errs,p.errs;b.close()
# La lista de pueblos fuera de la capital es la misma en la página y en el servidor.
js=re.search(r"TOWNS = '([^']+)'",(R/'hotel-autocomplete.js').read_text())[1];ts=re.search(r'const towns="([^"]+)"',(R/'supabase/functions/create-reservation/index.ts').read_text())[1];assert js==ts
print('Selector de zona OK')
