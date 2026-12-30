"""Targeted offline browser test; never sends real bookings or payments."""
from pathlib import Path
from urllib.parse import urlparse
# Se prueba el formulario sin la capa de diseño por pasos; esa la toca scripts/revision_botones.py en cinco equipos.
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
slug='saona-vip-4-playas'
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),headless=True,args=['--no-sandbox'])
 ctx=browser.new_context(viewport={'width':390,'height':840},timezone_id='Asia/Tokyo',locale='es-DO')
 page=ctx.new_page()
 calls=[];errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 def mock(route):
  if '/diseno.' in route.request.url:return route.fulfill(status=204)
  req=route.request; u=urlparse(req.url); p=u.path
  if u.hostname=='beditours.com':
   f=root/(p[1:]+('' if '.' in p else '.html'))
   return route.fulfill(path=f) if f.is_file() else route.fulfill(status=204)
  if not u.hostname.endswith('.supabase.co'):return route.abort()
  def respond(obj):return route.fulfill(json=obj,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS'})
  if req.method=='OPTIONS':return respond({})
  body=req.post_data_json or {}
  if p.endswith('/saona-availability'):
   assert body['tour']==slug
   return respond(dict(ok=True,clock='2026-12-20T14:00:00',cutoff='23:59',blocked=[]))
  if p.endswith('/paypal-live'):return respond(dict(ok=True,enabled=True))
  if p.endswith('/create-reservation'):
   calls.append(body);return respond(dict(ok=True,reference='BED-TEST',passenger_count=3,total_usd=175,reservation_status='confirmed',payment_status='pending'))
  return respond({})
 page.route('**/*',mock)
 page.goto('https://beditours.com/'+slug)
 assert page.title().startswith('Isla Saona VIP desde Punta Cana')
 assert page.locator('h1').inner_text()=='Isla Saona VIP desde Punta Cana: 4 playas y snorkeling'
 assert page.locator('.cat-itinerary-list li').count()==10
 assert page.locator('.vip-photos img').count()==17
 assert page.locator('#itinerario video source').count()==1
 gallery=page.locator('#vip-gallery .cat-grid')
 assert gallery.locator('img').count()==18
 assert gallery.locator('video source').count()==1
 assert set(gallery.locator('img').evaluate_all('(imgs)=>imgs.map(i=>i.getAttribute("src"))'))==set(page.locator('.tour-cover img, .vip-photos img').evaluate_all('(imgs)=>imgs.map(i=>i.getAttribute("src"))'))
 assert gallery.evaluate('(g)=>g.scrollWidth>g.clientWidth && getComputedStyle(g).overflowX==="auto"')
 gallery.evaluate('(g)=>g.scrollLeft=g.scrollWidth')
 assert gallery.evaluate('(g)=>g.scrollLeft>0')
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
 assert page.locator('#total').inner_text()=='Total: US$210'
 page.eval_on_selector('input[name="bf-origin"][value=Bayahibe]','r=>r.click()')
 page.click('[data-group=adult][data-delta="-1"]')
 page.click('[data-group=child][data-delta="1"]')
 page.click('[data-group=baby][data-delta="1"]')
 assert page.locator('#total').inner_text()=='Total: US$205'
 page.click('#bt-start')
 page.wait_for_function("document.body.innerText.includes('Cierre el día anterior')")
 page.locator('[data-salidas] button').first.click()
 day=lambda d:page.locator(f'[data-day="2026-12-{d}"]')
 for d in ('21','22','23','24','26','27','28','29','30','31'):assert day(d).is_enabled(),d
 assert day('25').is_disabled()
 day('23').click()
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
 page.fill('#bt-pickup','Majestic Mirage')
 page.fill('#bt-phone','+18095550123')
 page.fill('#bt-email','qa@example.invalid')
 page.fill('#bt-name','Prueba Interna')
 page.check('input[value=cash]')
 page.click('#bt-submit')
 page.wait_for_selector('#bt-receipt')
 assert calls[-1]['tour']==slug and calls[-1]['origin']=='Punta Cana'
 assert [calls[-1][n] for n in ('adults','children','infants')]==[1,1,1]
 assert calls[-1]['excursion_date']=='2026-12-23'
 assert not errors,errors
 print('VIP: móvil, fotos, video, precios, calendario, formulario y respuesta simulada OK')
 browser.close()
