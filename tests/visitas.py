"""Recuento anónimo: sin identificadores; marca diaria local y aviso solo en Europa. No toca producción."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
root=Path(__file__).resolve().parents[1];UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1'
with sync_playwright() as w:
 b=w.chromium.launch(args=['--disable-blink-features=AutomationControlled'])
 def session(choice=None,zone='America/New_York'):
  c=b.new_context(viewport={'width':390,'height':830},locale='en-US',user_agent=UA,timezone_id=zone);p=c.new_page();hits=[];sig=[]
  if choice:p.add_init_script("localStorage.setItem('beditours.analitica.1','"+choice+"')")
  def mock(r):
   q=r.request;u=urlparse(q.url);H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}
   if u.path.startswith('/diseno.'):return r.fulfill(status=204)
   if u.hostname=='beditours.com':
    q_=u.path[1:]+('index' if u.path.endswith('/') else '');f=root/(q_+('' if '.' in u.path else '.html'));return r.fulfill(path=f) if f.is_file() else r.fulfill(status=204)
   if not u.hostname.endswith('supabase.co'):return r.abort()
   if q.method=='POST' and u.path.endswith('beditour_hit'):hits.append(q.post_data_json['ev'])
   if q.method=='POST' and u.path.endswith('beditour_signal'):sig.append(1)
   return r.fulfill(json={},headers=H)
  p.route('**/*',mock);ir,recarga=p.goto,p.reload
  def gesto():p.wait_for_timeout(120);p.keyboard.press('Shift');p.wait_for_timeout(150)
  p.goto=lambda u,mudo=False:(ir(u,wait_until='domcontentloaded'),None if mudo else gesto());p.reload=lambda:(recarga(),gesto())
  return p,hits,sig
 p,h,s=session();p.goto('https://beditours.com/buggy');p.wait_for_timeout(300)
 assert [x['event'] for x in h]==['visit'] and not s,h
 assert set(h[0])=={'page','channel','lang','mobile','event','first'} and h[0]['mobile'] is True and h[0]['first'] is True
 assert p.evaluate("Object.keys(localStorage).concat(Object.keys(sessionStorage)).filter(k=>k.startsWith('beditours'))")==['beditours.hoy'] and p.evaluate("localStorage.getItem('beditours.hoy')").count('"v":1')==1
 assert p.context.cookies()==[]
 p.goto('https://beditours.com/isla-catalina');p.click('#bt-start');p.wait_for_timeout(200);assert h[-1]['event']=='start' and h[-1]['first'] is True,h
 assert set(h[-1])=={'page','channel','lang','mobile','event','first'} and p.locator('#bt-aviso').count()==0
 assert set(p.evaluate("JSON.parse(localStorage.getItem('beditours.hoy'))"))=={'d','s','e','v'}
 p.reload();p.wait_for_timeout(300);assert h[-1]['event']=='view' and h[-1]['first'] is False
 p.evaluate("location.href='/guia-preguntas-frecuentes'");p.wait_for_timeout(700);p.keyboard.press('Shift');p.wait_for_timeout(200);assert (h[-1]['event'],h[-1]['page'])==('view','/guia-preguntas-frecuentes'),h[-1]
 p.goto('https://beditours.com/de/buggy');p.wait_for_timeout(300);assert h[-1]['page']=='/buggy' and h[-1]['lang']=='de',h[-1]
 # Misma persona, mismo día: repite; otro día u otra excursión: vuelve a contar.
 fire="document.querySelector('#bt-form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))"
 p.goto('https://beditours.com/isla-catalina');p.click('#bt-start');p.wait_for_timeout(200);assert h[-1]['event']=='start' and h[-1]['first'] is False,h[-1]
 p.evaluate(fire);p.wait_for_timeout(200);assert h[-1]['event']=='submit' and h[-1]['first'] is True,h[-1]
 p.evaluate("localStorage.setItem('beditours.hoy',JSON.stringify({d:'2020-01-01',s:['/isla-catalina'],e:[]}))")
 p.goto('https://beditours.com/isla-catalina');p.wait_for_timeout(200);assert h[-1]['first'] is True and p.evaluate("JSON.parse(localStorage.getItem('beditours.hoy')).s.length")==0
 p.click('#bt-start');p.wait_for_timeout(200);assert h[-1]['first'] is True
 # Europa: aviso solo donde hay formulario; sin aceptar no se guarda nada; aceptar y rechazar se recuerdan.
 for zone in ['Europe/Madrid','Atlantic/Canary','Europe/London']:
  p,h,s=session(zone=zone);p.goto('https://beditours.com/guias');p.wait_for_timeout(200);assert p.locator('#bt-aviso').count()==0 and 'first' not in h[-1]
  p.goto('https://beditours.com/de/isla-catalina');p.wait_for_timeout(200);assert 'Akzeptieren' in p.locator('#bt-aviso').inner_text()
  p.click('#bt-start');p.wait_for_timeout(200);assert h[-1]['event']=='start' and 'first' not in h[-1],h[-1]
  assert p.evaluate("Object.keys(localStorage).filter(k=>/^beditours[.](hoy|marca|analitica)/.test(k))")==[]
  p.goto('https://beditours.com/isla-catalina');p.click('#bt-aviso button:first-of-type');p.click('#bt-start');p.wait_for_timeout(200);assert h[-1]['first'] is True,h[-1]
  p.reload();p.wait_for_timeout(200);assert p.locator('#bt-aviso').count()==0
 p,h,s=session(zone='Europe/Paris');p.goto('https://beditours.com/fr/isla-catalina');p.wait_for_timeout(200);n=len(h);p.click('#bt-aviso button:last-of-type');p.click('#bt-start');p.wait_for_timeout(200)
 assert len(h)==n and p.evaluate("Object.keys(localStorage).filter(k=>/^beditours[.](hoy|marca|analitica)/.test(k))")==['beditours.analitica.1']
 p.reload();p.wait_for_timeout(200);assert p.locator('#bt-aviso').count()==0 and len(h)==n
 # Vista previa: se ve en cualquier país y no guarda ni cuenta.
 p,h,s=session();p.goto('https://beditours.com/isla-saona?ver-aviso=1');p.wait_for_timeout(200);p.click('#bt-aviso button:first-of-type')
 assert p.locator('#bt-aviso').count()==0 and not h and p.evaluate("Object.keys(localStorage).filter(k=>/^beditours[.](hoy|marca|analitica)/.test(k))")==[]
 p,h,s=session('no');p.goto('https://beditours.com/buggy');p.wait_for_timeout(300);assert not h and not s
 p,h,s=session('yes');p.goto('https://beditours.com/buggy');p.wait_for_timeout(300);assert len(h)==1 and s
 # Sin gestos se cuenta a los tres segundos, y un robot que solo abre la página no cuenta.
 p,h,s=session();p.goto('https://beditours.com/buggy',True);p.wait_for_timeout(1500);assert not h;p.wait_for_timeout(2200);assert [x['event'] for x in h]==['visit'],h
 # El origen se conserva al pasar de página, sin guardar nada, y la dirección queda limpia.
 for zone in ['America/New_York','Europe/Madrid']:
  p,h,s=session(zone=zone);p.set_default_timeout(8000)
  try:p.goto('https://beditours.com/?utm_source=instagram&utm_medium=organic_social&utm_campaign=beditours_social')
  except Exception:pass # la portada cambia sola a inglés
  p.wait_for_timeout(600);p.keyboard.press('Shift');p.wait_for_timeout(200)
  assert '/en/' in p.url and [(x['page'],x['event'],x['channel']) for x in h]==[('/','visit','social')],(p.url,h)
  p.evaluate("document.querySelector('a[href*=\"isla-catalina\"]').click()");p.wait_for_url('**/isla-catalina*');p.wait_for_timeout(300);p.click('#bt-start');p.wait_for_timeout(200)
  assert [(x['page'],x['event'],x['channel']) for x in h[-2:]]==[('/isla-catalina','view','social'),('/isla-catalina','start','social')],h
  assert '#' not in p.url and p.evaluate("sessionStorage.length")==0,p.url
 for firma,canal in [('chatgpt.com','chatgpt'),('meta.ai','metaai'),('grok.com','grok'),('chat.deepseek.com','deepseek'),('meta','direct')]:
  p,h,s=session();p.goto('https://beditours.com/buggy?utm_source='+firma);p.wait_for_timeout(200);assert h[-1]['channel']==canal,(firma,h[-1])
 p,h,s=session();p.goto('https://beditours.com/isla-catalina#de=google');assert h[-1]['channel']=='direct','un enlace copiado no cambia el origen'
 p,h,s=session();p.set_default_timeout(8000);p.set_extra_http_headers({});p.goto('https://beditours.com/en/buggy#de=google.v');assert h[-1]['channel']=='direct'
 # Delfines: abrir el formulario también cuenta.
 p,h,s=session();p.goto('https://beditours.com/delfines-funtastic-punta-cana');p.wait_for_timeout(500);n=p.locator('#df-start').count()
 if n:p.evaluate("document.querySelector('#df-start').click()");p.wait_for_timeout(200);assert h[-1]['event']=='start',h
 b.close()
print('Visitas anónimas: marca diaria, aviso europeo, sin identificadores, recarga, idiomas y rechazo OK')
