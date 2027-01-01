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
// Hora de la hoja del parque para ese hotel y turno: el formulario la deja en las observaciones. Sin hora, se coordina por WhatsApp.
// [WhatsApp, recogida]
const pick={
 es:["Hola, {n}. Te contactamos de Beditours con relación a tu reserva para {t} del día {d}.","Te recogemos a las {h} en {p}."],
 en:["Hello, {n}. This is Beditours regarding your booking for {t} on {d}.","We will pick you up at {h} at {p}."],
 fr:["Bonjour, {n}. Beditours vous contacte au sujet de votre réservation pour {t} du {d}.","Nous venons vous chercher à {h}. Lieu : {p}."],
 pt:["Olá, {n}. Aqui é a Beditours. Escrevemos sobre sua reserva para {t} no dia {d}.","Buscamos você às {h}. Local: {p}."],
 it:["Ciao, {n}. Ti scriviamo da Beditours per la tua prenotazione per {t} del {d}.","Ti veniamo a prendere alle {h}. Luogo: {p}."],
 de:["Hallo, {n}. Hier ist Beditours zu deiner Buchung für {t} am {d}.","Wir holen dich um {h} ab. Ort: {p}."]};
// Quien va directo al parque: [llegada, inicio] de cada turno; el 4 es el de noche (igual que btParkOwn en parque.js).
export const parkOwn={1:["8:30 AM","9:00 AM"],2:["11:30 AM","12:00 PM"],3:["1:30 PM","2:00 PM"],4:["5:30 PM","6:00 PM"]};
export const parkArrive={es:"Tienes que estar en el parque a las {h}. Tu turno empieza a las {s}.",en:"You need to be at the park at {h}. Your slot starts at {s}.",fr:"Vous devez être au parc à {h}. Votre créneau commence à {s}.",pt:"Você precisa estar no parque às {h}. Seu turno começa às {s}.",it:"Devi essere al parco alle {h}. Il tuo turno inizia alle {s}.",de:"Sie müssen um {h} im Park sein. Ihr Turnus beginnt um {s}."};
// Saludo de WhatsApp sin prometer una hora: también lo usa delfines.
export const waHello=lang=>pick[Object.hasOwn(pick,lang||"")?lang:"es"][0];
export const parkPickup=x=>{
 const m=isPark(x.tour)&&String(x.notes||"").match(/Hora de recogida según el parque: ([01]?\d|2[0-3]):([0-5]\d)(?!\d)/);if(!m)return null;
 const h=Number(m[1]),time=(h%12||12)+":"+m[2]+(h<12?" AM":" PM"),w=pick[Object.hasOwn(pick,x.lang||"")?x.lang:"es"];
 const place=String(x.pickup||"").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g," ").trim().slice(0,200);
 return {time,hello:w[0],line:w[1].replace(/\{([hp])\}/g,(_,k)=>k==="h"?time:place)};
};
