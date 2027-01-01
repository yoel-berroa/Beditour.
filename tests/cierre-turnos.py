"""Reserva el mismo día: turnos cerrados y abiertos según la hora. Sin red real ni reservas."""
import http.server,threading,pathlib,json,sys,datetime
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
class H(http.server.SimpleHTTPRequestHandler):
 def __init__(s,*a,**k):super().__init__(*a,directory=str(ROOT),**k)
 def translate_path(s,p):
  q=super().translate_path(p);return q+'.html' if not pathlib.Path(q).exists() and pathlib.Path(q+'.html').exists() else q
 def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
B='http://127.0.0.1:%d'%srv.server_port
SH={'buggy':{'1':'06:10','2':'09:10','3':'12:10'},'adventure-park':{'1':'06:00','2':'09:00','3':'11:00'},'adventure-park-noche':{'4':'16:30'},'jet-ski-punta-cana':{'1':'06:00','2':'10:00'}}
DAY='2027-01-05' # martes
def run(b,dev,lang,page,hhmm,want,hotel=None,shot=None):
 c=b.new_context(**dev,timezone_id='America/Santo_Domingo');p=c.new_page();errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
 p.clock.set_fixed_time(datetime.datetime.fromisoformat(f'{DAY}T{hhmm}:00-04:00'))
 def api(route):
  if route.request.url.startswith(B):return route.continue_()
  if 'saona-availability' in route.request.url:
   t=json.loads(route.request.post_data)['tour'];return route.fulfill(json=dict(ok=True,clock=f'{DAY}T{hhmm}:00',cutoff='23:59',shifts=SH.get(t),blocked=[]),headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'})
  return route.abort()
 p.route('**/*',api);p.goto(B+lang+page);p.wait_for_timeout(900)
 if 'delfines' in page:
  p.evaluate("h=>{document.getElementById('df-rest').hidden=false;const e=document.getElementById('hotel');e.value=h;e.dispatchEvent(new Event('input'))}",hotel)
  p.evaluate("d=>{const e=document.getElementById('day');e.value=d;e.dispatchEvent(new Event('change'))}",DAY)
  got=p.evaluate("()=>document.getElementById('day').validationMessage?'cerrado':[...document.querySelectorAll('#slots input')].filter(r=>!r.disabled).map(r=>r.value).join('')")
 else:
  p.evaluate("()=>document.querySelectorAll('[hidden]').forEach(e=>e.id==='bt-panel'&&(e.hidden=false))")
  if hotel:p.evaluate("h=>{const e=document.getElementById('bt-pickup');e.value=h;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}",hotel)
  p.evaluate("d=>{const e=document.querySelector('[data-salidas] input[type=date]');e.value=d;for(const t of ['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))}",DAY);p.wait_for_timeout(200)
  got=p.evaluate("()=>document.querySelector('[data-salidas] input[type=date]').validationMessage?'cerrado':[...document.querySelectorAll('input[name=turno]')].filter(r=>!r.disabled&&!r.closest('label').hidden).map(r=>r.value).join('')")
  if got and got!='cerrado' and page!='/isla-saona':
   # Al día siguiente vuelven a estar todos.
   n=p.evaluate("()=>{const e=document.querySelector('[data-salidas] input[type=date]');e.value='2027-01-06';for(const t of ['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}));return [...document.querySelectorAll('input[name=turno]')].filter(r=>r.disabled&&!r.closest('label').hidden).length}");assert n==0,(page,'mañana')
   p.evaluate("d=>{const e=document.querySelector('[data-salidas] input[type=date]');e.value=d;for(const t of ['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))}",DAY)
 if shot:
  p.evaluate("()=>{const r=document.querySelector('#slots,input[name=turno]');for(let e=r;e&&e!==document.body;e=e.parentElement){e.hidden=false;if(getComputedStyle(e).display==='none')e.style.display='block'}(r.closest('.bf-card')||r).scrollIntoView()}")
  p.wait_for_timeout(200);p.screenshot(path=shot)
 w=p.evaluate("()=>document.documentElement.scrollWidth-innerWidth");c.close()
 assert got==want and not errs and w<=1,(page,lang,hhmm,hotel,'salió',got,'esperado',want,errs,w)
CASES=[('/buggy','05:00','123'),('/buggy','06:10','23'),('/buggy','09:15','3'),('/buggy','12:10','cerrado'),
('/zip-line-punta-cana','08:59','23'),('/zip-line-punta-cana','09:00','3'),('/zip-line-punta-cana','11:00','cerrado'),
('/bavaro-adventure-park-punta-cana','08:00','2'),('/bavaro-adventure-park-punta-cana','09:00','cerrado'),
('/catamaran-privado-punta-cana','05:00','cerrado'),('/polaris-de-noche-punta-cana','16:29','4'),('/polaris-de-noche-punta-cana','16:30','cerrado'),
('/jet-ski-punta-cana','09:59','2'),('/jet-ski-punta-cana','10:00','cerrado'),('/isla-saona','05:00','cerrado'),
('/zip-line-punta-cana','05:00','cerrado','Dreams Dominicus'),
('/delfines-punta-cana','06:34','135','Dreams Macao'),('/delfines-punta-cana','06:35','35','Dreams Macao'),('/delfines-punta-cana','08:35','5','Dreams Macao'),('/delfines-punta-cana','11:05','cerrado','Dreams Macao')]
with sync_playwright() as pw:
 b=pw.chromium.launch();n=0
 D={'computadora':{'viewport':{'width':1280,'height':900}},'iphone':{k:v for k,v in pw.devices['iPhone 13'].items() if k!='default_browser_type'},'android':{k:v for k,v in pw.devices['Pixel 5'].items() if k!='default_browser_type'}}
 for name,dev in D.items():
  for lang in ('','/en'):
   for c in CASES:
    shot=f'{sys.argv[1]}/{name}{lang.strip("/")}{c[0][1:6]}.png' if len(sys.argv)>1 and c[1] in ('09:15','08:35') else None
    run(b,dev,lang,*c[:3],*(c[3:4] or [None]),shot);n+=1
 b.close()
print(n,'casos correctos')
