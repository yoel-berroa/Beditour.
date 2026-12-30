"""Páginas por lugar de salida: precio, taxi, mínimo y datos enviados. Sin red: se sirve el repositorio y se intercepta el servidor."""
from pathlib import Path
import re
R=Path(__file__).resolve().parents[1]
# Se prueba el formulario sin la capa de diseño por pasos; esa la toca scripts/revision_botones.py en cinco equipos.
from playwright.sync_api import sync_playwright
H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'};calls=[]
def mock(route):
 if '/diseno.' in route.request.url:return route.fulfill(status=204)
 u=route.request.url.split('?')[0].split('#')[0]
 if u.startswith('https://beditours.com/'):
  p=u[22:];f=R/(p+('' if '.' in p.split('/')[-1] else '.html'));return route.fulfill(path=str(f)) if f.is_file() else route.fulfill(status=204)
 if '.supabase.co' not in u:return route.abort()
 if route.request.method=='OPTIONS':return route.fulfill(json={},headers=H)
 b=route.request.post_data_json or {}
 if u.endswith('/create-reservation'):
  calls.append(b);return route.fulfill(json=dict(ok=True,reference='BED-PRUEBA',passenger_count=2,total_usd=1,reservation_status='confirmed',payment_status='pending'),headers=H)
 if b.get('calendar'):return route.fulfill(json=dict(ok=True,clock='2026-12-26T10:00:00',cutoff='23:59',blocked=[]),headers=H)
 route.fulfill(json=dict(ok=True,client_id='x',enabled=True,configured=True,sales_open=True,available=999),headers=H)
