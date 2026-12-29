"""Samaná desde Punta Cana, en inglés. Mismo contenido que samana_punta_cana_es (rutas_base.samana), aprobado por el propietario el 28-dic-2026. Nombres como en /en/samana. Sin precios."""
from rutas_base import E
IDIOMA='en';ESCENA='parque';DIBUJOS='rutas';SALIDA='samana_punta_cana';PORTADA='cayo-aereo'
def F(t,*im,h=None,voz=None):return (t,[i if ':' in i else 'assets/samana/'+i+'.webp' for i in im],*([voz] if voz else [])),h
def lista(k,t,c,r,texto,*l):return E(k,t,c,r,F(texto,'l:'),l=list(l))
G=[E('gancho','A day in Samaná','Leaving from Punta Cana',0,
  F("A waterfall, a horseback ride and a dream beach, all in a single day?",'salto-el-limon','cayo-aereo'),
  F("Hi! I'm Bedi, the Beditours parrot, and I'll walk you through the Samaná excursion step by step, leaving from Punta Cana.",'casitas-coloridas')),
 E('hotel','We pick you up at your hotel','About 6:30 to 6:45 a.m.',0,F("First, we pick you up at your hotel in Punta Cana. We leave early, around six thirty in the morning. The exact time varies by hotel.",'d:hotel'),n=1),
 E('camino','On the way to the Cañitas pier','About 1 hour and 20 minutes',1,F("From there, we drive to the tourist pier in Cañitas. It takes about one hour and twenty minutes.",'z:m:este:PC:CN:van'),
  F("Round-trip transport is included.",'d:camino',h=('On the way to the Cañitas pier','Transport included')),n=2),
 E('desayuno','Breakfast at the pier','It is included',1,F("At the pier, we have breakfast before we get on the boat. Breakfast is included.",'muelle-canitas','muelle-embarque'),n=3),
 E('bahia','We cross the bay','By boat',2,F("Then we get on the boat, and cross Samaná Bay.",'z:m:este:CN:SM:barco'),n=4),
 E('ballenas','Whale season','January 15 to March 30',2,F("Are you coming between January fifteenth and March thirtieth? Then, on the way, we go out to see the whales.",'z:m:este:CN:BA:barco','ballena-navegacion','ballena-superficie'),
  F("Seeing them is not guaranteed. That is up to the sea, and to the whales themselves.",'dos-ballenas',h=('Do you always see whales?','Not guaranteed')),
  F("The rest of the year, the excursion is the same, but without whale watching.",'cayo-levantado-panorama',h=('March 31 to January 14','No whales'))),
 E('safari','Safari truck','Around the town of Samaná',3,F("When we arrive in Samaná, a safari-style truck is waiting to take us around the town.",'camion-safari','camion-grupo'),n=5),
 E('casitas','Colorful houses','For your photos',3,F("And we visit its famous colorful houses.",'casitas-coloridas','casitas-jardines','pueblo-panoramica'),n=6),
 E('rancho','On the way to the waterfall','On horseback or on foot',4,F("Next, we get to the ranch. From there, you go to the waterfall on horseback or on foot, whichever you prefer.",'rancho-caballos','cabalgata-tropical','caballo-mirador'),n=7),
 E('salto','El Limón waterfall','About 25 minutes',5,F("And there it is: El Limón waterfall! We enjoy the waterfall for about 25 minutes.",'salto-el-limon','salto-caida'),n=8),
 E('almuerzo','Buffet lunch','It is included',6,F("When we come back from the waterfall, we have a buffet lunch.",'almuerzo-buffet'),n=9),
 E('cayo','Cayo Levantado','The famous Bacardí Island',7,F("We get on the boat again, and head to Cayo Levantado, also known as Bacardi Island.",'z:m:este:SM:CL:barco','cayo-aereo'),
  F("Here, you enjoy its beautiful beach, and go for a good swim.",'playa-cayo-levantado','cayo-levantado-playa'),n=10),
 E('retorno','Back to your hotel','Between 6:30 and 7:30 p.m.',9,F("After that, the boat takes us back to the Cañitas pier.",'z:m:este:CL:CN:barco'),
  F("And from there, we drive you to your hotel. We usually arrive between six thirty and seven thirty in the evening.",'z:m:este:CN:PC:van',h=('Back to your hotel','Between 6:30 and 7:30 p.m.')),n=11),
 lista('incluye','What is included?','',9,"Everything here is included: round-trip transport, breakfast, the boat ride, the safari truck, the horse ride to the waterfall, and the buffet lunch.",'Round-trip transport','Breakfast','Boat ride','Safari truck','Horse ride to the waterfall','Buffet lunch'),
 lista('llevar','What should you bring?','',9,"Bring a swimsuit, a towel, sunscreen, comfortable shoes and a change of clothes. And some cash, in case you want to buy a souvenir.",'Swimsuit','Towel','Sunscreen','Comfortable shoes','Change of clothes','Some cash'),
 lista('pago','How do you pay?','',9,"How do you pay? In cash, on the same day, when we pick you up. Or online, by card or PayPal, when you book.",'Cash: same day, at pickup','Card: online, when you book','PayPal: online, when you book'),
 E('cambio','What if something changes?','',9,F("If your plans change, you get your money back, as long as you let us know at least 24 hours before.",'cayo-levantado-panorama',h=('What if your plans change?','Tell us 24 hours before')),
  F("If we have to cancel because of bad weather, we change the date. And if you can't make it, you get 100% of your money back.",'casitas-jardines',h=('What if the weather is bad?','New date or your money back')),
  F("And something very important if you are pregnant: if your pregnancy is very advanced, you cannot join the excursion, for safety reasons. Taking care of you and your baby comes first.",'playa-cayo-levantado',h=('If you are pregnant','For your safety'))),
 E('cierre','See you in Samaná!','Monday to Saturday',9,F("We go from Monday to Saturday. Book at Beditours.com. See you in Samaná!",'c:'))]
V=dict(sinhotel=False,pista=['Hotel','Cañitas','The bay','Samaná','Ranch','El Limón','Lunch','C. Levantado','Cañitas','Hotel'],cierre='See you in Samaná!',fondo='cayo-levantado-panorama',fondoc='cayo-aereo')
U={'Tu hotel':'Your hotel','Por carretera':'By road','1 h 20 min aprox.':'About 1 h 20 min','Mapa ilustrativo':'Illustrative map','Dibujo ilustrativo':'Illustrative drawing','PASO ':'STEP ','La hora varía según tu hotel':'The time varies by hotel',
 'Transporte incluido':'Transport included','Excursiones en República Dominicana':'Excursions in the Dominican Republic','Muelle de Cañitas':'Cañitas pier','Ballenas':'Whales'}
