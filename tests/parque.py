"""Bávaro Adventure Park: armador de combos, turnos por hotel y datos enviados. Sin red: todo se intercepta."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
root=Path(__file__).resolve().parents[1];calls=[]
H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}
def mock(route):
 u=urlparse(route.request.url)
 if u.hostname=='beditours.com':
  f=root/(u.path[1:]+('' if '.' in u.path else '.html'))
  return route.fulfill(path=f) if f.is_file() else route.fulfill(status=204)
 if not u.hostname.endswith('.supabase.co'):return route.abort()
 if route.request.method=='OPTIONS':return route.fulfill(json={},headers=H)
 b=route.request.post_data_json or {}
 if u.path.endswith('/create-reservation'):
  calls.append(b);return route.fulfill(json=dict(ok=True,reference='BED-TEST',passenger_count=2,total_usd=1,reservation_status='confirmed',payment_status='pending'),headers=H)
 if b.get('calendar'):return route.fulfill(json=dict(ok=True,clock='2026-12-26T10:00:00',cutoff='23:59',blocked=[]),headers=H)
 route.fulfill(json=dict(ok=True,client_id='x',enabled=True,configured=True,sales_open=True,available=999),headers=H)
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':390,'height':800},locale='es-DO');p.set_default_timeout(5000);errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)));p.route('**/*',mock);p.clock.set_fixed_time('2026-12-26T10:30:00-04:00')
 def go(t):
  p.goto('https://beditours.com/'+t);p.wait_for_function("document.body.innerText.length>500 && !!window.beditoursHotelZone?.('Be Live Canoa')")
 def abrir(zona='Punta Cana'):
  # El diseño nuevo reserva por pasos: se toca «Reservar» y se dice la zona, como un cliente.
  p.locator('.tour-fixed a').click();p.locator('.d-res').wait_for()
  z=p.locator('.d-res-cuerpo').get_by_role('button',name=zona,exact=True)
  if z.count() and z.first.is_visible():z.first.click();p.wait_for_timeout(200)
 def seguir():p.locator('.d-res-pie .d-coral').click();p.wait_for_timeout(300)
 total=lambda:p.inner_text('#total')
 pick=lambda c:p.locator(f'label:has(input[name=paquete][value={c}])').click()
 note=[]
 shifts=lambda:p.evaluate("[...document.querySelectorAll('input[name=turno]')].filter(r=>!r.disabled).map(r=>r.value).join('')")
 def book(t,code,hotel,shift,day='2027-01-06'):
  go(t);abrir('Bayahíbe' if 'Romana' in hotel else 'Miches' if hotel=='Secrets Miches' else 'Punta Cana');pick(code)
  assert p.evaluate("document.querySelector('input[name=pq-own]:checked').value")=='no'
  seguir();p.fill('#bt-pickup',hotel);p.wait_for_timeout(100);got=shifts()
  seguir();p.locator('[data-salidas] input[type=date]').fill(day);p.wait_for_timeout(200);seguir()
  p.locator(f'label:has(input[name=turno][value="{shift}"])').click()
  note.append(p.inner_text('#pq-recogida'));seguir()
  p.fill('#bt-name','Prueba Interna');p.fill('#bt-phone','+18095550123');p.fill('#bt-email','qa@example.invalid');seguir()
  pay={'p':'cash','mr':'request','s':'card'}.get(code,'paypal')
  if code!='mr':p.locator(f'#bt-panel label:has(input[value={pay}])').click()
  if code=='mr':p.check('#bt-policy')
  n=len(calls);seguir();p.wait_for_timeout(200);assert len(calls)==n+1,(t,p.inner_text('#bt-status'))
  c=calls[-1];assert (code!='mr') or c['policy_accepted'] is True;assert c['payment_method']==pay;return got,total(),c
 for t,code,hotel,s,want,usd,origin in [
  ('bavaro-adventure-park-punta-cana','pzcs','Barceló Bávaro Palace',2,'12',398,'Punta Cana'),
  ('buggy-vip-punta-cana','bzcs','Barceló Bávaro Palace',2,'12',338,'Punta Cana'),
  ('buggy-vip-punta-cana','bm','Barceló Bávaro Palace',1,'1',298,'Punta Cana'),
  ('zip-line-punta-cana','zc','Barceló Bávaro Palace',3,'123',278,'Punta Cana'),
  ('polaris-punta-cana','p','Hilton La Romana',1,'1',398,'Bayahibe'),
  ('sacred-river-punta-cana','s','Secrets Miches',1,'1',378,'Miches'),
  ('polaris-de-noche-punta-cana','pn','Barceló Bávaro Palace',4,'4',358,'Punta Cana'),
  ('catamaran-privado-punta-cana','mr','Barceló Bávaro Palace',1,'1',1335,'Punta Cana')]:
  got,tt,c=book(t,code,hotel,s);assert got==want,(t,code,got);assert tt==f'Total: US${usd:,}',(t,tt)
  assert (c['tour'],c['park_code'],c['park_shift'],c['park_solo'],c['origin'])==('adventure-park',code,s,0,origin),c
  # Con hotel de la lista se dice la hora exacta, la misma que queda en la reserva; si no, se confirma por WhatsApp.
  hour=c['notes'].split('parque: ')[1].strip() if 'parque: ' in c['notes'] else ''
  h,m=(hour or '0:0').split(':');want=f'Te recogemos a las {int(h)%12 or 12}:{m} {"AM" if int(h)<12 else "PM"} · {hotel}' if hour else 'Te confirmamos la hora de recogida por WhatsApp.'
  assert note[-1]==want,(t,note[-1],want);print('  ',note[-1])
  print(t,code,'ok',c['notes'].split('\n')[-1] if c.get('notes') else '')
 # En la lista solo hay hoteles de la hoja del parque, todos con hora. Cualquier otro no se acepta con recogida.
 import json
 hotels=json.loads(next(root.glob('assets/parque/hoteles.json')).read_text());hotels={k:v for k,v in hotels.items() if 'turnos' in v};assert len(hotels)==96 and all(any(v['turnos']) for v in hotels.values())
 go('zip-line-punta-cana');abrir();seguir()
 for h in ('Viva Palace','Viva Beach','Iberostar Hacienda','Secrets La Romana','Palmera Bayahibe','Sunscape Dominicus','Hotel en Miches'):
  assert h not in hotels;p.fill('#bt-pickup',h);assert p.evaluate("!document.getElementById('bt-pickup').validity.valid && !!window.beditoursHotelError()") and total()=='Total: US$198',(h,total())
 p.fill('#bt-pickup','Be Live Canoa');seguir();p.locator('[data-salidas] input[type=date]').fill('2027-01-06');seguir();p.locator('label:has(input[name=turno][value="1"])').click();assert p.inner_text('#pq-recogida')=='Te recogemos a las 7:05 AM · Be Live Canoa'
 # Buggy y Polaris nunca se ofrecen en la misma página, y las fotos siguen al paquete.
 for t,no in [('buggy-vip-punta-cana','p'),('polaris-punta-cana','b')]:
  go(t);codes=p.evaluate("[...document.querySelectorAll('input[name=paquete]')].map(x=>x.value)");assert not any(no in c for c in codes),codes
 go('buggy-vip-punta-cana');abrir();pick('bz');assert p.locator('#pq-fotos figure:visible').count()==2;pick('bzcs');assert p.locator('#pq-fotos figure:visible').count()==5
 go('bavaro-adventure-park-punta-cana');abrir();assert p.evaluate("[...document.querySelectorAll('input[name=paquete]')].map(x=>x.value).join()")=='bzcs,pzcs';assert p.locator('#pq-fotos figure:visible').count()==5
 # Manejar solo: No = precio normal; Sí = se elige cuántas personas y se suma US$30 en buggy o US$50 en Polaris.
 yn=lambda v:p.locator(f'label:has(input[name=pq-own][value={v}])').click()
 assert not p.locator('#pq-alone').is_visible();p.click('.qty-btn[data-delta="1"]');pick('bzcs');yn('si')
 assert p.evaluate("[...document.querySelectorAll('#pq-alone option')].map(o=>o.value).join()")=='1,2,3';assert not p.locator('#pq-left').is_visible();assert total()=='Total: US$537';assert 'US$30' in p.inner_text('#pq-alone-note')
 p.select_option('#pq-alone','2');assert p.locator('#pq-left').is_visible();assert total()=='Total: US$597';p.locator('#pq-solo').scroll_into_view_if_needed();p.screenshot(path='/tmp/solo.png')
 p.click('.qty-btn[data-delta="-1"]');p.select_option('#pq-alone','1');assert total()=='Total: US$398' and p.locator('#pq-left').is_visible();p.click('.qty-btn[data-delta="1"]')
 p.select_option('#pq-alone','3');assert not p.locator('#pq-left').is_visible();assert total()=='Total: US$597';pick('pzcs');assert total()=='Total: US$747';assert 'US$50' in p.inner_text('#pq-alone-note')
 yn('no');assert not p.locator('#pq-alone').is_visible();assert total()=='Total: US$597'
 for _ in range(2):p.click('.qty-btn[data-delta="-1"]')
 assert not p.locator('#pq-ask').is_visible();assert p.locator('#pq-left').is_visible();assert total()=='Total: US$249'
 assert not errors,errors;b.close()
print('Adventure Park en la página OK')
