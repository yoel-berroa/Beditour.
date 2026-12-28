"""Buggy VIP en Bávaro Adventure Park."""
from parque_base import *
IDIOMA='es';SALIDA='buggy';ESCENA='parque';PORTADA='buggy-lodo';U={}
V=dict(pista=['Hotel','Parque','Buggy','Cenote','Pueblo','Almuerzo','Hotel'],cierre='¡Prepárate para el lodo!',fondoc='buggy-lodo',fondo='buggy-ruta')
G=[E('gancho','Buggy en Punta Cana','Así es, paso a paso',0,F("¿Te atreves a llenarte de lodo, de pies a cabeza?",'buggy-lodo'),F("¡Hola! Soy Bedi, la cotorra de Beditours, y te cuento paso a paso cómo es el buggy de Bávaro Adventure Park, en Punta Cana.",'buggy-charco')),
*llegada('buggy-entrada'),
E('acto','El recorrido en buggy','Ruta privada y pista',2,F("¡Y ahora, a manejar! Sales por una ruta privada, entre bosque y vegetación, y llegas a una pista todoterreno, en una antigua mina.",'z:buggy'),F("Hay lodo y charcos, así que ven con ropa que se pueda ensuciar.",'buggy-charco','buggy-lodo',h=('Te vas a ensuciar','Lodo y charcos')),n=4),
E('cupo','¿Cuántos van en cada buggy?','Hasta 4 personas',2,F("En cada buggy caben hasta cuatro personas, y lo normal es compartirlo.",'buggy-entrada'),F("Si alguien quiere manejar uno solo, se puede, con un suplemento.",'buggy-ruta',h=('¿Quieres manejar solo?','Lleva un suplemento')),F(MAYOR,'buggy-lodo',h=('Para conducir','Con 18 años y licencia'))),
*despues(5,3),turnos('El buggy está disponible',6),*incluye('Recorrido en buggy','el recorrido en buggy',6),
E('quien','¿Quién puede ir?','',6,F("Para participar tienes que medir al menos 1 metro con 30. Para conducir, tener 18 años o más, y licencia. Los niños van acompañados por un adulto.",'l:'),l=['Estatura mínima: 1.30 m (4.26 pies)','Conducir: 18 años y licencia','Los niños, con un adulto']),
llevar(6,True),
E('dif','¿Es el buggy de Playa Macao?','No: este va por el parque',6,F("Ojo: este no es el buggy que va a Playa Macao. Este se hace dentro del parque, pagas por persona, y trae el almuerzo, el cenote y la piscina incluidos.",'l:'),l=['Se hace dentro del parque','Se paga por persona','Con almuerzo, cenote y piscina']),
combo('Buggy','el buggy',['zip','caballo','rios'],6),full(['Buggy','Zip line','Paseo a caballo','Sacred River y Jungle River'],'buggy, zip line, paseo a caballo y los dos ríos',6),mar('buggy','buggy-ruta',6),*final('¡Nos vemos en el lodo!',6)]
