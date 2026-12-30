"""Crea las páginas por lugar de salida a partir de la ficha principal (español).
Uso: python3 scripts/salidas/crear.py && python3 scripts/i18n/build.py
Si cambias isla-saona.html, isla-catalina.html, saona-vip-4-playas.html, santo-domingo.html o samana.html, vuelve a ejecutarlo. Las reglas (precio, taxi, mínimo) son las del
cotizador de la ficha y las comprueba el servidor: aquí solo se explican. La reserva se guarda como la misma excursión."""
import re,json,html
from pathlib import Path
from PIL import Image
R=Path(__file__).resolve().parents[2];S='https://beditours.com'
SIN=lambda t:__import__('re').sub(r' data-[ft]="[a-z]+"','',t) # las figuritas las vuelve a poner scripts/figuras.py en el build
import video # videos de videos-rutas.json
OWN=['¿Puedo ir por mi cuenta al muelle?','Sí. Marca «Prefiero ir por mi cuenta al muelle» y no se cobra el taxi. Te enviaremos el punto de encuentro exacto y la hora exacta de encuentro.']
NINOS='US$65 por adulto y US$45 de 4 a 8 años. De 0 a 3 años no pagan.'
P={
'isla-saona-desde-santo-domingo':dict(base='isla-saona',origen='Santo Domingo',ver='Santo Domingo',otras=[('isla-saona','Punta Cana'),('isla-saona-desde-bayahibe','Bayahíbe')],
 video=dict(id='9jyWh8Dpjb0',portada='assets/saona/video-paso-a-paso-santo-domingo.webp',subido='2026-12-27T22:12:00-04:00',dura='PT3M13S',cuenta='recogida en Santo Domingo, viaje por carretera a Bayahíbe, piscina natural, playa, almuerzo bufé, regreso, qué incluye, mínimo de personas y qué llevar'),
 h1='Excursión a Isla Saona desde Santo Domingo',adulto=95,nino=65,cuantos=6,foto='saona/originales/playa-palmeras',alt='Playa de arena blanca y palmeras',
 desc='Excursión a Isla Saona desde Santo Domingo con recogida, piscina natural y almuerzo. US$95 por adulto desde 6 personas, o US$65 si vas por tu cuenta al muelle.',
 intro='Sal desde la capital y pasa el día en Isla Saona, con navegación, piscina natural, playa y almuerzo bufé.',
 reglas=['Te recogemos en tu hotel o dirección de Santo Domingo y al final te llevamos de regreso.','Con recogida: US$95 por adulto y US$65 de 4 a 8 años, con un mínimo de 6 pasajeros de pago.','Si vas por tu cuenta al muelle de Bayahíbe: US$65 por adulto y US$45 de 4 a 8 años, desde 1 persona.','De 0 a 3 años no pagan.'],
 ida=('Recogida en Santo Domingo','Te recogemos en tu hotel o dirección de Santo Domingo y vamos por carretera a Bayahíbe.'),vuelta=('Regreso a Santo Domingo','Al llegar a Bayahíbe te llevamos por carretera a Santo Domingo.'),
 faq=[['¿Cuántas personas hacen falta para salir desde Santo Domingo?','Con recogida en Santo Domingo, un mínimo de 6 pasajeros de pago. Los niños de 0 a 3 años no cuentan, porque no pagan.'],['¿Y si somos menos de 6?','Puedes ir por tu cuenta al muelle de Bayahíbe. Ahí no hay mínimo: reservas desde 1 persona y pagas US$65 por adulto y US$45 de 4 a 8 años.']],quita=['¿Qué diferencia tiene Isla Saona VIP?'],cambios=[('<a href="/saona-vip-4-playas">','<a href="/saona-vip-desde-santo-domingo">')]),
'isla-saona-desde-bayahibe':dict(base='isla-saona',origen='Bayahibe',ver='Bayahíbe',otras=[('isla-saona','Punta Cana'),('isla-saona-desde-santo-domingo','Santo Domingo')],
 h1='Excursión a Isla Saona desde Bayahíbe',adulto=65,nino=45,cuantos=2,video=dict(id='goceDchIjuY',portada='assets/saona/video-paso-a-paso-bayahibe.webp',subido='2026-12-27T21:52:00-04:00',dura='PT2M56S',cuenta='taxi del hotel al muelle, catamarán o motomarán, piscina natural, playa, almuerzo bufé, regreso, qué incluye y qué llevar'),foto='saona/originales/catamaran-costa',alt='Catamarán en el Caribe',
 desc='Excursión a Isla Saona desde Bayahíbe con piscina natural, playa y almuerzo. Taxi de tu hotel al muelle, o llegas por tu cuenta. Desde US$65 por adulto.',
 intro='Si te hospedas en Bayahíbe, el muelle te queda cerca: un taxi te lleva desde tu hotel, o llegas por tu cuenta.',
 reglas=[NINOS,'Un taxi de ida y vuelta te lleva de tu hotel al muelle. Se suman US$30 por cada grupo de hasta 10 pasajeros de pago.','Si vas por tu cuenta al muelle, no pagas taxi.'],
 ida=('Taxi al muelle de Bayahíbe','Un taxi te recoge en tu hotel de Bayahíbe y te lleva al muelle. Si lo prefieres, puedes llegar por tu cuenta.'),vuelta=('Regreso a tu hotel','Al llegar al muelle, el taxi te lleva de vuelta a tu hotel.'),
 faq=[['¿Cómo llego de mi hotel en Bayahíbe al muelle?','Se agrega un taxi de ida y vuelta. Cuesta US$30 por cada grupo de hasta 10 pasajeros de pago y ya sale sumado en el total.'],OWN],quita=['¿Qué diferencia tiene Isla Saona VIP?'],transporte='Taxi de ida y vuelta entre tu hotel y el muelle, que se suma al total',cambios=[('<a href="/saona-vip-4-playas">','<a href="/saona-vip-desde-bayahibe">')]),
'isla-catalina-desde-bayahibe':dict(base='isla-catalina',origen='Bayahibe',ver='Bayahíbe',otras=[('isla-catalina','Punta Cana'),('isla-catalina-desde-santo-domingo','Santo Domingo')],
 h1='Isla Catalina desde Bayahíbe con snorkeling',adulto=65,nino=45,cuantos=2,foto='catalina/playa-lancha',alt='Arena blanca y aguas turquesas',
 desc='Isla Catalina desde Bayahíbe con snorkeling, playa y almuerzo. Taxi de tu hotel al punto de encuentro y embarque en La Romana. Desde US$65 por adulto.',
 intro='Sal desde tu hotel de Bayahíbe, haz snorkeling en los arrecifes y descansa en la playa de Isla Catalina.',
 reglas=[NINOS,'Un taxi de ida y vuelta te lleva de tu hotel al cruce de Benerito, donde te reúnes con nosotros. Se suman US$40 por cada grupo de hasta 10 pasajeros de pago.','Si vas por tu cuenta al muelle, no pagas taxi.','Embarcamos en La Romana, de lunes a viernes.'],
 ida=('Taxi al punto de encuentro','Un taxi te recoge en tu hotel de Bayahíbe y te lleva al cruce de Benerito, donde te reúnes con nosotros para ir al puerto de La Romana.'),vuelta=('Regreso a tu hotel','Volvemos en embarcación a La Romana y, desde el punto de encuentro, el taxi te lleva a tu hotel de Bayahíbe.'),
 faq=[['¿Cómo llego de mi hotel en Bayahíbe a la excursión a Catalina?','Se agrega un taxi de ida y vuelta hasta el cruce de Benerito, donde te reúnes con nosotros para ir a La Romana. Cuesta US$40 por cada grupo de hasta 10 pasajeros de pago y ya sale sumado en el total.'],OWN],quita=['¿Los niños pagan?']),
'isla-catalina-desde-santo-domingo':dict(base='isla-catalina',origen='Santo Domingo',ver='Santo Domingo',otras=[('isla-catalina','Punta Cana'),('isla-catalina-desde-bayahibe','Bayahíbe')],
 h1='Isla Catalina desde Santo Domingo con snorkeling',adulto=95,nino=65,cuantos=6,foto='catalina/snorkeling-pareja',alt='Snorkeling en aguas cristalinas',
 desc='Isla Catalina desde Santo Domingo con recogida, snorkeling, playa y almuerzo. US$95 por adulto desde 6 personas, o US$65 si vas por tu cuenta al muelle.',
 intro='Sal desde la capital, haz snorkeling en los arrecifes y descansa en la playa de Isla Catalina.',
 reglas=['Te recogemos en tu hotel o dirección de Santo Domingo y al final te llevamos de regreso.','Con recogida: US$95 por adulto y US$65 de 4 a 8 años, con un mínimo de 6 pasajeros de pago.','Si vas por tu cuenta al muelle de La Romana: US$65 por adulto y US$45 de 4 a 8 años, desde 1 persona.','De 0 a 3 años no pagan.','Embarcamos en La Romana, de lunes a viernes.'],
 ida=('Recogida en Santo Domingo','Te recogemos en tu hotel o dirección de Santo Domingo y vamos por carretera al puerto de La Romana.'),vuelta=('Regreso a Santo Domingo','Volvemos en embarcación a La Romana y te llevamos por carretera a Santo Domingo.'),
 faq=[['¿Cuántas personas hacen falta para salir desde Santo Domingo?','Con recogida en Santo Domingo, un mínimo de 6 pasajeros de pago. Los niños de 0 a 3 años no cuentan, porque no pagan.'],['¿Y si somos menos de 6?','Puedes ir por tu cuenta al muelle de La Romana. Ahí no hay mínimo: reservas desde 1 persona y pagas US$65 por adulto y US$45 de 4 a 8 años.']],quita=['¿Los niños pagan?']),
'saona-vip-desde-santo-domingo':dict(base='saona-vip-4-playas',origen='Santo Domingo',ver='Santo Domingo',otras=[('saona-vip-4-playas','Punta Cana'),('saona-vip-desde-bayahibe','Bayahíbe')],
 h1='Isla Saona VIP desde Santo Domingo: 4 playas y snorkeling',adulto=145,nino=70,cuantos=6,foto='saona-vip/1430656',alt='Aguas turquesas de Canto de la Playa',
 desc='Isla Saona VIP desde Santo Domingo: 4 playas, snorkeling, Mano Juan, almuerzo y bebidas. US$145 por adulto con recogida desde 6 personas, o US$105 si vas por tu cuenta al muelle.',
 intro='Sal desde la capital y recorre cuatro playas de Saona, con snorkeling, Mano Juan, manglares y piscina natural, almuerzo y bebidas ilimitadas.',
 reglas=['Te recogemos en tu hotel o dirección de Santo Domingo y al final te llevamos de regreso.','Con recogida: US$145 por adulto y US$70 de 4 a 8 años, con un mínimo de 6 pasajeros de pago.','Si vas por tu cuenta al muelle de Bayahíbe: US$105 por adulto y US$70 de 4 a 8 años, desde 1 persona.','De 0 a 3 años no pagan.','Salimos todos los días.'],
 ida=('Recogida en Santo Domingo','Te recogemos en tu hotel o dirección de Santo Domingo y vamos por carretera a Bayahíbe.'),vuelta=('Regreso a Santo Domingo','Al llegar a Bayahíbe te llevamos por carretera a Santo Domingo.'),
 faq=[['¿Cuántas personas hacen falta para salir desde Santo Domingo?','Con recogida en Santo Domingo, un mínimo de 6 pasajeros de pago. Los niños de 0 a 3 años no cuentan, porque no pagan.'],['¿Y si somos menos de 6?','Puedes ir por tu cuenta al muelle de Bayahíbe. Ahí no hay mínimo: reservas desde 1 persona y pagas US$105 por adulto y US$70 de 4 a 8 años.']],quita=['¿Los niños pagan?','¿Cuánto dura el viaje por carretera de Punta Cana a Bayahíbe?'],
 cambios=[('<a href="/isla-saona">','<a href="/isla-saona-desde-santo-domingo">')]),
'saona-vip-desde-bayahibe':dict(base='saona-vip-4-playas',origen='Bayahibe',ver='Bayahíbe',otras=[('saona-vip-4-playas','Punta Cana'),('saona-vip-desde-santo-domingo','Santo Domingo')],
 h1='Isla Saona VIP desde Bayahíbe: 4 playas y snorkeling',adulto=105,nino=70,cuantos=2,foto='saona-vip/1430655',alt='Vista aérea de Canto de la Playa',
 desc='Isla Saona VIP desde Bayahíbe: 4 playas, snorkeling, Mano Juan, almuerzo y bebidas ilimitadas. Taxi de tu hotel al muelle, o llegas por tu cuenta. Desde US$105 por adulto.',
 intro='Si te hospedas en Bayahíbe, el muelle te queda cerca. Recorre cuatro playas de Saona, con snorkeling, Mano Juan, manglares y piscina natural, almuerzo y bebidas ilimitadas.',
 reglas=['US$105 por adulto y US$70 de 4 a 8 años. De 0 a 3 años no pagan.','Un taxi de ida y vuelta te lleva de tu hotel al muelle. Se suman US$30 por cada grupo de hasta 10 pasajeros de pago.','Si vas por tu cuenta al muelle, no pagas taxi.','Salimos todos los días.'],
 ida=('Taxi al muelle de Bayahíbe','Un taxi te recoge en tu hotel de Bayahíbe y te lleva al muelle. Si lo prefieres, puedes llegar por tu cuenta.'),vuelta=('Regreso a tu hotel','Al llegar al muelle, el taxi te lleva de vuelta a tu hotel.'),
 faq=[['¿Cómo llego de mi hotel en Bayahíbe al muelle?','Se agrega un taxi de ida y vuelta. Cuesta US$30 por cada grupo de hasta 10 pasajeros de pago y ya sale sumado en el total.'],OWN],quita=['¿Los niños pagan?','¿Cuánto dura el viaje por carretera de Punta Cana a Bayahíbe?'],
 cambios=[('<a href="/isla-saona">','<a href="/isla-saona-desde-bayahibe">'),('<li>Traslado de ida y vuelta al hotel y paseo en embarcación.</li>','<li>Paseo en embarcación. El taxi entre tu hotel y el muelle se suma al total.</li>')]),
'santo-domingo-desde-bayahibe':dict(base='santo-domingo',origen='Bayahibe',ver='Bayahíbe',otras=[('santo-domingo','Punta Cana')],
 h1='Santo Domingo desde Bayahíbe: Zona Colonial y Los Tres Ojos',adulto=65,nino=45,cuantos=2,foto='santo-domingo/recorrido-34',alt='Alcázar de Colón',
 desc='Santo Domingo desde Bayahíbe: Los Tres Ojos, el Malecón y la Zona Colonial, con almuerzo y entradas. Taxi de tu hotel al punto de encuentro. Desde US$65 por adulto.',
 intro='Sal desde tu hotel de Bayahíbe y descubre la historia, la arquitectura y el patrimonio de la capital dominicana.',
 reglas=[NINOS,'Un taxi de ida y vuelta te lleva de tu hotel al cruce de Benerito, donde te reúnes con nosotros. Se suman US$40 por cada grupo de hasta 10 pasajeros de pago.','Salimos todos los días.'],
 ida=('Taxi al punto de encuentro','Un taxi te recoge en tu hotel de Bayahíbe y te lleva al cruce de Benerito, donde te reúnes con nosotros para ir a Santo Domingo.'),vuelta=('Regreso a tu hotel','Al terminar las compras volvemos por carretera al punto de encuentro y, desde allí, el taxi te lleva a tu hotel de Bayahíbe.'),
 faq=[['¿Cómo llego de mi hotel en Bayahíbe a la excursión a Santo Domingo?','Se agrega un taxi de ida y vuelta hasta el cruce de Benerito, donde te reúnes con nosotros para ir a Santo Domingo. Cuesta US$40 por cada grupo de hasta 10 pasajeros de pago y ya sale sumado en el total.']],quita=['¿Cuánto dura el viaje de Punta Cana a Santo Domingo?']),
'samana-desde-bayahibe':dict(base='samana',origen='Bayahibe',ver='Bayahíbe',otras=[('samana','Punta Cana')],
 h1='Samaná desde Bayahíbe: Cayo Levantado y El Limón',adulto=105,nino=65,cuantos=2,foto='samana/casitas-coloridas',alt='Casas de colores en Samaná',
 desc='Samaná desde Bayahíbe en un día: cascada El Limón, Cayo Levantado y ballenas del 15 de enero al 30 de marzo. Desde US$105 por adulto, más el transporte del grupo.',
 intro='Sal desde tu hotel de Bayahíbe y descubre la bahía de Samaná, sus playas y cascadas. Del 15 de enero al 30 de marzo incluye avistamiento de ballenas, sujeto a las condiciones; el resto del año se realiza sin ballenas.',
 reglas=['El transporte te lleva primero a Punta Cana, donde te reúnes con nosotros, y de ahí salimos juntos al muelle de Cañitas.','Sin ballenas: US$105 por adulto y US$65 de 4 a 8 años. Con ballenas, del 15 de enero al 30 de marzo: US$125 y US$70. De 0 a 3 años no pagan.','El transporte de ida y vuelta desde Bayahíbe se suma al total: US$160 por cada grupo de hasta 10 pasajeros de pago.','No hay mínimo: puedes reservar desde 1 persona.','Salimos de lunes a sábado.'],
 ida=('1. Recogida en Bayahíbe','El transporte te recoge en tu hotel de Bayahíbe y te lleva a Punta Cana, donde te reúnes con nosotros. Es alrededor de una hora. De ahí salimos juntos al muelle de Cañitas, a una hora y 20 minutos aproximadamente. La hora exacta de recogida se confirma al reservar.'),vuelta=('10. Regreso a tu hotel','Volvemos al muelle de Cañitas y de ahí a Punta Cana, desde donde el transporte te lleva a tu hotel de Bayahíbe.'),
 faq=[['¿Voy directo de Bayahíbe a Samaná?','No. El transporte te recoge en tu hotel de Bayahíbe y te lleva a Punta Cana, donde te reúnes con nosotros. De ahí salimos juntos al muelle de Cañitas, donde embarcamos hacia Samaná. Al regreso se hace el mismo camino.'],['¿Cuánto cuesta el transporte desde Bayahíbe a Samaná?','US$160 por cada grupo de hasta 10 pasajeros de pago, ida y vuelta. Por ejemplo, de 1 a 10 personas son US$160 y de 11 a 20 son US$320. Los niños de 0 a 3 años no cuentan. Ya sale sumado en el total.'],['¿A qué hora me recogen en Bayahíbe?','La hora exacta de recogida te la damos cuando sepamos tu hotel.']],quita=['¿A qué hora se sale y se regresa de Samaná?'],
 cambios=[('Salida alrededor de las 6:30 a 6:45 a. m. y regreso entre las 6:30 y las 7:30 p. m., según tu hotel.','Desde la recogida hasta el regreso.')]),
}
def uno(t,a,b,f):
 assert t.count(a)==1,(f,t.count(a),a[:90]);return t.replace(a,b)
