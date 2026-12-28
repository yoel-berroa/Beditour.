"""Guiones de Isla Catalina, Santo Domingo, Samaná, buggy a Macao, jet ski y privadas. Datos: la ficha de cada salida, .devcore/PREGUNTAS_GUIA.md y DECISIONS.md.
Sin precios. Un tiempo por carretera solo se dice si está confirmado (28-dic-2026). El de Santo Domingo está por aclarar: no se dice."""
IDIOMA='es';ESCENA='parque';DIBUJOS='rutas';U={}
DICHO=(('snorkel','esnórkel'),('jet ski','yet esquí'),('Jet ski','Yet esquí'),('100 %','cien por ciento'),('buffet','bufé'),('City Tour','Citi Tur'),('Kayo','Cayo'),('ATV','a te uve'))
D=''
def F(t,*im,h=None):
 v=t
 for a,b in DICHO:v=v.replace(a,b)
 return (t,[i if ':' in i else 'assets/'+(i if '/' in i else D+'/'+i)+'.webp' for i in im],*([v] if v!=t else [])),h
def E(k,t,c,r,*f,n=0,l=None):
 d=dict(k=k,t=t,c=c,r=r,p=[a for a,_ in f],h=[h for _,h in f])
 if n:d['n']=n
 if l:d['l']=l
 return d
HOLA="¡Hola! Soy Bedi, la cotorra de Beditours, y te cuento paso a paso cómo es "
PAGO="¿Cómo pagas? En efectivo, el mismo día, cuando te recogemos. O en línea, con tarjeta o con PayPal, al momento de reservar."
def lista(k,t,c,r,texto,*l,n=0):return E(k,t,c,r,F(texto,'l:'),l=list(l),n=n)
def pago(r):return lista('pago','¿Cómo se paga?','',r,PAGO,'Efectivo: el mismo día','Tarjeta: en línea, al reservar','PayPal: en línea, al reservar')
def cambio(r,a,b,emb=None):
 f=[F("Si cambias de planes, te devolvemos tu dinero, siempre que nos avises al menos 24 horas antes.",a,h=('¿Y si cambias de planes?','Avisa 24 horas antes')),F("Si tenemos que cancelar por mal tiempo, cambiamos la fecha. Y si no puedes, te devolvemos el 100 % de tu dinero.",b,h=('¿Y si hace mal tiempo?','Otra fecha o tu dinero'))]
 if emb:f.append(F("Y algo muy importante, si estás embarazada: con el embarazo muy avanzado, no puedes participar, por seguridad. Tu bebé y tú son lo primero.",emb,h=('Si estás embarazada','Por tu seguridad')))
 return E('cambio','¿Y si algo cambia?','',r,*f)
def cierre(r,t,dias,texto):return E('cierre',t,dias,r,F(texto,'c:'))
def taxi(r,destino,propia):
 f=[F("El taxi es de ida y vuelta, y se suma al total de tu reserva."+(" Si prefieres llegar al muelle por tu cuenta, no lo pagas." if propia else ""),'d:camino',h=('Taxi de ida y vuelta','Se suma al total'))]
 return [E('hotel','Un taxi te recoge en tu hotel','En Bayahíbe',0,F("Primero, un taxi te recoge en tu hotel de Bayahíbe. La hora exacta te la decimos después de reservar.",'d:hotel'),n=1),
  E('camino','Nos vemos en Benerito','Punto de encuentro',1,F("El taxi te lleva al cruce de Benerito, donde te reúnes con nosotros. Son de 15 a 20 minutos.",'z:m:este:BY:BN:taxi'),*f,n=2)]
def hotel(de='Punta Cana'):
 return E('hotel','Te recogemos en tu hotel','Transporte ida y vuelta',0,F(f"Primero, te recogemos en tu hotel de {de}. La hora exacta depende de tu hotel, y te la decimos después de reservar.",'d:hotel'),n=1)
VARIA="Ten en cuenta que el recorrido y las paradas pueden variar, según las condiciones del mar."

