"""Crea las nueve páginas de Bávaro Adventure Park (español) a partir de la ficha del jet ski.
Uso: python3 scripts/parque/crear.py && python3 scripts/i18n/build.py
Precios y combinaciones: PAQUETES. La base los comprueba (beditour_private.park_packages); si cambian, hay que cambiar los dos."""
import json,re,html
from pathlib import Path
R=Path(__file__).resolve().parents[2];S=json.loads((Path(__file__).parent/'fotos.json').read_text());e=html.escape
SIN=lambda t:__import__('re').sub(r' data-[ft]="[a-z]+"','',t) # las figuritas las vuelve a poner scripts/figuras.py en el build
# código: (nombre, precio por persona, suplemento por ir solo, turnos: 3, 2, 1 o 4 = noche)
PAQUETES={'b':('Buggy VIP',99,30,3),'p':('Polaris VIP',149,50,3),'z':('Zip Line',99,0,3),'c':('Paseo a caballo',99,0,3),'s':('Sacred River y Jungle River',99,0,3),
 'bz':('Buggy VIP + Zip Line',139,30,3),'bc':('Buggy VIP + Paseo a caballo',139,30,3),'bs':('Buggy VIP + Sacred River y Jungle River',139,30,3),
 'zc':('Zip Line + Paseo a caballo',139,0,3),'zs':('Zip Line + Sacred River y Jungle River',139,0,3),'cs':('Paseo a caballo + Sacred River y Jungle River',139,0,3),
 'pz':('Polaris VIP + Zip Line',169,50,3),'pc':('Polaris VIP + Paseo a caballo',169,50,3),'ps':('Polaris VIP + Sacred River y Jungle River',169,50,3),
 'bzcs':('Full Access con buggy',169,30,2),'pzcs':('Full Access con Polaris',199,50,2),
 'zsm':('Zip Line + Sacred River y Jungle River + Catamarán',179,0,1),'bm':('Buggy VIP + Catamarán',149,30,1),'pm':('Polaris VIP + Catamarán',179,50,1),
 'mr':('Catamarán privado',89,0,1),'mp':('Catamarán privado premium',129,0,1),
 'pn':('Polaris de noche',179,50,4),'sn':('Sacred River de noche',179,0,4)}
QUE={'b':'Conduce por una ruta privada entre el bosque y por una pista todoterreno.','p':'Un todoterreno Polaris o Can-Am por la ruta de la selva y la pista todoterreno.',
 'z':'Seis líneas, un puente colgante y un cable final que termina en el agua.','c':'Un paseo guiado por senderos rodeados de naturaleza.',
 's':'Un río entre paredes de roca y un paseo en flotador entre cortinas de agua.'}
MAR='Navegación con snorkel, barra libre de bebidas nacionales y aperitivos. Día completo, solo en el primer turno.'
FOTO={ # nombre: (descripción, pie)
 'buggy-lodo':('Dos personas cubiertas de lodo en un buggy','Buggy por la pista de lodo'),'buggy-charco':('Pareja en buggy salpicando lodo','Lodo y diversión en pareja'),'buggy-entrada':('Dos personas saludan desde un buggy verde','Listos para salir'),'buggy-ruta':('Dos buggies de tubos por un camino de tierra','La ruta privada en buggy'),
 'polaris-agua':('Dos todoterrenos cruzan un charco de lodo','En caravana por la pista'),'polaris-lodo':('Pareja en un todoterreno rojo junto a una pared de roca','Entre la roca y la selva'),'polaris-pista':('Todoterreno negro en una pista de tierra','La pista todoterreno'),
 'zipline-splash':('Mujer aterriza sonriendo en el agua con la zip line','Mega Splash: el final en el agua'),'zipline-puente':('Mujer con los brazos abiertos en un puente colgante','El puente colgante'),'zipline-altura':('Mujer con casco en la zip line sobre los árboles','Sobre las copas de los árboles'),'zipline-agua':('Mujer toca el agua al final de la zip line','Llegada al agua'),'zipline-llegada':('Hombre aterriza en el agua con la zip line','El último cable termina en el agua'),
 'caballos-pareja':('Dos personas a caballo por un sendero verde','A caballo por el parque'),'caballos-sendero':('Grupo a caballo con cascos amarillos','En grupo por el sendero'),'caballo-dinosaurio':('Mujer a caballo junto a un dinosaurio de tamaño real','Sorpresas en el camino'),
 'sacred-river-canon':('Personas flotando en el Sacred River entre paredes de roca','El cañón del Sacred River'),'sacred-river-pared':('Tres personas con chaleco en el agua turquesa','Agua turquesa entre rocas'),'sacred-river-cueva':('Cueva con agua turquesa en el Sacred River','La cueva del Sacred River'),'sacred-river-rostro':('Mujer en el agua frente a un rostro gigante de piedra','El rostro de piedra'),
 'jungle-river':('Amigos en flotadores por el Jungle River','Jungle River en flotador'),'jungle-river-cascada':('Grupo en flotadores junto a una cascada y una cueva','Cascadas del Jungle River'),
 'cenote-blue-lagoon':('Bañistas en el cenote Blue Lagoon','Cenote Blue Lagoon'),'cenote-aereo':('Vista aérea del cenote Blue Lagoon con bañistas','El cenote desde el aire'),'piscina-cascada':('Grupo celebra en la piscina con cascada','Piscina con cascada'),'laberinto':('Laberinto de setos visto desde el aire','Laberinto'),
 'pueblo-casa':('Pareja en una casa típica azul','Pueblo dominicano'),'pueblo-tienda':('Visitantes prueban productos dominicanos','Productos dominicanos'),'catamaran':('Catamarán verde sobre el mar turquesa','El catamarán'),'catamaran-grupo':('Grupo celebra en la proa del catamarán','Fiesta en el mar'),
 'noche-polaris':('Pareja en Polaris con las luces encendidas de noche','Polaris de noche'),'noche-piscina':('Piscina iluminada de azul por la noche','La piscina iluminada'),'noche-cena':('Cena al aire libre bajo luces colgantes','La cena bajo las luces'),'noche-plato':('Plato de camarones y carne','Cena de mar y tierra'),'noche-bano':('Grupo en la piscina iluminada por la noche','Cócteles en la piscina'),
 'noche-sacred-river':('Grupo con chalecos frente a un rostro de piedra iluminado','Sacred River a la luz de las antorchas'),'noche-pareja':('Pareja en el agua dentro de una cueva iluminada','El río subterráneo de noche'),'noche-antorcha':('Grupo en el agua junto a una antorcha','Antorchas en la roca'),'noche-cueva':('Grupo entrando a una cueva iluminada','Dentro de la cueva'),'noche-entrada':('Grupo con chalecos a la entrada del Sacred River','La entrada al Sacred River')}
