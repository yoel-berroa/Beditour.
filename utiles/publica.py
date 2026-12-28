"""Datos de YouTube de un video del parque, con capítulos reales. publica.py <clave>"""
import json,re,sys
S='/tmp/claude-0/s/941407730521/scratchpad/'
INC="Transporte de ida y vuelta, equipo de seguridad, {}, cenote Blue Lagoon, piscina con cascada, laberinto, pueblo dominicano y almuerzo típico."
NOI="Bebidas del almuerzo, fotografías, propinas, recuerdos y casillero.";NOC="Fotografías, propinas, recuerdos y casillero."
T3="Todos los días, tres turnos. La hora exacta de recogida varía según tu hotel y el turno. Desde Bayahíbe y Miches, solo primer turno y con suplemento de transporte."
MAN="Estatura mínima de 1.30 m (4.26 pies). Para conducir: 18 años o más y licencia. Los niños van con un adulto."
IN="Transporte de ida y vuelta, equipo de seguridad, {}, sorpresa en el cenote, hora de cócteles, cena de mar y tierra, barra libre, vino y fiesta en la selva."
TN="De martes a sábado. Recogida a las 5:30 p. m.; la experiencia es de 6:30 a 10:00 p. m."
D={
'buggy':dict(url='buggy-vip-punta-cana',arch='Buggy-en-Punta-Cana',t='Buggy en Punta Cana: así es la excursión, paso a paso',q='¿Te atreves a llenarte de lodo de pies a cabeza?',r='cómo es el buggy de Bávaro Adventure Park, en Punta Cana: la recogida en tu hotel, la ruta privada, la pista todoterreno, el cenote Blue Lagoon, el almuerzo y los combos que puedes armar',acto='El recorrido en buggy',inc=INC.format('recorrido en buggy'),noi=NOI,quien=MAN,tur=T3,tag='#Buggy #PuntaCana #RepublicaDominicana',alt='Dos personas cubiertas de lodo en un buggy, junto a la cotorra Bedi'),
'polaris':dict(url='polaris-punta-cana',arch='Polaris-en-Punta-Cana',t='Polaris en Punta Cana: así es la excursión, paso a paso',q='¿Te imaginas cruzar la selva al volante de un todoterreno?',r='cómo es el Polaris de Bávaro Adventure Park, en Punta Cana: la recogida en tu hotel, la ruta de la selva, la pista todoterreno, el cenote Blue Lagoon, el almuerzo y los combos que puedes armar',acto='El recorrido en Polaris',inc=INC.format('recorrido en Polaris o Can-Am'),noi=NOI,quien=MAN,tur=T3,tag='#Polaris #PuntaCana #RepublicaDominicana',alt='Dos todoterrenos cruzan un charco de lodo, junto a la cotorra Bedi'),
'caballo':dict(url='paseo-a-caballo-punta-cana',arch='Paseo-a-caballo-en-Punta-Cana',t='Paseo a caballo en Punta Cana: así es la excursión, paso a paso',q='¿Te gustaría recorrer la naturaleza a caballo?',r='cómo es el paseo a caballo en Punta Cana: la recogida en tu hotel, los senderos con guía, el cenote Blue Lagoon, el almuerzo y los combos que puedes armar',acto='El paseo a caballo',inc=INC.format('paseo a caballo con guía'),noi=NOI,quien="Estatura mínima de 1.30 m (4.26 pies) y peso máximo de 127 kg (280 lb). Los niños van con un adulto.",tur=T3,tag='#PaseoACaballo #PuntaCana #RepublicaDominicana',alt='Dos personas a caballo por un sendero verde, junto a la cotorra Bedi'),
'rios':dict(url='sacred-river-punta-cana',arch='Sacred-River-en-Punta-Cana',t='Sacred River en Punta Cana: así es la excursión, paso a paso',q='¿Te imaginas flotar por un río, entre paredes de roca?',r='cómo es el Sacred River en Punta Cana, que viene junto con el Jungle River: la recogida en tu hotel, los dos ríos, el cenote Blue Lagoon, el almuerzo y los combos que puedes armar',acto='Sacred River y Jungle River',inc=INC.format('Sacred River y Jungle River'),noi=NOI,quien="Los niños pueden ir a los ríos con un adulto. La estatura mínima de 1.30 m es para buggy, Polaris, zip line y caballo.",tur=T3,tag='#SacredRiver #PuntaCana #RepublicaDominicana',alt='Personas flotando en el Sacred River entre paredes de roca, junto a la cotorra Bedi'),
'full':dict(url='bavaro-adventure-park-punta-cana',arch='Full-Access-Bavaro-Adventure-Park',t='Bávaro Adventure Park: Full Access, todo en un día, paso a paso',q='¿Zip line, caballos, ríos y todoterreno en un solo día?',r='cómo es el Full Access de Bávaro Adventure Park, en Punta Cana: buggy o Polaris, zip line, paseo a caballo, Sacred River y Jungle River, con recogida en tu hotel, cenote y almuerzo',acto='Buggy o Polaris',inc=INC.format('buggy o Polaris, zip line, paseo a caballo, Sacred River y Jungle River'),noi=NOI,quien="Estatura mínima de 1.30 m (4.26 pies) en buggy, Polaris, zip line y caballo. Peso máximo de 127 kg (280 lb) en zip line y caballo. Para conducir: 18 años o más y licencia. Los niños van con un adulto.",tur="Todos los días, en el primer o el segundo turno. Dura desde 6 horas y media. Desde Bayahíbe y Miches, solo primer turno y con suplemento de transporte.",tag='#BavaroAdventurePark #PuntaCana #RepublicaDominicana',alt='Mujer con casco en la zip line sobre los árboles, junto a la cotorra Bedi'),
'polaris_noche':dict(url='polaris-de-noche-punta-cana',arch='Polaris-de-noche-en-Punta-Cana',t='Polaris de noche en Punta Cana: así es, paso a paso',q='¿Te imaginas cruzar la selva de noche, con las luces encendidas?',r='cómo es el Polaris de noche en Punta Cana: la recogida en tu hotel, el recorrido por la selva, la sorpresa en el cenote, los cócteles, la cena de mar y tierra y la fiesta',acto='Polaris por la selva de noche',inc=IN.format('recorrido en Polaris'),noi=NOC,quien="Estatura mínima de 1.30 m (4.26 pies). Para conducir: 18 años o más y licencia.",tur=TN,tag='#Polaris #PuntaCana #RepublicaDominicana',alt='Pareja en Polaris con las luces encendidas de noche, junto a la cotorra Bedi'),
'rio_noche':dict(url='sacred-river-de-noche-punta-cana',arch='Sacred-River-de-noche-en-Punta-Cana',t='Sacred River de noche en Punta Cana: así es, paso a paso',q='¿Te imaginas un río subterráneo a la luz de las antorchas?',r='cómo es el Sacred River de noche en Punta Cana: la recogida en tu hotel, el río con antorchas, la sorpresa en el cenote, los cócteles, la cena de mar y tierra y la fiesta',acto='El río de noche, con antorchas',inc=IN.format('recorrido por el Sacred River'),noi=NOC,quien="Desde los 3 años. Los niños de 3 a 12 años van con un adulto.",tur=TN,tag='#SacredRiver #PuntaCana #RepublicaDominicana',alt='Grupo con chalecos frente a un rostro de piedra iluminado, junto a la cotorra Bedi'),
'catamaran':dict(url='catamaran-privado-punta-cana',arch='Catamaran-privado-en-Punta-Cana',t='Catamarán privado en Punta Cana: así es, paso a paso',q='¿Te imaginas un catamarán solo para ti y tu gente?',r='cómo es el catamarán privado en Punta Cana: la recogida en tu hotel, la navegación por la costa, el snorkel, la playa semivirgen, la barra libre y las diferencias entre el regular y el premium',acto='Navegación por la costa',inc="Transporte de ida y vuelta, catamarán privado, equipo de seguridad y de snorkel, playa semivirgen, animación y barra libre.",noi=NOC,quien="Grupos de 15 a 70 personas. No se recomienda para personas con movilidad reducida.",tur="Todos los días, por la mañana. El regular tiene 3 horas de navegación y el premium, 4. Desde Bayahíbe y Miches, con suplemento de transporte.",tag='#Catamaran #PuntaCana #RepublicaDominicana',alt='Catamarán verde sobre el mar turquesa, junto a la cotorra Bedi'),
}
CAP={'que':'Qué es el Full Access','hotel':'Traslado desde tu hotel','charla':'Charla de seguridad y casillero','acto':None,'cupo':'Cuántas personas van y quién conduce','sagrado':'Sacred River, paso a paso','jungla':'Jungle River, cenote y pueblo','vuelo':'Circuito de zip line','caballos':'Paseo a caballo y los dos ríos','rios':'Sacred River y Jungle River','snk':'Snorkel y playa semivirgen','cenote':'Cenote, pueblo y laberinto','coctel':'Cócteles, cena y fiesta','comida':'Almuerzo y piscina con cascada','fiesta':'Barra libre y regreso','regreso':'Regreso y duración','regular':'Catamarán regular y premium','turnos':'Turnos','dias':'Días y horario','incluye':'Qué incluye y qué no','quien':'Quién puede ir y qué llevar','dif':'¿Es el buggy de Playa Macao?','combo':'Combos con otras actividades','full':'Full Access: todo en un día','mar':'Parque y mar con catamarán','mas':'Combos de dos, pago y cancelación','pago':'Pago','cambio':'Cancelación y mal tiempo'}
def datos(k):
 v=D[k];sp=json.load(open(S+f'v_{k}/spec.json'));c=[(0,v['t'].split(':')[0])]
 for e in sp['esc']:
  n=v['acto'] if e['k']=='acto' else CAP.get(e['k'])
  if k=='polaris' and e['k']=='dif':n='¿Buggy o Polaris? Y los combos'
  if k in('polaris_noche','rio_noche') and e['k']=='combo':n='¿Se puede combinar?'
  if k in('polaris_noche','rio_noche') and e['k']=='cenote':n='Sorpresa en el cenote, cócteles y cena'
  if n and e['k'] in('pago',) and k!='catamaran':n='Pago, cancelación y mal tiempo'
  if 'noche' in k and e['k']=='regreso':n='Regreso, días y horario'
  if k=='catamaran':n={'charla':'Charla de seguridad y navegación','fiesta':'Barra libre, regular o premium'}.get(e['k'],n)
  if not n:continue
  a=int(e['a'])+(e['a']%1>0)
  if a-c[-1][0]>=10 and sp['dur']-a>=10:c.append((a,n))
 cap='\n'.join(f'{a//60}:{a%60:02d} {n}' for a,n in c)
 d=f"""{v['q']} Bedi, la cotorra de Beditours, te explica paso a paso {v['r']}.

Precios y reservas: https://beditours.com/{v['url']}

CAPÍTULOS
{cap}

INCLUYE
{v['inc']}

NO INCLUYE
{v['noi']}

QUIÉN PUEDE IR
{v['quien']}

{'DÍAS Y HORARIO' if 'noche' in k or k=='catamaran' else 'TURNOS'}
{v['tur']}

{v['tag']}"""
 assert not re.search(r'[<>]|US\$',d);t=v['t']+' | Beditours';assert len(t)<100
 return dict(clave=k.replace('_','-')+'-es',archivo=f"https://raw.githubusercontent.com/yoel-berroa/Beditour./videos-youtube/{v['arch']}.mp4",idioma='es',visibilidad='public',titulo=t,descripcion=d,subtitulos=open(S+f'v_{k}/subtitulos.srt').read())
if __name__=='__main__':
 L=[datos(k) for k in sys.argv[1:]];json.dump(L,open(S+'rama/datos.json','w'),ensure_ascii=False);print('\n\n'.join(x['titulo']+'\n'+x['descripcion'][:1400] for x in L))
