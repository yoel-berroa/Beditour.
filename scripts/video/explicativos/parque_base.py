"""Partes comunes de los videos de Bávaro Adventure Park. Datos: la página de cada actividad y el catálogo del parque. Sin precios."""
import re
A='assets/parque/'
DICHO=(('zip line','síp lain'),('Zip line','Síp lain'),('Mega Splash','Mega Esplásh'),('Blue Lagoon','Blu Lagún'),('Sacred River','Séicred Ríver'),('Jungle River','Yóngol Ríver'),('Full Access','Ful Ácses'),('Adventure','Advénchur'),('snorkel','esnórquel'),('100 %','cien por ciento'),('Can-Am','Can Am'))
def F(texto,*im,h=None):
 """Una frase: texto, fotos o dibujos, y el título mientras se dice."""
 voz=texto
 for a,b in DICHO:voz=voz.replace(a,b)
 return (texto,[i if ':' in i else A+i+'.webp' for i in im],*([voz] if voz!=texto else [])),h
def E(k,t,c,r,*f,n=0,l=()):return dict(k=k,t=t,c=c,r=r,p=[a for a,_ in f],h=[h for _,h in f],**({'n':n} if n else {}),**({'l':list(l)} if l else {}))
MAYOR="Para conducir tienes que tener al menos 18 años y traer tu licencia."
def llegada(foto,n=1):return [
 E('hotel','Te recogemos en tu hotel','Transporte ida y vuelta',0,F("Primero, te recogemos en tu hotel.",'d:hotel'),n=n),
 E('camino','Rumbo al parque','Bávaro Adventure Park',1,F("Y te llevamos a Bávaro Adventure Park. El transporte de ida y vuelta está incluido.",'r:HT:PQ'),F("La hora exacta de recogida varía, según tu hotel y el turno que elijas.",'d:camino'),n=n+1),
 E('charla','Charla de seguridad','Antes de empezar',1,F("Al llegar, el equipo te entrega el material y te explica las normas de seguridad.",foto),n=n+2),GUARDAR]
GUARDAR=E('guardar','Esto se queda guardado','Casillero: se paga aparte',1,F("Durante la actividad no puedes llevar celular, cámara, gorra, chanclas ni bolso. Todo eso se guarda en un casillero, que se paga aparte.",'l:'),l=['Celular y cámara','Sombrero o gorra','Chanclas','Bolso o cartera'])
def despues(n,r,dura="La actividad dura desde tres horas y media. El orden puede cambiar según el turno.",corto='Desde 3 horas y media'):return [
 E('cenote','Baño en el cenote','Cenote Blue Lagoon',r,F("Después tienes tiempo para nadar y refrescarte en el cenote, rodeado de vegetación.",'cenote-blue-lagoon'),n=n),
 E('pueblo','Pueblo dominicano','Y un laberinto',r+1,F("En el pueblo dominicano pruebas café, chocolate, tabaco y mamajuana.",'pueblo-casa','pueblo-tienda'),F("Y en el laberinto, a ver si encuentras la salida.",'laberinto'),n=n+1),
 E('comida','Almuerzo y piscina','Almuerzo incluido',r+2,F("Luego viene el almuerzo típico dominicano. Está incluido, pero las bebidas del almuerzo se pagan aparte.",'l:piscina-cascada'),F("Y a descansar en la piscina con cascada.",'piscina-cascada'),n=n+2,l=['Almuerzo típico: incluido','Bebidas del almuerzo: aparte']),
 E('regreso','De vuelta a tu hotel','Transporte incluido',r+3,F("Al terminar, te llevamos de regreso a tu hotel.",'r:PQ:HT'),F(dura,'d:hotel',h=('De vuelta a tu hotel',corto)),n=n+3)]
MICHES=F("Si te hospedas en Bayahíbe o en Miches, solo hay recogida en el primer turno, y el transporte lleva un suplemento.",'d:camino')
T3=['Primero: recogida 7:00 a 8:25 a. m.','Segundo: recogida 10:00 a 11:25 a. m.','Tercero: recogida 12:00 a 1:25 p. m.']
def turnos(que,r):return E('turnos','¿Qué turnos hay?','Todos los días',r,F(que+" todos los días, en tres turnos. Puedes ir temprano, a media mañana o al mediodía.",'l:'),MICHES,l=T3)
def incluye(act,dicho,r):return [
 E('incluye','¿Qué está incluido?','',r,F(f"Está incluido el transporte de ida y vuelta, el equipo de seguridad, {dicho}, el cenote, la piscina, el laberinto, el pueblo dominicano y el almuerzo.",'l:'),l=['Transporte ida y vuelta','Equipo de seguridad',act,'Cenote Blue Lagoon','Piscina con cascada','Laberinto','Pueblo dominicano','Almuerzo típico']),
 E('noinc','¿Qué no incluye?','Se paga aparte',r,F("No incluye las bebidas del almuerzo, las fotografías, las propinas, los recuerdos ni el casillero.",'l:'),l=['Bebidas del almuerzo','Fotografías','Propinas y recuerdos','Casillero'])]
