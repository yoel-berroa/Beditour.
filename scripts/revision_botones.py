"""Revisión diaria de botones: recorre la web publicada como un cliente y pulsa hasta «Reservar».
La solicitud final se intercepta en el navegador: no llega al servidor ni crea reservas. Guarda lo que la página
habría enviado y el precio mostrado; la base lo prueba a las 6:00 RD (bt_notify.booking_check).
Uso: python scripts/revision_botones.py botones.json   (LOCAL=1 usa los archivos del repositorio)"""
import json,os,re,sys,datetime
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1];LOCAL=os.getenv('LOCAL')=='1';BREAK=os.getenv('ROMPER','')
H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*'}
KEY,LINK='11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222'
sent=[]
def handle(route):
 q=route.request;u=urlparse(q.url);host=u.hostname or ''
 if host=='beditours.com':
  if u.path.startswith('/cdn-cgi/rum'):return route.abort()
  if not LOCAL:return route.continue_()
  f=ROOT/((u.path[1:] or 'index')+('' if '.' in u.path else '.html'))
  if BREAK and f.name==BREAK:return route.fulfill(status=200,content_type='text/javascript',body='')
  return route.fulfill(path=f) if f.is_file() else route.fulfill(status=204)
 if not host.endswith('.supabase.co'):return route.abort()
 if q.method=='OPTIONS' and (LOCAL or not u.path.endswith('/saona-availability')):return route.fulfill(json={},headers=H)
 b=(q.post_data_json or {}) if q.method=='POST' else {}
 if u.path.endswith('/create-reservation'):
  if not b.get('action'):sent.append(b)
  boat='privad' in str(b.get('tour'));dol=b.get('tour')=='delfines-punta-cana';cat=b.get('park_code') in('mr','mp');now=cat or b.get('tour')=='lancha-privada';boat=boat or cat
  return route.fulfill(headers=H,json=dict(ok=True,reference='BED-PRUEBA',passenger_count=2,total_usd=100,reservation_status='pending' if boat or dol else 'confirmed',payment_status='pending',
   tracking=KEY if boat or dol else None,availability='approved' if now else 'requested' if boat else None,paypal_link=LINK if now else None,
   **(dict(date=b.get('excursion_date'),total=100,link=LINK if b.get('action') else None) if dol else {})))
 if u.path.endswith('/paypal-live'):
  if b.get('action')=='config':return route.fulfill(headers=H,json=dict(ok=True,enabled=True,client_id='x')) if LOCAL else route.continue_()   # Estado real de PayPal: solo lectura.
  return route.fulfill(headers=H,json=dict(ok=True,date='2030-01-08',reference='BED-PRUEBA',excursion='Isla Saona',amount=100,total=100,deposit=False,reservation='confirmed',payment='pending',can_pay=True))
 if u.path.endswith('/saona-availability'):   # Calendario real: solo lectura.
  if not LOCAL:return route.continue_()
  if b.get('calendar'):return route.fulfill(headers=H,json=dict(ok=True,clock=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-4))).strftime('%Y-%m-%dT%H:%M:%S'),cutoff='23:59',blocked=[]))
  return route.fulfill(headers=H,json=dict(ok=True,configured=True,sales_open=True,available=999))
 route.abort()

def need(ok,msg):
 if not ok:raise AssertionError(msg)
def money(p,sel):
 m=re.search(r'\$\s?([\d.,]+)',p.inner_text(sel));need(m,'no muestra el precio total');return int(re.sub(r'\D','',m[1]))
# El diseño reserva en cuatro pasos: «Reservar» abre la ventana y «Continuar» avanza, como lo toca un cliente.
def tap(p,sel):
 el=p.locator(sel).first
 el.tap() if p.evaluate("navigator.maxTouchPoints>0") else el.click()
def abrir(p):
 p.wait_for_selector('.d-res',state='attached')
 tap(p,'.tour-fixed a:visible' if p.locator('.tour-fixed a:visible').count() else '.d-caja button.d-coral:visible')
 p.wait_for_selector('.d-res:not([hidden])')
