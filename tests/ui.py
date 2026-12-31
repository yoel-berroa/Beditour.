"""Offline mobile browser tests. No booking or payment calls leave this browser."""
# Se prueba el formulario sin la capa de diseño por pasos; esa la toca scripts/revision_botones.py en cinco equipos.
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
import os
root=Path(__file__).resolve().parents[1]
tours=['isla-saona','isla-catalina','santo-domingo','buggy','samana','barco-privado','lancha-privada']
prices=[130,130,130,75,250,2565,1050]
key='11111111-1111-4111-8111-111111111111'
link='22222222-2222-4222-8222-222222222222'
def run(browser):
 ctx=browser.new_context(viewport={'width':390,'height':830},timezone_id='Asia/Tokyo',locale='es-DO')
 p=ctx.new_page()
 p.set_default_timeout(4000)
 errors=[];calls=[];admin=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('dialog',lambda d:d.accept())
 data={'id':key,'updated_at':'2026-12-18T12:00:00Z','excursion':'Barco privado','availability':'requested','excursion_date':'2026-12-23','reservation_status':'pending','payment_status':'pending','payment_method':'online','customer_name':'Prueba Interna','total_usd':2565,'reference':'BED-TEST','whatsapp_opt_in_at':'2026-12-19','email':'qa@example.invalid','whatsapp':'+18095550123','passenger_count':3,'group_size':3}
 stage='requested'
 rules={'hours':{'Isla Saona':'23:59','Barco privado':'22:00'},'blocks':[],'vessels':[]}
 def mock(route):
  req=route.request;u=urlparse(req.url);path=u.path
  if path.startswith('/diseno.'):return route.fulfill(status=204)
  if u.hostname=='beditours.com':
   file=root/(path[1:]+('' if '.' in path else '.html'))
   if file.is_file():return route.fulfill(path=file)
   return route.fulfill(status=204)
  if not u.hostname.endswith('.supabase.co'):return route.abort()
  def respond(obj):return route.fulfill(json=obj,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS,PATCH'})
  if req.method=='OPTIONS':return respond({})
  body=req.post_data_json or {}
  if path.endswith('/saona-availability'):
   if body.get('track'):return respond(dict(ok=True,reference='BED-TEST',date='2026-12-23',availability=stage,link=link if stage=='approved' else None))
   if body.get('calendar'):
    return respond(dict(ok=True,clock='2026-12-21T22:00:00',cutoff='22:00' if body['tour'] in tours[4:] else '23:59',blocked=['2026-12-24']))
   return respond(dict(ok=True,configured=True,sales_open=True,available=999))
  if path.endswith('/paypal-live'):
   if body.get('action')=='config':return respond(dict(ok=True,enabled=True))
   assert body['action']=='status'
   return respond(dict(ok=True,date=data['excursion_date'],reference='BED-TEST',excursion='Barco privado',amount=1026,total=2565,deposit=True,availability='approved',reservation='pending',payment='pending',can_pay=True))
  if path.endswith('/create-reservation'):
   calls.append(body)
   if slug=='lancha-privada':return respond(dict(ok=True,tracking=key,availability='approved',paypal_link=link,reference='BED-TEST',passenger_count=3,total_usd=price,reservation_status='pending',payment_status='pending'))
   return respond(dict(ok=True,tracking=key if boat else None,reference='BED-TEST',passenger_count=3,total_usd=price,reservation_status='pending' if boat else 'confirmed',payment_status='pending'))
  if path.endswith('/token'):return respond({'access_token':'simulated-test-only'})
  if path.endswith('/beditour_admin_access'):return respond(True)
  if path.endswith('/beditour_manage'):
   cmd=body['cmd'];a=cmd['action']
   if a=='read':return respond(rules)
   admin.append(cmd)
   if a=='cutoff':rules['hours'][cmd['tour']]=cmd['time']
   if a=='block':rules['blocks']=[cmd]
   if a=='reopen':rules['blocks']=[]
   if a=='invite':return respond({'token':key,'expires':'2026-12-22T02:30:00Z'})
   if a=='approve':data.update(vessel=cmd['vessel'],availability='approved',paypal_link=link)
   if a=='propose':data.update(availability='proposed',proposed_date=cmd['date'])
   return respond({'ok':True})
  if path.endswith('/beditour_saona_capacity_status'):return respond(dict(configured=True,capacity=999,occupied=0,sales_open=True))
  if path.endswith('/beditour_reservations'):return respond([data])
  return respond({})
 p.route('**/*',mock)
 p.clock.set_fixed_time('2026-12-21T22:30:00-04:00')
 try:
  for slug,price in zip(tours,prices):
   boat='privad' in slug;saona=slug=='isla-saona'
   p.goto('https://beditours.com/'+slug)
   # Primero lo que decide el precio: sin eso no se abre el resto.
   panel='#booking' if saona else '#bt-panel'
   if boat or slug in('buggy','samana'):
    p.click('#bt-start');assert p.inner_text('#bf-need') and not p.is_visible(panel),slug
   if boat:p.check('input[name=destino][value="Isla Catalina"]');p.check('input[name="group-size"][value="0"]')
   if slug=='buggy':
    p.click('[data-vehicle=double][data-delta="1"]');assert 'Capacidad máxima: 2 personas' in p.inner_text('#units')
   if slug=='samana':p.check('input[value=normal]')
   p.click('#reserve' if saona else '#bt-start')
   p.wait_for_function("document.body.innerText.includes('Cierre el día')")
   p.locator('[data-salidas] button').first.click()
   day=lambda d:p.locator('[data-day="2026-12-'+d+'"]')
   assert day('21').is_disabled() and day('24').is_disabled()
   assert day('22').is_disabled()==(slug in tours[4:]),slug
   day('23').click()
   assert p.locator('[data-salidas] a').is_visible()
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),slug
   if saona:
    p.wait_for_function("document.getElementById('date-availability').innerText.includes('disponibles')")
    for k,v in dict(customer_name='Prueba Interna',email='qa@example.invalid',whatsapp='+18095550123',pickup='Majestic Mirage').items():p.fill('[name='+k+']',v)
    p.click('#booking-submit');assert not calls,'sin forma de pago no se envía';p.check('input[value=cash]');p.click('#booking-submit')
    p.wait_for_function("document.body.innerText.includes('BED-TEST')")
   else:
    if boat or slug=='buggy':p.select_option('#bt-count','2')
    if slug=='buggy':assert p.locator('#bt-count option').count()==3;p.check('input[name="turno"][value="2"]')
    p.fill('#hotel' if boat else '#bt-pickup','Majestic Mirage')
    p.fill('#bt-phone','+18095550123');p.fill('#bt-email','qa@example.invalid');p.fill('#bt-name','Prueba Interna')
    if not boat:p.check('input[value=cash]')
    else:assert not p.locator('input[name=payment_method]').count()
    if boat:p.check('#bt-policy')
    sent_label=p.inner_text('#bt-submit')
    if slug=='barco-privado':assert sent_label=='Enviar solicitud'
    if slug=='lancha-privada':assert 'confirmada' in p.inner_text('#bt-mode')
    p.click('#bt-submit')
    if slug=='lancha-privada':
     p.wait_for_url('**/pago?paso=anticipo#'+link) if '#'+link not in p.url else None
     assert '40 %' in sent_label,sent_label
     print(slug,'pago directo ok',flush=True);p.goto('about:blank');continue
    p.wait_for_selector('#bt-receipt')
    if boat:assert p.is_visible('#bt-track') and not p.is_visible('#bt-pay-online')
   assert calls[-1]['excursion_date']=='2026-12-23'
   assert (calls[-1]['contact'],calls[-1]['whatsapp_opt_in'])==('whatsapp',True),calls[-1]
   print(slug,'ok',flush=True)
  p.goto('https://beditours.com/pago#solicitud='+key)
  p.wait_for_function("document.body.innerText.includes('revisando la disponibilidad')")
  assert not p.is_visible('#pay-now')
  stage='approved';p.click('#check-payment')
  p.wait_for_selector('#pay-now')
  assert '1,026' in p.inner_text('#amount')
  print('tracking -> deposit ok')
  p.goto('https://beditours.com/admin-reservas')
  p.fill('#login-email','qa@example.invalid');p.fill('#login-password','simulated-qa-only');p.click('#login-form button[type=submit]')
  p.wait_for_selector('.private-controls')
  p.click('#tabs [data-go=fechas]');p.select_option('#rule-tour','Barco privado')
  p.fill('#rule-time','21:50');p.click('#rule-save')
  p.locator("#rule-summary").filter(has_text="21:50").wait_for()
  p.click('#rule-block');p.wait_for_selector('#rule-reopen:enabled');p.click('#rule-reopen')
  p.wait_for_selector('#rule-invite:enabled',state='attached')
  p.click('#rules summary');p.click('#rule-invite');p.wait_for_selector('#invite-link')
  p.click('#tabs [data-go=reservas]');p.fill('.private-controls input[type=date]','2026-12-28');p.get_by_text('Proponer fecha',exact=True).click()
  p.wait_for_selector('text=Aprobar para el 28/12/2026')
  p.fill('.private-controls input[list]','QA-7');p.get_by_text('Aprobar para el 28/12/2026',exact=True).click()
  p.wait_for_selector('text=Copiar enlace de pago')
  assert admin[-1]['vessel']=='QA7'
  assert not errors,errors
  print('Admin cutoff, block, reopen, invite, propose, approve, link ok')
 except Exception:
  print('Errors',errors,'Page:',p.url,p.locator('body').inner_text()[-1050:])
  raise
 finally:ctx.close()
if __name__=='__main__':
 with sync_playwright() as pw:
  browser=pw.chromium.launch(headless=True,executable_path=os.getenv("CHROMIUM"))
  run(browser)
  browser.close()
