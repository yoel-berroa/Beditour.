"""Reserva completa en muchos tamaños de pantalla: nada tapa nada, nada se sale y todo se puede tocar. Sin red ni reservas."""
import os,sys,json
from pathlib import Path
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'scripts'));os.environ.setdefault('LOCAL','1')
import revision_botones as r
from playwright.sync_api import sync_playwright
TAM=[(320,568),(360,640),(375,667),(390,844),(412,915),(430,932),(844,390),(768,1024),(1024,768),(1366,768),(1920,1080)]
TOURS=[('isla-saona','pc'),('buggy','pc'),('zip-line-punta-cana','pc'),('delfines-punta-cana','pc'),('jet-ski-punta-cana','pc'),('isla-catalina-desde-bayahibe','bay'),('samana','pc'),('lancha-privada','pc'),('catamaran-privado-punta-cana','pc'),('santo-domingo-desde-bayahibe','bay')]
if os.getenv('TAMANOS'):TAM=[tuple(map(int,x.split('x'))) for x in os.environ['TAMANOS'].split(',')]
if os.getenv('TOURS'):TOURS=[t for t in TOURS if t[0] in os.environ['TOURS'].split(',')]
LANG=os.getenv('IDIOMA','')
# De cada cosa visible: que su centro no lo tape otra, que no se salga a los lados y que su texto no quede cortado.
MIRA="""()=>{const W=document.querySelector('.d-res'),B=W.querySelector('.d-res-cuerpo'),out=[],vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>2&&r.height>2&&s.visibility!=='hidden'&&+s.opacity>.05&&e.offsetParent!==null};
 const n=e=>((e.className?.baseVal??e.className)||e.tagName)+' «'+(e.textContent||e.value||e.ariaLabel||'').trim().slice(0,40)+'»';
 const w=innerWidth;if(B.scrollWidth>B.clientWidth+1)out.push('cuerpo más ancho: '+B.scrollWidth+'>'+B.clientWidth);if(document.documentElement.scrollWidth>w+1)out.push('página más ancha');
 const pie=W.querySelector('.d-res-pie').getBoundingClientRect(),cab=W.querySelector('.d-res-cab').getBoundingClientRect(),cu=B.getBoundingClientRect();
 if(cu.bottom>pie.top+1&&pie.height)out.push('el pie tapa el cuerpo');if(cab.bottom>cu.top+1)out.push('la cabecera tapa el cuerpo');if(pie.bottom>innerHeight+1)out.push('el pie se sale');if(cu.height<innerHeight*.4)out.push('queda poco sitio para el paso: '+Math.round(cu.height)+' de '+innerHeight);
 for(const e of W.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea,label,h3,p,.quote-price,.quote-age,.buggy-unit-name,.buggy-unit-seats,.qty-value,.d-res-tit>*,.d-est,.d-cuenta>*,.d-total strong')){
  if(!vis(e)||e.closest('.iti__dropdown-content,.d-tapada')||e.closest('details:not([open])')&&!e.closest('summary'))continue;if(B.contains(e))e.scrollIntoView({block:'center'});
  const r=e.getBoundingClientRect();if(e.clientWidth&&getComputedStyle(e).clipPath!=='none')continue;if(r.width<=2)continue;
  if((r.left<-1||r.right>w+1)&&!e.closest('.d-llevas'))out.push('se sale: '+n(e));
  if(e.scrollWidth>e.clientWidth+2&&e.clientWidth&&/hidden|clip/.test(getComputedStyle(e).overflowX)&&getComputedStyle(e).textOverflow!=='ellipsis')out.push('cortado: '+n(e));
  const x=Math.min(w-2,Math.max(1,r.left+r.width/2)),y=r.top+Math.min(r.height/2,20);if(y<0||y>innerHeight)continue;
  const t=document.elementFromPoint(x,y);if(t&&t!==e&&!e.contains(t)&&!t.contains(e)&&!(e.labels&&[...e.labels].some(l=>l.contains(t)))&&!e.closest('.d-llevas'))out.push('tapado: '+n(e)+' por '+n(t));
  if(e.matches('.d-res-pie button,.qty-btn,.d-mes-dias button,.d-mes-cab button')&&(r.height<38||r.width<30))out.push('pequeño: '+n(e)+' '+Math.round(r.width)+'x'+Math.round(r.height));
 }
 const T=[...W.querySelectorAll('.quote-price,.quote-age,.buggy-unit-name,.buggy-unit-seats,.qty-value,.qty-btn,.d-res-tit>*,.d-ico-b,.d-est,.d-cu,.d-cu-t,.d-total strong,.d-res-pie .d-coral')].filter(vis);
 const caja=e=>{if(!e.matches('button,.d-est,.d-cu')){const g=document.createRange();g.selectNodeContents(e);const q=g.getBoundingClientRect(),z=e.getBoundingClientRect();return {left:Math.max(q.left,z.left),right:Math.min(q.right,z.right),top:q.top,bottom:q.bottom}}return e.getBoundingClientRect()};
 for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){if(T[i].contains(T[j])||T[j].contains(T[i])||B.contains(T[i])!==B.contains(T[j]))continue;const a=caja(T[i]),b=caja(T[j]);if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>3&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>4)out.push('chocan: '+n(T[i])+' y '+n(T[j]))}
 B.scrollTop=0;return [...new Set(out)]}"""