def paso(p,k):
 p.evaluate("(()=>{window.__ev=[];for(const t of ['touchstart','touchend','pointerdown','pointerup','mousedown','mouseup','click','focusout','invalid'])document.addEventListener(t,e=>{const b=document.querySelector('.d-res-pie .d-coral').getBoundingClientRect();__ev.push(t+':'+(e.target.id||e.target.className||e.target.tagName)+'@'+Math.round(b.y))},true)})()")
 activo=p.evaluate("document.activeElement&&(document.activeElement.id||document.activeElement.tagName)")
 tap(p,'.d-res-pie button.d-coral')
 try:p.wait_for_selector(f'.d-res[data-paso="{k}"]',timeout=6000)
 except Exception:
  why=p.evaluate("[...document.querySelectorAll('.d-res input,.d-res select,.d-res textarea')].filter(e=>e.offsetParent&&!e.checkValidity()).map(e=>(e.id||e.name)+'='+JSON.stringify(e.value)+' '+e.validationMessage+(e.pattern?' /'+e.pattern+'/':'')).join('; ')")
  ev=p.evaluate('__ev.join(" ")');tap(p,'.d-res-pie button.d-coral');p.wait_for_timeout(1500);segundo=p.evaluate("document.querySelector('.d-res').dataset.paso")
  raise AssertionError(f'paso {k}: activo={activo} segundo_toque={segundo} eventos={ev}')
  p.screenshot(path=f"{os.getenv('FOTOS','.')}/{os.getenv('DISPOSITIVO','x')}-falla.jpg",type='jpeg',quality=60)
  more=p.evaluate("(()=>{const w=document.querySelector('.d-res'),b=w.querySelector('.d-res-pie .d-coral'),r=b.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);let n=0;b.addEventListener('click',()=>n++);const antes=w.dataset.paso;b.click();return [antes,w.dataset.paso,n,h===b?'libre':'tapado por '+h?.className,[...w.querySelectorAll('input,select,textarea')].filter(e=>!e.checkValidity()).map(e=>(e.id||e.name)+':'+e.closest('[data-d]')?.dataset.d+':'+e.validationMessage).join(';'),w.querySelector('.d-aviso').textContent,w.querySelector('#bt-status')?.textContent].join(' | ')})()")
  why=more+' || '+why
  raise AssertionError(f'no pasa al paso {k}: '+(why or p.inner_text('.d-res-pie'))[:600])
def foto(p,name):
 if os.getenv('FOTOS'):p.wait_for_timeout(700);p.screenshot(path=f"{os.environ['FOTOS']}/{os.getenv('DISPOSITIVO','telefono')}-{name}.jpg",type='jpeg',quality=60)
def calendar(p,trigger):
 p.click(trigger);days=p.locator('.salidas-modal .sal-days button:enabled')
 p.wait_for_selector('.salidas-modal[open]')
 for _ in range(4):
  p.wait_for_timeout(700)
  # Unos días de margen, para que siga abierta cuando la base la pruebe.
  soon=(datetime.date.today()+datetime.timedelta(days=5)).isoformat()
  ok=[d for d in days.evaluate_all('b=>b.map(x=>x.dataset.day)') if d>=soon]
  if ok:p.click(f'[data-day="{ok[0]}"]');return
  p.click('.salidas-modal .sal-month button:last-child')
 raise AssertionError('el calendario no ofrece fechas')
def tour(p,slug,pay='cash',origin=None,lang='',pack=None,own=False):
 p.goto('https://beditours.com'+lang+'/'+slug);p.wait_for_function("document.body.innerText.length>500")
 saona,boat,park=slug.startswith('isla-saona'),slug in('lancha-privada','barco-privado'),slug in PARK
 need(p.locator('a[href*="wa.me/"],a[href*="whatsapp"]').count(),'falta el botón de WhatsApp')
 if slug in DELF:return dolphin(p,pay,origin,DELF[slug])
 p.wait_for_function("!!document.querySelector('[data-salidas].sal-ready')||!!document.querySelector('[data-salidas] button:not([hidden])')")
 if slug.endswith('-desde-bayahibe'):origin='Bayahibe'
 if slug=='isla-saona' and not lang:foto(p,'1-excursion')
 abrir(p)
 if slug=='isla-saona' and not lang:foto(p,'2-reserva')
 if origin and not slug.endswith('-desde-bayahibe'):p.check(f'input[name="bf-origin"][value="{origin}"]')
 if boat:p.check('input[name=destino][value="Isla Catalina"]');p.check('input[name="group-size"][value="0"]')
 if slug=='buggy':p.click('[data-vehicle=double][data-delta="1"]')
 if slug=='jet-ski-punta-cana':p.click('[data-vehicle=single][data-delta="1"]')
 if park and pack:p.click(f'label:has(input[name=paquete][value={pack}])')
 if slug.startswith('samana'):p.locator('input[value=normal],input[value=whales],input[value=ballenas]').first.check()
 if own and p.locator('.d-res input[name=transport][value=own]:visible').count():p.check('.d-res input[name=transport][value=own]');ownpick=False
 else:ownpick=own
 paso(p,2)
 hotel='#hotel' if boat else '#customer-pickup' if saona else '#bt-pickup'
 need(own or p.is_visible(hotel),'el botón «Reservar» no abre el formulario')
 if ownpick:p.check('input[name=transport][value=own]:visible')
 elif not own:p.fill(hotel,'Sunscape Dominicus' if origin=='Bayahibe' else 'Majestic Mirage')
 calendar(p,'[data-salidas] button')
 if slug in('buggy','jet-ski-punta-cana'):p.check('input[name=turno][value="2"]')
 if park:p.locator('label:not([hidden]):has(input[name=turno])').first.click()
 if slug=='isla-saona' and not lang:foto(p,'3-hotel-fecha')
 paso(p,3)
 if boat or slug=='buggy':p.select_option('#bt-count','2')
 for s,v in zip(('#customer-name','#customer-whatsapp','#customer-email') if saona else ('#bt-name','#bt-phone','#bt-email'),('Prueba Interna','+18095550100','qa@example.invalid')):p.fill(s,v)
 paso(p,4)
 if boat or slug in('jet-ski-punta-cana','catamaran-privado-punta-cana'):p.check('#bt-policy')
 if not boat and slug!='catamaran-privado-punta-cana':
  p.wait_for_function(f"!document.querySelector('input[name=payment_method][value={pay}]').disabled");p.check(f'input[name=payment_method][value={pay}]')
 shown=money(p,'#total');n=len(sent)
 p.wait_for_function("!document.querySelector('.d-res-pie button.d-coral').disabled")
 tap(p,'.d-res-pie button.d-coral')
 for _ in range(40):
  if len(sent)>n:break
  p.wait_for_timeout(200)
 need(len(sent)>n,'el botón de enviar no manda la reserva: '+p.inner_text('#booking-status' if saona else '#bt-status')[:90])
 p.wait_for_function("document.body.innerText.includes('BED-PRUEBA')||location.pathname.endsWith('/pago')")
 return sent[-1],shown
