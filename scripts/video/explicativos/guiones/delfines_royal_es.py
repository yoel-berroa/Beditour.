"""Delfines · Royal Excellence (nado con dos delfines)."""
from delfines_base import *
from delfines_base import V as _V
SALIDA='delfines_royal';PORTADA='empuje-pies';PORTADA_IZQ=True;V=_V('dos-delfines','empuje-pies','¡Prepárate para volar!')
G=[E('gancho','Nada con dos delfines','Programa Royal Excellence',0,F("¿Y si dos delfines te empujan por los pies, a toda velocidad?",'empuje-pies'),F("¡Hola! Soy Bedi, la cotorra de Beditours, y te cuento paso a paso cómo es Royal Excellence, el programa más completo con delfines en Punta Cana.",'dos-delfines')),
*LLEGADA,
E('acto','¡A nadar con dos delfines!','60 minutos en el agua',2,F("¡Y al agua! Pasas 60 minutos con dos delfines, en un grupo de hasta 10 personas.",'dos-delfines'),
 F("Primero, te presentan a los dos delfines que van a nadar contigo.",'z:presenta',h=('Conoce a tus delfines','Presentación personalizada')),
 F("Luego viene el empuje de pies. Los entrenadores te preparan, y los delfines te impulsan por los pies, a toda velocidad.",'z:pies','empuje-velocidad',h=('Empuje de pies','¡A toda velocidad!')),
 F("También haces el paseo de aleta. Te agarras de los dos delfines, y te llevan por el agua.",'z:aletas','paseo-aleta',h=('Paseo de aleta','Con dos delfines')),
 F("Y para terminar de sorprenderte, los delfines saltan por encima de ti.",'z:salto2','salto-palmeras',h=('El gran salto','Por encima de ti')),n=3),
*DESPUES,quien_nada('dos-delfines','paseo-aleta'),*horarios('salto-palmeras'),*incluye('60 minutos con dos delfines','los 60 minutos de nado con dos delfines'),LLEVAR,
E('otros','¿Alguien no sabe nadar?','Otros dos programas',5,F("Si alguien de tu grupo no sabe nadar, mide menos de 1 metro, o tiene hasta 6 meses de embarazo, lo suyo es el programa Funtastic.",'encuentro',h=('¿Alguien no sabe nadar?','Su programa es Funtastic')),F("Y en Explorer, nadas con un solo delfín, que baila contigo y te lleva de paseo.",'baile',h=('¿Algo más tranquilo?','Explorer, con un delfín')),F("Puedes combinar los programas en una sola reserva.",'salto-grupo',h=('Un programa para cada uno','En una sola reserva'))),
*final('¡Prepárate para volar sobre el agua!','¡Prepárate para volar!','salto-grupo','dos-delfines')]
