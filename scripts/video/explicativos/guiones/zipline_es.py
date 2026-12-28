"""Zip line en Punta Cana (Bávaro Adventure Park). Datos: ficha publicada y catálogo del parque. Sin precios.
Cada frase: (texto de los subtítulos, imágenes[, cómo se dice en voz alta])."""
IDIOMA='es';SALIDA='zipline';ESCENA='parque';PORTADA='zipline-splash'
A='assets/parque/'
G=[
dict(k='gancho',t='Zip line en Punta Cana',c='Así es, paso a paso',r=0,p=[
 ("¿Te imaginas volar sobre un cenote, y terminar en el agua?",[A+'zipline-altura.webp']),
 ("¡Hola! Soy Bedi, la cotorra de Beditours, y te cuento paso a paso cómo es el zip line en Punta Cana.",[A+'zipline-splash.webp'],"¡Hola! Soy Bedi, la cotorra de Beditours, y te cuento paso a paso cómo es el síp lain en Punta Cana.")]),
dict(k='hotel',n=1,t='Te recogemos en tu hotel',c='Transporte ida y vuelta',r=0,p=[
 ("Primero, te recogemos en tu hotel. El transporte de ida y vuelta está incluido.",['d:hotel'])]),
dict(k='camino',n=2,t='Rumbo al parque',c='Bávaro Adventure Park',r=1,p=[
 ("Vamos por carretera hasta Bávaro Adventure Park, donde se hace la actividad.",['r:HT:PQ'],"Vamos por carretera hasta Bávaro Advénchur Park, donde se hace la actividad."),
 ("Hay tres turnos al día, y la hora de recogida depende de tu hotel.",['d:camino'])]),
dict(k='charla',n=3,t='Charla de seguridad',c='Antes de empezar',r=1,p=[
 ("Al llegar, el equipo te entrega el material y te explica las normas de seguridad.",[A+'zipline-agua.webp'])]),
dict(k='guardar',t='Esto se queda guardado',c='Casillero: se paga aparte',r=1,l=['Celular y cámara','Sombrero o gorra','Chanclas','Bolso o cartera'],p=[
 ("Durante la actividad no puedes llevar celular, cámara, gorra, chanclas ni bolso. Todo eso se guarda en un casillero, que se paga aparte.",['l:'])]),
dict(k='circuito',n=4,t='El circuito',c='6 líneas y un puente colgante',r=2,p=[
 ("¡Y ahora, a volar! El circuito tiene seis líneas, y vas pasando de una a otra por encima de los árboles.",['z:']),
 ("También cruzas un puente colgante, bien agarrado y con tu arnés.",[A+'zipline-puente.webp']),
 ("Y sobrevuelas el cenote Blue Lagoon. ¡Desde arriba se ve precioso!",[A+'cenote-aereo.webp'],"Y sobrevuelas el cenote Blu Lagún. ¡Desde arriba se ve precioso!")]),
dict(k='splash',n=5,t='Mega Splash',c='Terminas en el agua',r=2,p=[
 ("El último cable es el Mega Splash. ¡Terminas aterrizando en el agua!",[A+'zipline-splash.webp',A+'zipline-llegada.webp'],"El último cable es el Mega Esplásh. ¡Terminas aterrizando en el agua!"),
 ("Así que sí: te vas a mojar. Ven con el traje de baño puesto.",[A+'zipline-agua.webp'])]),
dict(k='cenote',n=6,t='Baño en el cenote',c='Cenote Blue Lagoon',r=3,p=[
 ("Después tienes tiempo para nadar y refrescarte en el cenote, rodeado de vegetación.",[A+'cenote-blue-lagoon.webp'])]),
dict(k='pueblo',n=7,t='Pueblo dominicano',c='Y un laberinto',r=4,p=[
 ("En el pueblo dominicano pruebas café, chocolate, tabaco y mamajuana.",[A+'pueblo-casa.webp',A+'pueblo-tienda.webp']),
 ("Y en el laberinto, a ver si encuentras la salida.",[A+'laberinto.webp'])]),
dict(k='comida',n=8,t='Almuerzo y piscina',c='Almuerzo incluido',r=5,l=['Almuerzo típico: incluido','Bebidas del almuerzo: aparte'],p=[
 ("Luego viene el almuerzo típico dominicano. Está incluido, pero las bebidas del almuerzo se pagan aparte.",['l:piscina-cascada']),
 ("Y a descansar en la piscina con cascada.",[A+'piscina-cascada.webp'])]),
dict(k='regreso',n=9,t='De vuelta a tu hotel',c='Transporte incluido',r=6,p=[
 ("Al terminar, te llevamos de regreso a tu hotel.",['r:PQ:HT']),
 ("La actividad dura desde tres horas y media, sin contar el transporte. El orden puede cambiar según el turno.",['d:hotel'])]),
dict(k='incluye',t='¿Qué está incluido?',c='',r=6,l=['Transporte ida y vuelta','Equipo de seguridad','Zip line y puente colgante','Cenote Blue Lagoon','Piscina con cascada','Laberinto','Pueblo dominicano','Almuerzo típico'],p=[
 ("Está incluido el transporte de ida y vuelta, el equipo de seguridad, el circuito completo, el cenote, la piscina, el laberinto, el pueblo dominicano y el almuerzo.",['l:'])]),
dict(k='noinc',t='¿Qué no incluye?',c='Se paga aparte',r=6,l=['Bebidas del almuerzo','Fotografías','Propinas y recuerdos','Casillero'],p=[
 ("No incluye las bebidas del almuerzo, las fotografías, las propinas, los recuerdos ni el casillero.",['l:'])]),
dict(k='quien',t='¿Quién puede ir?',c='',r=6,l=['Estatura mínima: 1.30 m (4.26 pies)','Peso máximo: 127 kg (280 lb)','Los niños, con un adulto'],p=[
 ("Para participar tienes que medir al menos 1 metro con 30, y pesar 127 kilos como máximo. Los niños van acompañados por un adulto.",['l:'])]),
dict(k='llevar',t='¿Qué debes llevar?',c='',r=6,l=['Traje de baño','Toalla','Calzado deportivo cerrado','Ropa ligera y cómoda','Protector solar','Algo de efectivo o tarjeta'],p=[
 ("Trae traje de baño, toalla, calzado deportivo cerrado, ropa ligera y protector solar. Y algo de efectivo o tu tarjeta, para las fotos y el casillero.",['l:'])]),
dict(k='combo',t='¿Quieres hacer más?',c='Arma tu combo',r=6,l=['Buggy','Polaris','Paseo a caballo','Sacred River'],p=[
 ("Y si quieres más aventura, arma tu combo: puedes añadir buggy, Polaris, paseo a caballo o el Sacred River. Lo eliges al reservar.",['l:'],"Y si quieres más aventura, arma tu combo: puedes añadir buggy, Polaris, paseo a caballo o el Séicred Ríver. Lo eliges al reservar.")]),
dict(k='pago',t='¿Cómo se paga?',c='',r=6,l=['Efectivo: el mismo día, al recogerte','Tarjeta: en línea, al reservar','PayPal: en línea, al reservar'],p=[
 ("¿Cómo pagas? En efectivo, el mismo día, cuando te recogemos. O en línea, con tarjeta o con PayPal, al momento de reservar.",['l:'])]),
dict(k='saber',t='¿Y si algo cambia?',c='',r=6,p=[
 ("Si cambias de planes, te devolvemos el dinero, siempre que nos avises al menos 24 horas antes.",[A+'pueblo-casa.webp']),
 ("Si tenemos que cancelar por mal tiempo, cambiamos la fecha. Y si no puedes, te devolvemos el 100 % de tu dinero.",[A+'cenote-aereo.webp'],"Si tenemos que cancelar por mal tiempo, cambiamos la fecha. Y si no puedes, te devolvemos el cien por ciento de tu dinero.")]),
dict(k='cierre',t='¡Te espero en el parque!',c='Salimos todos los días',r=6,p=[
 ("Salimos todos los días. Reserva en Beditours.com. ¡Nos vemos en las alturas!",['c:'])]),
]
U={}