def catalina(s):
 global D;D='catalina';by=s=='bayahibe';sd=s=='santo-domingo';de={'punta-cana':'Punta Cana','bayahibe':'Bayahíbe','santo-domingo':'Santo Domingo'}[s]
 q="¿Quieres hacer snorkel entre peces y corales, y después descansar en una isla del Caribe?"
 G=[E('gancho','Isla Catalina: snorkel y playa','Desde '+de,0,F(q if s=='punta-cana' else f"¿Estás en {de}, y quieres hacer snorkel y descansar en una isla del Caribe?",'snorkel-entre-peces','playa-vista-aerea'),F(HOLA+f"Isla Catalina, saliendo desde {de}.",'playa-lancha'))]
 if by:G+=taxi(1,'La Romana',True)+[E('romana','Camino a La Romana','Con nosotros',2,F("De ahí vamos juntos al puerto de La Romana. Son unos 20 minutos.",'z:m:este:BN:LR:van'),n=3)];o=1
 elif sd:G+=[E('hotel','Te recogemos en Santo Domingo','En tu hotel o dirección',0,F("Primero, te recogemos en tu hotel, o en tu dirección, en Santo Domingo. La hora exacta te la decimos después de reservar.",'d:hotel'),n=1),E('camino','Rumbo a La Romana','Transporte incluido',1,F("De ahí vamos por carretera al puerto de La Romana. Son alrededor de dos horas.",'z:m:este:SD:LR:van',h=('Rumbo a La Romana','2 horas aprox. por carretera')),F("Con recogida, el transporte de ida y vuelta está incluido.",'d:camino',h=('Rumbo a La Romana','Transporte incluido')),n=2)];o=0
 else:G+=[hotel(),E('camino','Rumbo a La Romana','Transporte incluido',1,F("De ahí vamos por carretera al puerto de La Romana. Es alrededor de una hora.",'z:m:este:PC:LR:van',h=('Rumbo a La Romana','1 hora aprox. por carretera')),F("El transporte de ida y vuelta está incluido, así que tú solo disfruta del camino.",'d:camino',h=('Rumbo a La Romana','Transporte incluido')),n=2)];o=0
 fin=6+o
 G+=[E('embarque','¡Todos a bordo!','Puerto de La Romana',2+o,F("En La Romana subimos al barco, y salimos hacia Isla Catalina.",'z:m:este:LR:AR:barco','barco-aguas-turquesas'),n=3+o),
 E('snorkel','Snorkel en los arrecifes','Antes de llegar a la playa',2+o,F("Antes de llegar a la playa, hacemos una parada para hacer snorkel en los arrecifes.",'snorkeling-clientes','snorkeling-pareja'),F("Aquí exploras los arrecifes, y ves peces tropicales y corales, en agua cristalina.",'arrecife-coral','snorkel-entre-peces',h=('Snorkel en los arrecifes','Peces y corales')),n=4+o),
 E('isla','Isla Catalina','2 horas aprox. en la isla',3+o,F("Luego llegamos a Isla Catalina, y nos quedamos alrededor de dos horas.",'z:m:este:AR:CT:barco','playa-vista-aerea'),F("Tienes tiempo libre para bañarte, descansar y disfrutar de la playa.",'playa-lancha','sombra-y-tumbonas','palmeras-orilla',h=('Tiempo libre en la playa','A tu ritmo')),n=5+o),
 E('almuerzo','Almuerzo buffet','Está incluido',4+o,F("También tienes almuerzo buffet, de comida dominicana, con opciones para vegetarianos.",'buffet-ensalada-pina','buffet-frutas-ensaladas'),n=6+o),
 E('vuelta','De vuelta a La Romana','Entre 4:00 y 4:30 p. m.',5+o,F("Después, el barco nos lleva de vuelta a La Romana. Normalmente llegamos entre las cuatro y las cuatro y media de la tarde.",'z:m:este:CT:LR:barco'),n=7+o),
 E('regreso','De vuelta a Santo Domingo' if sd else 'De vuelta a tu hotel','Hasta tu hotel' if sd else '',fin+by,*([F("Vamos por carretera al punto de encuentro, y de ahí el taxi te lleva a tu hotel.",'z:m:este:LR:BN:van'),F("Y así llegas de regreso a tu hotel de Bayahíbe.",'z:m:este:BN:BY:taxi')] if by else [F("Y de ahí te llevamos de regreso a Santo Domingo." if sd else "Y de ahí te llevamos de regreso a tu hotel.",'z:m:este:LR:%s:van'%('SD' if sd else 'PC'))]),n=8+o)]
 R=fin+by
 G+=[E('ruta','Ruta sujeta al mar','Puede variar',R,F(VARIA,'barcos-frente-a-la-playa')),
 lista('incluye','¿Qué está incluido?','El taxi se suma aparte' if by else '',R,("La excursión incluye" if by else "Está incluido el transporte de ida y vuelta,")+" el paseo en barco, la parada de snorkel, el tiempo libre en la playa y el almuerzo buffet.",*([] if by else ['Transporte ida y vuelta']),'Paseo en barco','Parada de snorkel','Tiempo libre en la playa','Almuerzo buffet')]
 if sd:G+=[E('grupo','¿Cuántas personas?','',R,F("Para recogerte en Santo Domingo, hace falta un mínimo de 6 pasajeros de pago. Los niños de 0 a 3 años no cuentan.",'l:'),F("¿Son menos de 6? Pueden ir por su cuenta hasta el muelle de La Romana. Así reservas desde una sola persona.",'muelle-playa',h=('¿Son menos de 6?','Por tu cuenta al muelle')),l=['Con recogida: mínimo 6','Por tu cuenta: desde 1 persona'])]
 G+=[lista('llevar','¿Qué debes llevar?','',R,"Trae traje de baño, toalla, protector solar y una muda de ropa. Y algo de efectivo, por si quieres comprar un recuerdo.",'Traje de baño','Toalla','Protector solar','Muda de ropa','Algo de efectivo'),pago(R),cambio(R,'casitas-de-colores','barcos-frente-a-la-playa'),
 cierre(R,'¡Nos vemos en Catalina!','De lunes a viernes',"Salimos de lunes a viernes. Reserva en Beditours.com. ¡Nos vemos en Isla Catalina!")]
 P={'punta-cana':['Hotel','La Romana','Snorkel','Catalina','Almuerzo','La Romana','Hotel'],'santo-domingo':['S. Domingo','La Romana','Snorkel','Catalina','Almuerzo','La Romana','S. Domingo'],'bayahibe':['Hotel','Benerito','La Romana','Snorkel','Catalina','Almuerzo','La Romana','','Hotel']}[s]
 if by:P=['Hotel','Benerito','La Romana','Snorkel','Catalina','Almuerzo','La Romana','Benerito','Hotel']
 return G,dict(pista=P,taxi=by,cierre='¡Nos vemos en Catalina!',fondo='barcos-frente-a-la-playa',fondoc='playa-vista-aerea')

