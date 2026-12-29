"""Santo Domingo desde Punta Cana, en inglés. Mismo contenido que ciudad_punta_cana_es (rutas_base.ciudad), aprobado por el propietario el 28-dic-2026. Nombres como en /en/santo-domingo. Sin precios."""
from rutas_base import E
IDIOMA='en';ESCENA='parque';DIBUJOS='rutas';SALIDA='ciudad_punta_cana';PORTADA='recorrido-33'
def F(t,*im,h=None,voz=None):return (t,[i if ':' in i else 'assets/santo-domingo/'+i+'.webp' for i in im],*([voz] if voz else [])),h
def lista(k,t,c,r,texto,*l):return E(k,t,c,r,F(texto,'l:'),l=list(l))
r=lambda i:'recorrido-%02d'%i
G=[E('gancho','Santo Domingo in one day','Leaving from Punta Cana',0,
  F("Want to discover the Dominican capital, and its history, in a single day?",r(31),r(17)),
  F("Hi! I'm Bedi, the Beditours parrot, and I'll walk you through the Santo Domingo excursion step by step, leaving from Punta Cana.",r(19))),
 E('hotel','We pick you up at your hotel','Round-trip transport',0,F("First, we pick you up at your hotel in Punta Cana. The exact time varies by hotel, and we tell you after you book.",'d:hotel'),n=1),
 E('camino','On the way to Santo Domingo','About 2 hours by road',1,F("From there, we drive to Santo Domingo. It takes about two hours.",'z:m:este:PC:SD:van'),
  F("Round-trip transport is included, so you just sit back and enjoy the ride.",'d:camino',h=('On the way to Santo Domingo','Transport included')),n=2),
 E('ojos','Los Tres Ojos','First stop',2,F("The first stop is Los Tres Ojos National Park.",'z:m:ciudad:EN:TO:van',r(1)),
  F("You walk down the cave steps, and see how the color of the water changes between shade and sunlight.",r(2),r(5),r(3)),n=3),
 E('faro','Columbus Lighthouse','Photo stop',3,F("Then we stop at the Columbus Lighthouse, to take photos of the monument and its gardens.",'z:m:ciudad:TO:FA:van',r(8),r(7)),n=4),
 E('palacio','National Palace','Photo stop',4,F("Next is the National Palace, with its great dome and its columns.",'z:m:ciudad:FA:PA:van',r(10),r(11)),n=5),
 E('malecon','The Malecón','Photos by the sea',5,F("At the Malecón, we get out, and you take your photo at the sign, with the Caribbean Sea behind you.",'z:m:ciudad:PA:MA:van',r(13),r(14)),n=6),
 E('almuerzo','Lunch','It is included',6,F("After that, we take a break for lunch. Lunch is included.",r(15)),n=7),
 E('colonial','Colonial Zone','Walking tour',7,F("And we arrive at the Colonial Zone. Here we go on foot, past colorful buildings, balconies and flowering vines.",'z:m:ciudad:MA:ZC:van',r(17),r(18)),
  F("We visit the First Cathedral of the Americas, with the figures carved in stone at its entrance.",r(19),r(20),h=('First Cathedral','Of the Americas')),
  F("The ruins of San Nicolás de Bari, one of the first hospitals in the colonial Americas.",r(21),r(22),h=('San Nicolás de Bari Hospital','Historic ruins')),
  F("And Las Damas Street, one of the first streets in the city.",r(25),r(24),h=('Calle Las Damas','One of the first streets')),
  F("We also visit the National Pantheon, which honors the people who shaped Dominican history.",r(27),r(26),h=('National Pantheon','Dominican heroes')),
  F("In Columbus Park, you see the statue of Christopher Columbus, with the cathedral behind it.",r(29),r(30),h=('Parque Colón','With the cathedral behind')),
  F("And in Plaza de España, we go inside the Alcázar de Colón, where Diego Colón and María de Toledo lived.",r(31),r(33),r(34),h=('Alcázar de Colón','We go inside'),voz="And in Plaza de España, we go inside the Alcázar de Koh-lone, where Diego Koh-lone and María de Toledo lived."),
  F("We also walk past the houses where some of the Spanish settlers lived.",r(36),r(37),h=("Settlers' houses",'Old windows and doors')),n=8),
 E('tiendas','Souvenir shops','Before we leave',8,F("Before we leave, we visit several shops, in case you want to take a souvenir home.",'arte-zona-colonial','calle-el-conde'),n=9),
 E('retorno','Back to your hotel','',9,F("When we finish, we take you back to your hotel in Punta Cana. It is about two more hours.",'z:m:este:SD:PC:van'),n=10),
 E('orden','The order may change','Depending on the day',9,F("After Los Tres Ojos, the order of the visits may change.",r(16))),
 lista('incluye','What is included?','',9,"Round-trip transport, lunch, and the entrance fees to the places we visit are all included.",'Round-trip transport','Entrance fees','Lunch'),
 lista('llevar','What should you bring?','',9,"Wear comfortable clothes and shoes, because we get out and walk a little. Also bring a bag for your things, and some cash for souvenirs.",'Comfortable clothes','Comfortable shoes','A bag','Some cash'),
 lista('pago','How do you pay?','',9,"How do you pay? In cash, on the same day, when we pick you up. Or online, by card or PayPal, when you book.",'Cash: same day, at pickup','Card: online, when you book','PayPal: online, when you book'),
 E('cambio','What if something changes?','',9,F("If your plans change, you get your money back, as long as you let us know at least 24 hours before.",r(32),h=('What if your plans change?','Tell us 24 hours before')),
  F("If we have to cancel because of bad weather, we change the date. And if you can't make it, you get 100% of your money back.",r(29),h=('What if the weather is bad?','New date or your money back'))),
 E('cierre','See you in the capital!','Every day',9,F("We go every day. Book at Beditours.com. See you in the capital!",'c:'))]
V=dict(pista=['Hotel','S. Domingo','Tres Ojos','Lighthouse','Palace','Malecón','Lunch','Colonial Z.','Shops','Hotel'],taxi=False,cierre='See you in the capital!',fondo=r(29),fondoc=r(31))
U={'Tu hotel':'Your hotel','Por carretera':'By road','2 horas aprox.':'About 2 hours','Mapa ilustrativo':'Illustrative map','Dibujo ilustrativo':'Illustrative drawing','PASO ':'STEP ','La hora varía según tu hotel':'The time varies by hotel',
 'Transporte incluido':'Transport included','Excursiones en República Dominicana':'Excursions in the Dominican Republic','Faro a Colón':'Columbus Lighthouse','Palacio Nacional':'National Palace','Zona Colonial':'Colonial Zone','Entrada':'City entrance'}