P={ # página: actividad, título, h1, entrada, precio, fotos, pasos propios, condiciones propias, preguntas propias
'buggy-vip-punta-cana':dict(a='b',titulo='Buggy VIP en Punta Cana con cenote y almuerzo',h1='Buggy VIP en Punta Cana',desc='Buggy en Punta Cana por ruta privada y pista todoterreno, con cenote Blue Lagoon, piscina con cascada, almuerzo y recogida. Desde US$99 o arma tu combo.',
 intro='Conduce tu buggy por una ruta privada en Bávaro Adventure Park y termina la aventura con un baño en el cenote Blue Lagoon.',fotos=['buggy-charco','buggy-lodo','buggy-entrada','buggy-ruta'],
 paso=('El recorrido en buggy','Sales por la ruta privada entre bosque y vegetación, y llegas a la pista todoterreno en una antigua mina. En cada buggy caben hasta 4 personas.','buggy-lodo'),
 mas=('¿En qué se diferencia del buggy a Playa Macao?','Este recorrido se hace dentro de Bávaro Adventure Park y pagas por persona, con almuerzo, cenote y piscina incluidos. El que va a Playa Macao se paga por unidad y visita la playa y el Cenote Taíno.')),
'polaris-punta-cana':dict(a='p',titulo='Polaris en Punta Cana por la selva, con cenote y almuerzo',h1='Polaris en Punta Cana',desc='Conduce un Polaris o Can-Am en Punta Cana por la selva y una pista todoterreno. Incluye cenote, piscina con cascada, almuerzo y recogida. Desde US$149.',
 intro='Sube a un todoterreno en Bávaro Adventure Park, recorre la ruta de la selva y refréscate en el cenote Blue Lagoon.',fotos=['polaris-lodo','polaris-agua','polaris-pista'],
 paso=('El recorrido en Polaris','Conduces un Polaris o Can-Am por la ruta de la selva y pasas por la pista todoterreno en una antigua mina. En cada vehículo caben hasta 4 personas.','polaris-pista'),
 mas=('¿Buggy o Polaris?','Los dos hacen un recorrido todoterreno, así que se elige uno u otro. El Polaris es un todoterreno más grande y cuesta más; el buggy es de tubos y más económico.')),
'zip-line-punta-cana':dict(a='z',titulo='Zip line en Punta Cana con caída al agua · Mega Splash',h1='Zip line en Punta Cana',desc='Zip line en Punta Cana con 6 líneas, puente colgante, vuelo sobre un cenote y un cable final que aterriza en el agua. Almuerzo y recogida. Desde US$99.',
 intro='Seis líneas, un puente colgante y un vuelo sobre el cenote Blue Lagoon. El último cable, el Mega Splash, termina en el agua.',fotos=['zipline-splash','zipline-puente','zipline-altura','zipline-agua','zipline-llegada'],
 paso=('El circuito de zip line','Recorres 6 líneas, cruzas un puente colgante y sobrevuelas el cenote Blue Lagoon. El cable Mega Splash cierra el circuito aterrizando en el agua.','zipline-puente'),
 mas=('¿Me voy a mojar en la zip line?','Sí. El último cable termina en el agua, así que ven con el traje de baño puesto y trae una toalla.')),
'paseo-a-caballo-punta-cana':dict(a='c',titulo='Paseo a caballo en Punta Cana con cenote y almuerzo',h1='Paseo a caballo en Punta Cana',desc='Paseo a caballo en Punta Cana por senderos naturales, con cenote Blue Lagoon, piscina con cascada, almuerzo dominicano y recogida en tu hotel. Desde US$99.',
 intro='Recorre a caballo los senderos de Bávaro Adventure Park y luego descansa en la piscina con cascada.',fotos=['caballos-pareja','caballo-dinosaurio','caballos-sendero'],
 paso=('El paseo a caballo','Con el casco puesto, sigues al guía por senderos rodeados de naturaleza dentro del parque.','caballo-dinosaurio'),
 mas=('¿Qué ropa conviene para montar a caballo?','Ropa ligera y cómoda y calzado deportivo cerrado. No se permiten chanclas durante el paseo.')),
'sacred-river-punta-cana':dict(a='s',titulo='Sacred River en Punta Cana y Jungle River · Bávaro',h1='Sacred River y Jungle River en Punta Cana',desc='Sacred River en Punta Cana: nada entre paredes de roca, flota por el Jungle River y báñate en el cenote Blue Lagoon. Almuerzo y recogida. Desde US$99.',
 intro='Un día de agua en Bávaro Adventure Park: el Sacred River entre paredes de roca, el Jungle River en flotador y el cenote Blue Lagoon.',fotos=['sacred-river-canon','sacred-river-rostro','sacred-river-cueva','sacred-river-pared','jungle-river-cascada','jungle-river'],
 paso=('Sacred River y Jungle River','Avanzas por el Sacred River entre paredes de roca y vegetación. Después te dejas llevar en flotador por el Jungle River, entre cortinas de agua y una caverna.','jungle-river'),
 mas=('¿Pueden ir niños al Sacred River?','Sí, acompañados de un adulto durante las actividades. La estatura mínima de 1.30 m es para buggy, Polaris, zip line y caballo.')),
'polaris-de-noche-punta-cana':dict(a='pn',titulo='Polaris de noche en Punta Cana con cena y barra libre',h1='Polaris de noche en Punta Cana',desc='Polaris de noche en Punta Cana: recorrido por la selva, sorpresa en el cenote, cócteles, cena de mar y tierra y barra libre. De martes a sábado, US$179.',
 intro='Recorre la selva en Polaris cuando cae el sol y quédate a la fiesta: cócteles junto a la cascada, cena de mar y tierra y barra libre.',fotos=['noche-polaris','noche-bano','noche-cena','noche-plato','noche-piscina'],
 paso=('Polaris por la selva de noche','Conduces por la selva con las luces encendidas. En cada vehículo caben hasta 4 personas.','noche-polaris'),
 mas=('¿Se puede combinar con otra actividad?','No. Es una experiencia de noche completa, con su propio horario, cena y barra libre.')),
'sacred-river-de-noche-punta-cana':dict(a='sn',titulo='Sacred River de noche en Punta Cana con cena incluida',h1='Sacred River de noche en Punta Cana',desc='Sacred River de noche en Punta Cana: río subterráneo con antorchas, sorpresa en el cenote, cena de mar y tierra y barra libre. De martes a sábado, US$179.',
 intro='El río subterráneo a la luz de las antorchas, una sorpresa en el cenote Blue Lagoon, cena de mar y tierra y barra libre.',fotos=['noche-sacred-river','noche-pareja','noche-antorcha','noche-cueva','noche-entrada','noche-bano','noche-cena','noche-plato'],
 paso=('El Sacred River de noche','Te deslizas por el río subterráneo iluminado con antorchas, con chaleco salvavidas.','noche-pareja'),
 mas=('¿Desde qué edad se puede ir?','Desde los 3 años. Los niños de 3 a 12 años van siempre acompañados por un adulto.')),
'bavaro-adventure-park-punta-cana':dict(a='bzcs',titulo='Bávaro Adventure Park en Punta Cana · Full Access y precios',h1='Bávaro Adventure Park en Punta Cana',desc='Reserva Bávaro Adventure Park en Punta Cana con Full Access: buggy o Polaris, zip line, paseo a caballo y Sacred River en un día. Recogida y almuerzo, US$169.',
 intro='Todo el parque en un solo día con Full Access: buggy o Polaris, zip line, paseo a caballo, Sacred River y Jungle River. Reserva con Beditours y te recogemos en tu hotel.',fotos=['cenote-aereo','buggy-lodo','polaris-lodo','zipline-splash','caballos-pareja','sacred-river-canon','jungle-river-cascada','zipline-puente','caballo-dinosaurio','sacred-river-rostro','piscina-cascada','pueblo-tienda','laberinto'],
 paso=('El recorrido en buggy o Polaris','Conduces por la ruta privada entre la selva y por la pista todoterreno. En cada vehículo caben hasta 4 personas.','buggy-lodo'),
 mas=('¿Qué es el Full Access?','Es el paquete más completo del parque. En un mismo día haces buggy o Polaris, zip line, paseo a caballo, y Sacred River con Jungle River. También incluye el cenote Blue Lagoon, la piscina con cascada, el pueblo dominicano, el laberinto y el almuerzo.')),
'catamaran-privado-punta-cana':dict(a='mr',titulo='Catamarán privado en Punta Cana para grupos con snorkel',h1='Catamarán privado en Punta Cana',desc='Catamarán privado en Punta Cana para grupos de 15 a 70 personas: snorkel, playa semivirgen, barra libre, animación y transporte. Desde US$89 por persona.',
 intro='Un catamarán solo para tu grupo por la costa de Punta Cana, con snorkel, parada en una playa semivirgen y barra libre.',fotos=['catamaran-grupo','catamaran'],
 paso=('Navegación por la costa','Zarpas con tu grupo por la costa de Punta Cana, con música y animación a bordo.','catamaran'),
 mas=('¿Puedo reservar el catamarán para una pareja?','El catamarán privado es para grupos de 15 personas o más. Si son menos, puedes combinar el catamarán con buggy, Polaris o zip line en su página.'))}
