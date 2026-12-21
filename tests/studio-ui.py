"""Private panel test, generated cycle fixture and mocked login only."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json,sys
from urllib.parse import urlparse
cycle=json.loads(Path(sys.argv[1]).read_text())
d=dict(config={'enabled':True},runs=[],latest=cycle,metrics={'windows':[dict(n=30,visits=0,bookings=0,converted=0,forms=0,received=0)]},usage={'bytes':0,'signals':0,'dispatch':0,'hourly':0,'fetches':0})
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for width in (390,1280):
  p=b.new_page(viewport={'width':width,'height':850});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.set_default_timeout(4000)
  def mock(route):
   req=route.request;u=urlparse(req.url);path=u.path
   if u.hostname=='beditours.com':
    if path.startswith('/assets/'):return route.fulfill(path='assets/saona-vip/1430683.webp')
    f=Path(path.lstrip('/')+('' if '.' in path else '.html'))
    if f.is_file():return route.fulfill(path=f)
    return route.fulfill(status=204)
   body={'token':{'access_token':'test-session'},'beditour_admin_access':True,'beditour_growth':d,'beditour_manage':{'hours':{},'blocks':[],'vessels':[]},'beditour_reservations':[]}.get(path.split('/')[-1],{})
   route.fulfill(json=body,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS,PATCH'})
  p.route('**/*',mock);p.goto('https://beditours.com/admin-reservas#crecimiento')
  p.fill('#login-email','qa@example.invalid');p.fill('#login-password','test-only');p.click('#login-button')
  p.locator('#growth').evaluate('el=>el.open=true')
  try:
   p.get_by_text('Descargar portada PNG',exact=True).first.wait_for()
   for name in ['Descargar portada PNG','Descargar borrador']:
    with p.expect_download() as x:p.get_by_text(name,exact=True).first.click()
    assert x.value.path().stat().st_size>200
   assert p.evaluate('document.body.scrollWidth<=innerWidth+1')
   assert p.locator('#growth-body canvas').count()==1
   p.click('#logout');assert p.locator('#growth-body').inner_text()==''
   assert not errors,errors
   print('OK panel, cover and draft downloads, logout',width)
  except Exception:
   print(errors,p.locator('#growth-info').text_content());raise
  p.close()
 b.close()
