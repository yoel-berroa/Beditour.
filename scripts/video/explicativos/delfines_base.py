"""Partes comunes de los videos de delfines (Dolphin Explorer). Datos: la página de cada programa. Sin precios ni horas exactas: la hora sale al reservar."""
from parque_base import E
IDIOMA='es';ESCENA='parque';DIBUJOS='delfines';U={}
A='assets/delfines/'
DICHO=(('Dolphin Explorer','Dólfin Explórer'),('100 %','cien por ciento'),('desde 1 año','desde un año'))
def F(texto,*im,h=None):
 voz=texto
 for a,b in DICHO:voz=voz.replace(a,b)
 return (texto,[i if ':' in i else A+i+'.webp' for i in im],*([voz] if voz!=texto else [])),h
def V(fondo,fondoc,cierre):return dict(mar='delfines',pista=['Hotel','Parque','Delfines','Aves','Foca','Hotel'],cierre=cierre,fondo=fondo,fondoc=fondoc)
LLEGADA=[
 E('hotel','Te recogemos en tu hotel','Transporte ida y vuelta',0,F("Primero, te recogemos en tu hotel.",'d:hotel'),n=1),
 E('camino','Rumbo a los delfines','Cabeza de Toro, Punta Cana',1,F("Y te llevamos a Dolphin Explorer, en Cabeza de Toro, Punta Cana. El transporte de ida y vuelta está incluido.",'r:HT:PQ'),F("La hora exacta de recogida te sale al reservar, cuando eliges tu hotel y tu horario.",'d:camino',h=('¿A qué hora te recogemos?','Sale al elegir tu hotel')),n=2)]
DESPUES=[
 E('aves','Aves tropicales','Aviario y exhibición',3,F("Tu visita no es solo delfines. También entras al aviario, y ves la exhibición de aves.",'aves-tropicales','vuelo'),F("Y sí, ahí están mis primos, los guacamayos.",'guacamayos',h=('Aves tropicales','¡Mis primos, los guacamayos!'))),
 E('foca','El beso de la foca','También incluido',4,F("Y prepárate para la foto, porque la foca te da un beso.",'saludo','leon')),
 E('regreso','De vuelta a tu hotel','Transporte incluido',5,F("Al terminar, te llevamos de regreso a tu hotel.",'r:PQ:HT'))]
def horarios(foto):return [
 E('turnos','¿Qué horarios hay?','Todos los días',5,F("Hay programas todos los días, en tres horarios: dos por la mañana, y uno por la tarde.",'l:'),l=['Horario 1: por la mañana','Horario 2: casi al mediodía','Horario 3: por la tarde']),
 E('salidas','¿Vienes de Bayahíbe?','Lunes y jueves',5,F("Si te hospedas en Bayahíbe, te recogemos solo los lunes y los jueves, en un único horario, y el transporte lleva un suplemento.",'d:camino'),
  F("¿Prefieres llegar por tu cuenta? También puedes. Vas cualquier día, y al reservar te decimos a qué hora llegar.",foto,h=('¿Vas por tu cuenta?','Cualquier día')))]
def incluye(prog,dicho):return [
 E('incluye','¿Qué está incluido?','',5,F(f"Está incluido el transporte de ida y vuelta, {dicho}, la entrada al aviario, la exhibición de aves, y el beso con la foca.",'l:'),l=['Transporte ida y vuelta',prog,'Entrada al aviario','Exhibición de aves','Beso con la foca']),
 E('acomp','¿Alguien solo quiere mirar?','Entrada de acompañante',5,F("¿Alguien de tu grupo solo quiere mirar? Puede ir como acompañante. Entra y observa, pero no participa con los delfines, ni en la exhibición de aves, ni en el beso con la foca.",'salto-grupo'))]
LLEVAR=E('llevar','¿Qué debes llevar?','',5,F("Trae traje de baño, toalla y una muda de ropa seca. Y si usas protector solar, que sea biodegradable, para cuidar a los delfines y el mar.",'l:'),l=['Traje de baño','Toalla','Muda de ropa seca','Protector solar biodegradable'])
SALUD="Y si tienes una condición de salud o una discapacidad, escríbenos antes de reservar."
def quien_nada(foto,agua):return E('quien','¿Quién puede ir?','',5,F("Aquí hay que saber nadar bien, con nivel intermedio o superior. Eso vale para niños y para adultos.",agua,h=('¿Quién puede ir?','Hay que saber nadar')),F("Hay que medir al menos 1 metro. Y por seguridad, si estás embarazada, no puedes participar en este programa.",'l:'),F(SALUD,foto,h=('¿Una condición de salud?','Escríbenos antes')),l=['Saber nadar bien','Medir al menos 1 metro','No apto con embarazo'])
def final(cierre,t,*fotos):return [
 E('pago','¿Cómo se paga?','',5,F("¿Cómo pagas? En efectivo, el mismo día, cuando te recogemos o al llegar al parque. O en línea, con tarjeta o con PayPal, al momento de reservar.",'l:'),l=['Efectivo: el mismo día','Tarjeta: en línea, al reservar','PayPal: en línea, al reservar']),
 E('cambio','¿Y si algo cambia?','',5,F("Si tu horario no está disponible, te proponemos otro. Y si no te sirve, te devolvemos tu dinero.",fotos[0],h=('¿Y si no hay cupo?','Te proponemos otro horario')),F("Si cambias de planes, también te lo devolvemos, siempre que nos avises al menos 24 horas antes.",fotos[1],h=('¿Y si cambias de planes?','Avisa 24 horas antes')),F("Y si tenemos que cancelar por mal tiempo, cambiamos la fecha. Si no puedes, te devolvemos el 100 % de tu dinero.",fotos[0],h=('¿Y si hace mal tiempo?','Otra fecha o tu dinero'))),
 E('cierre',t,'Todos los días',5,F(f"Reserva en Beditours.com. {cierre}",'c:'))]
