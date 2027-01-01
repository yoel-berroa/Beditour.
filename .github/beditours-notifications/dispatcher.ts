import {parkName,parkRows,parkPickup,waHello} from "./parque.ts";
import {day} from "./fecha.ts";
import {INI,FIN,titulo,parrafos,boton,bloque,recuadro,pal,semana,aviso} from "./carta.ts";
import {question} from "./reviews.ts";
import {bookingReport} from "./embudo.ts";
import {aiLines} from "./ia.ts";
import {uniqueLines} from "./unicas.ts";
import {channelReport} from "./canales.ts";
import {guideNotice} from "./guia.ts";
import {rivalReport} from "./competencia.ts";
import {receiptMail,receiptCopy,receiptTelegram,cashButton} from "./recibo.ts";
import {collect,excursions} from "./busquedas.ts";
import {pick,messages} from "./maps.ts";
import {balanceTelegram,balanceMail,balanceLink} from "./saldo.ts";
import {readDisputes,disputeMessage,sendPdf} from "./disputas.ts";
import {jetMail,jetName,jetShift,jetUnits,jetNote,jetButtons,jetMeeting,taxiStop} from "./jetski.ts";
import {payerMail,payerTelegram} from "./titular.ts";
import {readApproved,approvedMessage} from "./aprobado.ts";
import {readRefunds,refundMessage} from "./devoluciones.ts";
import {checkinMail,morning,confirmed,status} from "./verificacion.ts";
const env=k=>Deno.env.get(k)?.trim()||"";
const rawToken=env("TELEGRAM_BOT_TOKEN"),rawChat=env("TELEGRAM_CHAT_ID");
const token=rawToken.replace(/[\s\u200B-\u200F\uFEFF]/g,"").replace(/%3A/ig,":").replace(/：/g,":").match(/(?:^|\D)([0-9]{5,15}:[A-Za-z0-9_-]{30,60})(?![\w-])/)?.[1]||"";
const chat=rawChat.match(/^(?:(?:TELEGRAM_CHAT_ID|Id)\s*[:=]\s*)?["']?([1-9]\d{4,15})["']?$/i)?.[1]||"";
const resend=env("RESEND_API_KEY");
const root=env("SUPABASE_URL"), sender="Beditours <reservas@beditours.com>";
async function db(name,body={}){
 const key=env("SUPABASE_SERVICE_ROLE_KEY");
 const r=await fetch(root+"/rest/v1/rpc/bt_notify_"+name,{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify(body),signal:AbortSignal.timeout(6500)});
 if(!r.ok){const code=(await r.json().catch(()=>({}))).code;throw Error("rpc_"+name+"_"+r.status+"_"+(/^[A-Z0-9]+$/.test(code)?code:"error"))}
 const content=await r.text();return content?JSON.parse(content):null;
}
async function provider(url,body,headers={}){
 try{
  const r=await fetch(url,{method:body?"POST":"GET",headers:{"Content-Type":"application/json",...headers},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(8500),redirect:"error"});
  const data=await r.json().catch(()=>({}));
  return {status:r.status,ok:r.ok,data,wait:Number(r.headers.get("retry-after"))||data.parameters?.retry_after,quota:Object.fromEntries([...r.headers].filter(([k,v])=>/quota|ratelimit/.test(k)&&/^[0-9.]+$/.test(v)))};
 }catch{return {status:0,ok:false,data:{}}}
}
const tg=(op,data={})=>provider("https://api.telegram.org/bot"+token+"/"+op,data);
const mail=(path,body=null,key="")=>provider("https://api.resend.com/"+path,body,{Authorization:"Bearer "+resend,...(key?{"Idempotency-Key":key}:{})});
const bot=p=>db("bot",{p}),manage=p=>db("manage",{p});
async function hookSecret(){
 const data=new TextEncoder().encode("beditours-webhook-v1:"+token+":"+env("SUPABASE_SERVICE_ROLE_KEY"));
 return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",data)),b=>b.toString(16).padStart(2,"0")).join("");
}
function stats(s){
 return ["Reservas: "+s.bookings+" · Con seguimiento: "+s.tracked,"Correo aceptado · Admin "+s.admin+" · Clientes "+s.client,"Telegram aceptado: "+s.telegram+" · Webhook "+(s.quota.hook?"activo":"por revisar"),"Pendientes: "+s.pending+" · Fallos: "+s.failed+" · Revisar: "+s.review,"Entregas verificadas: "+s.delivered+" · Rechazos: "+s.rejected,"Uso conservador Resend: "+s.quota.day+"/100 día · "+s.quota.month+"/3000 mes","Base de datos: "+s.size+" MiB"].join("\n");
}

const site="https://beditours.com",panel=site+"/admin-reservas", link=ref=>panel+"?reserva="+encodeURIComponent(ref);
const money=x=>"US$"+Number(x).toLocaleString("en-US");
const clean=(s,len=250)=>String(s??"").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g," ").trim().slice(0,len);
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const rd=s=>new Date(s).toLocaleString("es-DO",{timeZone:"America/Santo_Domingo",hour12:false});
const dictionaries={
es:["Hola","Código","Excursión","Fecha","Hotel o punto de encuentro","Pasajeros","Turno","Total","Anticipo recibido","Saldo pendiente","Método de pago","Estado de la reserva","Efectivo","Tarjeta","Disponibilidad pendiente","Pago pendiente","Confirmada","Cancelada","Completada","Nuestro equipo se pondrá en contacto contigo personalmente a través de WhatsApp para comunicarte la hora exacta de recogida desde tu hotel o punto de encuentro.","Hola, {n}. Te contactamos de Beditours con relación a tu reserva para {t} del día {d}. Queremos coordinar la hora exacta de recogida desde tu hotel o punto de encuentro.","Recibimos tu solicitud","Salida","Pago","Pagado","Pendiente","Dobles","Familiares","Pendiente de confirmación","Lancha privada","Barco privado"],
en:["Hello","Code","Tour","Date","Hotel or meeting point","Passengers","Time slot","Total","Deposit received","Balance due","Payment method","Booking status","Cash","Card","Awaiting availability","Awaiting payment","Confirmed","Cancelled","Completed","Our team will contact you personally via WhatsApp to let you know the exact pickup time at your hotel or meeting point.","Hello, {n}. This is Beditours regarding your booking for {t} on {d}. We would like to arrange the exact pickup time at your hotel or meeting point.","We received your booking request","Departure","Payment","Paid","Pending","Double","Family","Awaiting confirmation","Private speedboat","Private boat"],
fr:["Bonjour","Code","Excursion","Date","Hôtel ou point de rencontre","Passagers","Créneau","Total","Acompte reçu","Solde dû","Mode de paiement","État de la réservation","Espèces","Carte","Disponibilité à vérifier","Paiement en attente","Confirmée","Annulée","Terminée","Notre équipe vous contactera personnellement sur WhatsApp pour vous communiquer l’heure exacte de prise en charge à votre hôtel ou au point de rencontre.","Bonjour, {n}. Beditours vous contacte au sujet de votre réservation pour {t} du {d}. Nous souhaitons convenir de l’heure exacte de prise en charge à votre hôtel ou au point de rencontre.","Nous avons reçu votre demande","Départ","Paiement","Payé","En attente","Doubles","Familiaux","En attente de confirmation","Vedette privée","Bateau privé"],
pt:["Olá","Código","Passeio","Data","Hotel ou ponto de encontro","Passageiros","Turno","Total","Sinal recebido","Saldo pendente","Forma de pagamento","Estado da reserva","Dinheiro","Cartão","Aguardando disponibilidade","Aguardando pagamento","Confirmada","Cancelada","Concluída","Nossa equipe entrará em contato pessoalmente pelo WhatsApp para informar o horário exato de saída do hotel ou ponto de encontro.","Olá, {n}. Aqui é a Beditours. Sobre sua reserva para {t} no dia {d}, queremos combinar o horário exato de saída do hotel ou ponto de encontro.","Recebemos sua solicitação","Saída","Pagamento","Pago","Pendente","Duplos","Familiares","Aguardando confirmação","Lancha privativa","Barco privativo"],
it:["Ciao","Codice","Escursione","Data","Hotel o punto di incontro","Passeggeri","Turno","Totale","Acconto ricevuto","Saldo dovuto","Metodo di pagamento","Stato della prenotazione","Contanti","Carta","Disponibilità da verificare","In attesa di pagamento","Confermata","Annullata","Conclusa","Il nostro team ti contatterà personalmente su WhatsApp per comunicarti l’orario esatto del prelievo in hotel o al punto di incontro.","Ciao, {n}. Ti scriviamo da Beditours per la tua prenotazione per {t} del {d}. Vorremmo concordare l’orario esatto del prelievo in hotel o al punto di incontro.","Abbiamo ricevuto la tua richiesta","Partenza","Pagamento","Pagato","In sospeso","Doppi","Familiari","In attesa di conferma","Motoscafo privato","Barca privata"],
de:["Hallo","Code","Ausflug","Datum","Hotel oder Treffpunkt","Gäste","Zeitfenster","Gesamt","Anzahlung erhalten","Restbetrag","Zahlungsart","Buchungsstatus","Bar","Karte","Verfügbarkeit wird geprüft","Zahlung ausstehend","Bestätigt","Storniert","Abgeschlossen","Unser Team wird dich persönlich per WhatsApp kontaktieren, um dir die genaue Abholzeit am Hotel oder Treffpunkt mitzuteilen.","Hallo, {n}. Hier ist Beditours. Zu deiner Buchung für {t} am {d} möchten wir die genaue Abholzeit am Hotel oder Treffpunkt vereinbaren.","Wir haben deine Anfrage erhalten","Abfahrt","Zahlung","Bezahlt","Ausstehend","Doppelsitzer","Familienfahrzeuge","Bestätigung ausstehend","Privates Schnellboot","Privates Boot"]
};
const tour=(x,l)=>x.jet?(l===dictionaries.es?jetName.es:jetName[x.lang]||jetName.es):x.tour==="Lancha privada"?l[29]:x.tour==="Barco privado"?l[30]:parkName(x.tour,l===dictionaries.es?"es":x.lang)||x.tour;
// Delfines: la hora sale de la hoja de Dolphin Explorer. Mientras el turno no esté confirmado se dice que es la del turno pedido.
// [confirmado, pedido, propuesto]
const dolphinWa={
 es:["Te recogemos a las {h} en {p}.","La recogida del turno que pediste es a las {h} en {p}. Te avisaremos cuando el turno quede confirmado.","Te proponemos otro turno para el día {o}, con recogida a las {h} en {p}. Dinos si te sirve."],
 en:["We will pick you up at {h} at {p}.","Pickup for the time slot you requested is at {h} at {p}. We will let you know once the slot is confirmed.","We can offer you another time slot on {o}, with pickup at {h} at {p}. Let us know if it works for you."],
 fr:["Nous venons vous chercher à {h}. Lieu : {p}.","La prise en charge pour le créneau demandé est à {h}. Lieu : {p}. Nous vous préviendrons dès que le créneau sera confirmé.","Nous vous proposons un autre créneau le {o}, avec prise en charge à {h}. Lieu : {p}. Dites-nous si cela vous convient."],
 pt:["Buscamos você às {h}. Local: {p}.","No turno que você pediu, buscamos você às {h}. Local: {p}. Avisaremos quando o turno estiver confirmado.","Propomos outro turno no dia {o}, e buscamos você às {h}. Local: {p}. Diga se serve para você."],
 it:["Ti veniamo a prendere alle {h}. Luogo: {p}.","Il prelievo per il turno che hai richiesto è alle {h}. Luogo: {p}. Ti avviseremo quando il turno sarà confermato.","Ti proponiamo un altro turno per il {o}, con prelievo alle {h}. Luogo: {p}. Facci sapere se ti va bene."],
 de:["Wir holen dich um {h} ab. Ort: {p}.","Die Abholung für deinen gewünschten Termin ist um {h}. Ort: {p}. Wir melden uns, sobald der Termin bestätigt ist.","Wir schlagen dir einen anderen Termin am {o} vor, mit Abholung um {h}. Ort: {p}. Sag uns, ob er dir passt."]};
// Por su cuenta: sin recogida. Se dice la hora del programa, la de estar en el parque para el check-in y un punto en el mapa, sin la ficha del parque.
// [confirmado, pedido, propuesto, llegada, programa, ver mapa]
const parkSpot="https://maps.google.com/?q=18.648560,-68.355780",dolphinOwn={
 es:["Tienes que estar en el parque a las {h} para el check-in.","Tienes que estar en el parque a las {h} para el check-in. Te avisaremos cuando quede confirmado.","Te proponemos otra hora para el día {o}: tienes que estar en el parque a las {h} para el check-in. Dinos si te sirve.","Check-in en el parque","📍 Cómo llegar"],
 en:["You need to be at the park at {h} for check-in.","You need to be at the park at {h} for check-in. We will let you know once it is confirmed.","We can offer you another time on {o}: you need to be at the park at {h} for check-in. Let us know if it works for you.","Check-in at the park","📍 How to get there"],
 fr:["Vous devez être au parc à {h} pour l’enregistrement.","Vous devez être au parc à {h} pour l’enregistrement. Nous vous préviendrons dès qu’il sera confirmé.","Nous vous proposons un autre horaire le {o} : vous devez être au parc à {h} pour l’enregistrement. Dites-nous si cela vous convient.","Enregistrement au parc","📍 Comment venir"],
 pt:["Você precisa estar no parque às {h} para o check-in.","Você precisa estar no parque às {h} para o check-in. Avisaremos quando estiver confirmado.","Propomos outro horário no dia {o}: você precisa estar no parque às {h} para o check-in. Diga se serve para você.","Check-in no parque","📍 Como chegar"],
 it:["Devi essere al parco alle {h} per il check-in.","Devi essere al parco alle {h} per il check-in. Ti avviseremo quando sarà confermato.","Ti proponiamo un altro orario per il {o}: devi essere al parco alle {h} per il check-in. Facci sapere se ti va bene.","Check-in al parco","📍 Come arrivare"],
 de:["Du musst um {h} zum Check-in im Park sein.","Du musst um {h} zum Check-in im Park sein. Wir melden uns, sobald es bestätigt ist.","Wir schlagen dir eine andere Zeit am {o} vor: Du musst um {h} zum Check-in im Park sein. Sag uns, ob es dir passt.","Check-in im Park","📍 Anfahrt"]};
// Hotel sin hora en la hoja del parque: el cliente eligió turno y el propietario le da la hora después.
const sinHora={"es":{"t":["Primer turno · temprano en la mañana","Segundo turno · a media mañana","Tercer turno · al mediodía","Turno único · por la mañana","Turno único · a media mañana"],"l":"La hora exacta de recogida te la damos por WhatsApp."},"en":{"t":["First slot · early morning","Second slot · mid-morning","Third slot · around midday","Only slot · morning","Only slot · mid-morning"],"l":"We will send you the exact pickup time on WhatsApp."},"fr":{"t":["Premier créneau · tôt le matin","Deuxième créneau · en milieu de matinée","Troisième créneau · vers midi","Créneau unique · le matin","Créneau unique · en milieu de matinée"],"l":"L’heure exacte de prise en charge vous sera envoyée par WhatsApp."},"pt":{"t":["Primeiro turno · cedo de manhã","Segundo turno · no meio da manhã","Terceiro turno · por volta do meio-dia","Turno único · de manhã","Turno único · no meio da manhã"],"l":"O horário exato da busca será enviado pelo WhatsApp."},"it":{"t":["Primo turno · la mattina presto","Secondo turno · a metà mattina","Terzo turno · verso mezzogiorno","Turno unico · la mattina","Turno unico · a metà mattina"],"l":"L’orario esatto del prelievo te lo inviamo su WhatsApp."},"de":{"t":["Erster Termin · früh am Morgen","Zweiter Termin · am Vormittag","Dritter Termin · gegen Mittag","Einziger Termin · am Morgen","Einziger Termin · am Vormittag"],"l":"Die genaue Abholzeit schicken wir per WhatsApp."}};
const turnoSinHora=(d,t,lang)=>(sinHora[lang]||sinHora.es).t[t==="B"?3:Object.keys(d.route.slots).length===1?4:{1:0,3:1,5:2}[t]];
function dolphinPickup(x){
 const d=x.dolphin,at=d&&["confirmed","requested","proposed"].includes(d.state)&&d.route?.slots?.[d.state==="confirmed"?d.final||d.requested:d.state==="proposed"?d.offer||d.requested:d.requested]?.[0];
 if(!at)return null;
 if(d.route.pending)return {hello:waHello(x.lang),line:turnoSinHora(d,d.final||d.offer||d.requested,x.lang)+". "+(sinHora[x.lang]||sinHora.es).l,hotel:true};
 const own=d.route.own,line=(own?dolphinOwn[x.lang]||dolphinOwn.es:dolphinWa[x.lang]||dolphinWa.es)[d.state==="confirmed"?0:d.state==="requested"?1:2]+(own?"\n"+parkSpot:"");
 return {hello:waHello(x.lang),line:line.replace(/\{([hpo])\}/g,(_,k)=>({h:clock(at),p:[clean(x.pickup),clean(d.route.meeting)].filter(Boolean).join(", "),o:day(d.offer_date||x.date,x.lang)})[k])};
}
function whatsapp(x){
 const l=dictionaries[x.lang]||dictionaries.es;
 if(!/^\+[1-9]\d{6,14}$/.test(x.phone))return null;
 const w=pal(x.lang),meet=jetMeeting(x),cab=taxiStop(x),park=riding(x)?null:parkPickup(x)||dolphinPickup(x),people=x.size||x.people;
 // Una idea por renglón y una línea en blanco entre bloques.
 const datos=["🏝️ *"+tour(x,l)+"*","📅 "+semana(x.date,x.lang)+" "+day(x.date,x.lang),...(people?["👥 "+l[5]+": "+people]:[]),...(meet||park&&!park.hotel||!x.pickup?[]:["📍 "+clean(x.pickup,200)]),"💵 "+l[7]+": "+money(x.total),"🔖 "+x.reference];
 const hora=park?["🕐 "+park.line]:meet?["📍 "+meet.line,...(meet.later?["🕐 "+meet.later]:[])]:["🕐 "+(riding(x)?porCoordinar[x.lang]||porCoordinar.es:w[6])];
 const msg=[w[4].replace("{n}",()=>clean(x.customer)),w[5],datos.join("\n"),...hora,...(cab?["🚕 "+cab.line+(cab.url?"\n"+cab.url:"")]:[]),w[7]].join("\n\n");
 return "https://wa.me/"+x.phone.slice(1)+"?text="+encodeURIComponent(msg);
}
const dolphinText={
 es:["Solicitud recibida · Pago pendiente","Acepta o rechaza el turno alternativo","Turno confirmado · Pago total disponible","Turno confirmado · Efectivo en la recogida o en el parque","Pago verificado","Solicitud cerrada sin cobro","Ver solicitud","Recogida","Acompañante","Menores de 1 m · Funtastic","Turno solicitado","Alternativa","Turno confirmado","Pago recibido · Turno por confirmar","Solicitud cerrada · Reembolso pendiente","Reserva recibida · Efectivo en la recogida o en el parque"],
 en:["Request received · Payment pending","Accept or decline the alternative slot","Slot confirmed · Full payment available","Slot confirmed · Cash at pickup or at the park","Payment verified","Request closed without charge","View request","Pickup","Observer","Under 1 m · Funtastic","Requested slot","Alternative","Confirmed slot","Payment received · Slot to be confirmed","Request closed · Refund pending","Booking received · Cash at pickup or at the park"],
 fr:["Demande reçue · Paiement en attente","Acceptez ou refusez le nouveau créneau","Créneau confirmé · Paiement intégral disponible","Créneau confirmé · Espèces à la prise en charge ou au parc","Paiement vérifié","Demande close sans frais","Voir la demande","Prise en charge","Accompagnateur","Moins de 1 m · Funtastic","Créneau demandé","Alternative","Créneau confirmé","Paiement reçu · Créneau à confirmer","Demande close · Remboursement en attente","Réservation reçue · Espèces à la prise en charge ou au parc"],
 pt:["Pedido recebido · Pagamento pendente","Aceite ou recuse o turno alternativo","Turno confirmado · Pagamento integral disponível","Turno confirmado · Dinheiro na recolha ou no parque","Pagamento verificado","Pedido encerrado sem cobrança","Ver pedido","Recolha","Acompanhante","Menores de 1 m · Funtastic","Turno solicitado","Alternativa","Turno confirmado","Pagamento recebido · Turno por confirmar","Pedido encerrado · Reembolso pendente","Reserva recebida · Dinheiro na recolha ou no parque"],
 it:["Richiesta ricevuta · Pagamento in attesa","Accetta o rifiuta il turno alternativo","Turno confermato · Pagamento totale disponibile","Turno confermato · Contanti al prelievo o al parco","Pagamento verificato","Richiesta chiusa senza addebito","Vedi richiesta","Prelievo","Accompagnatore","Sotto 1 m · Funtastic","Turno richiesto","Alternativa","Turno confermato","Pagamento ricevuto · Turno da confermare","Richiesta chiusa · Rimborso in attesa","Prenotazione ricevuta · Contanti al prelievo o al parco"],
 de:["Anfrage erhalten · Zahlung ausstehend","Ersatztermin annehmen oder ablehnen","Termin bestätigt · Gesamtzahlung möglich","Termin bestätigt · Barzahlung bei Abholung oder im Park","Zahlung bestätigt","Anfrage ohne Kosten geschlossen","Anfrage ansehen","Abholung","Begleitperson","Unter 1 m · Funtastic","Angefragter Termin","Alternative","Bestätigter Termin","Zahlung erhalten · Termin noch zu bestätigen","Anfrage geschlossen · Erstattung ausstehend","Buchung erhalten · Barzahlung bei Abholung oder im Park"]
};
// Rango de recogida de cada turno de buggy; la hora exacta se comunica después, según el hotel.
const buggyPickup={1:"7:10 – 8:10 AM",2:"10:10 – 11:10 AM",3:"1:10 – 2:10 PM"};
const newDay={es:"Acepta o rechaza el nuevo día",en:"Accept or decline the new day",fr:"Acceptez ou refusez le nouveau jour",pt:"Aceite ou recuse o novo dia",it:"Accetta o rifiuta il nuovo giorno",de:"Neuen Tag annehmen oder ablehnen"};
const clock=t=>{const [h,m]=String(t).split(":");return (h%12||12)+":"+m+(h<12?" AM":" PM")};
const foundNames={facebook:"Facebook",instagram:"Instagram",tiktok:"TikTok",friend:"Recomendación de un amigo",google:"Búsqueda en Google",maps:"Google Maps",chatgpt:"Recomendación de ChatGPT",claude:"Recomendación de Claude",perplexity:"Recomendación de Perplexity",gemini:"Recomendación de Gemini",copilot:"Recomendación de Copilot",grok:"Recomendación de Grok",metaai:"Recomendación de Meta AI",other:"Otra opción"};
// Recogida por coordinar (se hospeda en otro lugar): [título, estado, qué pasa ahora].
const ride={
 es:["Reserva recibida · Falta coordinar tu recogida","Recogida por coordinar","Te escribiremos por WhatsApp con el precio del traslado, si lo hay, y la hora de recogida. Todavía no tienes que pagar nada."],
 en:["Booking received · Pickup to be arranged","Pickup to be arranged","We will message you on WhatsApp with the transfer price, if any, and the pickup time. You do not have to pay anything yet."],
 fr:["Réservation reçue · Prise en charge à organiser","Prise en charge à organiser","Nous vous écrirons sur WhatsApp avec le prix du transfert, s’il y en a un, et l’heure de prise en charge. Vous n’avez encore rien à payer."],
 pt:["Reserva recebida · Transporte a combinar","Transporte a combinar","Escreveremos pelo WhatsApp com o preço do traslado, se houver, e o horário. Você ainda não precisa pagar nada."],
 it:["Prenotazione ricevuta · Trasferimento da organizzare","Trasferimento da organizzare","Ti scriveremo su WhatsApp con il prezzo del trasferimento, se previsto, e l’orario. Non devi ancora pagare nulla."],
 de:["Buchung erhalten · Abholung noch zu vereinbaren","Abholung noch zu vereinbaren","Wir schreiben Ihnen per WhatsApp den Preis für den Transfer, falls einer anfällt, und die Abholzeit. Sie müssen noch nichts bezahlen."]};
// Recogida por coordinar: la reserva se guarda como Punta Cana (sin traslado), pero el cliente eligió otra salida.
const salida=x=>riding(x)&&/Salida elegida: ([^.\n]+)\./.exec(String(x.notes||""))?.[1]||x.origin;
const porCoordinar={es:"Estamos coordinando tu recogida. Por aquí te confirmamos el precio del traslado, si lo hay, y la hora. Todavía no tienes que pagar nada.",en:"We are arranging your pickup. We will confirm the transfer price, if any, and the time here. You do not have to pay anything yet.",fr:"Nous organisons votre prise en charge. Nous vous confirmerons ici le prix du transfert, s’il y en a un, et l’heure. Vous n’avez encore rien à payer.",pt:"Estamos combinando sua busca. Confirmamos por aqui o preço do traslado, se houver, e o horário. Você ainda não precisa pagar nada.",it:"Stiamo organizzando il tuo trasferimento. Ti confermiamo qui il prezzo, se previsto, e l’orario. Non devi ancora pagare nulla.",de:"Wir organisieren Ihre Abholung. Hier bestätigen wir Ihnen den Transferpreis, falls einer anfällt, und die Uhrzeit. Sie müssen noch nichts bezahlen."};
const riding=x=>x.transfer==="pending";
const soon=x=>String(x.date)<=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Santo_Domingo"}).format(new Date(Date.now()+864e5));
const rideTitle=x=>(soon(x)?"🚨 URGENTE · ":"🚐 ")+"RECOGIDA POR COORDINAR"+(soon(x)?" · es para hoy o mañana":"");
const rideButton=x=>[{text:"🚐 Fijar traslado",callback_data:"tr:"+x.reference+":ask"}];
const roomRow=(x,admin)=>admin&&x.room?[["Habitación",clean(x.room,20)]]:[];
const foundRow=(x,admin)=>admin&&foundNames[x.found]?[["Cómo nos encontró",foundNames[x.found]+(x.foundNote?": "+clean(x.foundNote,120):"")]]:[];
function dolphinDetails(x,admin,l){
 const d=x.dolphin,w=dolphinText[admin?"es":x.lang]||dolphinText.es;
 const paid=x.paid==="paid",title=d.state==="proposed"&&d.offer_date?newDay[admin?"es":x.lang]||newDay.es:w[d.state==="rejected"?(paid?14:5):d.state==="requested"?(paid?13:d.method==="cash"?15:0):d.state==="proposed"?1:paid?4:d.method==="cash"?3:2];
 const current=d.final||d.offer||d.requested,slot=d.route.slots[current];
 // Al cliente, solo horas; el número de turno es de las hojas del parque y lo ve el propietario.
 const own=d.route.own,o=dolphinOwn[admin?"es":x.lang]||dolphinOwn.es,when=t=>clock(d.route.slots[t][0]),turn=t=>admin&&!own&&t!=="B"?t:d.route.pending?admin?"Único":turnoSinHora(d,t,x.lang):when(t);
 const rows=[[l[1],x.reference],...(admin?[["Cliente",clean(x.customer)],["WhatsApp",x.phone],["Correo",clean(x.email)],["Contacto",x.consent?"Por WhatsApp":"Solo por correo (no usa WhatsApp)"]]:[]),...foundRow(x,admin),
 [l[2],"Dolphin Explorer · Punta Cana"],[l[3],day(x.date,admin?"es":x.lang)],[l[4],(own?admin?"🚗 Va por su cuenta · Dolphin Explorer":"Dolphin Explorer":x.pickup)+(d.route.meeting?" · "+d.route.meeting:"")],...(admin&&d.route.free?[["⚠️ Hotel nuevo","No está en la lista. Coordina la recogida antes de confirmar; no puede pagar hasta que confirmes."]]:[]),...roomRow(x,admin),[w[10],turn(d.requested)],
 ...(d.offer?[[w[11],[d.offer_date?day(d.offer_date,admin?"es":x.lang):"",turn(d.offer)].filter(Boolean).join(" · ")]]:d.final?[[w[12],turn(d.final)]]:[]),[own?o[3]:w[7],d.route.pending?admin?"Por poner: este hotel no está en la hoja de Dolphin Explorer":(sinHora[x.lang]||sinHora.es).l:clock(slot[0])],
 ...["Funtastic","Explorer","Royal Excellence",w[8],w[9]].map((k,i)=>[k,d.qty[i]]),[l[5],x.people],
 [l[10],d.method==="cash"?l[12]:d.method==="card"?l[13]:"PayPal"],[l[7],money(x.total)],[l[11],title],
 ...(admin?[["Costo del proveedor",money(d.cost)],...(d.transport_supplement?[["Suplemento de transporte",money(d.transport_supplement)]]:[]),[d.transport_supplement?"Margen de programas (sin transporte)":"Beneficio bruto",money(x.total-d.cost-(d.transport_supplement||0))],...(d.route.schedule_review?[["Horario","Confirmar recogida con el operador antes de aprobar"]]:[])]:[])];
 const url=site+(x.lang==="es"?"":"/"+x.lang)+"/delfines-punta-cana#solicitud="+x.track;
 return {rows,l,title,action:[w[6],url]};
}
// Orden: ATV, clásico, Kayo, familiar de tubos, Kayo familiar.
const buggyNames={"es":["ATV / Four Wheel","Clásico de tubos","Kayo","Familiar de tubos","Kayo familiar"],"en":["ATV / quad bike","Classic tube-frame buggy","Kayo","Family tube-frame buggy","Kayo family"],"fr":["Quad (ATV)","Buggy tubulaire classique","Kayo","Buggy tubulaire familial","Kayo familial"],"pt":["Quadriciclo (ATV)","Buggy tubular clássico","Kayo","Buggy tubular familiar","Kayo familiar"],"it":["Quad (ATV)","Buggy tubolare classico","Kayo","Buggy tubolare familiare","Kayo familiare"],"de":["Quad (ATV)","Klassischer Rohrrahmen-Buggy","Kayo","Familien-Rohrrahmen-Buggy","Kayo Familie"]};
function buggyUnits(x,admin){
 const names=buggyNames[admin?"es":x.lang]||buggyNames.es;
 return [x.atv,x.double,x.kayo,x.family,x.kayoFamily].map((n,i)=>[names[i],n]).filter(r=>r[1]>0);
}
function details(x,admin){
 const l=admin?dictionaries.es:dictionaries[x.lang]||dictionaries.es;
 if(x.dolphin)return dolphinDetails(x,admin,l);
 const status=x.jet&&x.status==="pending"?14:x.status==="cancelled"||x.availability==="rejected"?17:x.status==="completed"?18:
 x.availability&&["requested","proposed"].includes(x.availability)?14:x.method==="online"&&x.paid!=="paid"&&!x.received?15:x.status==="confirmed"?16:28;
 const rows=[[l[1],x.reference],...(admin?[["Cliente",clean(x.customer)],["WhatsApp",x.phone],["Correo",clean(x.email,254)],["Idioma",x.lang],["Contacto",x.consent?"Por WhatsApp":"Solo por correo (no usa WhatsApp)"]]:[]),
 [l[2],tour(x,l)],...(jetMeeting(x)?.own?[]:[[l[22],salida(x)]]),[l[3],day(x.date,admin?"es":x.lang)],[!admin&&jetMeeting(x)?.label||l[4],!admin&&jetMeeting(x)?.place||clean(x.pickup)],...roomRow(x,admin),...(admin&&x.zone?[["Zona",clean(x.zone)]]:[]),
 [l[5],x.size||x.people],...(admin&&!x.size?[["Adultos y niños de 9+",x.adults],["Niños 4–8",x.children],["Niños 0–3",x.infants]]:[]),
 ...(x.jet?[...jetUnits(x.jet,admin?"es":x.lang),[l[6],jetShift[x.jet.shift]+" · Las Cañitas"]]:[]),
 ...parkRows(x.park,admin||!dictionaries[x.lang]?"es":x.lang),
 ...(x.shift?[...buggyUnits(x,admin),[l[6],x.shift+" · "+(jetMeeting(x)?.time||buggyPickup[x.shift]||"")]]:[]),
 [l[7],money(x.total)],[l[8],money(x.availability?x.deposit:0)],[l[9],money(Math.max(0,x.total-x.received))],
 [l[10],x.method==="online"?"PayPal":x.method==="card"?l[13]:l[12]],...(admin&&!x.park&&["approved","secured"].includes(x.availability)?[["Embarcación",x.vessel||"⚠️ Sin asignar"]]:[]),[l[23],x.paid==="paid"?l[24]:l[25]],[l[11],riding(x)?(ride[admin?"es":x.lang]||ride.es)[1]:l[status]],
 ...foundRow(x,admin),...(admin?[["Observaciones",clean(x.notes,500)||"—"],["Registro (RD)",rd(x.created)]]:[])];
 return {rows,l};
}
const plain=rows=>rows.map(([k,v])=>k+": "+v).join("\n");
// Reparte los datos de la reserva en bloques cortos: excursión, recogida, pago y, para el propietario, cliente y otros datos.
// Quien llega por su cuenta: el bloque no se titula «Recogida». [al cliente, al titular]
const porSuCuenta={es:["Llegas por tu cuenta","Va por su cuenta"],en:["You get there on your own"],fr:["Vous venez par vos propres moyens"],pt:["Você vai por conta própria"],it:["Arrivi per conto tuo"],de:["Sie reisen selbst an"]};
function grupos(x,admin,{rows,l}){
 const solo=!!(x.dolphin?.route.own||jetMeeting(x)?.own);
 const w=pal(admin?"es":x.lang),dw=dolphinText[admin?"es":x.lang]||dolphinText.es,own=dolphinOwn[admin?"es":x.lang]||dolphinOwn.es,g={e:[],r:[],p:[],c:[],m:[],x:[]};
 const de=(keys,k)=>keys.includes(k),priv=!!x.availability,parte=Number(x.received)>0;
 let estado="",codigo="";
 for(const [k,v] of rows){
  if(k===l[1]){codigo=v;continue}
  if(k===l[11]){estado=v;continue}
  if(k===l[8]&&priv&&!parte){g.p.push([w[8],v]);continue}
  if(k==="Adultos y niños de 9+"&&Number(v)===Number(x.people))continue;
  if(k===l[8]&&!priv||k===l[9]&&!priv&&!parte)continue;
  if(["Adultos y niños de 9+","Niños 4–8","Niños 0–3"].includes(k)&&!Number(v))continue;
  if(x.dolphin&&v===0)continue;
  if(k==="Observaciones"){const n=String(v).replace(/^Idioma: *[a-z]{2}\b\s*/,"").trim();if(n&&n!=="—")g.x.push([k,n]);continue}
  if(k==="Idioma"){g.c.push([k,({es:"Español",en:"Inglés",fr:"Francés",pt:"Portugués",it:"Italiano",de:"Alemán"})[v]||v]);continue}
  if(admin&&de(["Cliente","WhatsApp","Correo","Contacto"],k))g.c.push([k,v]);
  else if(de([l[4],"Habitación","Zona","Embarcación",dw[7],own[3],...(!admin&&jetMeeting(x)?[jetMeeting(x).label]:[])],k))g.r.push([k,v]);
  else if(de([l[7],l[8],l[9],l[10],l[23]],k))g.p.push([k,v]);
  else if(admin&&/^(Costo del proveedor|Suplemento|Margen|Beneficio)/.test(k))g.m.push([k,v]);
  else if(admin&&de(["Cómo nos encontró","Registro (RD)","Horario"],k))g.x.push([k,v]);
  else g.e.push([k,k===l[3]?semana(x.date,admin?"es":x.lang)+" "+v:v]);
 }
 return {codigo,estado,lista:[...(admin?[["👤","Cliente",g.c]]:[]),["🏝️",admin?"Excursión":w[0],g.e],[solo?"🚗":"📍",solo?porSuCuenta[admin?"es":x.lang]?.[admin?1:0]||porSuCuenta.es[0]:admin?"Recogida":w[1],g.r],["💵",admin?"Pago":w[2],g.p],...(admin?[["📊","Tus números",g.m],["📝","Otros datos",g.x]]:[])].filter(b=>b[2].length)};
}
function buttons(x){
 const ref=x.reference,wa=x.consent?whatsapp(x):null;
 if(x.dolphin){
  const d=x.dolphin,button=(text,op)=>({text,callback_data:"df:"+ref+":"+op+"."+d.rev});
  return {inline_keyboard:[
   ...(d.state==="requested"?[[button("Confirmar turno solicitado","approve")]]:[]),
   ...(["requested","proposed"].includes(d.state)?[[button("Proponer otro turno o día","list")],[button("Sin disponibilidad","reject")]]:[]),
   ...(wa?[[{text:"Contactar por WhatsApp",url:wa}]]:[]),
   [{text:"Ver detalles",url:link(ref)}],[{text:"Marcar como contactado",callback_data:"contact:"+ref}]]};
 }
 return {inline_keyboard:[...(riding(x)?[rideButton(x)]:[]),...(x.jet&&x.status==="pending"?jetButtons(ref):[]),...(["approved","secured"].includes(x.availability)&&!x.vessel&&!x.park?[[{text:"🛥 Asignar embarcación",callback_data:"pv:"+ref+":assign"}]]:[]),...(x.availability==="requested"?[[{text:"✅ Aprobar",callback_data:"pv:"+ref+":approve"},{text:"❌ Rechazar",callback_data:"pv:"+ref+":reject"}],[{text:"📅 Proponer otra fecha",callback_data:"pv:"+ref+":date"}]]:[]),...(wa?[[{text:"💬 Contactar cliente por WhatsApp",url:wa}]]:[]),
 [{text:"📋 Ver reserva completa",url:link(ref)}],
 [{text:"✅ Marcar como contactado",callback_data:"contact:"+ref}],
 [{text:"🕐 Poner o cambiar hora de recogida",callback_data:"time:"+ref}],
 [{text:"📍 Confirmar punto de encuentro",callback_data:"meeting:"+ref}],
 [{text:"Menú",callback_data:"menu"}]]};
}
const payDeposit={es:["Paga el anticipo para confirmar tu reserva","Pagar anticipo del 40 %"],en:["Pay the deposit to confirm your booking","Pay the 40% deposit"],fr:["Réglez l’acompte pour confirmer votre réservation","Régler l’acompte de 40 %"],pt:["Pague o sinal para confirmar sua reserva","Pagar o sinal de 40%"],it:["Paga l’acconto per confermare la prenotazione","Paga l’acconto del 40%"],de:["Anzahlung zahlen und Buchung bestätigen","40 % Anzahlung zahlen"]};
const byEmail={es:"Nuestro equipo te escribirá a este correo para comunicarte la hora exacta de recogida.",en:"Our team will email you at this address with the exact pickup time.",fr:"Notre équipe vous écrira à cette adresse e-mail pour vous communiquer l’heure exacte de prise en charge.",pt:"Nossa equipe escreverá para este e-mail para informar o horário exato de saída.",it:"Il nostro team ti scriverà a questo indirizzo e-mail per comunicarti l’orario esatto del prelievo.",de:"Unser Team schreibt Ihnen an diese E-Mail-Adresse, um Ihnen die genaue Abholzeit mitzuteilen."};
function envelope(x,admin,to){
 const report=details(x,admin),{rows,l}=report,direct=!admin&&x.link?payDeposit[x.lang]||payDeposit.es:null,title=report.title||(riding(x)?admin?rideTitle(x):(ride[x.lang]||ride.es)[0]:admin?"Nueva reserva":direct?direct[0]:l[21]);
 const intro=admin?"Beditours":l[0]+", "+clean(x.customer)+".";
 const note=riding(x)&&!admin?(ride[x.lang]||ride.es)[2]:admin?x.consent?"Escríbele al cliente. El botón abre WhatsApp con el mensaje listo y tú lo envías.":"Este cliente no usa WhatsApp. Escríbele a su correo: "+clean(x.email,254):x.dolphin?dolphinPickup(x)?.line||details(x,false).title:x.jet&&x.status==="pending"?jetNote[x.lang]||jetNote.es:parkPickup(x)?parkPickup(x).line:x.consent?jetMeeting(x)?.text(l[19])||l[19]:jetMeeting(x)?.own?jetMeeting(x).later:byEmail[x.lang]||byEmail.es,cab=!admin&&taxiStop(x),later=riding(x)?null:cab?cab.line:!admin&&jetMeeting(x)?.mail;
 const actions=admin?[["Contactar por WhatsApp",whatsapp(x)],["Ver reserva completa",link(x.reference)]]:[["WhatsApp · +1 829 977 2410","https://wa.me/18299772410"],["beditours.com",site]];
 const parts=actions.filter(a=>a[1]&&(!admin||x.consent||a[0]!=="Contactar por WhatsApp"));if(x.dolphin?.route.own&&!admin)parts.unshift([(dolphinOwn[x.lang]||dolphinOwn.es)[4],parkSpot]);if(x.dolphin&&!admin)parts.unshift(report.action);if(!admin&&jetMeeting(x)?.button)parts.unshift(jetMeeting(x).button);if(cab?.button)parts.unshift(cab.button);if(direct)parts.unshift([direct[1],site+(["en","fr","pt","it","de"].includes(x.lang)?"/"+x.lang:"")+"/pago#"+x.link]);
 const g=grupos(x,admin,report),sigue=pal(admin?"es":x.lang)[3];
 const html=INI+titulo(title)+(admin?"":parrafos(intro))+'<p style="margin:0 0 16px;font-size:15px;color:#486765">🔖 '+esc(l[1])+": <b>"+esc(g.codigo)+"</b>"+(g.estado&&g.estado!==title?"<br>"+esc(l[11])+": <b>"+esc(g.estado)+"</b>":"")+"</p>"
  +g.lista.map(b=>bloque(...b)).join("")+recuadro(sigue,note+(later?"\n\n"+later:""))+parts.map(([k,v],i)=>boton(k,v,!i)).join("")+FIN;
 return {from:sender,to:[to],subject:(x.customer==="Prueba Controlada"?"[PRUEBA] ":"")+"Beditours · "+title+" · "+x.reference,html,
  text:[title,intro,l[1]+": "+g.codigo+(g.estado?"\n"+l[11]+": "+g.estado:""),...g.lista.map(([i,t,f])=>i+" "+t.toUpperCase()+"\n"+plain(f)),"👉 "+sigue.toUpperCase()+"\n"+note,...(later?[later]:[]),...parts.map(a=>a.join("\n"))].join("\n\n")};
}
// Aviso de reserva: arriba lo que se necesita de un vistazo y después cada bloque con su título.
function reservaTelegram(x){
 const g=grupos(x,true,details(x,true)),cabeza=(x.customer==="Prueba Controlada"?"🧪 PRUEBA SIN COBRO\n":"")+(riding(x)?rideTitle(x):x.dolphin?"🐬 "+details(x,true).title:x.availability==="secured"?"💰 ANTICIPO RECIBIDO · "+money(x.deposit):x.instant&&x.availability==="approved"?"🔔 NUEVA RESERVA · falta el anticipo":x.jet&&x.status==="pending"?"🌊 SOLICITUD DE JET SKI · consulta la disponibilidad":"🔔 NUEVA RESERVA");
 return aviso(cabeza,[["🔖 "+g.codigo,[["",g.estado]]],...g.lista.map(([i,t,f])=>[i+" "+t.toUpperCase(),f])]).slice(0,4000);
}
async function sendOne(lane,email){
 const j=await db("claim",{lane});if(!j)return false;
 const x=j.data,t=j.channel==="telegram",admin=j.channel==="admin",to=admin?email:x.email;
 const valid=t?token&&chat:/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(to||"");
 // Recibo del abono: se le pone el enlace para pagar el resto.
 if(x.kind==="receipt"&&x.part==="deposit"&&j.channel==="client"){
  const b=(await db("private",{p:{op:"read",ref:x.reference}}).catch(()=>null))?.balance;
  if(b?.open&&b.link)x.restLink=balanceLink({lang:x.lang,link:b.link});
 }
 const res=!valid?{status:422,data:{}}:x.kind?t?
  await tg("sendMessage",{chat_id:chat,...(x.kind==="receipt"?receiptTelegram(x):/^(payer|id)_/.test(x.kind)?payerTelegram(x):balanceTelegram(x)),link_preview_options:{is_disabled:true},protect_content:true}):await mail("emails",x.kind==="receipt"?admin?receiptCopy(x,sender,to):receiptMail(x,sender):x.kind==="checkin"?checkinMail(x,sender):/^jet_/.test(x.kind)?jetMail(x,sender):/^(payer|id)_/.test(x.kind)?payerMail(x,sender):balanceMail(x,sender),j.key):t?
  await tg("sendMessage",{chat_id:chat,text:reservaTelegram(x),parse_mode:"HTML",reply_markup:buttons(x),link_preview_options:{is_disabled:true},protect_content:true}):
  await mail("emails",envelope(x,admin,to),j.key);
 const provider=t?res.data.result?.message_id:res.data.id;
 const success=!!(res.ok&&provider),uncertain=!res.status||res.status>=500||res.ok&&!provider;
 const quota=["daily_quota_exceeded","monthly_quota_exceeded"].includes(res.data.name);
 const state=success?"accepted":quota?"quota":uncertain&&t?"review":uncertain||[408,409,429,401,403].includes(res.status)?"pending":"failed";
 const issue=success?null:quota?res.data.name:uncertain?"uncertain":res.status===422?"rejected":"http_"+res.status;
 const p={lease:j.lease,state,issue,provider:success?String(provider):null,wait:Math.ceil(res.wait||0),day:res.quota?.["x-resend-daily-quota"],month:res.quota?.["x-resend-monthly-quota"]};
 await db("done",{p}).catch(()=>db("done",{p}));
 return success;
}
async function alertOwner(email){
 const a=await bot({op:"alert"});if(!a)return;
 const text="⚠️ Revisa los avisos de Beditours\n"+stats(a)+"\n"+panel;
 const r=await tg("sendMessage",{chat_id:chat,text});
 if(!r.ok&&await bot({op:"alert_mail"}))await mail("emails",{from:sender,to:[email],subject:"Beditours · Revisar notificaciones",text},"warning-"+Math.floor(Date.now()/21600000));
}
// Keep existing owner shortcuts and never replace commands for other chats.
async function visitShortcut(){
 const scope={type:"chat",chat_id:chat};
 const get=async()=>{
  const r=await tg("getMyCommands",{scope});
  return r.ok&&Array.isArray(r.data.result)?r.data.result:null;
 };
 const before=await get();
 if(!before)return false;
 if(before.some(c=>c.command==="visitas"))return true;
 const commands=before.length?[...before]:[{command:"menu",description:"Centro de operaciones"},{command:"hoy",description:"Salidas de hoy"},{command:"manana",description:"Salidas de mañana"},{command:"estado",description:"Estado de notificaciones"},{command:"seo",description:"Beditours AI 2.0"}];
 commands.splice(1,0,{command:"visitas",description:"Visitas de la web de hoy y por periodo"});
 const set=await tg("setMyCommands",{scope,commands});
 if(!set.ok||!set.data.result)return false;
 const after=await get();
 return !!after&&commands.every(c=>after.some(x=>x.command===c.command&&x.description===c.description));
}
async function health(install){
 const url=root+"/functions/v1/beditours-operations";
 const [h,me,who]=await Promise.all([tg("getWebhookInfo"),tg("getMe"),tg("getChat",{chat_id:chat})]);
 const valid=me.data.result?.username==="BeditoursReservasBot"&&who.data.result?.type==="private"&&String(who.data.result.id)===chat;
 if(!valid||!h.ok||h.data.result.url&&h.data.result.url!==url){
  await bot({op:"health",hook:false});return {hook:false,other:!!h.data.result?.url};
 }
 let installed;
 if(install&&!h.data.result.url){
  const r=await tg("setWebhook",{url,secret_token:await hookSecret(),allowed_updates:["message","callback_query"],max_connections:1,drop_pending_updates:false});
  installed=r.data.ok;
 }
 const info=(await tg("getWebhookInfo")).data.result;
 const hook=info?.url===url;
 const visits=install&&hook?await visitShortcut():undefined;
 let guides;
 try{
  const page=await fetch(site+"/guias",{signal:AbortSignal.timeout(4500)});
  if(page.ok)guides=[...new Set([...(await page.text()).matchAll(/href="(\/guia-[a-z0-9-]+)"/g)].map(x=>x[1]))].slice(0,35);
 }catch{}
 await bot({op:"health",hook,guides});
 return {hook,installed,visits,waiting:info?.pending_update_count,problem:!!info?.last_error_date,guides:guides?.length};
}
async function askReviews(){
 let sent=0;
 for(let i=0;i<5;i++){
  const x=await db("review",{p:{op:"next"}});if(!x)break;
  const r=await tg("sendMessage",{chat_id:chat,...question(x),protect_content:true});
  // Solo se reintenta si Telegram rechazó el mensaje; un resultado incierto no se duplica.
  if(!r.ok){if(r.status>=400&&r.status<500)await db("review",{p:{op:"release",ref:x.reference}});break;}
  sent++;await new Promise(done=>setTimeout(done,1100));
 }
 return {asked:sent};
}
async function sendFunnel(){
 const ai=await Promise.all([db("ai",{p_days:1,p_back:1}),db("ai",{p_days:7})]).catch(()=>null);
 const unique=await db("unique",{p_days:1,p_back:1}).catch(()=>null);
 const text=(unique?"🙋 Visitas únicas de ayer\n"+uniqueLines(unique).join("\n")+"\n\n":"")+(ai?"🤖 Visitas por IA\n\nAYER\n"+aiLines(ai[0]).join("\n")+"\n\nÚLTIMOS 7 DÍAS (con hoy)\n"+aiLines(ai[1]).join("\n")+"\n\n":"")+bookingReport(await db("funnel",{p_days:1,p_back:1}),await db("funnel",{p_days:7}));
 const r=await tg("sendMessage",{chat_id:chat,text:text.slice(0,4000),link_preview_options:{is_disabled:true},protect_content:true,
  reply_markup:{inline_keyboard:[[{text:"Visitas de la web",callback_data:"v:1"},{text:"Menú",callback_data:"menu"}]]}});
 // Los lunes sale también el resumen por canal, una sola vez y sin afectar al informe diario.
 if(r.ok&&new Date(Date.now()-14400000).getUTCDay()===1)try{
  await new Promise(done=>setTimeout(done,1100));
  await tg("sendMessage",{chat_id:chat,text:channelReport(await db("channels",{p_days:7}),7).slice(0,4000),protect_content:true,
   reply_markup:{inline_keyboard:[[{text:"30 días",callback_data:"found:30"},{text:"Todo",callback_data:"found:0"}],[{text:"Menú",callback_data:"menu"}]]}});
 }catch{}
 // Un resultado incierto cuenta como enviado para no duplicar el informe.
 return {sent:r.ok||!r.status||r.status>=500};
}
async function sendGuide(){
 const g=await db("guide",{p_cmd:{action:"due"}});if(!g)return {sent:false,step:"none"};
 const r=await tg("sendMessage",{chat_id:chat,text:guideNotice(g).slice(0,4000)});
 // Un resultado incierto cuenta como enviado para no duplicar.
 const sent=r.ok||!r.status||r.status>=500;if(sent)await db("guide",{p_cmd:{action:"sent",day:g.day}});
 return {sent};
}
async function sendRivals(){
 const x=await db("rivals",{p:{op:"due"}});if(!x)return {sent:false,step:"none"};
 const r=await tg("sendMessage",{chat_id:chat,text:rivalReport(x),link_preview_options:{is_disabled:true},protect_content:true,reply_markup:{inline_keyboard:[[{text:"Menú",callback_data:"menu"}]]}});
 // Un resultado incierto cuenta como enviado para no duplicar.
 const sent=r.ok||!r.status||r.status>=500;if(sent)await db("rivals",{p:{op:"sent",day:x.day}});
 return {sent};
}
async function sendMaps(){
 const p=pick(),m=messages(p);
 // Sin protección: el propietario necesita guardar la foto y copiar el texto.
 const photo=await tg("sendPhoto",{chat_id:chat,photo:p.photo,caption:m.caption});
 if(photo.status>=400&&photo.status<500)return {sent:false,step:"photo"};
 const text=await tg("sendMessage",{chat_id:chat,text:m.text,parse_mode:"HTML",link_preview_options:{is_disabled:true}});
 return {sent:text.ok||!text.status||text.status>=500,step:"text"};
}
async function tellOwner(messages){
 for(const m of messages){
  const r=await tg("sendMessage",{chat_id:chat,...m,text:m.text.slice(0,4000),link_preview_options:{is_disabled:true},protect_content:true});
  // Solo se repite lo que Telegram rechazó; un resultado incierto no se duplica.
  if(r.status>=400&&r.status<500)return false;
  await new Promise(done=>setTimeout(done,1100));
 }
 return true;
}
async function checkins(){
 const x=await db("checkin",{p:{op:"take"}}),by=ref=>x.rows.find(r=>r.reference===ref);
 const fresh=x.fresh.map(by).filter(r=>r&&!r.confirmed),done=x.done.map(by).filter(Boolean);
 const lost={fresh:[],done:[]};
 if(fresh.length&&!await tellOwner(morning(x.day,fresh,x.rows)))lost.fresh=x.fresh;
 for(const r of done){
  const m=confirmed(r,x.rows),due=await db("cash",{p:{op:"read",ref:r.reference}}).catch(()=>null);
  // Si falta cobrarle, el recibo sale de este mismo aviso.
  if(due?.state==="due"){m.text+="\n\n💵 Falta cobrarle US$"+due.total+". Cuando te pague, toca el botón y le llega su recibo.";m.reply_markup.inline_keyboard.unshift([cashButton(due)])}
  if(!await tellOwner([m]))lost.done.push(r.reference);
 }
 if(lost.fresh.length||lost.done.length)await db("checkin",{p:{op:"release",...lost}});
 return {fresh:fresh.length,done:done.length,released:lost.fresh.length+lost.done.length};
}
// Las fotos de asistencia se borran a los 180 días, el plazo de PayPal para reclamar. Se llama solo tras leer bien las reclamaciones: la base conserva las que tienen una abierta.
async function purgePhotos(){
 const call=async p=>{const key=env("SUPABASE_SERVICE_ROLE_KEY"),r=await fetch(root+"/rest/v1/rpc/beditour_trip_photo",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({p}),signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error("rpc");return r.json()};
 const ids=await call({op:"old"});if(!ids?.length)return;
 const key=env("SUPABASE_SERVICE_ROLE_KEY"),r=await fetch(root+"/storage/v1/object/beditours-pruebas",{method:"DELETE",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({prefixes:ids.map(i=>i+".jpg")}),signal:AbortSignal.timeout(15000)});
 if(r.ok)await call({op:"purged",ids});
}
async function closeCheckins(){
 const x=await db("checkin",{p:{op:"today"}});
 return {sent:await tellOwner(status(x.day,x.rows,true))};
}
async function disputes(){
 const {known,warned}=await db("dispute",{p:{op:"known"}});
 const found=await readDisputes(env("PAYPAL_LIVE_CLIENT_ID"),env("PAYPAL_LIVE_CLIENT_SECRET"),known,!Object.keys(known).length);
 if(found.permission){
  if(warned)return {permission:false};
  const ok=await tellOwner([{text:"⚠️ PayPal no deja leer las reclamaciones.\n\nEn developer.paypal.com abre tu aplicación en modo Live, entra en Features y activa «Customer disputes». Mientras tanto, revisa el Centro de resoluciones de PayPal."}]);
  return {permission:false,warned:ok};
 }
 if(found.error)return {failed:found.error};
 let sent=0;
 for(const s of found.items){
  const saved=await db("dispute",{p:{op:"save",...s}});if(!saved.news)continue;
  const x=saved.reference?await db("checkin",{p:{op:"proof",ref:saved.reference}}):null;
  // Se libera solo si Telegram rechazó el aviso, para repetirlo en la próxima lectura.
  if(!await tellOwner([{text:disputeMessage(s,saved.news,x),...(x?{reply_markup:{inline_keyboard:[[{text:"🧾 Ver prueba en texto",callback_data:"proof:"+x.reference}]]}}:{})}])){await db("dispute",{p:{op:"release",id:s.id}});continue}
  if(x&&s.status!=="RESOLVED")await sendPdf(token,chat,x);
  sent++;
 }
 await purgePhotos().catch(()=>{});
 return {sent};
}
// Pagos aprobados en PayPal que el cliente no terminó: solo lectura y un aviso.
async function approvedPending(){
 const orders=await db("approved",{p:{op:"list"}});if(!orders.length)return {checked:0};
 const found=await readApproved(env("PAYPAL_LIVE_CLIENT_ID"),env("PAYPAL_LIVE_CLIENT_SECRET"),orders);
 if(found.error)return {failed:found.error};
 let sent=0;
 for(const s of found.items){
  const x=await db("approved",{p:{op:"seen",...s}});if(!x)continue;
  if(await tellOwner([{text:approvedMessage(x)}]))sent++;else await db("approved",{p:{op:"release",order:s.order}});
 }
 return {checked:found.items.length,sent};
}
// Pagos devueltos desde PayPal: solo lectura, marca y un aviso.
async function refunds(){
 const list=await db("refund",{p:{op:"list"}});if(!list.length)return {checked:0};
 const found=await readRefunds(env("PAYPAL_LIVE_CLIENT_ID"),env("PAYPAL_LIVE_CLIENT_SECRET"),list);
 if(found.error)return {failed:found.error};
 let sent=0;
 for(const s of found.items){
  const x=await db("refund",{p:{op:"save",...s}});if(!x)continue;
  if(await tellOwner([{text:refundMessage(x)}]))sent++;else await db("refund",{p:{op:"release",capture:s.capture}});
 }
 return {checked:found.items.length,sent};
}
// Cobra o suelta los pagos retenidos ya decididos; la función de cobro lee la decisión en la base.
async function settleHeld(){
 const links=await db("payer",{p:{op:"unsettled"}}),key=env("SUPABASE_SERVICE_ROLE_KEY");
 for(const link of links)await fetch(root+"/functions/v1/paypal-live",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({action:"status",link}),signal:AbortSignal.timeout(38000)}).catch(()=>{});
 return {settled:links.length};
}
// Auditoría de seguridad suave; ella misma avisa al propietario si algo falla.
async function sendSecurity(){
 const key=env("SUPABASE_SERVICE_ROLE_KEY");
 const r=await fetch(root+"/functions/v1/security-audit",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({notify:true}),signal:AbortSignal.timeout(30000)});
 return {sent:r.ok,failed:r.ok?(await r.json().catch(()=>({}))).failed:undefined};
}
async function work(job){
 if(job.kind==="security")return sendSecurity();
 if(job.kind==="idsettle")return settleHeld();
 if(job.kind==="disputes")return disputes();
 if(job.kind==="approved")return approvedPending();
 if(job.kind==="refunds")return refunds();
 if(job.kind==="checkin")return checkins();
 if(job.kind==="checkin_close")return closeCheckins();
 if(job.kind==="funnel")return sendFunnel();
 if(job.kind==="maps")return sendMaps();
 if(job.kind==="guide")return sendGuide();
 if(job.kind==="rivals")return sendRivals();
 if(job.kind==="keywords"){
  const {rows,...state}=await collect(env("BING_WEBMASTER_KEY"),undefined,undefined,await excursions());
  return {...state,saved:rows.length?await db("keywords",{p_rows:rows}):0};
 }
 if(job.kind==="reviews")return askReviews();
 if(["install","health"].includes(job.kind)){
  const r=await health(job.kind==="install");if(job.kind==="health")await alertOwner(job.email);return r;
 }
 if(job.kind!=="drain")return {error:"invalid"};
 // Cada tanda vacía lo que pueda en 15 s; la base marca el ritmo y, si queda algo, encadena la siguiente.
 const until=Date.now()+15000,lane=async(name,max)=>{let n=0;while(n<max&&Date.now()<until&&await sendOne(name,job.email))n++;return n};
 const jobs=await Promise.allSettled([lane("telegram",10),lane("mail",10)]);
 await alertOwner(job.email);
 return {results:jobs.map(j=>j.status==="fulfilled"?j.value:"error")};
}

async function dispatch(ticket){
 if(!/^[0-9a-f-]{36}$/.test(ticket))return new Response(null,{status:400});
 const job=await db("call",{ticket});
 if(!job)return new Response(null,{status:403});
 let report;
 try{
  report=await work(job);
 }catch(e){report={error:/^rpc_[a-z]+_\d+_[a-zA-Z0-9]+$/.test(e.message)?e.message:e.name}}
 await db("call",{ticket,report});
 return new Response(null,{status:report.error?502:204});
}

Deno.serve(async req=>{
 const end=status=>new Response(null,{status});
 if(req.method!=="POST")return end(405);
 try{
  if(Number(req.headers.get("content-length"))>16384)return end(413);
  const raw=await req.text();
  if(raw.length>16384)return end(413);
  return await dispatch(JSON.parse(raw).dispatch);
 }catch{return end(400)}
});
