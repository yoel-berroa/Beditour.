"""Sacred River y Jungle River en Bávaro Adventure Park."""
from parque_base import *
IDIOMA='es';SALIDA='rios';ESCENA='parque';PORTADA='sacred-river-canon';U={}
V=dict(pista=['Hotel','Parque','Los ríos','Cenote','Pueblo','Almuerzo','Hotel'],cierre='¡Nos vemos en el río!',fondoc='sacred-river-pared',fondo='sacred-river-cueva')
G=[E('gancho','Sacred River en Punta Cana','Y también Jungle River',0,F("¿Te imaginas flotar por un río, entre paredes de roca?",'sacred-river-canon'),F("¡Hola! Soy Bedi, la cotorra de Beditours, y te cuento paso a paso cómo es el Sacred River en Punta Cana, que viene junto con el Jungle River.",'sacred-river-pared','jungle-river')),
*llegada('sacred-river-pared'),
E('acto','Dos ríos en una excursión','Sacred River y Jungle River',2,F("¡Y ahora, al agua! Primero avanzas por el Sacred River, y después te dejas llevar en flotador por el Jungle River.",'z:rios'),n=4),
E('sagrado','Sacred River','Entre paredes de roca',2,F("En el Sacred River vas entre paredes de roca y vegetación, y pasas por una cueva de agua turquesa.",'sacred-river-canon','sacred-river-cueva'),F("Y te encuentras con un rostro gigante, tallado en la piedra.",'sacred-river-rostro',h=('Sacred River','El rostro de piedra'))),
E('jungla','Jungle River','En flotador',2,F("En el Jungle River te sientas en tu flotador, y la corriente te lleva entre cortinas de agua y una caverna.",'jungle-river','jungle-river-cascada')),
*despues(5,3),turnos('Los dos ríos están disponibles',6),*incluye('Sacred River y Jungle River','los dos ríos',6),
E('quien','¿Pueden ir los niños?','Sí, con un adulto',6,F("Los niños sí pueden ir a los ríos, siempre acompañados por un adulto.",'jungle-river'),F("La estatura mínima, de 1 metro con 30, es para el buggy, el Polaris, el zip line y el caballo.",'l:',h=('Estatura mínima','1.30 m (4.26 pies)')),l=['Buggy y Polaris: 1.30 m','Zip line: 1.30 m','Paseo a caballo: 1.30 m']),
llevar(6),
combo('Ríos','los ríos',['buggy','polaris','zip','caballo'],6),full(['Sacred River y Jungle River','Zip line','Paseo a caballo','Buggy o Polaris, tú eliges'],'los dos ríos, zip line, paseo a caballo, y buggy o Polaris',6),mar('los dos ríos, zip line','zipline-altura',6),*final('¡Nos vemos en el río!',6)]
