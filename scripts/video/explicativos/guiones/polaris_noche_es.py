"""Polaris de noche en Bávaro Adventure Park."""
from noche_base import *
SALIDA='polaris_noche';PORTADA='noche-polaris'
V=dict(noche=1,pista=['Hotel','Parque','Polaris','Cenote','Cócteles','Cena','Hotel'],cierre='¡Nos vemos de noche!',fondoc='noche-piscina',fondo='noche-piscina')
G=[E('gancho','Polaris de noche en Punta Cana','Con cena y barra libre',0,F("¿Te imaginas cruzar la selva de noche, con las luces encendidas?",'noche-polaris'),F("¡Hola! Soy Bedi, la cotorra de Beditours, y te cuento paso a paso cómo es el Polaris de noche en Punta Cana.",'noche-piscina')),
*llegada_noche('noche-polaris'),
E('acto','Polaris por la selva','Con las luces encendidas',2,F("¡Y ahora, al volante! Conduces por la selva, ya de noche, con las luces encendidas.",'z:polaris:N'),F("En cada vehículo caben hasta cuatro personas, y lo normal es compartirlo. Si alguien quiere manejar uno solo, lleva un suplemento.",'noche-polaris',h=('¿Cuántos van?','Hasta 4 personas')),F(MAYOR,'noche-polaris',h=('Para conducir','Con 18 años y licencia')),n=4),
*fiesta(5),dias('El Polaris de noche sale'),*incluye_noche('Polaris de noche','el recorrido en Polaris'),
E('quien','¿Quién puede ir?','',6,F("Para participar tienes que medir al menos 1 metro con 30. Y para conducir, tener 18 años o más, y licencia.",'l:'),l=['Estatura mínima: 1.30 m (4.26 pies)','Conducir: 18 años y licencia']),
llevar_noche(True),solo('Y si prefieres el agua, también está el Sacred River de noche, con antorchas.','noche-sacred-river'),*final_noche()]