base=re.sub(r'<!-- bt-i18n-(head|nav):start -->[\s\S]*?<!-- bt-i18n-\1:end -->','',SIN((R/'jet-ski-punta-cana.html').read_text()))
usd=lambda n:f'US${n}'
def img(n,extra=''):
 w,h=S[n];return f'<img src="assets/parque/{n}.webp" alt="{e(FOTO[n][0])}" width="{w}" height="{h}" loading="lazy" decoding="async"{extra}>'
def fig(n):return f'<figure><a href="assets/parque/{n}.webp" target="_blank" rel="noopener" aria-label="Ver foto completa: {e(FOTO[n][0])}">{img(n)}</a><figcaption>{FOTO[n][0]}</figcaption></figure>'
def opcion(c,titulo,texto,desde,on=False):
 n,u,solo,t=PAQUETES[c];extra=f'<small>+{usd(u-desde)}</small>' if u>desde else ''
 return f'<label class="bf-opt pq-op"><input type="radio" name="paquete" value="{c}" data-name="{e(n)}" data-usd="{u}" data-solo="{solo}" data-turnos="{t}"{" checked" if on else ""}><span class="pq-txt"><strong>{titulo}</strong><small>{texto}</small></span><span class="pq-usd"><b>{usd(u)}</b>{extra}</span></label>'
