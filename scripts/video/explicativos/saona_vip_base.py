"""Isla Saona VIP: guion común de las tres salidas. Datos: la ficha de cada salida y .devcore/PREGUNTAS_GUIA.md. Sin precios.
No se dice qué tipo de barco es, ni idiomas, ni hora de regreso: la ficha VIP no lo publica."""
IDIOMA='es';DIBUJOS='vip';U={}
A='assets/saona/';O=A+'originales/';W='assets/saona-vip/1430'
DICHO=(('snorkel','esnórkel'),('VIP','vip'),('100 %','cien por ciento'),('Beditours.com','Beditours punto com'))
def F(t,*im):
 v=t
 for a,b in DICHO[:3]:v=v.replace(a,b)
 return (t,list(im),*([v] if v!=t else []))
def E(k,t,c,r,*p,n=0,l=None):
 d=dict(k=k,t=t,c=c,r=r,p=list(p))
 if n:d['n']=n
 if l:d['l']=l
 return d
def f(x):return W+x+'.webp'
S={
'punta-cana':dict(de='Punta Cana',q="¿Quieres conocer cuatro playas de Isla Saona en un solo día?",
 ini=[E('hotel','Te recogemos en tu hotel','Transporte ida y vuelta',0,F("Primero, te recogemos en tu hotel de Punta Cana. La hora exacta depende de tu hotel, y te la decimos después de reservar.",'d:hotel'),n=1),
  E('camino','Rumbo a Bayahíbe','1 hora aprox. por carretera',1,F("De ahí vamos por carretera hasta Bayahíbe. Es alrededor de una hora.",'m:van:PC:BY'),F("El transporte de ida y vuelta está incluido, así que tú solo disfruta del camino.",'d:camino'),n=2)],
 fin=F("Y de ahí te llevamos a tu hotel: alrededor de una hora más.",'m:van:BY:PC'),ft='De vuelta a tu hotel',muelle='Bayahíbe',extra=[]),
'bayahibe':dict(de='Bayahíbe',q="¿Estás en Bayahíbe, y quieres conocer cuatro playas de Isla Saona en un solo día?",
 ini=[E('hotel','Un taxi te recoge en tu hotel','En Bayahíbe',0,F("Primero, un taxi te recoge en tu hotel de Bayahíbe. La hora exacta te la decimos después de reservar.",'d:hotel'),n=1),
  E('camino','Directo al muelle','10 minutos aprox.',1,F("El taxi te lleva directo al muelle. Son unos diez minutos.",'t:HT:MU'),F("El taxi es de ida y vuelta, y se suma al total de tu reserva. Si prefieres llegar al muelle por tu cuenta, no lo pagas.",'d:camino'),n=2)],
 fin=F("Y el taxi te lleva de vuelta a tu hotel: unos diez minutos más.",'t:MU:HT'),ft='De vuelta a tu hotel',muelle='Muelle',extra=[]),
'santo-domingo':dict(de='Santo Domingo',q="¿Estás en Santo Domingo, y quieres conocer cuatro playas de Isla Saona en un solo día?",
 ini=[E('hotel','Te recogemos en Santo Domingo','En tu hotel o dirección',0,F("Primero, te recogemos en tu hotel, o en tu dirección, en Santo Domingo. La hora exacta te la decimos después de reservar.",'d:hotel'),n=1),
  E('camino','Rumbo a Bayahíbe','2 horas aprox. por carretera',1,F("De ahí vamos por carretera hasta Bayahíbe. Son alrededor de dos horas.",'s:SD:BY'),F("Con recogida, el transporte de ida y vuelta está incluido, así que tú solo disfruta del camino.",'d:camino'),n=2)],
 fin=F("Y de ahí te llevamos de regreso a Santo Domingo: alrededor de dos horas más.",'s:BY:SD'),ft='De vuelta a Santo Domingo',muelle='Bayahíbe',
 extra=[E('grupo','¿Cuántas personas?','',10,F("Para recogerte en Santo Domingo, hace falta un mínimo de 6 pasajeros de pago. Los niños de 0 a 3 años no cuentan.",'l:'),F("¿Son menos de 6? Pueden ir por su cuenta hasta el muelle de Bayahíbe. Así reservas desde una sola persona.",'d:guia'),l=['Con recogida: mínimo 6','Por tu cuenta: desde 1 persona'])])}
