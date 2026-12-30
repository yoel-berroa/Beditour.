"""Crea la página de cada programa con delfines a partir de delfines-punta-cana.html (español).
Uso: python3 scripts/salidas/delfines.py && python3 scripts/i18n/build.py
Al subir un video explicativo a YouTube: python3 scripts/salidas/delfines.py <funtastic|explorer|royal-excellence> <id de YouTube> y después build.py.
Si cambias delfines-punta-cana.html (formulario, precios, qué incluye), vuelve a ejecutarlo. La reserva es la misma excursión:
el formulario solo enseña las líneas de ese programa y el servidor decide el precio. Datos y fotos: web oficial de Dolphin Explorer
(28-dic-2026, con permiso). Los precios son los de Beditours: se pagan por estatura, no por edad."""
import re,json,sys,datetime
from pathlib import Path
from PIL import Image
R=Path(__file__).resolve().parents[2];S='https://beditours.com';sys.path[:0]=[str(R/'scripts/i18n'),str(R/'scripts/parque')]
SIN=lambda t:__import__('re').sub(r' data-[ft]="[a-z]+"','',t) # las figuritas las vuelve a poner scripts/figuras.py en el build
import build,videos
VF=R/'scripts/salidas/videos-delfines.json';VD=json.loads(VF.read_text())
if len(sys.argv)==3:
 assert re.fullmatch(r'[\w-]{11}',sys.argv[2]);VD[f'delfines-{sys.argv[1]}-punta-cana'].update(id=sys.argv[2],subido=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-4))).replace(microsecond=0).isoformat())
 VF.write_text(json.dumps(VD,ensure_ascii=False,indent=1)+'\n')
BASE='delfines-punta-cana'
ALT={'beso-bajo-agua':'Una visitante recibe el beso de un delfín','salto-grupo':'Un delfín salta delante de un grupo','salto-palmeras':'Salto de un delfín frente a la playa','beso-delfin':'Beso de un delfín','paseo-aleta':'Paseo agarrada de la aleta de un delfín','paseo-vientre':'Una visitante pasea sobre un delfín','baile':'Una visitante baila con un delfín','dos-delfines':'Dos delfines empujan a dos nadadoras por los pies','empuje-pies':'Nadadora impulsada por los delfines','empuje-velocidad':'Una visitante cruza el agua impulsada por los delfines','bajo-el-agua':'Delfines y nadadores vistos bajo el agua'}
SALUD=['Si tienes una condición de salud o una discapacidad, escríbenos antes de reservar.','Si usas protector solar, que sea biodegradable: así cuidas a los delfines y el mar.']
NADAR=['Hay que saber nadar, con nivel intermedio o superior: niños y adultos.','Estatura mínima: 1 metro.','Embarazo: no se permite en este programa.']
NADAR_FAQ=[['¿Hay que saber nadar?','Sí. Niños y adultos deben saber nadar, con nivel intermedio o superior. Si alguien no sabe nadar, el programa indicado es Funtastic.'],['¿Cuál es la estatura mínima?','1 metro. Los niños que miden menos participan en Funtastic.'],['¿Pueden participar embarazadas en este programa?','No. Con embarazo, la opción es Funtastic, hasta los 6 meses.']]
P={
'delfines-funtastic-punta-cana':dict(n='Funtastic',precio=120,bay=135,q=[0,4,3],min=40,
 h1='Encuentro con delfines en Punta Cana sin saber nadar: Funtastic',
 desc='Funtastic en Punta Cana: 40 minutos con un delfín, sin necesidad de saber nadar. Menos de 1 metro, gratis. Transporte incluido y reserva en línea.',
 intro='El programa más tranquilo, ideal para familias: el delfín te saluda con la aleta, te da un beso y aprendes cómo es y cómo se protege. No necesitas saber nadar.',
 datos=['40 minutos en el agua','1 delfín por grupo','Hasta 20 personas por grupo'],
 haces=['Saludo de aleta con el delfín.','Beso del delfín.','Datos sobre la anatomía de los delfines y consejos de conservación.'],
 reglas=['Para cualquier nivel: no necesitas saber nadar.','Quien mide menos de 1 metro participa gratis, incluido el transporte, con un adulto que paga. Desde 1 metro se paga la tarifa normal.','El parque pide tener al menos 1 año, y que los menores de 8 años vayan con un adulto.','Embarazo: se permite hasta los 6 meses.'],
 faq=[['¿Hay que saber nadar para Funtastic?','No. Está pensado para cualquier nivel, desde quien no sabe nadar.'],['¿Pagan los niños en Funtastic?','Depende de la estatura, no de la edad: con menos de 1 metro participan gratis, incluido el transporte, junto a un adulto que paga. Desde 1 metro pagan la tarifa normal.'],['¿Pueden participar embarazadas en Funtastic?','Sí, hasta los 6 meses de embarazo.']],
 fotos=['beso-delfin','salto-grupo','beso-bajo-agua','baile','salto-palmeras']),
'delfines-explorer-punta-cana':dict(n='Explorer',precio=120,bay=135,q=[1,3],min=50,
 h1='Nado con un delfín en Punta Cana, 50 minutos: Explorer',
 desc='Explorer en Punta Cana: 50 minutos de nado con un delfín, con beso, baile, salto y paseo por el agua. Transporte incluido y reserva en línea.',
 intro='Nada con un delfín: baila con él, recibe su beso, míralo saltar por encima de ti y deja que te lleve de paseo por el agua.',
 datos=['50 minutos en el agua','1 delfín por grupo','Hasta 12 personas por grupo'],
 haces=['Tomas de la mano al delfín, bailas con él y recibes su beso.','Aprendes las señas y lo ves saltar por encima de ti.','Paseo sobre el vientre (belly ride): te agarras del delfín y te lleva por el agua.'],
 reglas=NADAR,faq=NADAR_FAQ,fotos=['paseo-aleta','baile','paseo-vientre','beso-delfin','beso-bajo-agua']),
'delfines-royal-excellence-punta-cana':dict(n='Royal Excellence',precio=200,bay=215,q=[2,3],min=60,
 h1='Nadar con dos delfines en Punta Cana: Royal Excellence',
 desc='Royal Excellence en Punta Cana: 60 minutos con dos delfines, empuje de pies y paseo de aleta. Transporte incluido y reserva en línea.',
 intro='El programa más completo: dos delfines te empujan por los pies a toda velocidad, te llevan de paseo y saltan por encima de ti, como en los shows con entrenadores.',
 datos=['60 minutos en el agua','2 delfines por grupo','Hasta 10 personas por grupo'],
 haces=['Presentación personalizada de los delfines que nadarán contigo.','Empuje de pies (foot push): los entrenadores te preparan y los delfines te impulsan a toda velocidad.','Paseo de aleta con dos delfines.','Los delfines saltan por encima de ti.'],
 reglas=NADAR,faq=NADAR_FAQ,fotos=['empuje-pies','empuje-velocidad','dos-delfines','beso-bajo-agua','bajo-el-agua'])}