BAY,PC='Sunscape Dominicus','Majestic Mirage'
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':390,'height':800},locale='es-DO');p.set_default_timeout(6000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('**/*',mock);p.clock.set_fixed_time('2026-12-26T10:30:00-04:00')
 total=lambda:p.inner_text('#total').split('$')[1]
 # página, personas de más/menos, va por su cuenta, hotel, total, salida guardada
 for slug,delta,own,hotel,want,origin in [
  ('isla-saona',0,0,PC,'130','Punta Cana'),('isla-saona',0,0,BAY,'160','Bayahibe'),
  ('isla-saona-desde-santo-domingo',0,0,'Hotel Embajador','570','Santo Domingo'),('isla-saona-desde-santo-domingo',1,0,'Hotel Embajador','665','Santo Domingo'),
  ('isla-saona-desde-santo-domingo',-5,1,'Hotel Embajador','65','Santo Domingo'),
  ('isla-saona-desde-bayahibe',0,0,BAY,'160','Bayahibe'),('isla-saona-desde-bayahibe',9,0,BAY,'775','Bayahibe'),('isla-saona-desde-bayahibe',0,1,BAY,'130','Bayahibe'),('isla-saona-desde-bayahibe',0,0,PC,'130','Punta Cana'),
  ('isla-catalina',0,0,PC,'130','Punta Cana'),('isla-catalina-desde-bayahibe',0,0,BAY,'170','Bayahibe'),('isla-catalina-desde-bayahibe',0,1,BAY,'130','Bayahibe'),
  ('isla-catalina-desde-santo-domingo',0,0,'Hotel Embajador','570','Santo Domingo'),('isla-catalina-desde-santo-domingo',1,0,'Hotel Embajador','665','Santo Domingo'),
  ('isla-catalina-desde-santo-domingo',-5,1,'Hotel Embajador','65','Santo Domingo'),('isla-catalina-desde-santo-domingo',0,0,BAY,'430','Bayahibe'),('pt/isla-catalina-desde-santo-domingo',0,0,'Hotel Embajador','570','Santo Domingo'),
  ('saona-vip-4-playas',0,0,PC,'210','Punta Cana'),('saona-vip-desde-santo-domingo',0,0,'Hotel Embajador','870','Santo Domingo'),('saona-vip-desde-santo-domingo',1,0,'Hotel Embajador','1,015','Santo Domingo'),('saona-vip-desde-santo-domingo',-5,1,'Hotel Embajador','105','Santo Domingo'),
  ('saona-vip-desde-bayahibe',0,0,BAY,'240','Bayahibe'),('saona-vip-desde-bayahibe',0,1,BAY,'210','Bayahibe'),('it/saona-vip-desde-santo-domingo',0,0,'Hotel Embajador','870','Santo Domingo'),
  ('santo-domingo',0,0,PC,'130','Punta Cana'),('santo-domingo-desde-bayahibe',0,0,BAY,'170','Bayahibe'),('santo-domingo-desde-bayahibe',9,0,BAY,'795','Bayahibe'),('fr/santo-domingo-desde-bayahibe',0,0,BAY,'170','Bayahibe'),
  ('samana',0,0,PC,'210','Punta Cana'),('samana',0,0,BAY,'370','Bayahibe'),('samana-desde-bayahibe',0,0,BAY,'370','Bayahibe'),('samana-desde-bayahibe',-1,0,BAY,'265','Bayahibe'),('samana-desde-bayahibe',8,0,BAY,'1,210','Bayahibe'),('samana-desde-bayahibe',9,0,BAY,'1,475','Bayahibe'),('samana-desde-bayahibe',0,0,PC,'210','Punta Cana'),('en/samana-desde-bayahibe',0,0,BAY,'370','Bayahibe'),('de/samana-desde-bayahibe',0,0,BAY,'370','Bayahibe'),
  ('en/isla-saona-desde-santo-domingo',0,0,'Hotel Embajador','570','Santo Domingo'),('de/isla-catalina-desde-bayahibe',0,0,BAY,'170','Bayahibe')]:
  sa='isla-saona' in slug;vip='saona-vip' in slug;hot,name,tel,mail='#customer-pickup #customer-name #customer-whatsapp #customer-email'.split() if sa else '#bt-pickup #bt-name #bt-phone #bt-email'.split()
  p.goto('https://beditours.com/'+slug);p.wait_for_function("!!window.beditoursHotelZone?.('Sunscape Dominicus')")
  assert not p.locator('input[name="bf-origin"]').first.is_visible() and p.locator('.bf-salidas a').count()>=1
  sam='samana' in slug
  if own:p.check('input[name=bf-how-top][value=own]')
  if sam:p.check('input[value=normal]')
  for _ in range(abs(delta)):p.click(f'.qty-btn[data-group=adult][data-delta="{1 if delta>0 else -1}"]')
  p.click('#reserve' if sa else '#bt-start')
  # Quien va por su cuenta no ve hotel ni habitación.
  if own:assert not p.is_visible(hot) and not p.is_visible('[name=room]') and p.is_visible('.bf-pier') and p.is_checked('input[name=bf-how][value=own]'),slug
  else:p.fill(hot,hotel)
  p.wait_for_timeout(150);assert total()==want,(slug,delta,own,hotel,total(),want)
  aviso=p.locator('#taxi-aviso');assert aviso.is_visible()==(origin=='Bayahibe' and not own and not p.locator('#zona-aviso').is_visible()),slug
  if aviso.is_visible():assert ('Benerito' in aviso.inner_text())==(not sa and not vip and not sam),slug
  if sam and aviso.is_visible():assert '160' in p.inner_text('#taxi') or delta==9 and '320' in p.inner_text('#taxi'),p.inner_text('#taxi')
  # Hotel de otra salida: el total se enseña, pero no se puede enviar desde aquí.
  mia='Bayahibe' if 'desde-bayahibe' in slug else 'Santo Domingo' if '-desde-santo-domingo' in slug else 'Punta Cana'
  cruzado=not own and hotel in(BAY,PC) and origin!=mia;assert p.eval_on_selector(hot,'e=>e.validity.customError')==cruzado,(slug,hotel)
  if cruzado:print(slug,'bloqueado',hotel);continue
  p.fill('[data-salidas] input[type=date]','2027-01-06');p.wait_for_timeout(250);p.fill(name,'Prueba Interna');p.fill(tel,'+18095550123');p.fill(mail,'qa@example.invalid')
  p.locator('label:has(input[name=payment_method][value=cash])').first.click()
  if sa:p.wait_for_function("!document.querySelector('#booking-submit').disabled")
  n=len(calls);p.click('#booking-submit' if sa else '#bt-submit');p.wait_for_timeout(400);assert len(calls)==n+1,(slug,p.inner_text('#booking-status' if sa else '#bt-status'))
  c=calls[-1]
  if own:assert c['pickup']=='Muelle (por su cuenta)' and c['transport']=='own' and not c.get('room'),(slug,c)
  assert c.get('tour','isla-saona')==('isla-saona' if sa else 'samana' if sam else 'saona-vip-4-playas' if vip else 'santo-domingo' if re.search('(^|/)santo-domingo',slug) else 'isla-catalina') and c['origin']==origin and c.get('transport','pickup')==('own' if own else 'pickup'),c;print(slug,'ok',want)
 for slug,hot in(('isla-saona','#customer-pickup'),('en/isla-catalina','#bt-pickup')):
  p.goto('https://beditours.com/'+slug);p.wait_for_function("!!window.beditoursHotelZone?.('Sunscape Dominicus')");p.click('#reserve' if 'saona' in slug else '#bt-start');p.fill(hot,PC)
  assert PC in p.inner_text('.bf-resumen')
  p.check('input[name=bf-how][value=own]');assert not p.is_visible(hot) and PC not in p.inner_text('.bf-resumen')
  p.check('input[name=bf-how][value=pickup]');assert p.is_visible(hot) and p.input_value(hot)==PC and PC in p.inner_text('.bf-resumen')
  p.locator('.bf-how').last.scroll_into_view_if_needed();p.screenshot(path='/tmp/how-%s.png'%hot[1])
  p.check('input[name=bf-how][value=own]');p.locator('.bf-how').last.scroll_into_view_if_needed();p.screenshot(path='/tmp/how2-%s.png'%hot[1])
 # Con recogida en Santo Domingo no se puede reservar con menos de 6.
 p.goto('https://beditours.com/isla-saona-desde-santo-domingo');p.click('.qty-btn[data-group=adult][data-delta="-1"]');assert 'Falta 1 pasajero' in p.inner_text('#minimum')
 p.click('#reserve');assert p.inner_text('#bf-need') or not p.is_visible('#booking')
 for s in('isla-catalina-desde-santo-domingo','saona-vip-desde-santo-domingo'):
  p.goto('https://beditours.com/'+s);p.click('.qty-btn[data-group=adult][data-delta="-1"]');assert 'Falta 1 pasajero' in p.inner_text('#minimum')
  p.click('#bt-start');assert 'Falta 1 pasajero' in p.inner_text('#bf-need') and not p.is_visible('#bt-panel')
 for i,s in enumerate(['isla-saona-desde-santo-domingo','isla-saona-desde-bayahibe','isla-catalina-desde-bayahibe','isla-catalina-desde-santo-domingo']):
  p.goto('https://beditours.com/'+s);p.wait_for_timeout(300);p.screenshot(path=f'/tmp/s{i}a.png');p.locator('#salida').evaluate('e=>e.scrollIntoView()');p.wait_for_timeout(300);p.screenshot(path=f'/tmp/s{i}b.png')
 assert not errors,errors;b.close()
print('Salidas OK')