def ciudad(s):
 global D;D='santo-domingo';by=s=='bayahibe';de='Bayahíbe' if by else 'Punta Cana';r=lambda i:'recorrido-%02d'%i;o=by*1
 G=[E('gancho','Santo Domingo en un día','Desde '+de,0,F("¿Quieres conocer la capital dominicana, y su historia, en un solo día?",r(31),r(17)),F(HOLA+f"la excursión a Santo Domingo, saliendo desde {de}.",r(19)))]
 if by:G+=taxi(1,'Santo Domingo',False)+[E('capital','Camino a Santo Domingo','Con nosotros',2,F("De ahí vamos juntos por carretera hasta Santo Domingo.",'z:m:este:BN:SD:van'),n=3)]
 else:G+=[hotel(),E('camino','Rumbo a Santo Domingo','Por carretera',1,F("De ahí vamos por carretera hasta Santo Domingo.",'z:m:este:PC:SD:van'),F("El transporte de ida y vuelta está incluido, así que tú solo disfruta del camino.",'d:camino',h=('Rumbo a Santo Domingo','Transporte incluido')),n=2)]
 G+=[E('ojos','Los Tres Ojos','Primera parada',2+o,F("La primera parada es el Parque Nacional Los Tres Ojos.",'z:m:ciudad:EN:TO:van',r(1)),F("Bajas por las escaleras de las cuevas, y ves cómo cambia el color del agua entre la sombra y la luz.",r(2),r(5),r(3)),n=3+o),
 E('faro','Faro a Colón','Parada para fotos',3+o,F("Luego paramos en el Faro a Colón, para tomar fotos del monumento y sus jardines.",'z:m:ciudad:TO:FA:van',r(8),r(7)),n=4+o),
 E('palacio','Palacio Nacional','Parada para fotos',4+o,F("Seguimos al Palacio Nacional, con su gran cúpula y sus columnas.",'z:m:ciudad:FA:PA:van',r(10),r(11)),n=5+o),
 E('malecon','El Malecón','Fotos frente al mar',5+o,F("En el Malecón nos bajamos, y te tomas la foto en el letrero, con el mar Caribe de fondo.",'z:m:ciudad:PA:MA:van',r(13),r(14)),n=6+o),
 E('almuerzo','Almuerzo','Está incluido',6+o,F("Después hacemos una pausa para almorzar. El almuerzo está incluido.",r(15)),n=7+o),
 E('colonial','Zona Colonial','Paseo a pie',7+o,F("Y llegamos a la Zona Colonial. Aquí paseamos a pie, entre fachadas de colores, balcones y enredaderas en flor.",'z:m:ciudad:MA:ZC:van',r(17),r(18)),
  F("Visitamos la Catedral Primada de América, con las figuras talladas en piedra de su portada.",r(19),r(20),h=('Catedral Primada','De América')),
  F("Las ruinas de San Nicolás de Bari, uno de los primeros hospitales de la América colonial.",r(21),r(22),h=('Hospital San Nicolás de Bari','Ruinas históricas')),
  F("Y la calle Las Damas, una de las primeras de la ciudad.",r(25),r(24),h=('Calle Las Damas','De las primeras calles')),
  F("También visitamos el Panteón Nacional, que honra a quienes marcaron la historia dominicana.",r(27),r(26),h=('Panteón Nacional','Héroes dominicanos')),
  F("En el Parque Colón ves la estatua de Cristóbal Colón, con la Catedral al fondo.",r(29),r(30),h=('Parque Colón','Con la Catedral al fondo')),
  F("Y en la Plaza de España entramos al Alcázar de Colón, donde vivieron Diego Colón y María de Toledo.",r(31),r(33),r(34),h=('Alcázar de Colón','Entramos a visitarlo')),
  F("Pasamos también frente a las casas donde vivieron algunos de los colonizadores.",r(36),r(37),h=('Casas de los colonizadores','Ventanas y puertas antiguas')),n=8+o),
 E('tiendas','Tiendas de recuerdos','Antes de irnos',8+o,F("Antes de irnos, visitamos varias tiendas, por si quieres llevarte un recuerdo.",'arte-zona-colonial','calle-el-conde'),n=9+o),
 E('regreso','De vuelta a tu hotel','',9+2*o,*([F("Al terminar, volvemos por carretera al punto de encuentro.",'z:m:este:SD:BN:van'),F("Y de ahí el taxi te lleva a tu hotel de Bayahíbe.",'z:m:este:BN:BY:taxi')] if by else [F("Al terminar, te llevamos de regreso a tu hotel de Punta Cana.",'z:m:este:SD:PC:van')]),n=10+o)]
 R=9+2*o
 G+=[E('orden','El orden puede variar','Según la operación',R,F("Después de Los Tres Ojos, el orden de las visitas puede variar.",r(16))),
 lista('incluye','¿Qué está incluido?','El taxi se suma aparte' if by else '',R,"La excursión incluye el almuerzo, y las entradas a los lugares que visitamos." if by else "Está incluido el transporte de ida y vuelta, el almuerzo, y las entradas a los lugares que visitamos.",*([] if by else ['Transporte ida y vuelta']),'Entradas a los lugares','Almuerzo'),
 lista('llevar','¿Qué debes llevar?','',R,"Trae ropa y calzado cómodos, porque nos bajamos y caminamos un poco. También un bolso para tus cosas, y algo de efectivo para los recuerdos.",'Ropa cómoda','Calzado cómodo','Un bolso','Algo de efectivo'),pago(R),cambio(R,r(32),r(29)),
 cierre(R,'¡Te espero en la capital!','Todos los días',"Salimos todos los días. Reserva en Beditours.com. ¡Te espero en la capital!")]
 P=['Tres Ojos','Faro','Palacio','Malecón','Almuerzo','Z. Colonial','Tiendas']
 return G,dict(pista=['Hotel','Benerito','S. Domingo',*P,'Benerito','Hotel'] if by else ['Hotel','S. Domingo',*P,'Hotel'],taxi=by,cierre='¡Te espero en la capital!',fondo=r(29),fondoc=r(31))