NOM={'b':'Buggy VIP','p':'Polaris VIP','z':'Zip Line','c':'Paseo a caballo','s':'Sacred River y Jungle River'}
SOLA={'b':'Solo Buggy VIP','p':'Solo Polaris VIP','z':'Solo Zip Line','c':'Solo Paseo a caballo','s':'Solo Sacred River y Jungle River'}
def par(a,b):return ''.join(sorted(a+b,key='bpzcs'.index))
FULL=(('b','Buggy, zip line, paseo a caballo, Sacred River y Jungle River. Desde 6.5 horas; primer o segundo turno.'),('p','Polaris, zip line, paseo a caballo, Sacred River y Jungle River. Desde 6.5 horas; primer o segundo turno.'))
def paquetes(a):
 u=PAQUETES[a][1]
 if a=='bzcs':
  return ''.join(opcion(v+'zcs',PAQUETES[v+'zcs'][0],t,u,v=='b') for v,t in FULL)
 if a=='mr':return opcion('mr','Regular','3 horas de navegación, barra libre de bebidas nacionales, nachos y salsas.',u,True)+opcion('mp','Premium','4 horas de navegación, barra libre premium, aperitivos premium, foto de grupo y brindis con vino espumoso.',u)
 if a in('pn','sn'):return opcion(a,PAQUETES[a][0],'Traslado, cena de mar y tierra y barra libre incluidos.',u,True)
 h=opcion(a,SOLA[a],QUE[a],u,True)+'<h4 class="pq-h">Agrega una actividad</h4>'
 h+=''.join(opcion(par(a,x),'+ '+NOM[x],QUE[x],u) for x in 'bpzcs' if x!=a and {a,x}!={'b','p'})
 h+='<h4 class="pq-h">Hazlo todo con Full Access</h4>'
 for v,t in FULL:
  if a in 'bp' and v!=a:continue
  h+=opcion(v+'zcs',PAQUETES[v+'zcs'][0],t,u)
 m={'b':('bm','+ Catamarán'),'p':('pm','+ Catamarán'),'z':('zsm','+ Sacred River, Jungle River y catamarán'),'s':('zsm','+ Zip Line y catamarán')}.get(a)
 if m:h+='<h4 class="pq-h">Parque y mar</h4>'+opcion(m[0],m[1],MAR,u)
 return h
CAL='<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 15h2m4 0h2"/></svg>'
REL='<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
VISTA=[('b','buggy-lodo','Buggy VIP'),('p','polaris-lodo','Polaris VIP'),('z','zipline-splash','Zip Line'),('c','caballos-pareja','Paseo a caballo'),('s','sacred-river-canon','Sacred River'),('s','jungle-river','Jungle River'),('m','catamaran','Catamarán')]
ABONO='Al reservar pagas un anticipo del 40 % con tarjeta o PayPal y tu fecha queda confirmada. El 60 % restante lo pagas con tarjeta, con PayPal o en efectivo, justo antes de embarcar.'
lista=lambda t,xs,id='':f'<section class="jet-list"{id}><h2>{t}</h2><ul>'+''.join(f'<li>{x}</li>' for x in xs)+'</ul></section>'
def paso(i,t,x,f=None):return f'<li><span class="buggy-step-number" aria-hidden="true">{i}</span><div class="buggy-step"><div><h3>{t}</h3><p>{x}</p></div>{img(f) if f else ""}</div></li>'
CSS='''<style>.pq-op{align-items:flex-start!important}.pq-txt{display:flex;flex-direction:column;gap:3px;min-width:0}.pq-txt strong{font-size:16px}.pq-usd{display:flex;flex-direction:column;align-items:flex-end;flex:none;white-space:nowrap}.pq-usd b{font-size:17px;color:#075c57}.pq-h{margin:16px 0 0;font-size:15px;line-height:1.3;letter-spacing:0;color:#486765}#paquetes{display:grid;gap:10px}.pq-n{display:flex;align-items:center;gap:14px}.pq-solo{margin-top:14px}#saona .pq-q{margin:0 0 10px;font-size:15px;font-weight:650}.pq-yn{display:grid;grid-template-columns:1fr 1fr;gap:10px}#saona .pq-yn .bf-opt{justify-content:center}.pq-solo .pq-cuantas{margin:14px 0 0;font-size:15px;font-weight:650}.pq-cuantas[hidden]{display:none!important}.jet-grid img{aspect-ratio:4/3}.jet-grid figure{flex-basis:min(78%,340px)}.page .buggy-step img{aspect-ratio:4/3}.pq-faq h3{font-size:18px;margin:16px 0 4px}.pq-faq p{margin:0 0 10px}.pq-full:before{display:none}.page .pq-full li{display:block}.pq-strip{display:flex;gap:10px;overflow-x:auto;padding:0 0 8px;margin-top:8px;scrollbar-width:thin}.pq-strip figure{flex:0 0 min(62%,220px);margin:0}.pq-strip img{display:block;width:100%;height:auto;aspect-ratio:3/2;object-fit:cover;border-radius:12px}.pq-strip figcaption{font-size:14px;color:#486765;margin-top:4px}.bf-turno label[hidden]{display:none!important}</style>'''
def todo(enlace='<a href="#precios">Ver precios y reservar</a>',full=False):
 b=f'<section class="buggy-itinerary" aria-labelledby="full-title"><div class="buggy-section-heading"><h2 id="full-title">Full Access: todo lo que haces en un día</h2>{enlace}</div><p class="buggy-duration">{'Eliges buggy o Polaris, y las otras tres actividades van incluidas.' if full else 'Eliges buggy o Polaris, y las otras tres actividades van incluidas. También puedes combinar solo dos.'}</p><ul class="buggy-itinerary-list pq-full">'
 for k,g in (('buggy-vip-punta-cana','buggy-lodo'),('polaris-punta-cana','polaris-agua'),('zip-line-punta-cana','zipline-splash'),('paseo-a-caballo-punta-cana','caballos-pareja'),('sacred-river-punta-cana','sacred-river-canon')):
  b+=f'<li><div class="buggy-step"><div><h3><a href="/{k}">{NOM[P[k]["a"]]}</a></h3><p>{P[k]["paso"][1]}</p></div>{img(g)}</div></li>'
 return b+'</ul></section>'
