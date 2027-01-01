"""Freno contra reservas falsas: la casilla solo sale si el servidor la pide, y la reserva sigue con los mismos datos. Turnstile simulado, sin red ni reservas."""
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit
from pathlib import Path
import uuid,datetime
root=Path(__file__).resolve().parents[1];sent=[];modo={'pide':True,'carga':True};H={'Access-Control-Allow-Origin':'*'};track=str(uuid.uuid4())
STUB="window.turnstile={render:(el,o)=>{window.opciones={sitekey:o.sitekey,action:o.action};el.innerHTML='<button type=button id=casilla style=\"width:100%;height:65px\">Soy una persona</button>';el.firstChild.onclick=()=>o.callback('COMPROBANTE');return 'w'},remove(){},reset(){}}"
def handle(route):
 u=urlsplit(route.request.url)
 if '/diseno.' in u.path:return route.fulfill(status=204)
 if u.hostname=='challenges.cloudflare.com':return route.fulfill(content_type='text/javascript',body=STUB) if modo['carga'] else route.abort()
 if u.hostname=='beditours.com':
  f=(root/u.path[1:]).resolve();f=f if f.suffix else f.with_suffix('.html')
  if f.is_relative_to(root) and f.is_file():return route.fulfill(path=f)
 if u.path.endswith('/create-reservation'):
  if route.request.method=='OPTIONS':return route.fulfill(headers={**H,'Access-Control-Allow-Headers':'*'})
  b=route.request.post_data_json;sent.append(b)
  if b.get('human_check'):return route.fulfill(headers=H,json=dict(ok=b['human']=='COMPROBANTE'))
  if b.get('action'):return route.fulfill(headers=H,json=dict(ok=True,reference='BED-PRUEBA',date='2090-04-10',hotel='Majestic Mirage',total=120,paid=False,link=None,details=dict(qty=[1,0,0,0,0],requested='3',method='cash',state='requested',rev=0,route=dict(zone='Bávaro',meeting='Recepción',slots={'3':['09:50']}))))
  if modo['pide'] and not b.get('human'):return route.fulfill(status=428,headers=H,json=dict(ok=False,code='HUMAN',message='x'))
  return route.fulfill(status=201,headers=H,json=dict(ok=True,reference='BED-PRUEBA',tracking=track,passenger_count=2,total_usd=198,reservation_status='confirmed',payment_status='pending',paypal_link=None))
 if u.path.endswith('/saona-availability'):return route.fulfill(headers=H,json=dict(ok=True,clock=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-4))).strftime('%Y-%m-%dT%H:%M:%S'),cutoff='23:59',blocked=[]))
 route.abort()
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':360,'height':800},locale='es-DO');p.set_default_timeout(5000);p.route('**/*',handle);err=[];p.on('pageerror',lambda e:err.append(str(e)))
 def parque(lang=''):
  sent.clear();p.goto('https://beditours.com'+lang+'/zip-line-punta-cana');p.wait_for_selector('.bt-hotel-suggest',state='attached')
  p.evaluate("""()=>{const q=s=>document.querySelector(s),set=(s,v)=>{const e=q(s);e.value=v;for(const t of ['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))};
   for(let e=q('#bt-form');e;e=e.parentElement)e.hidden=false;document.querySelectorAll('#bt-panel [hidden]').forEach(e=>{if(!e.matches('.bt-hotel-suggest,#bt-receipt'))e.hidden=false});
   set('#bt-pickup','Majestic Mirage Punta Cana');const d=q('#bt-date');d.value='2027-06-10';for(const t of ['input','change'])d.dispatchEvent(new Event(t,{bubbles:true}));
   const r=q('input[name=turno]');r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}));
   set('#bt-name','Prueba Interna');set('#bt-email','qa@example.invalid');window.beditoursPhone=()=>'+18095550101';set('#bt-phone','8095550101');
   const m=q('input[name=payment_method][value=cash]')||q('select[name=payment_method]');if(m.type==='radio')m.checked=true;else m.value='cash';m.dispatchEvent(new Event('change',{bubbles:true}));
   document.querySelectorAll('#bt-form input[type=checkbox]').forEach(c=>c.checked=true);q('#bt-form').noValidate=true}""")
  p.wait_for_timeout(200);p.evaluate("document.getElementById('bt-form').dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}))")
 parque()
 p.wait_for_selector('#casilla');assert len(sent)==1 and 'human' not in sent[0];assert p.evaluate('opciones.action')=='reserva' and p.evaluate('document.documentElement.scrollWidth')<=360
 p.locator('#bt-humano').screenshot(path='/tmp/freno.png')
 p.click('#casilla');p.wait_for_function("!document.getElementById('bt-receipt').hidden")
 a,c=sent;assert c.pop('human')=='COMPROBANTE' and a==c and not p.locator('#bt-humano').count(),sent
 for lang,txt in [('/en','confirm you are a person'),('/fr','vous êtes une personne'),('/pt','você é uma pessoa'),('/it','sei una persona'),('/de','ein Mensch')]:
  parque(lang);p.wait_for_selector('#casilla');assert txt in p.inner_text('#bt-humano'),lang
 modo['carga']=False;parque();p.wait_for_selector('#bt-humano a');assert len(sent)==1 and p.evaluate("!document.getElementById('bt-submit').disabled")
 modo.update(carga=True,pide=False);parque();p.wait_for_function("!document.getElementById('bt-receipt').hidden");assert len(sent)==1 and not p.locator('#bt-humano').count()
 # Delfines usa su propio formulario.
 modo['pide']=True;sent.clear();p.goto('https://beditours.com/delfines-punta-cana');p.wait_for_function("!document.getElementById('fields').disabled")
 p.evaluate("document.getElementById('q0').value=1;document.getElementById('q0').dispatchEvent(new Event('input'))");p.click('#df-start');p.fill('#hotel','Majestic Mirage');p.fill('#day','2090-04-10');p.dispatch_event('#day','change');p.check('#slots input[value="3"]')
 p.evaluate("document.getElementById('method').value='cash';window.beditoursPhone=()=>'+18095550101';for(const [i,v] of [['name','Prueba Interna'],['bt-phone','8095550101'],['email','qa@example.invalid']])document.getElementById(i).value=v;document.querySelectorAll('#bt-form input[type=checkbox]').forEach(c=>c.checked=true);void document.getElementById('bt-form').onsubmit(new Event('submit',{cancelable:true}))")
 p.click('#casilla');p.wait_for_selector('#follow:not([hidden])');r=[x for x in sent if not x.get('action')];assert len(r)==2 and r[1].pop('human')=='COMPROBANTE' and r[0]==r[1]
 p.goto('https://beditours.com/buggy?x#probar-freno');p.click('#casilla');p.wait_for_selector('text=La casilla funciona')
 assert not err,err
print('Freno: casilla solo cuando se pide, 6 idiomas, sin Turnstile queda WhatsApp, parque y delfines OK')