def samana(s):
 global D;D='samana';by=s=='bayahibe';de='Bayahíbe' if by else 'Punta Cana'
 G=[E('gancho','Samaná: cascada y playa en un día','Desde '+de,0,F("¿Una cascada, un paseo a caballo y una playa de ensueño, en un solo día?",'salto-el-limon','cayo-aereo'),F(HOLA+f"la excursión a Samaná, saliendo desde {de}.",'casitas-coloridas'))]
 if by:G+=[E('hotel','Te recogemos en tu hotel','En Bayahíbe',0,F("Primero, el transporte te recoge en tu hotel de Bayahíbe. La hora exacta te la decimos cuando sepamos tu hotel.",'d:hotel'),n=1),E('camino','Primero, a Punta Cana','1 hora aprox. por carretera',1,F("El transporte te lleva hasta Punta Cana, donde te reúnes con nosotros. Es alrededor de una hora.",'z:m:este:BY:PC:van'),F("El transporte de ida y vuelta desde Bayahíbe se suma al total de tu reserva. No hay mínimo: puedes reservar desde una persona.",'d:camino',h=('Transporte desde Bayahíbe','Se suma al total')),n=2),E('canitas','Rumbo al muelle de Cañitas','1 hora y 20 minutos aprox.',2,F("Y desde Punta Cana salimos juntos al muelle turístico de Cañitas. Es alrededor de una hora y veinte minutos más.",'z:m:este:PC:CN:van'),n=3)]
 else:G+=[E('hotel','Te recogemos en tu hotel','6:30 a 6:45 a. m. aprox.',0,F("Primero, te recogemos en tu hotel de Punta Cana. Salimos temprano, alrededor de las seis y media de la mañana. La hora exacta depende de tu hotel.",'d:hotel'),n=1),E('camino','Rumbo al muelle de Cañitas','1 hora y 20 minutos aprox.',1,F("De ahí vamos por carretera al muelle turístico de Cañitas. Es alrededor de una hora y veinte minutos.",'z:m:este:PC:CN:van'),F("El transporte de ida y vuelta está incluido.",'d:camino',h=('Rumbo al muelle de Cañitas','Transporte incluido')),n=2)]
 G+=[E('desayuno','Desayuno en el muelle','Está incluido',1+by,F("En el muelle desayunamos, antes de embarcar. El desayuno está incluido.",'muelle-canitas','muelle-embarque'),n=3+by),
 E('bahia','Cruzamos la bahía','En barco',2+by,F("Después subimos al barco, y cruzamos la bahía de Samaná.",'z:m:este:CN:SM:barco'),n=4+by),
 E('ballenas','Temporada de ballenas','Del 15 de enero al 30 de marzo',2+by,F("¿Vienes entre el 15 de enero y el 30 de marzo? Entonces, en el camino, salimos a ver las ballenas.",'z:m:este:CN:BA:barco','ballena-navegacion','ballena-superficie'),F("Verlas no se garantiza. Depende del mar, y del comportamiento de los animales.",'dos-ballenas',h=('¿Siempre se ven ballenas?','No se garantiza')),F("El resto del año, la excursión es igual, pero sin este avistamiento.",'cayo-levantado-panorama',h=('Del 31 de marzo al 14 de enero','Sin ballenas'))),
 E('safari','Camión safari','Por el pueblo de Samaná',3+by,F("Al llegar a Samaná, nos espera un camión estilo safari, para pasear por el pueblo.",'camion-safari','camion-grupo'),n=5+by),
 E('casitas','Casitas de colores','Para tus fotos',3+by,F("Y visitamos sus famosas casitas de colores.",'casitas-coloridas','casitas-jardines','pueblo-panoramica'),n=6+by),
 E('rancho','Camino a la cascada','A caballo o a pie',4+by,F("Luego llegamos al rancho. De ahí vas a la cascada a caballo o a pie, como prefieras.",'rancho-caballos','cabalgata-tropical','caballo-mirador'),n=7+by),
 E('salto','Salto El Limón','25 minutos aprox.',5+by,F("Y ahí está: el Salto El Limón. Disfrutamos de la cascada durante unos 25 minutos.",'salto-el-limon','salto-caida'),n=8+by),
 E('almuerzo','Almuerzo buffet','Está incluido',6+by,F("Al volver de la cascada, almorzamos estilo buffet.",'almuerzo-buffet'),n=9+by),
 E('cayo','Cayo Levantado','La famosa Isla Bacardí',7+by,F("Embarcamos otra vez, rumbo a Cayo Levantado, conocido como la Isla Bacardí.",'z:m:este:SM:CL:barco','cayo-aereo'),F("Aquí disfrutas de su hermosa playa, y te das un buen baño.",'playa-cayo-levantado','cayo-levantado-playa'),n=10+by),
 E('regreso','De vuelta a tu hotel','' if by else 'Entre 6:30 y 7:30 p. m.',9+2*by,F("Después, el barco nos lleva de vuelta al muelle de Cañitas.",'z:m:este:CL:CN:barco'),*([F("De ahí volvemos a Punta Cana, y el transporte te lleva a tu hotel de Bayahíbe.",'z:m:este:CN:PC:van','z:m:este:PC:BY:van',h=('De vuelta a tu hotel','En Bayahíbe'))] if by else [F( "Y de ahí te llevamos a tu hotel. Normalmente llegamos entre las seis y media y las siete y media de la noche.",'z:m:este:CN:PC:van',h=('De vuelta a tu hotel','Entre 6:30 y 7:30 p. m.'))]),n=11+by),
 lista('incluye','¿Qué está incluido?','El transporte se suma aparte' if by else '',9+2*by,("La excursión incluye" if by else "Está incluido el transporte de ida y vuelta,")+" el desayuno, el paseo en barco, el camión safari, el caballo a la cascada y el almuerzo buffet.",*([] if by else ['Transporte ida y vuelta']),'Desayuno','Paseo en barco','Camión safari','Caballo a la cascada','Almuerzo buffet'),
 lista('llevar','¿Qué debes llevar?','',9+2*by,"Trae traje de baño, toalla, protector solar, calzado cómodo y una muda de ropa. Y algo de efectivo, por si quieres comprar un recuerdo.",'Traje de baño','Toalla','Protector solar','Calzado cómodo','Muda de ropa','Algo de efectivo'),pago(9+2*by),cambio(9+2*by,'cayo-levantado-panorama','casitas-jardines','playa-cayo-levantado'),
 cierre(9+2*by,'¡Te espero en Samaná!','De lunes a sábado',"Salimos de lunes a sábado. Reserva en Beditours.com. ¡Te espero en Samaná!")]
 return G,dict(sinhotel=by,pista=['Hotel',*(['P. Cana'] if by else []),'Cañitas','La bahía','Samaná','Rancho','El Limón','Almuerzo','C. Levantado','Cañitas',*(['P. Cana'] if by else []),'Hotel'],cierre='¡Te espero en Samaná!',fondo='cayo-levantado-panorama',fondoc='cayo-aereo')