mal={};F=os.getenv('FOTOS')
with sync_playwright() as pw:
 m,d=r.EQUIPOS.get(os.getenv('DISPOSITIVO',''),('chromium',''));b=getattr(pw,m).launch()
 for w,h in TAM:
  for s,z in TOURS:
   movil=w<1000;x=b.new_context(viewport={'width':w,'height':h},has_touch=movil,locale='es-DO',**({'is_mobile':movil} if m!='firefox' else {}));p=x.new_page();p.set_default_timeout(9000);p.route('**/*',r.handle);js=[];p.on('pageerror',lambda e:js.append(str(e)))
   k=0
   def ver(k,extra=''):
    p.wait_for_timeout(650);q=p.evaluate(MIRA);p.evaluate("document.querySelectorAll('.d-res details').forEach(d=>{d.dataset.a=d.open;d.open=true})");p.wait_for_timeout(120);q+=[y+' (con la información abierta)' for y in p.evaluate(MIRA) if y not in q];p.evaluate("document.querySelectorAll('.d-res details').forEach(d=>d.open=d.dataset.a==='true')")
    for y in q:mal.setdefault(f'{s} paso {k}{extra}: {y}',[]).append(f'{w}x{h}')
    if F:p.screenshot(path=f'{F}/{w}x{h}-{s}-{k}{extra}.png')
   try:
    p.goto('https://beditours.com'+(('/'+LANG) if LANG else '')+'/'+s);p.wait_for_timeout(1000);r.abrir(p);r.zona(p,z);p.wait_for_timeout(500)
    if 'delf' in s:p.fill('#q0','2');p.fill('#q3','1')
    elif p.locator('[data-vehicle]').count():p.locator('.buggy-unit .qty-btn[data-delta="1"]').last.click()
    elif 'privad' in s and 'catam' not in s:p.locator('input[name=destino]').first.check();p.locator('input[name="group-size"]').first.check()
    if s=='samana':p.locator('.sam-versions input').first.check()
    for g in('child','baby'):
     q=p.locator(f'.qty-btn[data-group={g}][data-delta="1"]')
     if q.count():q.click()
    k=1;ver(1);r.paso(p,2);k=2
    hh=p.locator('#hotel,#bt-pickup,#customer-pickup').locator('visible=true').first;hh.click();hh.press_sequentially('maj',delay=30);p.wait_for_timeout(300)
    lista=p.locator('.bt-hotel-opt:visible,#matches button:visible').first;assert lista.is_visible(),'no sale la lista de hoteles'
    if F:p.screenshot(path=f'{F}/{w}x{h}-{s}-2lista.png')
    assert lista.evaluate("e=>{const q=e.getBoundingClientRect(),t=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return e.contains(t)}"),'la lista de hoteles queda tapada'
    hh.fill('Sunscape Dominicus' if z=='bay' else 'Majestic Mirage');hh.evaluate('e=>e.blur()');p.wait_for_timeout(300);ver(2);r.paso(p,3);k=3;p.wait_for_timeout(300);r.calendar(p,'x');ver(3)
    r.tap(p,'.d-res-pie button.d-coral');p.wait_for_timeout(400);k=int(p.get_attribute('.d-res','data-paso'));assert k>3,'no pasa del día'
    if k==4:p.locator('label:not([hidden]):has(input[name=turno]),#slots label').locator('visible=true').first.click();ver(4);r.paso(p,5);k=5
    ver(5)
    for a,v in(('#name,#bt-name,#customer-name','Prueba Interna'),('#bt-phone,#customer-whatsapp','+18095550100'),('#email,#bt-email,#customer-email','qa@example.invalid')):p.locator(a).locator('visible=true').first.fill(v)
    if p.locator('#bt-count:visible').count():p.select_option('#bt-count',index=1)
    r.paso(p,6);k=6;ver(6)
   except Exception as e:mal.setdefault(f'{s} paso {k}: NO SIGUE {str(e)[:160]}',[]).append(f'{w}x{h}')
   if js:mal.setdefault(f'{s}: error {js[0][:100]}',[]).append(f'{w}x{h}')
   x.close()
  print(f'{w}x{h}',len(mal),flush=True)
for k,v in sorted(mal.items()):print(len(v),k,'·',' '.join(v[:4]))
print('Reserva en todos los tamaños OK' if not mal else f'{len(mal)} avisos');sys.exit(bool(mal))