def guion(s):
 z=S[s];taxi=s=='bayahibe'
 V=dict(vip=1,cierre='¡Te espero en Saona!',dias='Lunes, miércoles y viernes',pista=[{'santo-domingo':'S. Domingo'}.get(s,'Hotel'),z['muelle'],'Catuano','Canto','Mano Juan','El Toro','Abanico','Manglares','Piscina',z['muelle'],{'santo-domingo':'S. Domingo'}.get(s,'Hotel')])
 inc=['Paseo en embarcación','Snorkel en Catuano','Cuatro playas','Mano Juan y tortugas','Manglares','Piscina natural','Almuerzo dominicano','Bebidas ilimitadas']
 G=[E('gancho','Saona VIP: 4 playas en un día','Desde '+z['de'],0,F(z['q'],f('655')),F(f"¡Hola! Soy Bedi, la cotorra de Beditours, y te cuento paso a paso cómo es Isla Saona VIP, saliendo desde {z['de']}.",f('683'))),
 *z['ini'],
 E('embarque','¡Todos a bordo!','Salida de Bayahíbe',2,F("En Bayahíbe subimos a la embarcación, y salimos hacia Isla Saona.",'i:BY:CA'),n=3),
 E('snorkel','Snorkel en Catuano','Primera parada',2,F("La primera parada es Catuano. Aquí te metes al agua a hacer snorkel, y a explorar.",f('640'),f('641')),n=4),
 E('canto','Canto de la Playa','Primera playa',3,F("Luego seguimos hasta Canto de la Playa.",'i:CA:CP'),F("Es la primera de las cuatro playas: arena blanca, agua cristalina y palmeras.",f('656'),f('655')),n=5),
 E('mano','Mano Juan','Pueblo, almuerzo y tortugas',4,F("Después llegamos a Mano Juan, el pueblo de la isla.",'i:CP:MJ',f('659')),F("Paseas por sus calles de arena, con sus casas de colores.",f('660'),f('661')),
  F("Y visitas el santuario de las tortugas, donde te cuentan cómo las protegen.",f('662'),f('663')),n=6),
 E('comida','Almuerzo dominicano','En Mano Juan',4,F("En Mano Juan también almorzamos, comida dominicana: arroz, locrio, moro, habichuelas, pescado, pasta y tostones. Hay opciones para vegetarianos.",'l:'),l=['Arroz','Locrio','Moro','Habichuelas','Pescado','Pasta','Tostones']),
 E('bebidas','Bebidas ilimitadas','Alcohol solo para mayores de 18',4,F("Y las bebidas son ilimitadas: agua, refrescos, cervezas, mamajuana, Cuba libre, margarita y cócteles de frutas. El alcohol, solo para mayores de 18 años.",'l:'),l=['Agua y refrescos','Cervezas','Mamajuana','Cuba libre','Margarita','Cócteles de frutas']),
 E('toro','Playa El Toro','Segunda playa',5,F("De ahí seguimos a Playa El Toro, para disfrutar de la arena y bañarte en el mar.",'i:MJ:TO',f('679'),f('678')),n=7),
 E('abanico','Playa Abanico','Entre palmeras',6,F("La siguiente es Playa Abanico, llena de palmeras.",'i:TO:AB',f('685'),f('686')),n=8),
 E('manglar','Canal de Catuano','Manglares',7,F("Navegamos por el canal de Catuano, y vemos sus manglares.",'i:AB:MG',f('699'),f('700')),n=9),
 E('piscina','Piscina natural','El último baño del día',8,F("Y el último baño del día es en la piscina natural.",'i:MG:PN'),F("Es una zona de agua cristalina y poco profunda, en medio del mar.",f('801'),'v:piscina',f('802')),n=10),
 E('llegada',z['ft'],'Primero, a Bayahíbe',10,F("Por la tarde, navegamos de vuelta a Bayahíbe.",'i:PN:BY'),z['fin'],n=11),
 E('ruta','Ruta sujeta al mar','Puede variar',10,F("Ten en cuenta que el recorrido y las paradas pueden variar, según las condiciones del mar.",f('683'))),
 E('incluye','¿Qué está incluido?','El taxi se suma aparte' if taxi else '',10,F(("La excursión incluye" if taxi else "Está incluido el transporte de ida y vuelta,")+" el paseo en embarcación, el snorkel en Catuano, las cuatro playas, Mano Juan y el santuario de tortugas, los manglares, la piscina natural, el almuerzo y las bebidas.",'l:'),l=inc if taxi else ['Transporte ida y vuelta',*[q for q in inc if q!='Manglares'][:-2],'Almuerzo y bebidas']),
 *z['extra'],
 E('llevar','¿Qué debes llevar?','',10,F("Trae traje de baño, toalla, protector solar, calzado para el agua y una muda de ropa. Y algo de efectivo, por si quieres comprar un recuerdo.",'l:'),l=['Traje de baño','Toalla','Protector solar','Calzado para el agua','Muda de ropa','Algo de efectivo']),
 E('pago','¿Cómo se paga?','',10,F("¿Cómo pagas? En efectivo, el mismo día, cuando te recogemos. O en línea, con tarjeta o con PayPal, al momento de reservar.",'l:'),l=['Efectivo: el mismo día','Tarjeta: en línea, al reservar','PayPal: en línea, al reservar']),
 E('saber','¿Y si algo cambia?','',10,F("Si cambias de planes, te devolvemos tu dinero, siempre que nos avises al menos 24 horas antes.",f('686')),F("Si tenemos que cancelar por mal tiempo, cambiamos la fecha. Y si no puedes, te devolvemos el 100 % de tu dinero.",O+'costa-caribe.webp'),
  F("Y algo muy importante, si estás embarazada: con el embarazo muy avanzado, no puedes participar, por seguridad. Tu bebé y tú son lo primero.",A+'aerea.webp')),
 E('cierre','¡Te espero en Saona!','Lunes, miércoles y viernes',10,F("Salimos los lunes, los miércoles y los viernes. Reserva en Beditours.com. ¡Te espero en Saona!",'c:'))]
 return G,V
