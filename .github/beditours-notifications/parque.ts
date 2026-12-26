// Bávaro Adventure Park: el paquete reservado es el nombre de la excursión; aquí se pasa al idioma del cliente.
const words={
 "Sacred River y Jungle River":{en:"Sacred River and Jungle River",fr:"Sacred River et Jungle River",pt:"Sacred River e Jungle River",it:"Sacred River e Jungle River",de:"Sacred River und Jungle River"},
 "Paseo a caballo":{en:"Horseback ride",fr:"Balade à cheval",pt:"Passeio a cavalo",it:"Passeggiata a cavallo",de:"Ausritt"},
 "Catamarán privado":{en:"Private catamaran",fr:"Catamaran privé",pt:"Catamarã privado",it:"Catamarano privato",de:"Privater Katamaran"},
 "Catamarán":{en:"Catamaran",fr:"Catamaran",pt:"Catamarã",it:"Catamarano",de:"Katamaran"},
 "de noche":{en:"at night",fr:"de nuit",pt:"à noite",it:"di notte",de:"bei Nacht"},
 "Access con ":{en:"Access with ",fr:"Access avec ",pt:"Access com ",it:"Access con ",de:"Access mit "}};
export const isPark=t=>String(t||"").startsWith("Adventure Park · ");
export const parkName=(t,lang)=>isPark(t)?Object.entries(words).reduce((s,[es,w])=>s.replaceAll(es,w[lang]||es),String(t)):null;
const slot={es:"Turno",en:"Time slot",fr:"Créneau",pt:"Turno",it:"Turno",de:"Turnus"},night={es:"Noche",en:"Night",fr:"Nuit",pt:"Noite",it:"Notte",de:"Abend"},alone={es:"Van solos en su vehículo",en:"Riding alone",fr:"Seuls dans leur véhicule",pt:"Sozinhos no veículo",it:"Da soli nel veicolo",de:"Allein im Fahrzeug"};
export const parkRows=(p,lang)=>p?[[slot[lang]||slot.es,p.shift===4?night[lang]||night.es:p.shift],...(p.solo?[[alone[lang]||alone.es,p.solo]]:[])]:[];