def llevar(r,licencia=False):return E('llevar','¿Qué debes llevar?','',r,F("Trae traje de baño, toalla, calzado deportivo cerrado, ropa ligera y protector solar. Y algo de efectivo o tu tarjeta, para las fotos y el casillero."+(" Si vas a manejar, no olvides tu licencia." if licencia else ''),'l:'),l=['Traje de baño','Toalla','Calzado deportivo cerrado','Ropa ligera y cómoda','Protector solar','Algo de efectivo o tarjeta']+(['Licencia, si vas a manejar'] if licencia else []))
def combo(nombre,dicho,con,r):
 """Un combo de dos: qué se hace en cada actividad que se le puede sumar."""
 C={'buggy':('Buggy VIP',F("Con el buggy, conduces por una ruta privada entre el bosque, y por una pista todoterreno.",'buggy-lodo',h=(nombre+' + buggy','Ruta privada y pista'))),
 'polaris':('Polaris VIP',F("Con el Polaris, vas por la ruta de la selva, y también por la pista todoterreno.",'polaris-agua',h=(nombre+' + Polaris','Ruta de la selva y pista'))),
 'zip':('Zip line',F("Con el zip line, vuelas por seis líneas, cruzas un puente colgante, y terminas en el agua.",'zipline-altura','zipline-splash',h=(nombre+' + zip line','6 líneas y Mega Splash'))),
 'caballo':('Paseo a caballo',F("A caballo, recorres senderos rodeados de naturaleza.",'caballos-pareja',h=(nombre+' + caballo','Senderos del parque'))),
 'rios':('Sacred River y Jungle River',F("Y con el Sacred River y el Jungle River, pasas entre paredes de roca, y flotas entre cortinas de agua.",'sacred-river-canon','jungle-river',h=(nombre+' + ríos','Sacred River y Jungle River')))}
 fr=[]
 for k in con:
  fr.append(C[k][1])
  if k=='polaris':fr.append(F(MAYOR,'polaris-pista',h=(nombre+' + buggy o Polaris','Con 18 años y licencia')))
 return E('combo','Arma tu combo','Desde 4 horas y media',r,F(f"Y lo mejor: puedes combinar {dicho} con otra actividad del parque. Un combo de dos dura desde cuatro horas y media, y lo haces en cualquiera de los tres turnos.",'l:'),*fr,l=[C[k][0] for k in con])
def full(lista,dicho,r):return E('full','Full Access','Desde 6 horas y media',r,F(f"¿Lo quieres todo? Con el Full Access lo haces en un solo día: {dicho}.",'l:'),F("Dura desde seis horas y media, así que es solo en el primer turno o en el segundo.",'jungle-river-cascada'),l=lista)
def mar(dicho,foto,r):return E('mar','Parque y mar','Solo en el primer turno',r,F(f"Y si quieres parque y mar, hay un combo con {dicho} y catamarán, con snorkel y barra libre.",'catamaran','catamaran-grupo'),F("Es de día completo, y solo sale en el primer turno. Tu combo lo eliges al reservar.",foto))
def final(cierre,r,dias='Salimos todos los días',fotos=('pueblo-casa','cenote-aereo'),t='¡Te espero en el parque!'):return [
 E('pago','¿Cómo se paga?','',r,F("¿Cómo pagas? En efectivo, el mismo día, cuando te recogemos. O en línea, con tarjeta o con PayPal, al momento de reservar.",'l:'),l=['Efectivo: el mismo día, al recogerte','Tarjeta: en línea, al reservar','PayPal: en línea, al reservar']),
 E('saber','¿Y si algo cambia?','',r,F("Si cambias de planes, te devolvemos el dinero, siempre que nos avises al menos 24 horas antes.",fotos[0]),F("Si tenemos que cancelar por mal tiempo, cambiamos la fecha. Y si no puedes, te devolvemos el 100 % de tu dinero.",fotos[1])),
 E('cierre',t,dias,r,F(f"{dias}. Reserva en Beditours.com. {cierre}",'c:'))]
