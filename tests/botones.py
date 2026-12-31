"""Botones: un solo envío aunque se toque varias veces, mismo código al recargar, círculo de carga y aviso al cobrar. Sin red."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
import re
root=Path(__file__).resolve().parents[1];calls=[];pays=[];held=[];mode={'wait':False,'status':200,'pay':{}}
H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}
LINK='22222222-2222-4222-8222-222222222222'
def answer(route):
 if mode['status']!=200:return route.fulfill(status=mode['status'],json=dict(ok=False,message='No se pudo'),headers=H)
 route.fulfill(json=dict(ok=True,reference='BED-TEST',passenger_count=2,total_usd=1,reservation_status='confirmed',payment_status='pending',tracking=LINK,date='2027-01-06'),headers=H)
def mock(route):
 u=urlparse(route.request.url)
 # Se prueba el formulario de fondo; el diseño por pasos (diseno.*) va aparte, como en ui.py y formulario.py.
 if u.path.startswith('/diseno.'):return route.fulfill(status=204)
 if u.hostname=='beditours.com':
  f=root/(u.path[1:]+('' if '.' in u.path else '.html'))
  return route.fulfill(path=f) if f.is_file() else route.fulfill(status=204)
 if not u.hostname.endswith('.supabase.co'):return route.abort()
 if route.request.method=='OPTIONS':return route.fulfill(json={},headers=H)
 b=route.request.post_data_json or {}
 if u.path.endswith('/create-reservation') and not b.get('action'):
  calls.append(b)
  return held.append(route) if mode['wait'] else answer(route)
 if u.path.endswith('/paypal-live') and b.get('action')!='config':
  pays.append(b['action'])
  if b['action']=='capture' and mode['wait']:return held.append(route)
  return route.fulfill(json=dict(ok=True,date='2030-01-08',reference='BED-TEST',excursion='Isla Saona',amount=100,total=100,received=0,reservation='confirmed',payment='pending',can_pay=True,**mode['pay']),headers=H)
 if b.get('calendar'):return route.fulfill(json=dict(ok=True,clock='2026-12-29T10:00:00',cutoff='23:59',blocked=[]),headers=H)
 route.fulfill(json=dict(ok=True,enabled=True,configured=True,sales_open=True,available=999),headers=H)
with sync_playwright() as pw:
 b=pw.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},locale='es-DO',has_touch=True);p=c.new_page();p.set_default_timeout(6000);errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)));p.route('**/*',mock);p.clock.set_fixed_time('2026-12-29T10:30:00-04:00')
 def fill(t,lang,saona):
  p.goto('https://beditours.com'+lang+'/'+t);p.wait_for_function("document.body.innerText.length>500 && !!window.beditoursHotelZone?.('Majestic Mirage')")
  p.click('#reserve' if saona else '#bt-start');p.fill('#customer-pickup' if saona else '#bt-pickup','Majestic Mirage')
  p.fill('[data-salidas] input[type=date]','2027-01-06');p.wait_for_timeout(250)
  for s,v in zip(('#customer-name','#customer-whatsapp','#customer-email') if saona else ('#bt-name','#bt-phone','#bt-email'),('Prueba Interna','8095550100','prueba@example.com')):p.fill(s,v)
  p.check('input[name=payment_method][value=cash]')
 def send(sub,taps=1):
  p.locator(sub).scroll_into_view_if_needed();p.wait_for_function('s=>!document.querySelector(s).disabled',arg=sub)
  p.eval_on_selector(sub,'(b,n)=>{for(let i=0;i<n;i++)b.click()}',taps);p.wait_for_timeout(250)
 words={'':'No cierres','/en':'don’t close','/fr':'Ne fermez','/pt':'Não feche','/it':'Non chiudere','/de':'nicht schließen'}
 for t,lang in [(t,l) for t in ('isla-catalina','isla-saona','isla-saona-desde-bayahibe') for l in (words if t!='isla-saona-desde-bayahibe' else [''])]:
  saona=t.startswith('isla-saona');sub='#booking-submit' if saona else '#bt-submit';note='#booking-status' if saona else '#bt-status';again='#booking-again' if saona else '#bt-again';box='#booking-success' if saona else '#bt-receipt'
  if t.endswith('bayahibe'):
   assert 'btOnce' in (root/(t+'.html')).read_text();continue
  calls.clear();held.clear();mode.update(wait=True,status=200);p.goto('https://beditours.com/isla-saona');p.evaluate('localStorage.clear()')
  fill(t,lang,saona);send(sub,4)
  # Cuatro toques: una sola solicitud, botón bloqueado con círculo y aviso en el idioma de la página.
  assert len(calls)==1 and p.get_attribute(sub,'aria-busy')=='true' and p.is_disabled(sub),(t,lang,len(calls))
  assert p.evaluate("s=>getComputedStyle(document.querySelector(s),'::before').animationName",sub)=='bt-spin' and words[lang] in p.inner_text(note),p.inner_text(note)
  if not lang:p.screenshot(path=f'/tmp/cargando-{t}.png')
  first=calls[0]['request_id'];mode['wait']=False
  # Se recarga antes de recibir la respuesta: los mismos datos llevan el mismo código.
  fill(t,lang,saona);send(sub);assert len(calls)==2 and calls[1]['request_id']==first,(t,lang,calls)
  assert p.is_visible(box) and p.locator(box+' .bt-done').count()==(0 if saona else 1),(t,lang)
  p.wait_for_timeout(500)
  if not lang:p.screenshot(path=f'/tmp/listo-{t}.png')
  saved=p.evaluate("localStorage.getItem('bt-once')");assert 'Prueba' not in saved and '809555' not in saved and '@' not in saved
  # «Hacer otra reserva»: código nuevo aunque se repitan los datos.
  p.click(again);p.wait_for_timeout(500);fill(t,lang,saona);send(sub);assert calls[-1]['request_id']!=first,(t,lang)
  if lang:continue
  # Otros datos: otro código. Fallo: el botón vuelve y se reintenta con el mismo código. Conflicto: código nuevo.
  fill(t,lang,saona);p.fill('#customer-name' if saona else '#bt-name','Otra Persona');mode['status']=500;send(sub);x=calls[-1]['request_id']
  assert not p.is_disabled(sub) and p.get_attribute(sub,'aria-busy') is None and p.inner_text(note) and 'No cierres' not in p.inner_text(note)
  mode['status']=409;send(sub);assert calls[-1]['request_id']==x
  mode['status']=200;send(sub);assert calls[-1]['request_id'] not in (x,first)
  print(t,'ok',flush=True)
 # Al tocar sale la onda y se limpia sola; con «reducir movimiento» no sale.
 p.goto('https://beditours.com/isla-catalina');p.wait_for_function('!!window.btOnce')
 wave="()=>{const b=document.querySelector('#bt-start');b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:r.x+30,clientY:r.y+20}));return b.querySelectorAll('.bt-ripple').length}"
 assert p.evaluate(wave)==1;p.wait_for_timeout(900);assert p.locator('.bt-ripple,.bt-wave').count()==0
 p.emulate_media(reduced_motion='reduce');assert p.evaluate(wave)==0;p.emulate_media(reduced_motion='no-preference')
 # Cobro: un solo intento con varios toques, aviso visible y el navegador pregunta antes de salir.
 for lang in words:
  pays.clear();held.clear();mode.update(wait=True,pay=dict(approved='ORDER12345',checkout_method='paypal',state='created'))
  p.goto('about:blank');p.goto('https://beditours.com'+lang+'/pago#'+LINK);p.wait_for_selector('#pay-now:not([hidden]):enabled')
  leave="()=>!dispatchEvent(new Event('beforeunload',{cancelable:true}))"
  assert not p.evaluate(leave);send('#pay-now',4)
  assert pays.count('capture')==1 and p.get_attribute('#pay-now','aria-busy')=='true' and words[lang] in p.inner_text('#message').replace('nicht schließen','nicht schließen') and p.evaluate(leave),(lang,pays,p.inner_text('#message'))
  if not lang:p.screenshot(path='/tmp/pago-cargando.png')
  mode['wait']=False;held[0].fulfill(json=dict(ok=True,date='2030-01-08',reference='BED-TEST',excursion='Isla Saona',amount=100,total=100,received=100,reservation='confirmed',payment='paid',state='paid',can_pay=False),headers=H)
  p.wait_for_selector('#message.bt-done');assert not p.evaluate(leave) and p.get_attribute('#pay-now','aria-busy') is None and not p.is_visible('#pay-now')
  p.wait_for_timeout(500)
  if not lang:p.screenshot(path='/tmp/pago-listo.png')
 for r in held:
  try:r.abort()
  except Exception:pass
 assert not errors,errors;b.close();print('Botones OK')
