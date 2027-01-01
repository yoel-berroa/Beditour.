"""Hotel sin hora en la hoja (parque y delfines) o fuera de la lista: turnos sin hora. Y sugerencias en la capital. Sin red real ni reservas."""
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit
from pathlib import Path
import re,uuid
root=Path(__file__).resolve().parents[1];track=str(uuid.uuid4());sent=[]
def handle(route):
 u=urlsplit(route.request.url)
 if '/diseno.' in u.path:return route.fulfill(status=204)
 if u.hostname=='beditours.com':
  f=(root/u.path[1:]).resolve();f=f if f.suffix else f.with_suffix('.html')
  if f.is_relative_to(root) and f.is_file():return route.fulfill(path=f)
 if u.path=='/functions/v1/create-reservation':
  b=route.request.post_data_json;sent.append(b);h={'Access-Control-Allow-Origin':'*'}
  if b.get('action'):
   return route.fulfill(json={'ok':True,'reference':'BED-AAAAAAAAAAAA','date':'2090-04-10','hotel':'Casa Pepe','total':120,'paid':False,'link':None,'details':{'qty':[1,0,0,0,0],'requested':'3','method':'card','state':'requested','rev':0,'route':{'zone':'Punta Cana','meeting':None,'pending':True,'free':True,'slots':{'1':['07:15'],'3':['09:00'],'5':['11:45']}}}},headers=h)
  return route.fulfill(json={'ok':True,'reference':'BED-AAAAAAAAAAAA','total_usd':120,'tracking':track},headers=h)
 route.abort()