CORTO={'Funtastic':'40 minutos de interacción con un delfín; no necesitas saber nadar.','Explorer':'50 minutos de nado con un delfín; hay que saber nadar.','Royal Excellence':'60 minutos de nado con dos delfines; hay que saber nadar.'}
def img(n,primera=False):
 w,h=Image.open(R/f'assets/delfines/{n}.webp').size
 return f'<img src="/assets/delfines/{n}.webp" class="ph-1" width="{w}" height="{h}" alt="{ALT[n]}" '+('fetchpriority="high"' if primera else 'loading="lazy"')+' decoding="async">'
def cambia(patron,nuevo,t,n=1):
 t,k=re.subn(patron,lambda m:nuevo(m) if callable(nuevo) else nuevo,t,flags=re.S);assert k==n,(patron,k);return t
def li(x):return ''.join(f'<li>{i}</li>' for i in x)
raw=build.clean_source(SIN((R/(BASE+'.html')).read_text()))
for slug,p in P.items():
 t=raw;u=f'{S}/{slug}';n=p['n']
 for q,precio in((p['q'][0],p['precio']),):assert re.search(rf'<label for="q{q}">{n}<small>US\${precio}</small>',t),(slug,'precio distinto en la ficha')
 assert f'"{n} · Bayahibe","price":{p["bay"]},' in t,slug
 imgs=[f'{S}/assets/delfines/{f}.webp' for f in p['fotos']];oferta=lambda a,b:{'@type':'Offer','name':a,'price':b,'priceCurrency':'USD','url':u+'#reserva'}
 ofertas=[oferta(n,p['precio']),oferta('Acompañante',35)]+([oferta('Funtastic · Menos de 1 m',0)] if n=='Funtastic' else [])+[oferta(n+' · Bayahibe',p['bay'])]
 ld={'@context':'https://schema.org','@graph':[{'@type':'TouristTrip','name':p['h1'],'url':u,'description':p['desc'],'image':imgs,'provider':{'@type':'TravelAgency','name':'Beditours','url':S+'/'},'offers':ofertas},
  {'@type':'Product','@id':u+'#product','name':p['h1'],'description':p['desc'],'image':imgs,'url':u,'brand':{'@type':'Brand','name':'Beditours'},'offers':{'@type':'Offer','price':p['precio'],'priceCurrency':'USD','url':u+'#reserva'}}]}
 t=cambia(r'<script type="application/ld\+json">.*?</script>','<script type="application/ld+json">'+json.dumps(ld,ensure_ascii=False,separators=(',',':'))+'</script>',t)
 t=cambia(r'<title>.*?</title>',f'<title>{p["h1"]} | Beditours</title>',t)
 t=cambia(r'(<meta (?:name="description"|property="og:description") content=")[^"]*',lambda m:m[1]+p['desc'],t,2)
 t=cambia(r'(<meta property="og:title" content=")[^"]*',lambda m:m[1]+p['h1'],t)
 t=cambia(r'(<link rel="canonical" href="|<meta property="og:url" content=")[^"]*',lambda m:m[1]+u,t,2)
 t=cambia(r'compartir/delfines-punta-cana\.jpg\?v=\d+',f'compartir/{slug}.jpg?v=1',t)
 t=cambia(r'<h1>.*?</h1>',f'<h1>{p["h1"]}</h1>',t)
 # Historia: galería, qué se hace, reglas propias, qué incluye y los otros programas.
 extras=re.search(r'<div class="extras">.*?</div>',t,re.S)[0]
 otros=''.join(f'<article>{img(o["fotos"][0])}<div><h3>{o["n"]}</h3><p>{CORTO[o["n"]]}</p><b>US${o["precio"]}</b><p><a href="/{s}">Ver {o["n"]}</a></p></div></article>' for s,o in P.items() if s!=slug)
 historia=('<section class="story"><div class="gallery" tabindex="0" aria-label="Galería">'+''.join(f'<a href="/assets/delfines/{f}.webp" target="_blank" rel="noopener">{img(f,i==0)}</a>' for i,f in enumerate(p['fotos']))+'</div>'
  f'<div class="arrows"><span id="photo">1 / {len(p["fotos"])}</span><button id="prev" aria-label="Anterior">←</button><button id="next" aria-label="Siguiente">→</button></div>'
  f'<p>{p["intro"]}</p><ul class="df-facts">{li(p["datos"])}</ul><h2>Qué harás con los delfines</h2><ul class="df-rules">{li(p["haces"])}</ul><h2>Reglas de este programa</h2><ul class="df-rules">{li(p["reglas"]+SALUD)}</ul>'
  '<h2>También incluye</h2><p>Entrada al aviario, transporte de ida y vuelta, exhibición de aves y beso con la foca.</p>'+extras+
  '<p><strong>Acompañante</strong> · US$35</p><p>Solo entrada y observación. No incluye interacción con delfines, exhibición de aves ni beso con la foca.</p>'
  '<h2>Los otros programas</h2><div class="programs df-dos">'+otros+'</div><p>¿Tu grupo quiere programas distintos? <a href="/delfines-punta-cana#reserva">Combínalos en una sola reserva</a></p>'
  '<div class="guides"><a href="/guia-excursiones-punta-cana-en-familia">Excursiones familiares en Punta Cana</a><a href="/guia-recogida-punta-cana-bayahibe">Guía de recogida en hoteles</a></div></section>\n')
 t=cambia(r'<section class="story">.*?</section>\s*(?=<section id="reserva">)',historia,t)
 # Formulario: las líneas de los otros programas siguen en la página, ocultas y en cero, porque delfines.js envía las cinco.
 for q in range(5):
  if q not in p['q']:t=cambia(rf'<div class="line">(?=<label for="q{q}">)','<div class="line" hidden>',t)
 t=cambia(rf'(id="q{p["q"][0]}" value=")0',lambda m:m[1]+'1',t)
 t=cambia(r'¿Qué programa quieren\?','¿Cuántos van?',t)
 t=cambia(r'Duración: 40, 50 o 60 minutos, según el programa',f'Duración: {p["min"]} minutos',t)
 t=cambia(r'Desde Bayahibe: US\$135 Funtastic[^<]*',f'Desde Bayahibe: US${p["bay"]} por persona y US$50 por acompañante.'+(' Quien mide menos de 1 metro no paga transporte.' if n=='Funtastic' else ''),t)
 t=cambia(r'(<div class="fixed-price">Desde <strong>US\$)\d+',lambda m:m[1]+str(p['precio']),t)
 faq=re.search(r'<section class="bt-faq".*?</section>',t,re.S)[0]
 for q in('¿Qué diferencia hay entre los programas?','¿Necesito saber nadar?','¿Pueden participar embarazadas o personas con discapacidad en el parque de delfines?'):faq=cambia('<h3>'+re.escape(q)+'</h3><p>.*?</p>','',faq)
 faq=faq.replace('<h2>Preguntas frecuentes</h2>','<h2>Preguntas frecuentes</h2>'+''.join(f'<h3>{a}</h3><p>{b}</p>' for a,b in p['faq']))
 t=cambia(r'<section class="bt-faq".*?</section>',faq,t)
 if VD.get(slug,{}).get('id'):t=cambia('<h2>Qué harás con los delfines</h2>',lambda m:videos.bloque(VD[slug])+m[0],t)
 (R/(slug+'.html')).write_text(t)
# Imágenes para compartir, 1200×630.
for slug,f in [(BASE,'beso-bajo-agua'),*((s,p['fotos'][0]) for s,p in P.items())]:
 im=Image.open(R/f'assets/delfines/{f}.webp').convert('RGB');k=max(1200/im.width,630/im.height);im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS);x,y=(im.width-1200)//2,(im.height-630)//3
 im.crop((x,y,x+1200,y+630)).save(R/f'assets/compartir/{slug}.jpg',quality=85)
print(len(P),'páginas de delfines')
