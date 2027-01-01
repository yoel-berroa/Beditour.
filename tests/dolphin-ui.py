"""Run against local files with Playwright + Chromium. Every request is intercepted."""
# Se prueba el formulario sin la capa de diseño por pasos; esa la toca scripts/revision_botones.py en cinco equipos.
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit
from pathlib import Path
import json,shutil,uuid
root=Path(__file__).resolve().parents[1]
todos=json.loads((root/'assets/delfines/hoteles.json').read_text())
# Los «pending» eligen turno sin hora (tests/hoteles-sin-hora.py); aquí, los de la hoja del parque.
hotels={k:v for k,v in todos.items() if not v.get('pending')}
assert len(hotels)==90 and sum(len(h['slots']) for h in hotels.values())==222
assert sum(h['zone']=='Bayahibe' for h in hotels.values())==9
assert not any(h.get('schedule_review') for h in hotels.values())
for h in hotels.values():
 assert h['meeting']
 if h['zone']=='Bayahibe':
  assert set(h['slots'])=={'B'} and h['supplement']==15 and h['days']==[1,4]
  assert len(h['slots']['B'])==1
 else:
  assert set(h['slots'])<=set('135')
  if h['zone']=='Uvero Alto':assert set(h['slots'])=={'3'}
track,link=str(uuid.uuid4()),str(uuid.uuid4())
d={'qty':[1,1,1,1,2],'requested':'3','method':'card','route':hotels['Majestic Mirage'],'state':'requested','rev':0}
calls=[]
def handle(route):
 if '/diseno.' in route.request.url:return route.fulfill(status=204)
 u=urlsplit(route.request.url)
 if u.hostname=='beditours.com':
  file=(root/u.path[1:]).resolve()
  if not file.suffix:file=file.with_suffix('.html')
  if file.is_relative_to(root) and file.is_file():return route.fulfill(path=file)
 if u.path=='/functions/v1/create-reservation':
  body=route.request.post_data_json
  calls.append(body)
  a=body.get('action')
  data={'ok':True,'reference':'BED-AAAAAAAAAAAA','total_usd':475,'tracking':track}
  if a=='accept':
   assert body['slot']=='5' and body['rev']==1
   d.update(state='confirmed',final='5',rev=2)
   del d['offer']
  if a:
   assert body['track']==track
   data.update(date='2090-04-10',hotel='Majestic Mirage',details=d,total=475,link=link if a=='accept' or a=='track' and d['state']=='requested' else None)
  return route.fulfill(json=data,headers={'Access-Control-Allow-Origin':'*'})
 route.abort()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 page=b.new_page(locale='es-DO',timezone_id='Asia/Tokyo')
 page.set_default_timeout(3500)
 page.route('**/*',handle)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 for lang,width in [('',320),('/en',390),('/de',360),('/it',768),('/pt',1024),('/fr',1440),('',390)]:
  page.set_viewport_size({'width':width,'height':830})
  page.goto('https://beditours.com'+lang+'/delfines-punta-cana')
  page.wait_for_function("!document.getElementById('fields').disabled")
  assert not errors,errors
  assert page.evaluate('document.documentElement.scrollWidth')<=width, (lang,width)
  assert page.evaluate('document.querySelectorAll(".gallery img").length')==12
  assert page.evaluate("getComputedStyle(document.querySelector('.gallery img')).objectFit")=='cover'
  assert page.is_disabled('#day') and not page.is_visible('#hotel')
  page.click('#df-start');assert page.inner_text('#bf-need') and not page.is_visible('#hotel')
  page.fill('#q0','1');page.click('#df-start');assert page.is_visible('#hotel')
  page.fill('#hotel','Sunscape Dominicus');page.click('#day-open')
  assert page.eval_on_selector_all('.sal-days button:enabled',"b=>b.length>0&&b.every(x=>[1,4].includes(new Date(x.dataset.day+'T00:00Z').getUTCDay()))")
  page.click('.salidas-modal .sal-head button')
  page.fill('#hotel','Majestic Mirage')
  page.fill('#day','2090-12-25')
  assert not page.eval_on_selector('#day','e=>e.checkValidity()')
  page.fill('#day','2090-01-01')
  assert not page.eval_on_selector('#day','e=>e.checkValidity()')
  page.fill('#day','2090-04-10')
  page.fill('#hotel','Bayahibe')
  assert not page.locator('#slots input').count()
  assert not page.eval_on_selector('#hotel','e=>e.checkValidity()')
  page.fill('#hotel','Sunscape Dominicus')
  page.fill('#day','2099-02-03')
  assert not page.eval_on_selector('#day','e=>e.checkValidity()')
  page.fill('#day','2099-02-02')
  assert page.eval_on_selector('#day','e=>e.checkValidity()')
  for i,n in enumerate([1,1,1,1,2]):page.fill('#q'+str(i),str(n))
  assert page.inner_text('#sum')=='US$535'
  assert page.locator('#slots input').count()==1 and '8:45 AM' in page.inner_text('#slots')
  assert page.is_checked('#slots input') and '8:45 AM' in page.inner_text('#df-pick') and page.is_checked('input[name="bf-origin"][value=Bayahibe]')
  for i,n in enumerate([1,0,0,0,3]):page.fill('#q'+str(i),str(n))
  assert page.inner_text('#sum')=='US$135'
  page.fill('#day','2090-04-10')
  if width==320:
   page.fill('#day','2099-02-02')
   assert page.evaluate("""hotels=>Object.entries(hotels).every(([name,r])=>{
    const h=document.querySelector('#hotel');h.value=name;h.dispatchEvent(new Event('input'));
    const buttons=Array.from(document.querySelectorAll('#slots input'));
    return buttons.length===Object.keys(r.slots).length&&buttons.every(x=>JSON.stringify(x.parentNode.textContent.match(/[0-9]{1,2}:[0-9]{2} [AP]M/g))===JSON.stringify([(([h,m])=>(h%12||12)+':'+m+(h<12?' AM':' PM'))(r.slots[x.value][0].split(':'))]))&&document.querySelector('#meeting').textContent.includes(r.meeting)
   })""",hotels)
  page.fill('#hotel','Majestic Mirage')
  assert page.input_value('#hotel')=='Majestic Mirage',page.input_value('#hotel')
  for i,n in enumerate(d['qty']):page.fill('#q'+str(i),str(n))
  assert page.locator('#slots').inner_text().count(':')==3
  if not lang:assert page.inner_text('#slots').count('Recogida')==3 and 'Turno' not in page.inner_text('#slots')
  assert '9:50 AM' in page.inner_text('#slots') and '12:20 PM' in page.inner_text('#slots')
  page.check('#slots input[value="3"]')
  assert page.inner_text('#sum')=='US$475' and page.inner_text('#people')=='6'
  assert page.evaluate('document.documentElement.scrollWidth')<=width
  print(lang or 'es',width,'OK')
 page.fill('#name','Prueba Controlada')
 page.fill('#email','qa@example.invalid')
 page.fill('#bt-phone','8095550100')
 page.select_option('#method','card')
 page.click('#send')
 # Al reservar se abre directamente el pago; el turno queda sin confirmar.
 page.wait_for_url('**/pago?metodo=tarjeta#'+link)
 page.goto('https://beditours.com/delfines-punta-cana#solicitud='+track)
 page.wait_for_function("document.getElementById('df-state').textContent.includes('Completa el pago')")
 assert len(calls)==3 and calls[0]['qty']==d['qty'] and calls[0]['slot']=='3' and calls[0]['whatsapp']=='+18095550100',calls
 assert page.is_visible('#pay') and track in page.url
 d.update(state='proposed',rev=1,offer='5')
 page.click('#reload')
 page.wait_for_selector('#yes')
 info=page.inner_text('#df-details')
 assert '9:50 AM' in info and '12:20 PM' in info and '10:40' not in info and '13:10' not in info
 assert not page.is_visible('#pay')
 d['offer_date']='2090-04-13'
 page.click('#reload')
 page.wait_for_function("document.getElementById('yes').textContent==='Aceptar el nuevo día'")
 assert '13/04/2090' in page.inner_text('#df-details') and 'otro día' in page.inner_text('#df-state')
 del d['offer_date']
 page.click('#reload')
 page.wait_for_function("document.getElementById('yes').textContent==='Aceptar el nuevo turno'")
 page.click('#yes')
 page.wait_for_selector('#pay')
 assert '12:20 PM' in page.inner_text('#df-details') and '13:10' not in page.inner_text('#df-details')
 assert page.get_attribute('#pay','href')=='/pago?metodo=tarjeta#'+link
 assert not errors,errors
 print('Pago al reservar y turno alternativo OK')
 page.goto('https://beditours.com/admin-reservas')
 row={'dolphin':dict(d,cost=100),'reference':'BED-AAAAAAAAAAAA','pickup':'Majestic Mirage','passenger_count':6,'total_usd':475,'payment_status':'paid','dolphin_fee':10,'excursion_date':'2090-04-10','created_at':'2026-01-01','excursion':'Delfines en Punta Cana','payment_method':'online','reservation_status':'confirmed','customer_name':'Prueba Controlada','group_size':6,'whatsapp':'+18095550100'}
 result=page.evaluate("""async row=>{
   session='local-test'; api=async()=>[row];e('df-stats').open=true;
   await dfMetrics();
   let a=card(row);
   const confirmed=a.textContent;
   row.dolphin.state='requested';delete row.dolphin.final;
   return [confirmed,card(row).textContent,e('df-data').textContent]
 }""",row)
 assert 'Recogida 12:20 PM' in result[0] and 'Recogida 9:50 AM' in result[1]
 assert all('10:40' not in s and '13:10' not in s and 'llegada' not in s.lower() for s in result[:2])
 assert 'US$100' in result[0] and 'Proponer turno 5' in result[1] and 'Proponer turno 1' in result[1] and 'US$375' in result[2],result
 assert not errors,errors
 print('Panel de administrador, botones y margen OK')
 b.close()
