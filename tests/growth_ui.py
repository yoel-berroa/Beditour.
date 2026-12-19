from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
import os,json
# Local browser fixture, never included in the public site or persisted in Supabase.
d={'config':{'enabled':True},'runs':[],'metrics':{'windows':[dict(n=30,visits=0,bookings=0,converted=0,forms=0,received=0)]},'usage':{'bytes':0,'signals':0,'dispatch':0,'hourly':0,'fetches':0}}
if os.getenv('AGGREGATES'):
 d=json.loads(Path(os.environ['AGGREGATES']).read_text())
width=int(os.getenv('WIDTH','390'))
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 ctx=b.new_context(viewport={'width':width,'height':850},locale='es-DO')
 ctx.add_init_script("Object.defineProperty(navigator, 'webdriver', {get:()=>false});Object.defineProperty(navigator,'userAgent',{get:()=> 'TestMobile'});")
 err=[];seen=[]
 p=ctx.new_page();p.set_default_timeout(7000)
 p.on('pageerror',lambda e:err.append(str(e)))
 def mock(route):
  req=route.request;u=urlparse(req.url);path=u.path
  if u.hostname=='beditours.com':
   file=Path(__file__).resolve().parents[1]/(path[1:]+('' if '.' in path else '.html'))
   if file.is_file():return route.fulfill(path=file)
   return route.fulfill(status=204)
  def respond(obj):return route.fulfill(json=obj,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS,PATCH'})
  if req.method=='OPTIONS':return respond({})
  if path.endswith('/token'):return respond({'access_token':'test-session'})
  if path.endswith('/beditour_admin_access'):return respond(True)
  if path.endswith('/beditour_growth'):return respond(d)
  if path.endswith('/beditour_manage'):return respond({'hours':{'Isla Saona':'23:59'},'blocks':[],'vessels':[]})
  if path.endswith('/beditour_saona_capacity_status'):return respond(dict(configured=True,capacity=999,occupied=0,sales_open=True))
  if path.endswith('/beditour_reservations'):return respond([])
  if path.endswith('/beditour_signal'):seen.append(req.post_data_json['ev']);return respond({'arm':'B'})
  return respond({})
 ctx.route('**/*',mock)
 p.goto('https://beditours.com/admin-reservas#crecimiento')
 p.fill('#login-email','qa@example.invalid');p.fill('#login-password','qa-test-only');p.click('#login-button')
 p.locator('.growth-grid').first.wait_for()
 assert p.locator('.growth-block').filter(has_text='Estado de los seis motores').first.locator('tbody tr').count()==6
 assert not seen
 assert p.evaluate('document.body.scrollWidth<=innerWidth+1')
 assert p.locator('.bt-series').count()>=4
 if d.get('insights',{}).get('ops'):
  bars=p.locator('.bt-series').first.locator('button')
  assert bars.count()==len(d['insights']['ops'])
  bars.first.click()
  assert p.locator('.bt-series output').first.inner_text()==bars.first.get_attribute('aria-label')
  for details in p.locator('.growth-block').all():
   if not details.evaluate('el=>el.open'):details.locator('summary').first.click()
  assert p.evaluate('document.body.scrollWidth<=innerWidth+1')
  report=d['insights'].get('inspection')
  if report:
   detail=p.locator('details').filter(has=p.get_by_text('Ver el diagnóstico de cada página',exact=True)).last
   detail.locator('summary').first.click()
   assert detail.locator('tbody tr').count()==len(report['verdicts'])
   assert detail.get_by_text('Indexada',exact=True).count()==list(report['verdicts'].values()).count('PASS')
   assert p.evaluate('document.body.scrollWidth<=innerWidth+1')
   print('inspection breakdown',len(report['verdicts']))
  p.locator('#growth').evaluate('el=>el.scrollIntoView()')
  if os.getenv('CAPTURE'):p.screenshot(path=os.environ['CAPTURE'])
 print('dashboard',p.locator('#growth-info').inner_text(),p.evaluate('document.body.scrollWidth'),flush=True)
 p.click('#logout');assert p.locator('#growth-body').inner_text()==''
 p.goto('https://beditours.com/guias?token=dummy#secret')
 assert not seen
 p.get_by_text('Permitir medición',exact=True).click()
 p.locator('#guia-cta').filter(has_text='Comparar').wait_for()
 assert seen[0]['page']=='/guias' and 'dummy' not in str(seen)
 p.get_by_text('Cambiar elección',exact=True).click()
 p.get_by_text('Ahora no',exact=True).click()
 assert 'Comparar excursiones y precios' not in p.locator('#guia-cta').inner_text()
 p.goto('https://beditours.com/guias?gclid=dummy')
 p.get_by_text('Cambiar elección',exact=True).click()
 p.get_by_text('Permitir medición',exact=True).click()
 p.locator('#guia-cta').filter(has_text='Comparar').wait_for()
 assert seen[-1]['channel']=='paid' and 'dummy' not in str(seen)
 for n in ['guia-samana-o-santo-domingo','guia-recogida-punta-cana-bayahibe']:
  p.goto('https://beditours.com/'+n)
  assert p.locator('table').count()==1
  assert p.evaluate('document.body.scrollWidth<=innerWidth+1')
 print('consent, source exclusion, experiment, guide layout ok',len(seen))
 assert not err,err
 b.close()