def macao():
 global D;D='buggy'
 G=[E('gancho','Buggy a Playa Macao','Y chapuzón en un cenote',0,F("¿Te atreves a cruzar el lodo en buggy, y terminar con un chapuzón en la playa?",'buggy-doble-en-el-lodo','playa-pareja'),F(HOLA+"la excursión en buggy a Playa Macao y el Cenote Taíno, en Punta Cana.",'caravana-buggies-punta-cana')),
 E('hotel','Te recogemos en tu hotel','O vas directo al rancho',0,F("Primero, te recogemos en tu hotel de Punta Cana. La hora exacta te la decimos después de reservar.",'d:hotel'),n=1),
 E('camino','Rumbo al rancho','Transporte incluido',1,F("Y te llevamos al rancho, donde empieza la aventura. El transporte de ida y vuelta está incluido.",'z:m:macao:HT:RA:van',h=('Rumbo al rancho','Transporte incluido')),F("¿Prefieres llegar por tu cuenta? También puedes ir directo al rancho. Al reservar te damos la ubicación.",'d:camino',h=('¿Vas por tu cuenta?','Directo al rancho')),n=2),
 E('charla','Charla de seguridad','Antes de salir',1,F("Al llegar, el equipo te da una charla de seguridad. Te explica cómo manejar el buggy, y cómo será el recorrido.",'buggy-verde','buggy-azul-grupo'),n=3),
 E('ruta','¡A conducir!','Tierra, barro y diversión',2,F("¡Y arrancamos! Conduces por caminos de tierra y barro, hasta llegar a Playa Macao.",'z:m:macao:RA:PM:buggy','buggy-amarillo','buggy-aventura','ruta-buggies'),n=4),
 E('playa','Playa Macao','Chapuzón en el mar',2,F("En Playa Macao te das un chapuzón, para refrescarte y quitarte el lodo.",'playa-pareja','playa-salto'),n=5),
 E('cenote','Cenote Taíno','Otro chapuzón',3,F("Luego seguimos hasta el Cenote Taíno. Aquí te das otro chapuzón, en agua cristalina.",'z:m:macao:PM:CE:buggy','cueva-grupo','cueva-bano'),n=6),
 E('regreso','De vuelta al rancho','Y a tu hotel',5,F("Después volvemos al rancho, donde termina el recorrido.",'z:m:macao:CE:RA:buggy'),F("Y si te recogimos, te llevamos de regreso a tu hotel.",'z:m:macao:RA:HT:van',h=('De vuelta a tu hotel','Transporte incluido')),n=7),
 E('turnos','¿Qué turnos hay?','Todos los días',5,F("Hay tres turnos todos los días: por la mañana, cerca del mediodía y por la tarde. Cada turno dura tres horas.",'l:'),l=['Primer turno: por la mañana','Segundo: cerca del mediodía','Tercer turno: por la tarde']),
 E('unidades','Elige tu vehículo','Se paga por vehículo',5,F("Tú eliges el vehículo. Para dos personas hay ATV, buggy clásico de tubos y buggy Kayo.",'unidad-atv','unidad-clasico','unidad-kayo',h=('Elige tu vehículo','Para 2 personas')),F("Para cuatro, están el familiar de tubos y el Kayo familiar. Y pagas por vehículo, no por persona.",'unidad-familiar-tubos','unidad-kayo-familiar',h=('Elige tu vehículo','Para 4 personas'))),
 E('quien','¿Quién puede conducir?','',5,F("Para conducir, tienes que ser mayor de edad y tener licencia de conducir.",'l:'),F("Los menores pueden ir como pasajeros, a cualquier edad. Los bebés van en un buggy de cuatro asientos, atrás, y acompañados por un adulto.",'buggy-familiar',h=('¿Y los niños?','Van como pasajeros')),F("Y con el embarazo muy avanzado, no puedes participar, por seguridad.",'buggy-azul',h=('Si estás embarazada','Por tu seguridad')),l=['Ser mayor de edad','Tener licencia de conducir']),
 lista('incluye','¿Qué está incluido?','',5,"Está incluido el transporte de ida y vuelta, el buggy por tres horas, la charla de seguridad, y las visitas a Playa Macao y al Cenote Taíno.",'Transporte ida y vuelta','Buggy por 3 horas','Charla de seguridad','Playa Macao','Cenote Taíno'),
 lista('llevar','¿Qué debes llevar?','',5,"Trae ropa que no te importe ensuciar, con el traje de baño debajo. También calzado cerrado, gafas, un pañuelo para el polvo, toalla y una muda.",'Ropa que se pueda ensuciar','Traje de baño','Calzado cerrado','Gafas','Pañuelo para el polvo','Toalla y una muda'),
 lista('pago','¿Cómo se paga?','',5,"¿Cómo pagas? En efectivo, el mismo día, cuando te recogemos o al llegar al rancho. O en línea, con tarjeta o con PayPal, al momento de reservar.",'Efectivo: el mismo día','Tarjeta: en línea, al reservar','PayPal: en línea, al reservar'),
 cambio(5,'buggies-en-grupo','atv-azul'),cierre(5,'¡Prepárate para el lodo!','Todos los días',"Salimos todos los días. Reserva en Beditours.com. ¡Y prepárate para el lodo!")]
 return G,dict(pista=['Hotel','Rancho','Playa Macao','Cenote Taíno','Rancho','Hotel'],cierre='¡Prepárate para el lodo!',fondo='caravana-buggies-punta-cana',fondoc='buggy-doble-en-el-lodo')

