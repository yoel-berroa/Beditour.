"""Delfines · Funtastic (sin saber nadar)."""
from delfines_base import *
from delfines_base import V as _V
SALIDA='delfines_funtastic';PORTADA='beso-delfin';V=_V('encuentro','beso-delfin','¡Te espera un beso!')
G=[E('gancho','Delfines sin saber nadar','Programa Funtastic',0,F("¿Quieres conocer a un delfín, pero no sabes nadar?",'beso-delfin'),F("¡Hola! Soy Bedi, la cotorra de Beditours, y te cuento paso a paso cómo es el programa Funtastic, el más tranquilo con delfines en Punta Cana.",'encuentro')),
*LLEGADA,
E('acto','¡Al agua con el delfín!','40 minutos en el agua',2,F("¡Y llega el momento! Pasas 40 minutos en el agua, en un grupo de hasta 20 personas, con un delfín.",'encuentro'),
 F("Primero, el delfín te saluda con la aleta.",'z:saludo',h=('Saludo de aleta','¡Mucho gusto!')),
 F("Luego, te da un beso. Ten lista la sonrisa.",'z:beso','beso-bajo-agua',h=('El beso del delfín','Ten lista la sonrisa')),
 F("Y también aprendes cómo es su cuerpo, y cómo podemos protegerlos.",'z:aprende',h=('Conoce a los delfines','Y cómo cuidarlos')),n=3),
*DESPUES,
E('quien','¿Quién puede ir?','Ideal para familias',5,F("Funtastic es para cualquier nivel. No necesitas saber nadar, así que es ideal para familias.",'abrazo'),
 F("Los niños pueden participar desde 1 año, y los menores de 8 van con un adulto. Quien mide menos de 1 metro participa gratis, con un adulto que paga.",'l:'),
 F("Si estás embarazada, puedes participar hasta los 6 meses. Con más de 6 meses, por seguridad, no se permite.",'beso-delfin',h=('¿Estás embarazada?','Hasta los 6 meses')),F(SALUD,'encuentro',h=('¿Una condición de salud?','Escríbenos antes')),l=['No necesitas saber nadar','Desde 1 año de edad','Menores de 8, con un adulto']),
*horarios('encuentro'),*incluye('40 minutos con un delfín','los 40 minutos con el delfín'),LLEVAR,
E('otros','¿Y si alguien sabe nadar?','Otros dos programas',5,F("¿En tu grupo hay quien sabe nadar? En Explorer, el delfín te lleva de paseo. Y en el Royal Excellence, nadas con dos delfines.",'paseo-vientre','empuje-pies'),F("Puedes combinar los programas en una sola reserva.",'salto-grupo',h=('Un programa para cada uno','En una sola reserva'))),
*final('¡El delfín te espera con un beso!','¡Te espera un beso!','encuentro','abrazo')]
