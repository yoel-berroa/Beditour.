"""Browser test with synthetic aggregate data and simulated authentication; no provider calls."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
import os,json
root=Path(__file__).resolve().parents[1]
fixture={'measured_at':'2026-12-20T08:00:00Z','period':{'from':'2026-11-21','to':'2026-12-20','previous_from':'2026-10-22','previous_to':'2026-11-20','today_partial':True,'own_full':False,'own_prior_full':False,'own_retention_days':181},'commercial':{'current':{'reservations':7,'confirmed':4,'recorded_received':0,'booked_value':2755,'outstanding':3150},'prior':{'reservations':1},'net_income':None,'processing_fees':None},'web':{'current':{'sessions':0,'converted':0}},'series':[{'date':f'2026-12-{i:02d}','reservations':1 if i==19 else 0,'sessions':0,'received':0,'booked_value':65 if i==19 else 0} for i in range(1,21)],'seo':{'index':{'indexed':8,'inspected':14,'pending':6},'sitemap_urls':14},'social':{'config':{'mode':'autonomous','authorized':True,'paused':False},'platforms':[{'platform':'facebook','status':'connected','followers':34}]},'ai':{'enabled':True,'last_run':{'state':'ok'}},'infrastructure':{'cron':[{'jobname':'beditours-growth','active':True,'last_status':'succeeded'}]}}
if os.getenv('CONTROL_FIXTURE'):fixture=json.loads(Path(os.environ['CONTROL_FIXTURE']).read_text())
with sync_playwright() as w:
 browser=w.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
 for width in [390,1280]:
  ctx=browser.new_context(viewport={'width':width,'height':900},bypass_csp=True)  # solo para que la prueba pueda consultar la página
  page=ctx.new_page();errors=[];calls=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  def route(r):
   req=r.request;u=urlparse(req.url);path=u.path
   if u.hostname=='beditours.com':
    f=root/(path[1:]+('' if '.' in path else '.html'))
    return r.fulfill(path=f) if f.is_file() else r.fulfill(status=204)
   def reply(data):return r.fulfill(json=data,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS,PATCH'})
   if req.method=='OPTIONS':return reply({})
   if path.endswith('/token'):return reply({'access_token':'test-session'})
   if path.endswith('/beditour_admin_access'):return reply(True)
   if path.endswith('/beditour_control_admin'):
    calls.append(req.post_data_json);return reply(fixture)
   if path.endswith('/beditour_manage'):return reply({'hours':{'Isla Saona':'23:59'},'blocks':[],'vessels':[]})
   if path.endswith('/beditour_shaona_capacity_status') or path.endswith('/beditour_saona_capacity_status'):return reply({'configured':True,'capacity':999,'occupied':0,'sales_open':True})
   if path.endswith('/beditour_reservations'):return reply([])
   if 'paypal_sandbox_orders' in path:return reply([])
   if path.endswith('/bt_notify_manage'):return reply({'quota':{},'providers':{}})
   return reply({})
  ctx.route('**/*',route)
  page.goto('https://beditours.com/admin-reservas#control')
  assert page.locator('#dashboard').is_hidden() and len(calls)==0
  page.fill('#login-email','qa@example.invalid');page.fill('#login-password','qa-test-only');page.click('#login-button')
  page.get_by_text('Comercial y pagos',exact=True).wait_for()
  assert len(calls)==1 and calls[0]['p_days']==30
  assert page.locator('#cc-content').get_by_text('Indexadas confirmadas',exact=True).count()==1
  assert page.locator('#cc-content').get_by_text('Ingresos netos',exact=True).count()==1
  assert page.evaluate('document.body.scrollWidth<=innerWidth+1'),f'overflow at {width}'
  page.locator('.cc-chart-controls').get_by_role('button',name='Sesiones').click()
  assert page.locator('.cc-chart-controls').get_by_role('button',name='Sesiones').get_attribute('aria-pressed')=='true'
  page.select_option('#cc-days','7');page.wait_for_function('!document.getElementById("cc-refresh").disabled')
  assert calls[-1]['p_days']==7
  if os.getenv('CAPTURE') and width==390:page.locator('#control').scroll_into_view_if_needed();page.screenshot(path=os.environ['CAPTURE'])
  page.click('#logout');assert page.locator('#cc-content').inner_text()=='';assert page.locator('#dashboard').is_hidden()
  assert not errors,errors
  print(f"Control responsive {width}px: login mock, agregados, filtro, gráfico y logout OK")
  ctx.close()
 browser.close()
