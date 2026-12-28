"""Full Access: todo Bávaro Adventure Park en un día."""
from parque_base import *
IDIOMA='es';SALIDA='full';ESCENA='parque';PORTADA='zipline-altura';U={}
V=dict(pista=['Hotel','Parque','Todoterreno','Zip line','Caballo','Los ríos','Cenote','Almuerzo','Hotel'],cierre='¡Hazlo todo en un día!',fondoc='jungle-river-cascada',fondo='cenote-aereo')
D=despues(8,6,"El Full Access dura desde seis horas y media. El orden de las actividades puede cambiar.",'Desde 6 horas y media')
D[1]['r']=6;D[2]['r']=7;D[3]['r']=8
G=[E('gancho','Full Access en Punta Cana','Todo el parque en un día',0,F("¿Zip line, caballos, ríos y todoterreno, en un solo día? ¡Sí se puede!",'zipline-altura','caballos-pareja','jungle-river','buggy-lodo'),F("¡Hola! Soy Bedi, la cotorra de Beditours, y te cuento paso a paso cómo es el Full Access de Bávaro Adventure Park, en Punta Cana.",'cenote-aereo')),
E('que','¿Qué es el Full Access?','El paquete más completo',0,F("Es el paquete más completo del parque. En un mismo día haces buggy o Polaris, zip line, paseo a caballo, y los dos ríos: Sacred River y Jungle River.",'z:full')),
*llegada('buggy-entrada'),
E('acto','Buggy o Polaris','Tú eliges cuál',2,F("¡Empezamos! Conduces por la ruta privada, entre la selva, y por la pista todoterreno. En cada vehículo caben hasta cuatro personas.",'z:buggy'),F("Al reservar eliges: buggy, que es de tubos y más económico, o Polaris, que es más grande.",'buggy-lodo','polaris-agua',h=('Buggy o Polaris','Lo eliges al reservar')),F(MAYOR+" Si alguien quiere manejar uno solo, lleva un suplemento.",'polaris-pista',h=('Para conducir','Con 18 años y licencia')),n=4),
E('vuelo','El circuito de zip line','6 líneas y un puente colgante',3,F("Después, a volar. Recorres seis líneas, cruzas un puente colgante, y sobrevuelas el cenote Blue Lagoon.",'z:'),F("El Mega Splash cierra el circuito, y aterrizas en el agua.",'zipline-splash',h=('Mega Splash','Terminas en el agua')),n=5),
E('caballos','El paseo a caballo','Con guía y con casco',4,F("Luego, a caballo. Con el casco puesto, sigues al guía por senderos rodeados de naturaleza.",'z:caballo'),n=6),
E('rios','Sacred River y Jungle River','Dos ríos',5,F("Y al agua: avanzas por el Sacred River, entre paredes de roca. Después te dejas llevar en flotador por el Jungle River, entre cortinas de agua y una caverna.",'z:rios'),F("¡Es de lo más refrescante del día!",'sacred-river-canon'),n=7),
*D,
E('turnos','¿Qué turnos hay?','Primero o segundo',8,F("Como dura más, el Full Access solo sale en el primer turno o en el segundo, todos los días.",'l:'),MICHES,l=T3[:2]),
*incluye('Las cuatro actividades','las cuatro actividades',8),
E('quien','¿Quién puede ir?','',8,F("Para el buggy, el Polaris, el zip line y el caballo tienes que medir al menos 1 metro con 30. En el zip line y a caballo, el peso máximo es de 127 kilos. Y los niños van acompañados por un adulto.",'l:'),l=['Estatura mínima: 1.30 m (4.26 pies)','Zip line y caballo: hasta 127 kg (280 lb)','Conducir: 18 años y licencia','Los niños, con un adulto']),
llevar(8,True),
E('mas','¿No quieres hacerlo todo?','También hay combos de dos',8,F("Si no quieres hacerlo todo, también puedes combinar solo dos actividades, desde cuatro horas y media, en cualquiera de los tres turnos.",'caballos-sendero','sacred-river-pared')),
*final('¡Nos vemos en el parque!',8)]