def jetski():
 global D;D='jet-ski'
 G=[E('gancho','Jet ski en mar abierto','2 horas en el agua',0,F("¿Te imaginas dos horas en jet ski, en mar abierto, entre cayos y manglares?",'portada','single-navegando'),F(HOLA+"el jet ski en Cañitas, saliendo desde Punta Cana.",'grupo-manglares')),
 E('hotel','Te recogemos en tu hotel','Transporte ida y vuelta',0,F("Primero, te recogemos en tu hotel de Punta Cana. La hora exacta te la decimos más adelante.",'d:hotel'),n=1),
 E('camino','Rumbo a Las Cañitas','1 hora y 20 minutos aprox.',1,F("De ahí vamos por carretera a Las Cañitas. Es alrededor de una hora y veinte minutos.",'z:m:este:PC:CN:van'),F("El transporte está incluido. Y si tu hotel queda en una zona sin recogida, al reservar te sale el punto de encuentro.",'d:camino',h=('Transporte incluido','O punto de encuentro')),n=2),
 E('charla','Normas de seguridad','Antes de salir al agua',1,F("Al llegar, los guías te explican las normas de seguridad, antes de salir al agua.",'single-manglares'),n=3),
 E('cayo','Cayo de los Pájaros','Y La Bocaina',2,F("¡Y arrancamos! Navegas por el océano Atlántico hasta el Cayo de los Pájaros, siempre con los guías.",'z:m:canitas:CN:CP:moto','pareja-mar-abierto','olas-mar-abierto'),F("De ahí seguimos a La Bocaina, entre paisajes naturales.",'z:m:canitas:CP:BO:moto','pareja-navegando',h=('La Bocaina','Entre paisajes naturales')),n=4),
 E('piscina','Piscina natural','Un baño para descansar',3,F("Luego hacemos una pausa en la piscina natural, para darte un baño y descansar.",'z:m:canitas:BO:PN:moto','grupo-manglares'),n=5),
 E('costa','Regreso por la costa','Hasta Las Cañitas',5,F("Después volvemos por la costa, y pasamos por las afueras del río Catalina.",'z:m:canitas:PN:RC:moto'),F("Hasta llegar otra vez a Las Cañitas.",'z:m:canitas:RC:CN:moto','pausa-manglares'),n=6),
 E('regreso','De vuelta a tu hotel','Transporte incluido',6,F("Y de ahí te llevamos de regreso a tu hotel de Punta Cana.",'z:m:este:CN:PC:van'),n=7),
 E('turnos','¿Qué turnos hay?','Todos los días',6,F("Hay dos turnos todos los días: uno por la mañana, y otro al mediodía. En el agua son dos horas.",'l:'),l=['Primer turno: por la mañana','Segundo turno: al mediodía']),
 E('elige','¿Solo o en pareja?','Tú eliges',6,F("Puedes elegir un jet ski para ti solo, o uno doble, para dos personas.",'unidad-single','unidad-doble')),
 E('quien','¿Quién puede ir?','',6,F("Para participar, hay que tener al menos 11 años, e ir con un adulto responsable. Y para conducir, al menos 16 años.",'l:'),F("Los menores de edad necesitan un descargo de responsabilidad, firmado por su tutor legal.",'single-navegando',h=('¿Eres menor de edad?','Permiso firmado del tutor')),F("El peso máximo es de 125 kilos en total por jet ski, vaya una persona o una pareja.",'portada',h=('Peso máximo','125 kg (275 lb) por jet ski')),l=['Participar: desde 11 años','Conducir: desde 16 años','Peso máximo: 125 kg en total']),
 lista('incluye','¿Qué está incluido?','',6,"Está incluido el transporte de ida y vuelta, los guías especializados y un snack.",'Transporte ida y vuelta','Guías especializados','Snack'),
 lista('llevar','¿Qué debes llevar?','',6,"Trae traje de baño, toalla, protector solar y una muda de ropa.",'Traje de baño','Toalla','Protector solar','Muda de ropa'),
 E('pago','¿Cómo se reserva?','Primero confirmamos',6,F("Para reservar, envías tu solicitud sin pagar nada. Primero te confirmamos si hay disponibilidad.",'grupo-manglares'),F("Después pagas en efectivo, el mismo día, en la recogida. O en línea, con tarjeta o con PayPal, con el enlace que te enviamos.",'l:',h=('¿Cómo se paga?','Después de confirmar')),l=['Efectivo: el mismo día','Tarjeta: con el enlace','PayPal: con el enlace']),
 cambio(6,'pareja-mar-abierto','olas-mar-abierto'),cierre(6,'¡Nos vemos en el mar!','Todos los días',"Salimos todos los días. Pide tu fecha en Beditours.com. ¡Nos vemos en el mar!")]
 return G,dict(pista=['Hotel','Cañitas','La Bocaina','Piscina natural','La costa','Cañitas','Hotel'],cierre='¡Nos vemos en el mar!',fondo='portada',fondoc='portada')

