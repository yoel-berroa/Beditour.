"""Delfines · Explorer (nado con un delfín)."""
from delfines_base import *
from delfines_base import V as _V
SALIDA='delfines_explorer';PORTADA='baile';V=_V('paseo-vientre','baile','¡Nos vemos en el agua!')
G=[E('gancho','Nada con un delfín','Programa Explorer',0,F("¿Te imaginas que un delfín te lleve de paseo por el agua?",'paseo-vientre'),F("¡Hola! Soy Bedi, la cotorra de Beditours, y te cuento paso a paso cómo es Explorer, el nado con un delfín en Punta Cana.",'baile')),
*LLEGADA,
E('acto','¡A nadar con el delfín!','50 minutos en el agua',2,F("¡Y al agua! Pasas 50 minutos nadando con un delfín, en un grupo de hasta 12 personas.",'baile'),
 F("Lo tomas de las aletas, bailas con él, y te da un beso.",'z:baile','beso-delfin',h=('Baile y beso','De la mano del delfín')),
 F("Aprendes las señas de los entrenadores, y lo ves saltar por encima de ti.",'z:salto1','salto-grupo',h=('El gran salto','Por encima de ti')),
 F("Y lo mejor: el paseo sobre el vientre. El delfín se pone boca arriba, te agarras de él, y te lleva por el agua.",'z:vientre','paseo-vientre',h=('Paseo sobre el vientre','El delfín te lleva')),n=3),
*DESPUES,quien_nada('baile','paseo-vientre'),*horarios('salto-palmeras'),*incluye('50 minutos con un delfín','los 50 minutos de nado con el delfín'),LLEVAR,
E('otros','¿Alguien no sabe nadar?','Otros dos programas',5,F("Si alguien de tu grupo no sabe nadar, mide menos de 1 metro, o tiene hasta 6 meses de embarazo, lo suyo es el programa Funtastic.",'encuentro',h=('¿Alguien no sabe nadar?','Su programa es Funtastic')),F("¿Y si quieres más emoción? En el Royal Excellence, nadas con dos delfines.",'empuje-pies',h=('¿Quieres más emoción?','Royal Excellence')),F("Puedes combinar los programas en una sola reserva.",'salto-grupo',h=('Un programa para cada uno','En una sola reserva'))),
*final('¡Nos vemos en el agua!','¡Nos vemos en el agua!','salto-grupo','baile')]