def dolphin(p,pay,origin,solo=None):
 p.wait_for_function("!document.getElementById('fields').disabled")
 abrir(p);[p.fill(q,'1') for q in((solo,) if solo else ('#q0','#q1'))]
 if origin=='own' and p.locator('input[name="bf-origin"][value=own]:visible').count():p.check('input[name="bf-origin"][value=own]')
 paso(p,2);need(origin=='own' or p.is_visible('#hotel'),'el botón «Reservar» no abre el formulario')
 if origin=='own':
  if p.locator('input[value=own]:visible:not(:checked)').count():p.check('input[value=own]:visible')
 else:p.fill('#hotel','Sunscape Dominicus' if origin=='Bayahibe' else 'Majestic Mirage')
 calendar(p,'#day-open')
 if origin!='Bayahibe':p.check('#slots input[value="3"]')
 paso(p,3)
 for s,v in (('#name','Prueba Interna'),('#email','qa@example.invalid'),('#bt-phone','+18095550100')):p.fill(s,v)
 paso(p,4);p.select_option('#method',pay);shown=money(p,'#sum');n=len(sent);tap(p,'.d-res-pie button.d-coral')
 for _ in range(40):
  if len(sent)>n:break
  p.wait_for_timeout(200)
 need(len(sent)>n,'el botón de enviar no manda la reserva');return sent[-1],shown
def home(p):
 p.goto('https://beditours.com/');foto(p,'0-portada');links=' '.join(p.locator('a[href]').evaluate_all('a=>a.map(x=>x.href)'))
 missing=[t for t in TOURS if '/'+t not in links];need(not missing,'faltan enlaces a: '+', '.join(missing))
 m=re.search(r'· (\d+) EXPERIENCIAS',p.inner_text('.eyebrow'),re.I);need(not m or int(m[1])==len(TOURS),f'dice {m and m[1]} experiencias y son {len(TOURS)}')
def pay(p):
 p.goto('https://beditours.com/pago#'+LINK);p.wait_for_selector('#pay-now')
 need(p.is_enabled('#pay-now'),'el botón de pagar está desactivado')
