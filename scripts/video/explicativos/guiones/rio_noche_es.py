"""Sacred River de noche en Bávaro Adventure Park."""
from noche_base import *
SALIDA='rio_noche';PORTADA='noche-sacred-river'
V=dict(noche=1,pista=['Hotel','Parque','Sacred River','Cenote','Cócteles','Cena','Hotel'],cierre='¡Nos vemos de noche!',fondoc='noche-piscina',fondo='noche-cueva')
G=[E('gancho','Sacred River de noche','Con cena y barra libre',0,F("¿Te imaginas un río subterráneo, a la luz de las antorchas?",'noche-pareja'),F("¡Hola! Soy Bedi, la cotorra de Beditours, y te cuento paso a paso cómo es el Sacred River de noche, en Punta Cana.",'noche-sacred-river')),
*llegada_noche('noche-entrada'),
E('acto','El río de noche','Iluminado con antorchas',2,F("¡Y ahora, al agua! Con tu chaleco salvavidas, te deslizas por el río subterráneo, iluminado con antorchas.",'z:rio:N'),F("Pasas por la cueva, y junto al gran rostro de piedra. ¡De noche impresiona todavía más!",'noche-cueva','noche-sacred-river',h=('El río de noche','Cueva y rostro de piedra')),n=4),
*fiesta(5),dias('El Sacred River de noche sale'),*incluye_noche('Sacred River de noche','el recorrido por el río'),
E('quien','¿Quién puede ir?','Desde los 3 años',6,F("Se puede ir desde los 3 años. Y los niños de 3 a 12 años van siempre acompañados por un adulto.",'l:'),l=['Desde los 3 años','De 3 a 12 años, con un adulto']),
llevar_noche(False),solo('Y si prefieres manejar, también está el Polaris de noche, por la selva.','noche-polaris'),*final_noche()]