def privada(b):
 global D;D='barco-privado' if b else 'lancha-privada';ve='yate' if b else 'lancha';N='barco' if b else 'lancha';ar='el' if b else 'la'
 f=dict(a='barco-privado-bayahibe',b='barco-aguas-turquesas',c='grupo-en-el-agua',d='saludo-desde-la-proa',e='terraza-superior',g='cubierta-decorada',i='zonas-de-sombra',j='grupo-junto-al-muelle') if b else dict(a='lancha-privada-bayahibe',b='lancha-junto-a-la-playa',c='lancha-privada-bayahibe',d='lancha-privada-bayahibe',e='interior-lancha',g='asientos-azules',i='pasillo-central',j='lancha-junto-a-la-playa')
 S='saona/originales/';C='catalina/'
 G=[E('gancho',('Un barco' if b else 'Una lancha')+' solo para tu grupo','Isla Saona o Isla Catalina',0,F(f"¿Te imaginas {'un barco' if b else 'una lancha'} solo para tu grupo, y una isla del Caribe a tu ritmo?",f['d'] if b else f['a'],S+'playa-palmeras'),F(HOLA+f"{ar} {N} {'privado' if b else 'privada'} de Beditours.",f['b'])),
 E('elige','Primero, elige tu isla','Saona o Catalina',0,F("Primero, eliges a qué isla quieres ir: Isla Saona, o Isla Catalina.",S+'playa-agua',C+'playa-vista-aerea'),n=1),
 E('hotel','Te recogemos en tu hotel','Transporte privado',0,F("El día de la excursión, te recogemos en tu hotel, con transporte privado, solo para tu grupo.",'d:hotel'),n=2),
 E('camino','Rumbo a Bayahíbe','Desde cualquier hotel',1,F("Y te llevamos a Bayahíbe, donde embarcamos. Si vienes desde Punta Cana, es alrededor de una hora.",'z:m:este:PC:BY:van',h=('Rumbo a Bayahíbe','Desde cualquier hotel')),n=3),
 E('embarque','¡Todos a bordo!',('El barco' if b else 'La lancha')+' es solo para ustedes',1,F(f"En Bayahíbe los espera {'su barco, con dos niveles, zonas de sol y zonas de sombra' if b else 'su lancha, con asientos, y toldo para la sombra'}.",*([f['j'],f['e'],f['i']] if b else [f['b'],f['e'],f['g']])),n=4),
 E('isla','Tu isla, a tu ritmo','Tú decides',2,F("¿Eligieron Isla Saona? Navegamos hasta sus playas de arena blanca.",f'z:m:este:BY:SA:{ve}',S+'playa-palmeras',h=('Si eliges Isla Saona','Arena blanca y palmeras')),F("¿O prefieren Isla Catalina? Entonces vamos hacia allá.",f'z:m:este:BY:CT:{ve}',C+'playa-lancha',h=('Si eliges Isla Catalina','Playa y mar cristalino')),
  F("La excursión es cien por ciento personalizable. Ustedes deciden, sobre la marcha, cuánto tiempo se quedan en cada lugar.",f['c'],C+'palmeras-orilla' if not b else f['b'],h=('A tu ritmo','100 % personalizable')),n=5),
 E('almuerzo','Almuerzo buffet privado','Y bebidas para el grupo',3,F("El almuerzo buffet es privado, y también hay frutas.",S+'buffet-variedad',S+'buffet-frutas'),F("Y llevamos bebidas: champaña, ron dominicano, vodka, la cerveza que prefieran, agua y refrescos.",'l:',h=('Bebidas para tu grupo','Incluidas')),l=['Champaña','Ron dominicano','Vodka','Cerveza a tu elección','Agua','Refrescos'],n=6),
 E('fotos','Fotógrafo profesional','Comprar las fotos es opcional',3,F("Además, un fotógrafo profesional los acompaña todo el día. Comprar las fotos es opcional, y no está incluido.",f['d'] if b else f['j'],f['g'] if b else S+'playa-agua'),n=7),
 E('regreso','De vuelta a tu hotel','A la hora que elijan',5,F("Cuando ustedes quieran, volvemos a Bayahíbe.",f'z:m:este:SA:BY:{ve}'),F("Y de ahí los llevamos de regreso a su hotel.",'z:m:este:BY:PC:van'),n=8),
 E('horario','¿A qué hora, y cuánto dura?','Lo eligen ustedes',5,F("¿Y cuánto dura? Lo eligen ustedes: medio día, el día completo, o el tiempo que prefieran. La hora de salida la coordinamos por WhatsApp, después de reservar.",f['a'] if b else f['e'])),
 E('grupo','¿Para cuántas personas?','Los bebés también cuentan',5,F("El barco es para grupos de hasta 60 personas. Los bebés y los niños también cuentan en el grupo." if b else "La lancha es para grupos de 2 a 16 personas. Los bebés y los niños también cuentan en el grupo.",f['c'] if b else f['g'],h=('¿Para cuántas personas?','Hasta 60 personas' if b else 'De 2 a 16 personas'))),
 lista('incluye','¿Qué está incluido?','',5,f"Está incluido el transporte privado, {ar} {N} solo para tu grupo, el guía turístico, el almuerzo buffet, las bebidas y las frutas.",'Transporte privado',('Barco' if b else 'Lancha')+' solo para tu grupo','Guía turístico','Almuerzo buffet privado','Bebidas','Frutas'),
 lista('llevar','¿Qué deben llevar?','',5,"Traigan traje de baño, toalla, protector solar y una muda de ropa.",'Traje de baño','Toalla','Protector solar','Muda de ropa'),
 E('pago','¿Cómo se reserva?','',5,F("Para reservar el barco, envías tu solicitud sin pagar. Primero te confirmamos si está disponible, y entonces apartas la fecha con un adelanto." if b else "Para reservar, eliges tu fecha, y la apartas con un adelanto. Si es para mañana, primero te confirmamos si hay una lancha disponible.",f['i'] if b else f['b'],h=('¿Cómo se reserva?','Con un adelanto')),F("El resto se paga el día de la excursión, justo antes de embarcar.",f['j'],h=('¿Y el resto?','Justo antes de embarcar'))),
 E('cancela','¿Y si cambias de planes?','Lee esto con atención',5,F("Si cancelas, el adelanto no se devuelve, porque se usa para apartar la fecha y el transporte. Y en las 24 horas antes de la excursión, ya no se admiten cancelaciones.",f['b'] if b else f['a'],h=('¿Y si cancelas?','El adelanto no se devuelve')),
  F("Si cancelamos nosotros, te devolvemos tu dinero. Solo cambia si es el mismo día, por mal tiempo: ahí te sugerimos otra fecha.",S+'costa-caribe',h=('¿Y si hace mal tiempo?','Te sugerimos otra fecha')),
  F("Y si no la aceptas, te entregamos todo lo comprado con el adelanto. Algunos gastos, como el transporte, no se pueden reembolsar. Y el resto no se cobra.",S+'bahia',h=('¿Y si no puedes otra fecha?','Te entregamos lo comprado')),
  F("Y si estás embarazada, con el embarazo muy avanzado, no puedes ir a Isla Saona, por seguridad.",S+'playa-tumbonas',h=('Si estás embarazada','Por tu seguridad'))),
 cierre(5,'¡Tu isla te espera!','Todos los días',"Hay salidas todos los días. Reserva en Beditours.com. ¡Tu isla te espera!")]
 return G,dict(pista=['Hotel','Bayahíbe','Tu isla','Almuerzo','Bayahíbe','Hotel'],cierre='¡Tu isla te espera!',fondo=f['a'],fondoc=f['d'])