def pagina(slug,p):
 a=p['a'];n,u,solo,t=PAQUETES[a];night=t==4;mar=a=='mr';full=a=='bzcs';veh=a in('b','p','pn','bzcs');url='https://beditours.com/'+slug;cover=p['fotos'][0]
 s=base
 head=s[:s.index('</head>')]
 head=re.sub(r'<title>.*?</title>',f'<title>{p["titulo"]} | Beditours</title>',head,count=1)
 head=head.replace(re.search(r'name="description" content="([^"]+)"',head)[1],p['desc']).replace(re.search(r'property="og:title" content="([^"]+)"',head)[1],p['titulo']+' | Beditours')
 head=re.sub(r'<script type="application/ld\+json">.*?</script>','@@LD@@',head,flags=re.S).replace('jet-ski-punta-cana',slug)
 usados=[c for c in PAQUETES if f'value="{c}"' in paquetes(a)];org={'@id':'https://beditours.com/#organization'};foto=f'https://beditours.com/assets/parque/{cover}.webp'
 g=[{'@type':'TravelAgency','@id':'https://beditours.com/#organization','name':'Beditours','alternateName':'Beditours','url':'https://beditours.com/','areaServed':{'@type':'Country','name':'República Dominicana'}},
  {'@type':'WebSite','@id':'https://beditours.com/#website','url':'https://beditours.com/','name':'Beditours','inLanguage':'es-DO','publisher':org},
  {'@type':'WebPage','@id':url+'#webpage','name':p['titulo']+' | Beditours','description':p['desc'],'url':url,'isPartOf':{'@id':'https://beditours.com/#website'},'inLanguage':'es-DO','primaryImageOfPage':{'@type':'ImageObject','url':foto}},
  {'@type':'TouristTrip','name':p['h1'],'description':p['desc'],'url':url,'provider':org,'image':foto,'offers':[{'@type':'Offer','name':PAQUETES[c][0],'price':PAQUETES[c][1],'priceCurrency':'USD','url':url} for c in usados]},
  {'@type':'Product','@id':url+'#product','name':p['h1'],'description':p['desc'],'image':foto,'url':url,'brand':{'@type':'Brand','name':'Beditours'},'offers':{'@type':'AggregateOffer','lowPrice':min(PAQUETES[c][1] for c in usados),'highPrice':max(PAQUETES[c][1] for c in usados),'offerCount':len(usados),'priceCurrency':'USD','url':url}}]
 head=head.replace('@@LD@@','<script type="application/ld+json">'+json.dumps({'@context':'https://schema.org','@graph':g},ensure_ascii=False,separators=(',',':'))+'</script>').replace('/hotel-autocomplete.js?v=2','/hotel-autocomplete.js?v=3')+CSS+'</head>'
 fotos=p['fotos']+([] if night or mar or full else [f for f in('cenote-blue-lagoon','piscina-cascada','pueblo-casa','laberinto') if f not in p['fotos']])+([] if night or mar or full or a=='c' else ['catamaran','catamaran-grupo'])
 fotos=[f for f in fotos if f in FOTO]
 dias='De martes a sábado' if night else 'Todos los días';dur='Duración: 3.5 horas de actividad' if night else 'Duración: 3 o 4 horas de navegación' if mar else 'Duración: Full Access desde 6.5 horas' if full else 'Duración: desde 3.5 horas; combos desde 4.5 horas'
 b=s[s.index('<body>'):s.index('<main')]+'<main class="page">'
 w,h=S[cover]
 b+=f'<figure style="margin:0;background:#edf5f2;border-radius:20px;overflow:hidden"><img src="assets/parque/{cover}.webp" alt="{e(FOTO[cover][0])}" width="{w}" height="{h}" loading="eager" decoding="async" style="width:100%;height:auto;display:block" fetchpriority="high"></figure><h1 style="font-size:clamp(32px,6vw,52px)">{p["h1"]}</h1><p>{p["intro"]}</p>'
 b+='<nav class="buggy-nav" aria-label="Navegación de la excursión"><a class="buggy-jump" href="#precios">Ver precios y reservar</a><a class="buggy-jump secondary" href="#itinerario">Ver itinerario</a></nav>'
 b+='<section aria-labelledby="jet-gallery-title"><h2 id="jet-gallery-title">Galería de la experiencia</h2><p class="tour-gallery-hint">Desliza para ver más fotografías.</p><div class="jet-grid" tabindex="0" aria-label="Galería horizontal">'+''.join(map(fig,fotos))+'</div></section>'
 if full:b+=todo(full=True)
 b+=f'<div class="tour-lead"><span>Desde</span><strong>{usd(u)}</strong><span>/ persona</span></div>'
 b+=f'<section id="precios"><div id="saona" class="bf"><h2>{"Precio por persona" if night or mar or full else "Precios y combos"}</h2><div class="sal-info">{CAL}<div><strong>{dias}</strong></div></div><div class="sal-info">{REL}<div><strong>{dur}</strong></div></div>'
 b+='<div class="bf-card"><h3 class="bf-step"><b>1.</b> ¿Cuántas personas van?</h3><div class="pq-n"><div class="quantity-control"><button type="button" class="qty-btn" data-delta="-1" aria-label="Quitar una persona">−</button><span class="qty-value" id="pq-people" data-min="@@MIN@@" data-max="@@MAX@@" aria-live="polite">2</span><button type="button" class="qty-btn" data-delta="1" aria-label="Agregar una persona">+</button></div></div></div>'
 b=b.replace('@@MIN@@','15' if mar else '1').replace('@@MAX@@','70' if mar else '50')
 if mar:b=b[:-6]+'<p class="bf-hint">Mínimo 15 personas y máximo 70.</p></div>'
 b+=f'<div class="bf-card"><h3 class="bf-step"><b>2.</b> {"Tu experiencia" if night else "Elige tu catamarán" if mar else "Elige tu paquete" if full else "Arma tu combo"}</h3>'+('' if night or mar else '<p class="bf-hint" style="margin:0 0 12px">'+('El precio es por persona.' if full else 'El precio es por persona. Al lado ves cuánto se suma por cada combo.')+'</p>')+f'<div id="paquetes" role="radiogroup" aria-label="{"Tu experiencia" if night else "Elige tu catamarán" if mar else "Elige tu paquete" if full else "Arma tu combo"}">{paquetes(a)}</div>'
 if not night and not mar:b+='<div id="pq-fotos" hidden><h4 class="pq-h">Lo que haces con este paquete</h4><div class="pq-strip">'+''.join(f'<figure data-act="{x}">{img(y)}<figcaption>{z}</figcaption></figure>' for x,y,z in VISTA)+'</div></div>'
 b+='<div class="pq-solo" id="pq-solo" hidden><div id="pq-ask" role="radiogroup" aria-labelledby="pq-ask-t"><p class="pq-q" id="pq-ask-t">¿Alguien en el grupo quiere manejar su propia unidad solo?</p><div class="pq-yn"><label class="bf-opt"><input type="radio" name="pq-own" value="no" checked><span>No</span></label><label class="bf-opt"><input type="radio" name="pq-own" value="si"><span>Sí</span></label></div></div><label class="pq-cuantas" id="pq-many" hidden>¿Cuántas personas quieren manejar solas?<select id="pq-alone"></select></label><p class="bf-note" id="pq-left" role="status" hidden></p><p class="bf-hint" id="pq-alone-note" aria-live="polite"></p></div></div>'
 b+='<div class="bf-total"><output id="total" aria-live="polite"></output><p id="units"></p><button id="bt-start" type="button" hidden>Reservar ahora</button><p id="bf-need" role="status" aria-live="polite"></p></div></div></section>\n'
 # Panel de reserva: el del jet ski, con hotel, fecha, turno, datos y pago en línea.
 f=s[s.index('<section class="bt-panel bf"'):s.index('<section class="jet-list"><h2>La excursión incluye')]
 f=f.replace('data-tour="jet-ski-punta-cana"',f'data-tour="adventure-park{"-noche" if night else "-privado" if mar else ""}" data-hoteles="/assets/parque/hoteles.json?v=2"').replace('jet-ski-punta-cana',slug)
 f=re.sub(r'(data-salidas=")[^"]+',lambda m:m[1]+('adventure-park-noche' if night else 'adventure-park'),f)
 i=f.index('<div class="bf-card"><h3 class="bf-step"><b>4.</b>');j=f.index('<div class="bf-card"><h3 class="bf-step"><b>5.</b>')
 turno=lambda v,t,r:f'<label class="bf-opt"><input type="radio" name="turno" value="{v}" required><span class="turno-txt"><strong>{t}</strong><span data-hora="{v}">{r}</span></span></label>'
 T=[('4','Experiencia de noche','Recogida 5:30 PM')] if night else [('1','Por la mañana','Recogida 7:00 – 8:25 AM')] if mar else [('1','Primer turno','Recogida 7:00 – 8:25 AM'),('2','Segundo turno','Recogida 10:00 – 11:25 AM'),('3','Tercer turno','Recogida 12:00 – 1:25 PM')]
 f=f[:i]+'<div class="bf-card"><h3 class="bf-step"><b>5.</b> ¿Qué turno prefieres?</h3><fieldset class="bf-turno" id="turnos" aria-label="¿Qué turno prefieres?">'+''.join(turno(*x) for x in T)+'<p class="bf-hint" id="pq-turno" role="status"></p><p class="bf-note bf-later" id="pq-recogida" role="status">Te confirmamos la hora de recogida por WhatsApp.</p></fieldset></div>'+f[j:]
 f=f.replace('<b>6.</b> ¿Cómo quieres pagar si hay disponibilidad?','<b>7.</b> ¿Cómo quieres pagar?').replace('<b>5.</b> Tus datos','<b>6.</b> Tus datos').replace('<b>3.</b> ¿Qué día','<b>4.</b> ¿Qué día').replace('<b>2.</b> ¿Dónde','<b>3.</b> ¿Dónde')
 f=f.replace('Te enviamos el enlace de pago cuando aceptemos tu reserva.','Paga con tu tarjeta de crédito o débito sin iniciar sesión en PayPal.',1).replace('Te enviamos el enlace de pago cuando aceptemos tu reserva.','Paga el total en línea con tu cuenta PayPal.',1)
 f=re.sub(r'<p class="bf-note bf-pay bf-pay-(cash|link)".*?</p>','',f);f=re.sub(r'<label class="jet-policy">.*?</label>','',f,flags=re.S)
 f=f.replace('>Solicitar disponibilidad<','>Confirmar reserva<').replace('Solicitud enviada','Reserva registrada').replace('Guarda este código. Te avisaremos cuando comprobemos la disponibilidad.','Guarda este código para dar seguimiento a tu reserva.')
 f=re.sub(r'<div[^>]*id="jet-zone".*?</div>','<p class="bf-note" id="pq-zona" role="status" hidden></p>',f,count=1,flags=re.S)
 f=re.sub(r'<small id="sal-help" class="sal-help">.*?</small>',f'<small id="sal-help" class="sal-help">{dias}</small>',f)
 if mar:
  f=re.sub(r'<fieldset class="bt-payment">.*?</fieldset>',f'<p class="bf-note">{ABONO}</p>',f,count=1,flags=re.S).replace('¿Cómo quieres pagar?','Pago')
  f=re.sub(r'<a id="bt-pay-online".*?</a>','<a id="bt-track" class="bt-pay-link" hidden>Pagar el anticipo</a>',f,count=1,flags=re.S).replace('<h3>Reserva registrada</h3>','<h3 id="bt-receipt-title">Falta pagar el anticipo</h3>')
  pol=re.search(r'<p class="bt-policy".*?</label>',SIN((R/'lancha-privada.html').read_text()),re.S)[0]
  f=re.sub(r'<p class="bt-policy".*?</p>(<p class="bt-foto".*?</p>)?',lambda m:pol,f,count=1,flags=re.S)
 b+=f
 if night:
  b+=lista('La excursión incluye',['Transporte de ida y vuelta desde tu hotel','Equipo y charla de seguridad',PAQUETES[a][0],'Sorpresa en el cenote Blue Lagoon','Hora de cócteles junto a la piscina con cascada','Cena de mar y tierra de tres tiempos','Barra libre y selección de vino tinto y blanco','Fiesta en la selva'])
 elif mar:
  b+=lista('La excursión incluye',['Transporte de ida y vuelta desde tu hotel','Catamarán privado para tu grupo','Equipo y charla de seguridad','Equipo de snorkel','Visita a una playa semivirgen','Animación a bordo','Regular: 3 horas de navegación, barra libre de bebidas nacionales, nachos y salsas','Premium: 4 horas de navegación y barra libre con vino espumoso, whisky, ginebra, vodka, tequila, ron y refrescos','Premium: aperitivos premium, foto de grupo de bienvenida y brindis con vino espumoso'])
 else:
  b+=lista('La excursión incluye',['Transporte de ida y vuelta desde tu hotel','Equipo y charla de seguridad',*(['Buggy o Polaris','Zip Line','Paseo a caballo','Sacred River y Jungle River'] if full else ['Las actividades del paquete que elijas']),'Cenote Blue Lagoon','Piscina con cascada','Laberinto','Pueblo dominicano con degustación de café, chocolate, tabaco y mamajuana','Almuerzo típico dominicano, sin bebidas'])
 b+=lista('No incluye',(['Fotografías, propinas y recuerdos'] if night or mar else ['Bebidas en el almuerzo','Fotografías, propinas y recuerdos'])+['Casilleros: pequeño US$7 y grande US$10','Consumos y actividades adicionales'])
 b+=lista('Qué llevar',['Tu código de reserva','Ropa ligera y cómoda','Calzado para el agua' if mar else 'Calzado deportivo cerrado','Traje de baño y toalla','Protector solar' if not night else 'Una muda de ropa seca','Efectivo o tarjeta para fotografías, propinas y casilleros']+(['Licencia de conducir, si vas a manejar'] if veh or a in 'zcs' else []))
 if not mar:b+=lista('Qué no llevar a la actividad',['Teléfonos celulares y cámaras','Sombreros y gorras','Chanclas','Bolsos y carteras'])
 if not mar:b+='<p class="bf-hint" style="margin:-6px 0 18px">Durante las actividades todo eso se guarda en un casillero, por seguridad.</p>'
 est='Estatura mínima para buggy, Polaris, zip line y caballo: 1.30 m (4.26 pies).';cond='Para conducir hay que tener al menos 18 años y licencia de conducir.'
 if a=='pn':C=['Estatura mínima: 1.30 m (4.26 pies).',cond]
 elif a=='sn':C=['No pueden participar menores de 3 años.','Los niños de 3 a 12 años van acompañados por un adulto.']
 elif mar:C=['Mínimo 15 personas y máximo 70 por reserva.','Sale solo por la mañana.','No se recomienda para personas con movilidad reducida.']
 else:C=[est,'Peso máximo: 127 kg (280 lb) por persona.' if a in('z','c') else 'Peso máximo en zip line y paseo a caballo: 127 kg (280 lb) por persona.',cond,'Los niños van acompañados por un adulto.']
 if solo or a in 'zcs':C.append('El precio normal es compartiendo el buggy o el Polaris entre 2, 3 o 4 personas. Si alguien quiere manejar un buggy solo, esa persona paga US$30 más; si quiere manejar un Polaris solo, paga US$50 más.' if a!='pn' else 'El precio normal es compartiendo el Polaris entre 2, 3 o 4 personas. Si alguien quiere manejar un Polaris solo, esa persona paga US$50 más.')
 if not night:C+=['Desde Bayahibe se suman US$100 y desde Miches US$180 por cada grupo de hasta 10 personas, solo en el primer turno.']
 b+=lista('Condiciones y restricciones',C)
 t1,x1,f1=p['paso']
 if not night and not mar and not full:b+=todo('<a href="/bavaro-adventure-park-punta-cana">Ver Bávaro Adventure Park</a>')
 pasos=[('Recogida en el hotel','Te recogemos en tu hotel por la mañana y vamos al catamarán.' if mar else 'Te recogemos en tu hotel y vamos a Bávaro Adventure Park.',None),('Llegada y charla de seguridad','El equipo te entrega el material y te explica las normas antes de empezar.',None),(t1,x1,f1)]
 if full:pasos+=[P[k]['paso'] for k in('zip-line-punta-cana','paseo-a-caballo-punta-cana','sacred-river-punta-cana')]
 if night:pasos+=[('Sorpresa en el cenote Blue Lagoon','Una experiencia especial en el cenote, ya de noche.',None),('Cócteles junto a la cascada','Hora de cócteles en la piscina con cascada iluminada.','noche-bano'),('Cena y fiesta en la selva','Cena de mar y tierra de tres tiempos, barra libre y fiesta en la selva.','noche-plato')]
 elif mar:pasos+=[('Snorkel en aguas cristalinas','Bajas al agua con el equipo de snorkel para ver la vida marina.',None),('Playa semivirgen','Una parada para bañarte y descansar en la playa.',None),('Música y barra libre a bordo','El regreso es con música, animación y barra libre.','catamaran-grupo')]
 else:pasos+=[('Baño en el cenote Blue Lagoon','Tiempo para nadar y refrescarte en el cenote, rodeado de vegetación.','cenote-blue-lagoon'),('Pueblo dominicano y laberinto','Prueba café, chocolate, tabaco y mamajuana, y busca la salida del laberinto.','pueblo-tienda'),('Almuerzo y piscina con cascada','Almuerzo típico dominicano y descanso en la piscina con cascada.','piscina-cascada')]
 pasos.append(('Vuelta a tu hotel','Te llevamos de regreso a tu hotel.',None))
 b+='<section class="buggy-itinerary" id="itinerario" aria-labelledby="itinerary-title"><div class="buggy-section-heading"><h2 id="itinerary-title">Itinerario de la excursión</h2><a href="#precios">Ver precios</a></div>'
 b+='<p class="buggy-duration">'+('Recogida a las 5:30 PM. La experiencia es de 6:30 a 10:00 PM.' if night else 'Sale por la mañana: 3 horas de navegación el regular y 4 horas el premium.' if mar else 'Primer o segundo turno. El orden de las actividades puede cambiar.' if full else 'Tres turnos diarios. Con un combo se añaden las otras actividades que elijas. El orden puede cambiar según el turno.')+'</p>'
 b+='<ol class="buggy-itinerary-list">'+''.join(paso(i+1,*x) for i,x in enumerate(pasos))+'</ol></section>'
 q=[p['mas']]
 if not night and not mar and not full:q+=[('¿Qué actividades se pueden combinar?','Puedes unir zip line, paseo a caballo, y Sacred River y Jungle River entre sí, o cualquiera de ellas con buggy o Polaris. Con el Full Access haces las cuatro el mismo día.')]
 if full:q+=[('¿Qué más se puede hacer en el parque?','También puedes venir de noche o reservar un catamarán para tu grupo: <a href="/polaris-de-noche-punta-cana">Polaris de noche</a>, <a href="/sacred-river-de-noche-punta-cana">Sacred River de noche</a> y <a href="/catamaran-privado-punta-cana">Catamarán privado</a>.')]
 if mar:q+=[('¿Cuántas personas caben en el catamarán privado?', 'De 15 a 70 personas por reserva. El catamarán va solo con tu grupo.'), ('¿Cuánto dura el paseo y qué cambia con el Premium?', 'El Regular navega 3 horas, con barra libre de bebidas nacionales, nachos y salsas. El Premium navega 4 horas y mejora la barra libre y los aperitivos; también lleva foto de grupo y brindis con vino espumoso. Los dos salen por la mañana.'), ('¿El equipo de snorkel está incluido?', 'Sí, en el Regular y en el Premium. Antes de empezar te entregan el material y te explican las normas de seguridad.'), ('¿Qué llevo al catamarán?', 'Traje de baño, toalla, protector solar, ropa ligera y calzado para el agua. Lleva también efectivo o tarjeta para fotografías, propinas y casilleros.')]
 q+=[('¿Dónde se hace la actividad?','El catamarán navega por la costa de Punta Cana. El transporte de ida y vuelta desde los hoteles de Punta Cana está incluido. Desde Bayahíbe y Miches se suma aparte.' if mar else 'En Bávaro Adventure Park, en Bávaro, Punta Cana. El transporte de ida y vuelta desde los hoteles de Punta Cana está incluido.'+('' if night else ' Desde Bayahíbe y Miches se suma aparte.')+''),('¿Cuándo se paga?',ABONO+' Si cancelas, el anticipo no se devuelve, porque se usa para apartar la fecha.' if mar else 'Con tarjeta o PayPal pagas el total en línea al reservar, y te devolvemos el dinero si avisas al menos 24 horas antes de la excursión. En efectivo pagas el mismo día, al momento de la recogida.')]
 b+='<section class="jet-list pq-faq"><h2>Preguntas frecuentes</h2>'+''.join(f'<h3>{x}</h3><p>{y}</p>' for x,y in q)+'</section>'
 tail=s[s.index('<section class="bt-reviews"'):]
 tail=re.sub(r'<strong>US\$190</strong><span>por jet ski</span>',f'<strong>{usd(u)}</strong><span>por persona</span>',tail)
 tail=re.sub(r'</footer><script>.*?</script>','</footer><script src="/parque.js?v=5"></script>',tail,count=1,flags=re.S)
 tail=tail.replace('/salidas.js?v=10','/salidas.js?v=11').replace('/reservar.js?v=29','/reservar.js?v=30')
 from urllib.parse import quote
 tail=re.sub(r'text=Hola[^"]+',lambda m:'text='+quote('Hola, Beditours. Me gustaría saber más sobre: '+p['h1']+'.'),tail,count=1)
 (R/(slug+'.html')).write_text(head+b+tail)
if __name__=='__main__':
 for k,v in P.items():pagina(k,v)
 print(len(P),'páginas')
