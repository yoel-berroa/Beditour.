"""Isla Saona desde Santo Domingo, en inglés. Mismo contenido que el video en español aprobado por el propietario (27-dic-2026). Sin precios."""
IDIOMA='en';SALIDA='saona-santo-domingo'
A='assets/saona/';O=A+'originales/'
# (texto que dice Bedi y sale en los subtítulos, imágenes)
G=[
dict(k='gancho',t="What is a day on Saona Island like?",c='Leaving from Santo Domingo',r=0,p=[
 ("Are you in Santo Domingo, and want to know what a day on Saona Island is like?",[A+'aerea.webp']),
 ("Hi! I'm Bedi, the Beditours parrot, and I'll walk you through it step by step, leaving from Santo Domingo.",[O+'playa-palmeras.webp'])]),
dict(k='hotel',n=1,t='We pick you up in Santo Domingo',c='At your hotel or address',r=0,p=[
 ("First, we pick you up at your hotel, or at your address, in Santo Domingo. We tell you the exact time after you book.",['d:hotel'])]),
dict(k='camino',n=2,t='On the way to Bayahíbe',c='About 2 hours by road',r=1,p=[
 ("From there, we drive to Bayahíbe. It takes about two hours.",['s:SD:BY']),
 ("Round-trip transport is included, so you just sit back and enjoy the ride.",['d:camino'])]),
dict(k='embarque',n=3,t='All aboard!',c='Catamaran or motor catamaran',r=1,p=[
 ("In Bayahíbe, we board a catamaran, or a motor catamaran.",[A+'embarque.webp',O+'catamaran-costa.webp',O+'motomaran.webp']),
 ("There are life jackets for everyone, including babies. And if you can't swim, you can come too.",[O+'embarcaciones.webp'])]),
dict(k='mar',n=4,t='Sailing the Caribbean',c='Bayahíbe to the natural pool',r=1,p=[
 ("We set sail from Bayahíbe, heading to our first stop: the natural pool.",['m:moto:BY:PN'])]),
dict(k='piscina',n=5,t='Natural pool',c='25 to 35 minutes',r=2,p=[
 ("The natural pool is an area of shallow, turquoise water, right out in the sea.",['v:piscina']),
 ("We stay here for 25 to 35 minutes, so you can swim and take photos. And there are drinks too!",['v:piscina'])]),
dict(k='estrella',n=6,t='Starfish',c="Look, but don't touch",r=2,p=[
 ("If there are starfish, you can see them up close. But remember: never touch them, or take them out of the water.",[A+'estrella.webp'])]),
dict(k='saona',n=7,t='Saona Island',c='We spend the rest of the day here',r=3,p=[
 ("Then we get back on the boat and continue to Saona Island.",['m:moto:PN:SA']),
 ("This is where we spend the rest of the day.",[O+'catamaran-saona.webp']),
 ("White sand, palm trees and a beautiful sea, to swim, take a walk, or simply relax.",[O+'playa-palmeras.webp',O+'playa-agua.webp',O+'playa-tumbonas.webp'])]),
dict(k='almuerzo',n=8,t='Buffet lunch on the island',c='Drinks included',r=3,l=['Chicken','Pork','Beef'],p=[
 ("On the island, we have a buffet lunch. There is chicken, pork and beef.",['l:buffet-variedad']),
 ("There is also rice, pasta, salads and fruit, with options for vegetarians.",['3:']),
 ("And drinks are included: beer, other alcoholic drinks, and non-alcoholic drinks too.",[O+'buffet-variedad.webp'])]),
dict(k='regreso',n=9,t='You try both boats',c='One going, the other coming back',r=4,p=[
 ("And the way back? If we leave by motor catamaran in the morning, we come back by catamaran in the afternoon. And vice versa. That way, you try both!",[O+'motomaran.webp',O+'catamaran-costa.webp']),
 ("On the catamaran, there is entertainment, and alcoholic drinks.",[O+'catamaran-velas.webp'])]),
dict(k='llegada',n=10,t='Back to Santo Domingo',c='In Bayahíbe: 4:30 to 5:30 p.m.',r=5,p=[
 ("In the afternoon, we sail back. We usually arrive in Bayahíbe between 4:30 and 5:30.",['m:cata:SA:BY']),
 ("And from there, we drive you back to Santo Domingo: about two more hours.",['s:BY:SD'])]),
dict(k='incluye',t='Everything is included',c='',r=5,l=['Round-trip transport','Tour guide','Both catamarans','Natural pool','Buffet lunch','Alcoholic and soft drinks','Catamaran entertainment','National park entrance'],p=[
 ("With pickup, everything is included: round-trip transport, tour guide, the boats, the natural pool, the buffet lunch, the drinks, the entertainment, and the national park entrance.",['l:'])]),
dict(k='grupo',t='How many people?',c='',r=5,l=['With pickup: 6 passengers or more','On your own to the dock: from 1'],p=[
 ("For pickup in Santo Domingo, we need a minimum of 6 paying passengers. Children from 0 to 3 years old don't count.",['l:']),
 ("Are you fewer than 6? You can come on your own, straight to the Bayahíbe dock. That way, you can book for just one person.",['l:'])]),
dict(k='llevar',t='What should you bring?',c='',r=5,l=['Swimsuit','Towel','Sunscreen','Water shoes','Change of clothes','Some cash'],p=[
 ("Just bring a swimsuit, a towel, sunscreen, water shoes and a change of clothes. And some cash, in case you want to buy a souvenir.",['l:'])]),
dict(k='pago',t='How do you pay?',c='',r=5,l=['Cash: same day, at pickup','Card: online, when you book','PayPal: online, when you book'],p=[
 ("How do you pay? In cash, on the same day, when we pick you up. Or online, by card or PayPal, when you book.",['l:'])]),
dict(k='idiomas',t='Which languages?',c='',r=5,l=['Spanish','English','French','Portuguese','German'],p=[
 ("The excursion is offered in Spanish, English, French, Portuguese and German.",['l:'])]),
dict(k='saber',t='What if something changes?',c='',r=5,p=[
 ("If your plans change, you get your money back, as long as you let us know at least 24 hours before.",[O+'embarcaciones.webp']),
 ("If we have to cancel because of bad weather, we change the date. And if you can't make it, you get 100% of your money back.",[O+'costa-caribe.webp']),
 ("And something very important if you are pregnant: if your pregnancy is very advanced, you cannot join the excursion, for safety reasons. Taking care of you and your baby comes first.",[O+'bahia.webp'])]),
dict(k='cierre',t='See you on Saona!',c='We go every day',r=5,p=[
 ("We go every day. Book at Beditours.com. See you on Saona!",['c:'])]),
]
# Rótulos fijos de escena.js
U={'Piscina natural':'Natural pool','Isla Saona':'Saona Island','Por carretera':'By road','2 horas aprox.':'About 2 hours','Por mar':'By sea','en motomarán':'motor catamaran','en catamarán':'catamaran',
 'Mapa ilustrativo':'Illustrative map','PASO ':'STEP ','¡Te espero en Saona!':'See you on Saona!','Salimos todos los días':'We go every day','Excursiones en República Dominicana':'Excursions in the Dominican Republic',
 '¿Y si cambias de planes?':'What if your plans change?','¿Y si hace mal tiempo?':'What if the weather is bad?','Si estás embarazada':'If you are pregnant','Avisa 24 horas antes':'Tell us 24 hours before','Otra fecha o tu dinero':'New date or your money back','Por tu seguridad':'For your safety',
 'Transporte incluido':'Transport included','2 horas aprox. por carretera':'About 2 hours by road'}
