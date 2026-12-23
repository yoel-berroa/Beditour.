"""Recuento anónimo: sin permiso cuenta, sin guardar nada ni enviar identificadores. No toca producción."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
root=Path(__file__).resolve().parents[1];UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1'
with sync_playwright() as w:
 b=w.chromium.launch(args=['--disable-blink-features=AutomationControlled'])
 def session(choice=None):
  c=b.new_context(viewport={'width':390,'height':830},locale='en-US',user_agent=UA);p=c.new_page();hits=[];sig=[]
  if choice:p.add_init_script("localStorage.setItem('beditours.analitica.1','"+choice+"')")
  def mock(r):
   q=r.request;u=urlparse(q.url);H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}
   if u.hostname=='beditours.com':
    f=root/((u.path[1:] or 'index')+('' if '.' in u.path else '.html'));return r.fulfill(path=f) if f.is_file() else r.fulfill(status=204)
   if not u.hostname.endswith('supabase.co'):return r.abort()
   if q.method=='POST' and u.path.endswith('beditour_hit'):hits.append(q.post_data_json['ev'])
   if q.method=='POST' and u.path.endswith('beditour_signal'):sig.append(1)
   return r.fulfill(json={},headers=H)
  p.route('**/*',mock);return p,hits,sig
 p,h,s=session();p.goto('https://beditours.com/buggy');p.wait_for_timeout(300)
 assert [x['event'] for x in h]==['visit'] and not s,h
 assert set(h[0])=={'page','channel','lang','mobile','event'} and h[0]['mobile'] is True
 assert p.evaluate("Object.keys(localStorage).concat(Object.keys(sessionStorage)).filter(k=>k.startsWith('beditours'))")==[]
 assert p.context.cookies()==[]
 p.goto('https://beditours.com/isla-catalina');p.click('#bt-start');p.wait_for_timeout(200);assert h[-1]['event']=='start',h
 p.reload();p.wait_for_timeout(300);assert h[-1]['event']=='view'
 p.evaluate("location.href='/guia-preguntas-frecuentes'");p.wait_for_timeout(700);assert (h[-1]['event'],h[-1]['page'])==('view','/guia-preguntas-frecuentes'),h[-1]
 p.goto('https://beditours.com/de/buggy');p.wait_for_timeout(300);assert h[-1]['page']=='/buggy' and h[-1]['lang']=='de',h[-1]
 p,h,s=session('no');p.goto('https://beditours.com/buggy');p.wait_for_timeout(300);assert not h and not s
 p,h,s=session('yes');p.goto('https://beditours.com/buggy');p.wait_for_timeout(300);assert len(h)==1 and s
 b.close()
print('Visitas anónimas: cuenta sin permiso, sin almacenamiento, recarga, idiomas y rechazo OK')