def paso(ver,otras):
 return f'<b>1.</b> Salida desde {ver}</h3><p class="bf-hint bf-salidas">¿Sales desde otro lugar? '+' · '.join(f'<a href="/{s}">{n}</a>' for s,n in otras)+'</p>'
for slug,p in P.items():
 f=p['base'];t=re.sub(r'<!-- bt-i18n-(head|nav|review):start -->[\s\S]*?<!-- bt-i18n-\1:end -->','',SIN((R/(f+'.html')).read_text()));solo=re.search(r'<!-- bt-solo-es:start -->[\s\S]*?<!-- bt-solo-es:end -->',t);t=re.sub(r'<!-- bt-solo-es:start -->[\s\S]*?<!-- bt-solo-es:end -->','',t);t=re.sub(r' (?:srcset|sizes)="[^"]*"','',t);cover=re.search(r'"primaryImageOfPage":\{"@type":"ImageObject","url":"https://beditours.com/([^"]+)"',t)[1];foto='assets/'+p['foto']+'.webp'
 viejo=re.search(r'<h1[^>]*>(.*?)</h1>',t)[1];desc=re.search(r'<meta name="description" content="([^"]*)"',t)[1]
 # Portada: se intercambia con la de la ficha principal, que pasa a la galería.
 fig=re.search(r'<main[^>]*>(<figure.*?</figure>)',t,re.S)[1];w,h=Image.open(R/foto).size
 nueva=fig.replace(cover,foto);nueva=re.sub(r'aria-label="[^"]*"',f'aria-label="Ver foto completa: {p["alt"]}"',nueva);nueva=re.sub(r' alt="[^"]*"',f' alt="{p["alt"]}"',nueva);nueva=re.sub(r'width="\d+" height="\d+"',f'width="{w}" height="{h}"',nueva)
 if t.replace(fig,'').count(cover+'" target')<1:   # si la galería ya tiene todas las fotos (Saona VIP), no hay nada que intercambiar
  item=re.search(r'<figure class="(?:gallery-item|cat-photo|samana-photo)"><a href="'+re.escape(foto)+r'".*?</figure>',t,re.S)[0]
  alt0=re.search(r'aria-label="[^":]*: ([^"]*)"',fig)[1];cw,ch=Image.open(R/cover).size
  cambio=re.sub(r'width="\d+" height="\d+"',f'width="{cw}" height="{ch}"',item.replace(foto,cover).replace(p['alt'],alt0))
  t=uno(t,item,'@@ITEM@@',slug)
 else:cambio=''
 t=uno(t,fig,nueva,slug)
 head,body=t.split('<main',1)
 head=head.replace(cover,foto).replace(f'assets/compartir/{f}.jpg',f'assets/compartir/{slug}.jpg');body=body.replace('@@ITEM@@',cambio);t=head+'<main'+body
 t=t.replace(viejo,p['h1']).replace(desc,p['desc'])
 t=re.sub(re.escape(S+'/'+f)+r'(?![\w-])',S+'/'+slug,t).replace(f'href="/{f}?nueva=1',f'href="/{slug}?nueva=1')
 t=re.sub(r'("name":"Adulto \(9\+ años\)","price":)\d+',rf'\g<1>{p["adulto"]}',t);t=re.sub(r'("name":"Niño de 4 a 8 años","price":)\d+',rf'\g<1>{p["nino"]}',t);t=re.sub(r'("availability":"https://schema.org/InStock","price":)\d+',rf'\g<1>{p["adulto"]}',t)
 t=re.sub(r'(</h1><p>).*?(</p>)',lambda m:m[1]+p['intro']+m[2],t,count=1)
 # En Bayahíbe el transporte es un taxi que se suma: no va en «Todo esto está incluido».
 if p['origen']=='Bayahibe':t=uno(t,'<li><span aria-hidden="true">🚐</span> <span>Transporte ida y vuelta</span></li>','',slug)
 # Reglas de esta salida, antes del precio.
 lista='<section class="salida-reglas" id="salida"><h2>Salida desde '+p['ver']+'</h2><ul>'+''.join(f'<li>{x}</li>' for x in p['reglas'])+'</ul></section>'
 base0=re.search(r'<div class="tour-lead"><span>Desde</span><strong>US\$(\d+)</strong>',t)[1]
 t=uno(t,f'<div class="tour-lead"><span>Desde</span><strong>US${base0}</strong>',lista+f'<div class="tour-lead"><span>Desde</span><strong>US${p["adulto"]}</strong>',slug)
 t=uno(t,f'<div class="fixed-price">Desde <strong>US${base0}</strong>',f'<div class="fixed-price">Desde <strong>US${p["adulto"]}</strong>',slug)
 # Paso 1: la salida ya viene elegida; el hotel escrito puede corregirla, como en la ficha principal.
 t,n=re.subn(r'<b>1\.</b> Salida desde [^<]*</h3><p class="bf-hint bf-salidas">.*?</p>',lambda m:paso(p['ver'],p['otras']),t);assert n==1
 t=uno(t,'value="Punta Cana" checked><span>Punta Cana','value="Punta Cana"><span>Punta Cana',slug)
 t=uno(t,f'name="bf-origin" value="{p["origen"]}"',f'name="bf-origin" value="{p["origen"]}" checked',slug)
 sel=re.search(r'<select id="origin">.*?</select>',t)[0]
 t=t.replace(sel,re.sub(r'<option( value="Bayahibe")?>('+('Bayah[ií]be' if p['origen']=='Bayahibe' else p['origen'])+')',r'<option\1 selected>\2',sel))
 t=uno(t,'const counts={adult:2,',f'const counts={{adult:{p["cuantos"]},',slug)
 if p['cuantos']!=2:
  t=re.sub(r'(id="adult" aria-live="polite" aria-atomic="true">)2',rf'\g<1>{p["cuantos"]}',t);t=t.replace('Total: US$130',f'Total: US${p["cuantos"]*p["adulto"]}')
 pasos=re.findall(r'<h3>([^<]*)</h3><p>([^<]*)</p>',t[t.index('id="itinerario"'):t.index('class="bt-faq"')])
 for (a,b),(c,d) in((pasos[0],p['ida']),(pasos[-1],p['vuelta'])):t=uno(t,f'<h3>{a}</h3><p>{b}</p>',f'<h3>{c}</h3><p>{d}</p>',slug)
 if p.get('transporte'):t=uno(t,'</span>Transporte de ida y vuelta</li>','</span>'+p['transporte']+'</li>',slug)
 for a,b in p.get('cambios',[]):t=uno(t,a,b,slug)
 def faq(m):
  s=m[0]
  for q in p['quita']:s,n=re.subn('<h3>'+re.escape(html.escape(q))+'</h3><p>.*?</p>','',s);assert n==1,(slug,q)
  if 'Bayahibe'==p['origen']:s=s.replace(' Desde allí te llevamos por carretera a tu hotel.','')
  return s.replace('<h2>Preguntas frecuentes</h2>','<h2>Preguntas frecuentes</h2>'+''.join(f'<h3>{q}</h3><p>{a}</p>' for q,a in p['faq']))
 t,n=re.subn(r'<section class="bt-faq".*?</section>',faq,t,flags=re.S);assert n==1
 # Video en español: el bloque es el de la ficha principal, con el video propio de esta salida.
 if p.get('video'):
  v=p['video'];b=solo[0]
  for x,y in((re.search(r'watch\?v=([\w-]+)',b)[1],v['id']),(re.search(r'<img src="([^"]+)"',b)[1],v['portada']),('desde Punta Cana','desde '+p['ver'])):assert x in b,(slug,x);b=b.replace(x,y)
  b=re.sub(r'("uploadDate":")[^"]*',lambda m:m[1]+v['subido'],b);b=re.sub(r'("duration":")[^"]*',lambda m:m[1]+v['dura'],b);b=re.sub(r'(explica la excursión a [^:"]*: )[^"]*',lambda m:m[1]+v['cuenta']+'.',b);assert 'Punta Cana' not in b,slug
  t=uno(t,'<section class="photo-gallery"',b+'<section class="photo-gallery"',slug)
 if slug in video.V:t=video.pon(t,slug)
 (R/(slug+'.html')).write_text(t)
 # Imagen para compartir, 1200×630.
 im=Image.open(R/foto).convert('RGB');k=max(1200/w,630/h);im=im.resize((round(w*k),round(h*k)),Image.LANCZOS);x,y=(im.width-1200)//2,(im.height-630)//2
 im.crop((x,y,x+1200,y+630)).save(R/f'assets/compartir/{slug}.jpg',quality=84)
print(len(P),'páginas')
