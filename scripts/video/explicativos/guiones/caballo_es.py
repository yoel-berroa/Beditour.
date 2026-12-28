"""Paseo a caballo en Bávaro Adventure Park."""
from parque_base import *
IDIOMA='es';SALIDA='caballo';ESCENA='parque';PORTADA='caballos-pareja';U={}
V=dict(pista=['Hotel','Parque','Caballo','Cenote','Pueblo','Almuerzo','Hotel'],cierre='¡Nos vemos en el sendero!',fondoc='caballos-sendero',fondo='caballos-pareja')
G=[E('gancho','Paseo a caballo en Punta Cana','Así es, paso a paso',0,F("¿Te gustaría recorrer la naturaleza a caballo?",'caballos-pareja'),F("¡Hola! Soy Bedi, la cotorra de Beditours, y te cuento paso a paso cómo es el paseo a caballo en Punta Cana.",'caballos-sendero')),
*llegada('caballos-sendero'),
E('acto','El paseo a caballo','Con guía y con casco',2,F("¡Y ahora, a montar! Con el casco puesto, sigues al guía por senderos rodeados de naturaleza, dentro del parque.",'z:caballo'),F("Y mira quién se asoma por el camino: ¡un dinosaurio de tamaño real!",'caballo-dinosaurio',h=('¡Mira quién se asoma!','Un dinosaurio en el parque')),F("Ven con calzado deportivo cerrado, porque no se permiten chanclas durante el paseo.",'caballos-pareja',h=('¿Qué me pongo?','Calzado deportivo cerrado')),n=4),
*despues(5,3),turnos('El paseo a caballo está disponible',6),*incluye('Paseo a caballo con guía','el paseo a caballo',6),
E('quien','¿Quién puede ir?','',6,F("Para montar tienes que medir al menos 1 metro con 30, y pesar 127 kilos como máximo. Los niños van acompañados por un adulto.",'l:'),l=['Estatura mínima: 1.30 m (4.26 pies)','Peso máximo: 127 kg (280 lb)','Los niños, con un adulto']),
llevar(6),
combo('Caballo','el paseo a caballo',['buggy','polaris','zip','rios'],6),full(['Paseo a caballo','Zip line','Sacred River y Jungle River','Buggy o Polaris, tú eliges'],'paseo a caballo, zip line, los dos ríos, y buggy o Polaris',6),*final('¡Nos vemos en el sendero!',6)]
