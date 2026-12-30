"""Formulario por pasos: salida, taxi, muelle y datos que se envían. Sin red: todo se intercepta."""
# Se prueba el formulario sin la capa de diseño por pasos; esa la toca scripts/revision_botones.py en cinco equipos.
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
root=Path(__file__).resolve().parents[1];calls=[]
H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}
def mock(route):
 u=urlparse(route.request.url)
 if u.path.startswith('/diseno.'):return route.fulfill(status=204)
 if u.hostname=='beditours.com':
  f=root/(u.path[1:]+('' if '.' in u.path else '.html'))
  return route.fulfill(path=f) if f.is_file() else route.fulfill(status=204)
 if not u.hostname.endswith('.supabase.co'):return route.abort()
 if route.request.method=='OPTIONS':return route.fulfill(json={},headers=H)
 b=route.request.post_data_json or {}
 if u.path.endswith('/create-reservation'):
  calls.append(b);return route.fulfill(json=dict(ok=True,reference='BED-TEST',passenger_count=2,total_usd=1,reservation_status='confirmed',payment_status='pending'),headers=H)
 if b.get('calendar'):return route.fulfill(json=dict(ok=True,clock='2026-12-26T10:00:00',cutoff='23:59',blocked=[]),headers=H)
 route.fulfill(json=dict(ok=True,enabled=True,configured=True,sales_open=True,available=999),headers=H)
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':360,'height':800},locale='es-DO');p.set_default_timeout(5000);errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)));p.route('**/*',mock);p.clock.set_fixed_time('2026-12-26T10:30:00-04:00')
 total=lambda:p.inner_text('#total')
 def go(t,lang=''):
  p.goto('https://beditours.com'+lang+'/'+t);p.wait_for_function("document.body.innerText.length>500 && !!window.beditoursHotelZone?.('Sunscape Dominicus')")
 origin=lambda v:p.eval_on_selector(f'input[name="bf-origin"][value="{v}"]','r=>r.click()')
 chosen=lambda:p.locator('input[name="bf-origin"]:checked').get_attribute('value')
 how=lambda v:p.check(f'input[name=bf-how-top][value={v}]')  # «¿Cómo quieres llegar?»
 def send(t,hotel,saona=False):
  if hotel:p.fill('#customer-pickup' if saona else '#bt-pickup',hotel)
  p.fill('[data-salidas] input[type=date]','2027-01-06');p.wait_for_timeout(200)
  a,c,d=('#customer-name','#customer-whatsapp','#customer-email') if saona else ('#bt-name','#bt-phone','#bt-email')
  p.fill(a,'Prueba Interna');p.fill(c,'+18095550123');p.fill(d,'qa@example.invalid');p.check('input[value=cash]')
  n=len(calls);p.click('#booking-submit' if saona else '#bt-submit');p.wait_for_timeout(300);assert len(calls)==n+1,(t,p.inner_text('#booking-status' if saona else '#bt-status'));return calls[-1]
 for t,base,taxi in [('isla-catalina',130,40),('saona-vip-4-playas',210,30),('isla-saona',130,30),('santo-domingo',130,40)]:
  s=t=='isla-saona';hotel='#customer-pickup' if s else '#bt-pickup';start='#reserve' if s else '#bt-start'
  go(t);assert total()==f'Total: US${base}',total()
  origin('Bayahibe');assert total()==f'Total: US${base+taxi}',(t,total())
  if t!='santo-domingo':
   how('own');assert total()==f'Total: US${base}';how('pickup');assert total()==f'Total: US${base+taxi}'
  p.click(start)
  # El hotel manda: uno de Punta Cana cambia la salida y avisa; volver a Bayahibe borra ese hotel.
  p.fill(hotel,'Majestic Mirage');assert chosen()=='Punta Cana' and total()==f'Total: US${base}';assert p.is_visible('[data-bf-zone="Punta Cana"]') and not p.is_visible('#taxi-aviso')
  origin('Bayahibe');assert p.input_value(hotel)=='' and total()==f'Total: US${base+taxi}' and not p.is_visible('[data-bf-zone="Punta Cana"]')
  origin('Punta Cana');p.fill(hotel,'Sunscape Dominicus');assert chosen()=='Bayahibe' and total()==f'Total: US${base+taxi}' and p.is_visible('#zona-aviso') and not p.is_visible('#taxi-aviso')
  # Ese hotel es de otra salida: se reserva en su página.
  assert p.eval_on_selector(hotel,'e=>e.validity.customError');go({'saona-vip-4-playas':'saona-vip'}.get(t,t)+'-desde-bayahibe');p.click(start)
  x=send(t,'Sunscape Dominicus',s);assert x['origin']=='Bayahibe' and x['whatsapp_opt_in'] is True and x['contact']=='whatsapp' and 'Taxi:' in x['notes'] and x['adults']==2,x
  if t!='santo-domingo':assert x['transport']=='pickup'
  print(t,'ok',flush=True)
 go('isla-catalina');how('own');p.click('#bt-start');assert not p.is_visible('#bt-pickup');x=send('own',None);assert x['transport']=='own' and x['pickup']=='Muelle (por su cuenta)' and 'por su cuenta' in x['notes'],x
 # Fuera de la lista: no se envía hasta tocar la última opción; entonces va por coordinar, sin taxi ni pago en línea.
 go('isla-catalina-desde-bayahibe');p.click('#bt-start');p.fill('#bt-pickup','Villa sin lista');p.click('#bt-submit');assert p.eval_on_selector('#bt-pickup','e=>e.validationMessage')
 p.focus('#bt-pickup');p.locator('.bt-hotel-no').click();x=send('fuera de lista','Villa sin lista');assert x['coordinate'] is True and x['pickup']=='Villa sin lista' and x['origin']=='Punta Cana' and 'Salida elegida: Bayahibe' in x['notes'] and total()=='Total: US$130',x
 go('isla-saona');origin('Santo Domingo');p.click('#reserve');assert '6 pasajeros' in p.inner_text('#bf-need') and not p.is_visible('#booking')
 for _ in range(4):p.click('[data-group=adult][data-delta="1"]')
 assert total()=='Total: US$570';p.click('#reserve');p.select_option('select[name=found_via]','google');x=send('sd','Hotel Jaragua',True);assert x['origin']=='Santo Domingo' and x['adults']==6 and x['found_via']=='google',x
 go('jet-ski-punta-cana');p.click('#bt-start');assert p.inner_text('#bf-need') and not p.is_visible('#bt-panel')
 for i,left in enumerate(['Quedan 4','Quedan 3','Quedan 2','Queda 1','Ya elegiste']):p.click(f'[data-vehicle={"double" if i%2 else "single"}][data-delta="1"]');assert left in p.inner_text('#bf-left')
 assert p.is_disabled('[data-vehicle=double][data-delta="1"]') and 'Capacidad máxima: 7 personas' in p.inner_text('#units')
 p.click('#bt-start');p.fill('#bt-pickup','Majestic Mirage');p.check('input[name=turno][value="2"]');assert p.is_visible('#bf-later')
 p.fill('#bt-pickup','Secrets Cap Cana');assert p.is_visible('#jet-zone') and not p.is_visible('#bf-later')
 p.check('#bt-policy');x=send('jet',None);assert (x['jetski_shift'],x['jetski_single'],x['jetski_double'])==(2,3,2) and x['pickup'].startswith('Por su cuenta'),x
 go('buggy');p.click('[data-vehicle=kayo_family][data-delta="1"]');p.click('#bt-start');p.select_option('#bt-count','4');p.click('[data-vehicle=kayo_family][data-delta="-1"]');p.click('[data-vehicle=kayo][data-delta="1"]');assert p.input_value('#bt-count')==''
 p.select_option('#bt-count','2');p.check('input[name=turno][value="3"]');x=send('buggy','Majestic Mirage');assert (x['group_size'],x['buggy_shift'],x['buggy_kayo'],x['buggy_kayo_family'])==(2,3,1,0),x
 # Directo al rancho: sin hotel ni habitación, mismo precio y sin horarios de recogida en el resumen. Al volver, se pide el hotel.
 for l in ('','/en','/de'):
  go('buggy',l);p.click('[data-vehicle=kayo][data-delta="1"]');before=total();p.click('#bt-start');p.select_option('#bt-count','2')
  p.check('input[name=transport][value=own]');assert not p.is_visible('#bt-pickup') and not p.is_visible('#bt-room') and p.is_visible('#bg-own') and p.is_visible('#bg-cash-own') and total()==before
  p.check('input[name=turno][value="1"]');assert p.locator('#turnos [data-way=own]:visible').count()==3 and not p.locator('#turnos [data-way=pickup]:visible').count() and not p.is_visible('#bf-later') and '8:30 AM' in p.inner_text('#bt-summary') and '7:10' not in p.inner_text('#bt-summary')
  p.check('input[name=transport][value=pickup]');assert p.is_visible('#bt-pickup') and p.is_visible('#bf-later') and p.get_attribute('#bt-pickup','required') is not None
  p.check('input[name=transport][value=own]')
  if not l:p.locator('#bt-panel').screenshot(path='/tmp/rancho.png')
  x=send('buggy',None);assert '8:30 AM' in x['notes'] and '8:30 AM' in p.inner_text('#bt-detail') and x['transport']=='own' and x['pickup']=='Rancho' and 'directo al rancho' in x['notes'] and x['buggy_shift']==1,x
  assert {'':'directo al rancho','/en':'straight to the ranch','/de':'direkt zur Ranch'}[l] in p.inner_text('#bt-detail') and 'https://maps.google.com/?q=18.735775,-68.547382' in p.inner_text('#bt-detail')
 for lang in ['/en','/fr','/pt','/it','/de']:
  go('isla-catalina-desde-bayahibe',lang);p.click('#bt-start');x=send(lang,'Sunscape Dominicus');assert x['origin']=='Bayahibe' and 'Idioma: '+lang[1:] in x['notes'],x
 assert not errors,errors;b.close();print('Formulario por pasos OK')
