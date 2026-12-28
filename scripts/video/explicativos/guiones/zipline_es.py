"""Zip line en Punta Cana (Bávaro Adventure Park). Datos: ficha publicada y catálogo del parque. Sin precios.
Cada frase: (texto de los subtítulos, imágenes[, cómo se dice en voz alta])."""
IDIOMA='es';SALIDA='zipline';ESCENA='parque';PORTADA='zipline-splash'
A='assets/parque/'
G=[
dict(k='gancho',t='Zip line en Punta Cana',c='Así es, paso a paso',r=0,p=[
 ("¿Te imaginas volar sobre un cenote, y terminar en el agua?",[A+'zipline-altura.webp']),
 ("¡Hola! Soy Bedi, la cotorra de Beditours, y te cuento paso a paso cómo es el zip line en Punta Cana.",[A+'zipline-splash.webp'],"¡Hola! Soy Bedi, la cotorra de Beditours, y te cuento paso a paso cómo es el síp lain en Punta Cana.")]),
dict(k='hotel',n=1,t='Te recogemos en tu hotel',c='Transporte ida y vuelta',r=0,p=[
 ("Primero, te recogemos en tu hotel.",['d:hotel'])]),
dict(k='camino',n=2,t='Rumbo al parque',c='Bávaro Adventure Park',r=1,p=[
 ("Y te llevamos a Bávaro Adventure Park. El transporte de ida y vuelta está incluido.",['r:HT:PQ'],"Y te llevamos a Bávaro Advénchur Park. El transporte de ida y vuelta está incluido."),
 ("La hora exacta de recogida varía, según tu hotel y el turno que elijas.",['d:camino'])]),
dict(k='charla',n=3,t='Charla de seguridad',c='Antes de empezar',r=1,p=[
 ("Al llegar, el equipo te entrega el material y te explica las normas de seguridad.",[A+'zipline-agua.webp'])]),
dict(k='guardar',t='Esto se queda guardado',c='Casillero: se paga aparte',r=1,l=['Celular y cámara','Sombrero o gorra','Chanclas','Bolso o cartera'],p=[
 ("Durante la actividad no puedes llevar celular, cámara, gorra, chanclas ni bolso. Todo eso se guarda en un casillero, que se paga aparte.",['l:'])]),
dict(k='circuito',n=4,t='El circuito',c='6 líneas y un puente colgante',r=2,p=[
 ("¡Y ahora, a volar! El circuito tiene seis líneas, y vas pasando de una a otra por encima de los árboles.",['z:']),
 ("También cruzas un puente colgante, con tu casco y tu arnés.",[A+'zipline-puente.webp']),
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
 ("La actividad dura desde tres horas y media. El orden puede cambiar según el turno.",['d:hotel'])]),
dict(k='turnos',t='¿Qué turnos hay?',c='Todos los días',r=6,l=['Primero: recogida 7:00 a 8:25 a. m.','Segundo: recogida 10:00 a 11:25 a. m.','Tercero: recogida 12:00 a 1:25 p. m.'],p=[
 ("El zip line está disponible todos los días, en tres turnos. Puedes ir temprano, a media mañana o al mediodía.",['l:'],"El síp lain está disponible todos los días, en tres turnos. Puedes ir temprano, a media mañana o al mediodía."),
 ("Si te hospedas en Bayahíbe o en Miches, solo hay recogida en el primer turno, y el transporte lleva un suplemento.",['d:camino'])]),
dict(k='incluye',t='¿Qué está incluido?',c='',r=6,l=['Transporte ida y vuelta','Equipo de seguridad','Zip line y puente colgante','Cenote Blue Lagoon','Piscina con cascada','Laberinto','Pueblo dominicano','Almuerzo típico'],p=[
 ("Está incluido el transporte de ida y vuelta, el equipo de seguridad, el circuito completo, el cenote, la piscina, el laberinto, el pueblo dominicano y el almuerzo.",['l:'])]),
dict(k='noinc',t='¿Qué no incluye?',c='Se paga aparte',r=6,l=['Bebidas del almuerzo','Fotografías','Propinas y recuerdos','Casillero'],p=[
 ("No incluye las bebidas del almuerzo, las fotografías, las propinas, los recuerdos ni el casillero.",['l:'])]),
dict(k='quien',t='¿Quién puede ir?',c='',r=6,l=['Estatura mínima: 1.30 m (4.26 pies)','Peso máximo: 127 kg (280 lb)','Los niños, con un adulto'],p=[
 ("Para participar tienes que medir al menos 1 metro con 30, y pesar 127 kilos como máximo. Los niños van acompañados por un adulto.",['l:'])]),
dict(k='llevar',t='¿Qué debes llevar?',c='',r=6,l=['Traje de baño','Toalla','Calzado deportivo cerrado','Ropa ligera y cómoda','Protector solar','Algo de efectivo o tarjeta'],p=[
 ("Trae traje de baño, toalla, calzado deportivo cerrado, ropa ligera y protector solar. Y algo de efectivo o tu tarjeta, para las fotos y el casillero.",['l:'])]),
dict(k='combo',t='Arma tu combo',c='2 actividades: desde 4 horas y media',r=6,l=['Buggy VIP','Polaris VIP','Paseo a caballo','Sacred River y Jungle River'],p=[
 ("Y lo mejor: puedes combinar el zip line con otra actividad del parque. Un combo de dos dura desde cuatro horas y media, y lo haces en cualquiera de los tres turnos.",['l:'],"Y lo mejor: puedes combinar el síp lain con otra actividad del parque. Un combo de dos dura desde cuatro horas y media, y lo haces en cualquiera de los tres turnos."),
 ("Con el buggy, conduces por una ruta privada entre el bosque, y por una pista todoterreno.",[A+'buggy-lodo.webp']),
 ("Con el Polaris, vas por la ruta de la selva, y también por la pista todoterreno.",[A+'polaris-agua.webp']),
 ("Para conducir tienes que ser mayor de 18 años y traer tu licencia.",[A+'polaris-pista.webp']),
 ("A caballo, recorres senderos rodeados de naturaleza.",[A+'caballos-pareja.webp']),
 ("Y con el Sacred River y el Jungle River, pasas entre paredes de roca, y flotas entre cortinas de agua.",[A+'sacred-river-canon.webp',A+'jungle-river.webp'],"Y con el Séicred Ríver y el Yóngol Ríver, pasas entre paredes de roca, y flotas entre cortinas de agua.")]),
dict(k='full',t='Full Access',c='Todo en un día: desde 6 horas y media',r=6,l=['Zip line','Paseo a caballo','Sacred River y Jungle River','Buggy o Polaris, tú eliges'],p=[
 ("¿Lo quieres todo? Con el Full Access lo haces en un solo día: zip line, paseo a caballo, los dos ríos, y buggy o Polaris.",['l:'],"¿Lo quieres todo? Con el Ful Ácses lo haces en un solo día: síp lain, paseo a caballo, los dos ríos, y buggy o Polaris."),
 ("Dura desde seis horas y media, así que es solo en el primer turno o en el segundo.",[A+'jungle-river-cascada.webp'])]),
dict(k='mar',t='Parque y mar',c='Día completo, solo primer turno',r=6,p=[
 ("Y si quieres parque y mar, hay un combo con zip line, los dos ríos y catamarán, con snorkel y barra libre.",[A+'catamaran.webp',A+'catamaran-grupo.webp'],"Y si quieres parque y mar, hay un combo con síp lain, los dos ríos y catamarán, con esnórquel y barra libre."),
 ("Es de día completo, y solo sale en el primer turno. Tu combo lo eliges al reservar.",[A+'sacred-river-canon.webp'])]),
dict(k='pago',t='¿Cómo se paga?',c='',r=6,l=['Efectivo: el mismo día, al recogerte','Tarjeta: en línea, al reservar','PayPal: en línea, al reservar'],p=[
 ("¿Cómo pagas? En efectivo, el mismo día, cuando te recogemos. O en línea, con tarjeta o con PayPal, al momento de reservar.",['l:'])]),
dict(k='saber',t='¿Y si algo cambia?',c='',r=6,p=[
 ("Si cambias de planes, te devolvemos el dinero, siempre que nos avises al menos 24 horas antes.",[A+'pueblo-casa.webp']),
 ("Si tenemos que cancelar por mal tiempo, cambiamos la fecha. Y si no puedes, te devolvemos el 100 % de tu dinero.",[A+'cenote-aereo.webp'],"Si tenemos que cancelar por mal tiempo, cambiamos la fecha. Y si no puedes, te devolvemos el cien por ciento de tu dinero.")]),
dict(k='cierre',t='¡Te espero en el parque!',c='Salimos todos los días',r=6,p=[
 ("Salimos todos los días. Reserva en Beditours.com. ¡Nos vemos en las alturas!",['c:'])]),
]
U={}