TOURS={'isla-saona':'Isla Saona','saona-vip-4-playas':'Saona VIP','isla-catalina':'Isla Catalina','santo-domingo':'Santo Domingo','samana':'Samaná','buggy':'Buggy','jet-ski-punta-cana':'Jet ski','buggy-vip-punta-cana':'Buggy VIP','polaris-punta-cana':'Polaris','zip-line-punta-cana':'Zip line','paseo-a-caballo-punta-cana':'Paseo a caballo','sacred-river-punta-cana':'Sacred River','polaris-de-noche-punta-cana':'Polaris de noche','sacred-river-de-noche-punta-cana':'Sacred River de noche','catamaran-privado-punta-cana':'Catamarán privado','bavaro-adventure-park-punta-cana':'Adventure Park','isla-saona-desde-santo-domingo':'Saona desde Santo Domingo','isla-saona-desde-bayahibe':'Saona desde Bayahíbe','isla-catalina-desde-bayahibe':'Catalina desde Bayahíbe','isla-catalina-desde-santo-domingo':'Catalina desde Santo Domingo','saona-vip-desde-bayahibe':'Saona VIP desde Bayahíbe','saona-vip-desde-santo-domingo':'Saona VIP desde Santo Domingo','santo-domingo-desde-bayahibe':'Santo Domingo desde Bayahíbe','samana-desde-bayahibe':'Samaná desde Bayahíbe','lancha-privada':'Lancha privada','barco-privado':'Barco privado','delfines-punta-cana':'Delfines'}
# La página general combina programas; las otras tres solo enseñan la línea del suyo.
DELF={'delfines-punta-cana':None,'delfines-funtastic-punta-cana':'#q0','delfines-explorer-punta-cana':'#q1','delfines-royal-excellence-punta-cana':'#q2'}
PARK=[t for t in TOURS if t.endswith('-punta-cana') and t not in('jet-ski-punta-cana','delfines-punta-cana')]
CASES=[(n,lambda p,s=s:tour(p,s)) for s,n in TOURS.items()]+[
 ('Isla Saona con PayPal',lambda p:tour(p,'isla-saona','paypal')),
 ('Full Access con buggy',lambda p:tour(p,'buggy-vip-punta-cana','card',pack='bzcs')),('Polaris con catamarán',lambda p:tour(p,'polaris-punta-cana','paypal',pack='pm')),
 ('Buggy directo al rancho',lambda p:tour(p,'buggy',own=True)),('Santo Domingo con tarjeta',lambda p:tour(p,'santo-domingo','card')),
 ('Delfines Funtastic',lambda p:tour(p,'delfines-funtastic-punta-cana')),('Delfines Explorer',lambda p:tour(p,'delfines-explorer-punta-cana')),('Delfines Royal Excellence',lambda p:tour(p,'delfines-royal-excellence-punta-cana')),('Delfines con tarjeta',lambda p:tour(p,'delfines-punta-cana','card')),('Delfines por su cuenta',lambda p:tour(p,'delfines-punta-cana',origin='own')),('Delfines desde Bayahibe',lambda p:tour(p,'delfines-punta-cana',origin='Bayahibe'))]+[
 ('Isla Catalina en '+l,lambda p,l=l:tour(p,'isla-catalina',lang='/'+l)) for l in ('en','fr','pt','it','de')]+[('Saona desde Santo Domingo en inglés',lambda p:tour(p,'isla-saona-desde-santo-domingo',lang='/en'))]+[('Portada',home),('Página de pago',pay)]
# Equipos que se prueban con DISPOSITIVO; sin él, la revisión diaria usa un teléfono de 390 px.
EQUIPOS={'iphone':('webkit','iPhone 13'),'iphone-chico':('webkit','iPhone SE'),'android':('chromium','Pixel 7'),'computadora':('chromium','Desktop Chrome'),'mac':('webkit','Desktop Safari')}
def main(out):
 items=[]
 with sync_playwright() as pw:
  engine,device=EQUIPOS.get(os.getenv('DISPOSITIVO',''),('chromium',None))
  b=getattr(pw,engine).launch(**({'executable_path':os.environ['CHROME']} if os.getenv('CHROME') and engine=='chromium' else {}))
  extra=dict(pw.devices[device]) if device else {'viewport':{'width':390,'height':830},'has_touch':True}
  extra.pop('default_browser_type',None)
  for name,run in [c for c in CASES if not os.getenv('SOLO') or c[0] in os.environ['SOLO'].split(',')]:
   err=got=None
   for attempt in range(2):
    ctx=b.new_context(locale='es-DO',timezone_id='America/Santo_Domingo',**extra);p=ctx.new_page()
    p.set_default_timeout(6000 if LOCAL else 15000);p.on('dialog',lambda d:d.accept());js=[];p.on('pageerror',lambda e:js.append(str(e)));p.route('**/*',handle)
    try:
     got=run(p);err=None
     if os.getenv('DISPOSITIVO'):
      p.wait_for_timeout(2500);p.wait_for_load_state()
      wide=p.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
      need(wide<=2,f'la página se sale {wide} px por el lado')
    except AssertionError as e:err=str(e)[:700]
    except Exception as e:
     m=re.search(r'locator\("([^"]+)"\)|selector "([^"]+)"',str(e));err='un botón o campo no respondió'+(' ('+(m[1] or m[2])+')' if m else '')+' '+str(e)[:600]
     if os.getenv('DETALLE'):print(str(e)[:1500])
    if err and js:err+=' · error de la página: '+js[0][:80]
    ctx.close()
    if not err:break
   it={'name':name}
   if err:it['error']=err[:700]
   elif got:it.update(body=got[0],shown=got[1])
   items.append(it);print('FALLA' if err else 'ok',name,err or (got and got[1]) or '',flush=True)
  b.close()
 Path(out).write_text(json.dumps({'when':datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),'items':items},ensure_ascii=False))
if __name__=='__main__':main(sys.argv[1])
