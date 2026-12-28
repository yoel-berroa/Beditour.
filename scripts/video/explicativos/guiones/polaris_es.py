"""Polaris VIP en Bávaro Adventure Park."""
from parque_base import *
IDIOMA='es';SALIDA='polaris';ESCENA='parque';PORTADA='polaris-agua';U={}
V=dict(pista=['Hotel','Parque','Polaris','Cenote','Pueblo','Almuerzo','Hotel'],cierre='¡Arranca la aventura!',fondoc='polaris-pista',fondo='polaris-lodo')
G=[E('gancho','Polaris en Punta Cana','Así es, paso a paso',0,F("¿Te imaginas cruzar la selva al volante de un todoterreno?",'polaris-agua'),F("¡Hola! Soy Bedi, la cotorra de Beditours, y te cuento paso a paso cómo es el Polaris de Bávaro Adventure Park, en Punta Cana.",'polaris-pista')),
*llegada('polaris-lodo'),
E('acto','El recorrido en Polaris','Ruta de la selva y pista',2,F("¡Y ahora, al volante! Conduces un Polaris o un Can-Am por la ruta de la selva, y pasas por la pista todoterreno, en una antigua mina.",'z:polaris'),F("Vas a cruzar charcos de lodo, así que ven con ropa que se pueda ensuciar.",'polaris-agua','polaris-lodo',h=('Te vas a ensuciar','Lodo y charcos')),n=4),
E('cupo','¿Cuántos van en cada Polaris?','Hasta 4 personas',2,F("En cada vehículo caben hasta cuatro personas, y lo normal es compartirlo.",'polaris-lodo'),F("Si alguien quiere manejar uno solo, se puede, con un suplemento.",'polaris-pista',h=('¿Quieres manejar solo?','Lleva un suplemento')),F(MAYOR,'polaris-agua',h=('Para conducir','Con 18 años y licencia'))),
*despues(5,3),turnos('El Polaris está disponible',6),*incluye('Recorrido en Polaris','el recorrido en Polaris',6),
E('quien','¿Quién puede ir?','',6,F("Para participar tienes que medir al menos 1 metro con 30. Para conducir, tener 18 años o más, y licencia. Los niños van acompañados por un adulto.",'l:'),l=['Estatura mínima: 1.30 m (4.26 pies)','Conducir: 18 años y licencia','Los niños, con un adulto']),
llevar(6,True),
E('dif','¿Buggy o Polaris?','Tú eliges',6,F("¿Buggy o Polaris? El Polaris es un todoterreno más grande.",'polaris-pista'),F("El buggy es de tubos, y más económico. Los dos hacen un recorrido todoterreno.",'buggy-ruta')),
combo('Polaris','el Polaris',['zip','caballo','rios'],6),full(['Polaris','Zip line','Paseo a caballo','Sacred River y Jungle River'],'Polaris, zip line, paseo a caballo y los dos ríos',6),mar('Polaris','polaris-lodo',6),*final('¡Nos vemos en la selva!',6)]
