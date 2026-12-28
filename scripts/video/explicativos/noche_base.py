"""Partes comunes de las dos experiencias de noche del parque."""
from parque_base import *
IDIOMA='es';ESCENA='parque';U={}
def llegada_noche(foto):return [
 E('hotel','Te recogemos en tu hotel','Recogida: 5:30 p. m.',0,F("Primero, te recogemos en tu hotel. La recogida es a las 5:30 de la tarde, y te la confirmamos por WhatsApp.",'d:hotel'),n=1),
 E('camino','Rumbo al parque','Bávaro Adventure Park',1,F("Y te llevamos a Bávaro Adventure Park. El transporte de ida y vuelta está incluido.",'r:HT:PQ'),n=2),
 E('charla','Charla de seguridad','Antes de empezar',1,F("Al llegar, el equipo te entrega el material y te explica las normas de seguridad.",foto),n=3),GUARDAR]
def fiesta(n):return [
 E('cenote','Una sorpresa en el cenote','Cenote Blue Lagoon',3,F("Después vas al cenote Blue Lagoon, donde te espera una sorpresa. ¡Esa no te la cuento!",'noche-piscina'),n=n),
 E('coctel','Hora de cócteles','Junto a la cascada',4,F("Luego, cócteles junto a la piscina con cascada, iluminada de noche.",'noche-bano'),n=n+1),
 E('cena','Cena y fiesta en la selva','Cena de tres tiempos',5,F("Y llega la cena de mar y tierra, de tres tiempos, con barra libre, y vino tinto o blanco.",'noche-plato'),F("Todo termina con una fiesta en la selva.",'noche-cena',h=('Cena y fiesta en la selva','¡A celebrar!')),n=n+2),
 E('regreso','De vuelta a tu hotel','Transporte incluido',6,F("Al terminar, te llevamos de regreso a tu hotel.",'r:PQ:HT:N'),n=n+3)]
def dias(que):return E('dias','¿Qué días hay?','De martes a sábado',6,F(que+" de martes a sábado. Son tres horas y media de experiencia, de 6:30 a 10:00 de la noche.",'l:'),l=['De martes a sábado','Recogida: 5:30 p. m.','Experiencia: 6:30 a 10:00 p. m.'])
def incluye_noche(act,dicho):return [
 E('incluye','¿Qué está incluido?','',6,F(f"Está incluido el transporte de ida y vuelta, el equipo de seguridad, {dicho}, la sorpresa en el cenote, los cócteles, la cena, la barra libre y la fiesta.",'l:'),l=['Transporte ida y vuelta','Equipo de seguridad',act,'Sorpresa en el cenote','Hora de cócteles','Cena de mar y tierra','Barra libre y vino','Fiesta en la selva']),
 E('noinc','¿Qué no incluye?','Se paga aparte',6,F("No incluye las fotografías, las propinas, los recuerdos ni el casillero.",'l:'),l=['Fotografías','Propinas y recuerdos','Casillero'])]
def llevar_noche(lic):return E('llevar','¿Qué debes llevar?','',6,F("Trae traje de baño, toalla, calzado deportivo cerrado, ropa ligera y una muda de ropa seca. Y algo de efectivo o tu tarjeta, para las fotos y el casillero."+(" Si vas a manejar, no olvides tu licencia." if lic else ''),'l:'),l=['Traje de baño','Toalla','Calzado deportivo cerrado','Ropa ligera y cómoda','Una muda de ropa seca','Algo de efectivo o tarjeta']+(['Licencia, si vas a manejar'] if lic else []))
def solo(otra,foto):return E('combo','¿Se puede combinar?','Es una noche completa',6,F("Esta experiencia no se combina con otra actividad, porque ya es una noche completa, con su propio horario, cena y barra libre.",'noche-cena',h=('¿Se puede combinar?','Es una noche completa')),F(otra,foto,h=('También de noche','Otra experiencia')))
def final_noche():return final('¡Nos vemos de noche!',6,'De martes a sábado',('noche-bano','noche-cena'))