hora=re.compile(r'[0-9]{1,2}:[0-9]{2}')
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':390,'height':830},locale='es-DO');p.set_default_timeout(4000);p.route('**/*',handle)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 for lang in ['','/en','/fr','/pt','/it','/de']:
  p.goto('https://beditours.com'+lang+'/delfines-punta-cana');p.wait_for_function("!document.getElementById('fields').disabled")
  p.evaluate("document.getElementById('q0').value=1;document.getElementById('q0').dispatchEvent(new Event('input'))");p.click('#df-start')
  for h,n in [('Cortecito Inn',3),('W Punta Cana',1),('Villa Iguana',1)]:
   p.fill('#hotel',h);t=p.inner_text('#slots')
   assert p.locator('#slots input').count()==n and not hora.search(t),(lang,h,t)
  p.fill('#hotel','Majestic Mirage');assert len(hora.findall(p.inner_text('#slots')))==3
  p.fill('#hotel','Casa Pepe');assert not p.locator('#slots input').count()
  p.locator('#matches button').last.click()
  assert p.locator('#slots input').count()==3 and not hora.search(p.inner_text('#slots')) and p.locator('#df-hotel .bf-note').is_visible(),lang
  p.fill('#day','2090-04-10');p.dispatch_event('#day','change');p.check('#slots input[value="3"]')
  assert p.is_visible('#df-pick') and not hora.search(p.inner_text('#df-pick'))
  if not lang:p.locator('#df-hotel').screenshot(path='/tmp/df1.png');p.locator('#slots').screenshot(path='/tmp/df2.png')
 # Envío: viaja lo que escribió, y la solicitud no enseña horas ni botón de pago.
 p.goto('https://beditours.com/delfines-punta-cana?x');p.wait_for_function("!document.getElementById('fields').disabled")
 p.evaluate("document.getElementById('q0').value=1;document.getElementById('q0').dispatchEvent(new Event('input'))");p.click('#df-start')
 p.fill('#hotel','Casa Pepe');p.locator('#matches button').last.click();p.fill('#day','2090-04-10');p.dispatch_event('#day','change');p.check('#slots input[value="3"]')
 p.evaluate("document.getElementById('method').value='card';window.beditoursPhone=()=>'+18095550101';for(const [i,v] of [['name','Prueba Interna'],['bt-phone','8095550101'],['email','qa@example.invalid']])document.getElementById(i).value=v;document.querySelectorAll('#bt-form input[type=checkbox]').forEach(c=>c.checked=true)")
 p.evaluate("document.getElementById('bt-form').onsubmit(new Event('submit',{cancelable:true}))");p.wait_for_timeout(600)
 r=[x for x in sent if not x.get('action')];assert len(r)==1 and r[0]['pickup']=='Casa Pepe' and r[0]['origin']=='Punta Cana' and r[0]['slot']=='3',(r,p.inner_text('#error'))
 t=p.inner_text('#follow');assert not hora.search(t) and 'No se ha cobrado nada' in t and not p.is_visible('#pay'),t
 # Parque: hotel con hora, hotel sin hora y hotel fuera de la lista.
 p.goto('https://beditours.com/zip-line-punta-cana');p.wait_for_selector('.bt-hotel-suggest',state='attached')
 p.evaluate("for(let e=document.getElementById('turnos');e;e=e.parentElement)e.hidden=false;for(let e=document.getElementById('bt-pickup');e;e=e.parentElement)e.hidden=false")
 def turnos(h):
  p.evaluate("h=>{const e=document.getElementById('bt-pickup');e.value=h;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}",h);p.wait_for_timeout(80)
  return p.evaluate("[...document.querySelectorAll('#turnos label:not([hidden]) [data-hora]')].map(x=>x.textContent)")
 a=turnos('Majestic Mirage Punta Cana');assert len(a)==3 and all(hora.search(x) for x in a),a
 # Solo los hoteles de la hoja del parque (propietario, 1/1/2027): los demás no se pueden enviar con recogida.
 for h in ['Cortecito Inn','Radisson Blue','Villa Iguana','Casa Pepe','Hotel Bayahibe 2']:
  turnos(h);assert p.evaluate("window.beditoursHotelError()") and not p.evaluate("window.beditoursFree()") and p.evaluate("!document.getElementById('bt-pickup').validity.valid"),h
 a=turnos('Hilton La Romana');assert len(a)==1 and '7:40 AM' in a[0] and p.evaluate("calc().trip")==100 and not p.evaluate("window.beditoursHotelError()"),a
 # Directo al parque: llegada e inicio de cada turno, sin transporte, esté o no el hotel en la lista.
 for lang in ['','/en','/fr','/pt','/it','/de']:
  for page,n in [('zip-line-punta-cana',3),('polaris-de-noche-punta-cana',1)]:
   p.goto('https://beditours.com'+lang+'/'+page);p.wait_for_selector('.bt-hotel-suggest',state='attached')
   for h in ['','Casa Pepe','Villa Iguana']:
    p.evaluate("h=>{const e=document.getElementById('bt-pickup');e.value=h;e.dispatchEvent(new Event('input',{bubbles:true}));const r=document.querySelector('input[name=transport][value=own]');r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}",h);p.wait_for_timeout(60)
    a=p.evaluate("[...document.querySelectorAll('#turnos label:not([hidden]) [data-hora]')].map(x=>x.textContent)")
    want=[('5:30 PM','6:00 PM')] if n==1 else [('8:30 AM','9:00 AM'),('11:30 AM','12:00 PM'),('1:30 PM','2:00 PM')]
    assert len(a)==n and all(x in t and y in t for t,(x,y) in zip(a,want)),(lang,page,h,a)
    assert p.evaluate("calc().trip")==0 if p.evaluate("typeof calc")=='function' else True
    assert p.evaluate("document.querySelector('#pq-zona').hidden"),(lang,h)
   if not lang:print(a,p.evaluate("document.querySelector('input[name=transport][value=own]').closest('.bf-card,fieldset,div').parentElement.innerText")[:400]);assert want[0][0] in p.evaluate("(document.querySelector('input[name=turno]').checked=true,window.btTransportNote())")
 # Capital: se sugieren sus hoteles y no obligan; las marcas de Punta Cana no se confunden.
 p.goto('https://beditours.com/isla-saona-desde-santo-domingo');p.wait_for_selector('.bt-hotel-suggest',state='attached');p.wait_for_timeout(300)
 els=lambda v:p.evaluate("v=>window.beditoursElsewhere(v)",v)
 for h,z in [('Hotel Riazor',''),('Radisson Santo Domingo',''),('JW Marriott Punta Cana','Punta Cana'),('Llave del Mar','Bayahibe'),('Majestic Mirage','Punta Cana'),('Calle El Conde 12','')]:assert els(h)==z,(h,els(h))
 p.evaluate("for(let e=(document.getElementById('bt-pickup')||document.getElementById('customer-pickup'));e;e=e.parentElement)e.hidden=false")
 p.evaluate("()=>{const e=(document.getElementById('bt-pickup')||document.getElementById('customer-pickup'));e.value='hodelpa';e.dispatchEvent(new Event('input',{bubbles:true}))}");p.wait_for_timeout(100)
 assert p.evaluate("document.querySelectorAll('.bt-hotel-opt').length")>=3 and not p.evaluate("document.querySelector('.bt-hotel-no')")
 p.goto('https://beditours.com/isla-saona');p.wait_for_selector('.bt-hotel-suggest',state='attached');p.wait_for_timeout(300)
 if p.evaluate("window.beditoursPage"):
  for h,z in [('Hotel Riazor','Santo Domingo'),('Courtyard Piantini','Santo Domingo'),('Radisson Blu Bavaro',''),('JW Marriott Punta Cana',''),('radisson','')]:assert els(h)==z,(h,els(h))
 assert not errors,errors
print('Hoteles sin hora: delfines en 6 idiomas, parque, fuera de la lista y capital OK')
