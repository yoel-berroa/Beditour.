"""Hotel de otra salida: sugerencias solo de la zona, aviso con botón y paso a la otra página con los datos puestos. Sin red ni reservas."""
from pathlib import Path
# Se prueba el formulario sin la capa de diseño por pasos; esa la toca scripts/revision_botones.py en cinco equipos.
from playwright.sync_api import sync_playwright
import re
R=Path(__file__).resolve().parents[1];H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'};calls=[]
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
BAY,PC,SD='Sunscape Dominicus','Majestic Mirage','Hotel Embajador, Santo Domingo'
T={'isla-saona':('isla-saona','isla-saona-desde-bayahibe','isla-saona-desde-santo-domingo'),'vip':('saona-vip-4-playas','saona-vip-desde-bayahibe','saona-vip-desde-santo-domingo'),
 'cat':('isla-catalina','isla-catalina-desde-bayahibe','isla-catalina-desde-santo-domingo'),'sd':('santo-domingo','santo-domingo-desde-bayahibe',None),'sam':('samana','samana-desde-bayahibe',None)}
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':390,'height':800},locale='es-DO');p.set_default_timeout(6000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('**/*',mock);p.clock.install(time='2026-12-26T10:30:00-04:00')
 def sel(slug):return '#customer-pickup #customer-name #customer-whatsapp #customer-email #customer-room #booking-date'.split() if 'isla-saona' in slug else '#bt-pickup #bt-name #bt-phone #bt-email #bt-room #bt-date'.split()
 def abre(slug):
  p.goto('https://beditours.com/'+slug);p.wait_for_function("!!window.beditoursHotelZone?.('Sunscape Dominicus')")
  if 'samana' in slug:p.check('input[value=normal]')
  p.click('#reserve' if 'isla-saona' in slug else '#bt-start')
 for pages in T.values():
  for i,slug in enumerate(pages):
   if not slug:continue
   abre(slug);h=sel(slug)[0];av=p.locator('#zona-aviso');btn=av.locator('a')
   for j,(hotel,to) in enumerate(zip((PC,BAY,SD),pages)):
    p.fill(h,hotel);assert av.is_visible()==(i!=j),(slug,hotel)
    if i!=j:
     assert btn.is_visible()==bool(to),(slug,hotel)
     if to:assert btn.get_attribute('href').split('#')[0].endswith('/'+to),(slug,hotel,btn.get_attribute('href'))
   # Sugerencias: solo de la salida.
   for q in('dreams','iberostar','catalonia','be live'):
    p.fill(h,'');p.type(h,q);z=set(p.locator('.bt-hotel-opt:not(.bt-hotel-no) small').all_inner_texts())
    assert z<={'Santo Domingo'} if i==2 else z=={'Bayahibe'} if i==1 else z and 'Bayahibe' not in z,(slug,q,z)
    assert not av.is_visible(),(slug,q)
   p.fill(h,'');p.type(h,'majestic');assert av.is_visible()==(i==1),slug
   p.fill(h,'Calle Duarte 5');assert not av.is_visible()
   print(slug,'ok')
 # Paso con los datos puestos, en los dos sentidos y en otro idioma; al final se puede reservar.
 for a,z,hotel,origin in[('isla-saona','isla-saona-desde-bayahibe',BAY,'Bayahibe'),('isla-saona-desde-bayahibe','isla-saona',PC,'Punta Cana'),('saona-vip-4-playas','saona-vip-desde-bayahibe',BAY,'Bayahibe'),
  ('isla-catalina-desde-santo-domingo','isla-catalina',PC,'Punta Cana'),('santo-domingo-desde-bayahibe','santo-domingo',PC,'Punta Cana'),('samana','samana-desde-bayahibe',BAY,'Bayahibe'),
  ('en/isla-catalina','en/isla-catalina-desde-bayahibe',BAY,'Bayahibe'),('de/isla-saona','de/isla-saona-desde-bayahibe',BAY,'Bayahibe'),('fr/samana','fr/samana-desde-bayahibe',BAY,'Bayahibe'),('pt/santo-domingo','pt/santo-domingo-desde-bayahibe',BAY,'Bayahibe'),('it/saona-vip-desde-bayahibe','it/saona-vip-4-playas',PC,'Punta Cana')]:
  abre(a);h,name,tel,mail,room,date=sel(a);sa='isla-saona' in a
  for _ in range(3):p.click('.qty-btn[data-group=adult][data-delta="1"]')
  p.click('.qty-btn[data-group=child][data-delta="1"]');adults=int(p.inner_text('#adult'))
  p.fill(date,'2027-01-06');p.fill(name,'Prueba Interna');p.fill(tel,'+34612345678');p.fill(mail,'qa@example.invalid');p.fill(room,'204');p.select_option('select[name=found_via]','other');p.fill('input[name=found_note]','Radio')
  p.locator('label:has(input[name=payment_method][value=cash])').first.click();p.fill(h,hotel)
  txt=p.inner_text('#zona-aviso');assert '{' not in txt;print(a,'→',txt.replace('\n',' | '))
  if a=='isla-saona':p.locator('#zona-aviso').scroll_into_view_if_needed();p.screenshot(path='/tmp/zona.png')
  p.click('#zona-aviso a');p.wait_for_url('**/'+z+'#reservar');p.wait_for_load_state('load');p.wait_for_function("!!window.beditoursHotelZone?.('Sunscape Dominicus')");p.clock.run_for(1500);p.wait_for_timeout(300)
  assert p.input_value(h)==hotel and p.input_value(date)=='2027-01-06' and p.input_value(name)=='Prueba Interna' and p.input_value(mail)=='qa@example.invalid' and p.input_value(room)=='204' and p.input_value('input[name=found_note]')=='Radio',z
  assert int(p.inner_text('#adult'))==adults and p.inner_text('#child')=='1' and not p.locator('#zona-aviso').is_visible(),z
  assert p.evaluate("sessionStorage.getItem('bt-cambio-salida')") is None
  if a=='isla-saona':p.screenshot(path='/tmp/zona2.png')
  n=len(calls);p.click('#booking-submit' if sa else '#bt-submit');p.wait_for_timeout(400);assert len(calls)==n+1,(z,p.inner_text('#booking-status' if sa else '#bt-status'))
  c=calls[-1];assert c['origin']==origin and c['whatsapp']=='+34612345678' and c['adults']==adults and c['children']==1 and c['payment_method']=='cash' and c.get('room')=='204',c
 # Con otra salida a la que ir no se puede reservar hasta cambiar de salida o de hotel.
 abre('samana');h,name,tel,mail,room,date=sel('samana');p.fill(h,BAY);p.fill(date,'2027-01-06');p.fill(name,'Prueba Interna');p.fill(tel,'+18095550123');p.fill(mail,'qa@example.invalid');p.locator('label:has(input[name=payment_method][value=cash])').first.click()
 p.clock.run_for(1500);n=len(calls);p.click('#bt-submit');p.wait_for_timeout(400);assert len(calls)==n and p.eval_on_selector(h,'e=>e.validationMessage')
 p.fill(h,PC);p.click('#bt-submit');p.wait_for_timeout(400);assert len(calls)==n+1
 assert not errors,errors;b.close()
print('Hotel por salida OK')
