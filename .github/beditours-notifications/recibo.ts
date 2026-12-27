// Recibo de pago para el cliente (seis idiomas) y aviso de pago para el propietario.
import {parkName} from "./parque.ts";
import {jetMeeting} from "./jetski.ts";
const clean=(s,n=120)=>String(s??"").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g," ").trim().slice(0,n);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const usd=n=>"US$"+Number(n).toLocaleString("en-US"),day=s=>String(s||"").slice(0,10).split("-").reverse().join("/");
const boats={"Jet ski en Cañitas":{es:"Jet ski en Cañitas",en:"Jet ski in Cañitas",fr:"Jet ski à Cañitas",pt:"Jet ski em Cañitas",it:"Moto d’acqua a Cañitas",de:"Jetski in Cañitas"},"Lancha privada":{en:"Private speedboat",fr:"Bateau rapide privé",pt:"Lancha privativa",it:"Motoscafo privato",de:"Privates Schnellboot"},"Barco privado":{en:"Private boat",fr:"Bateau privé",pt:"Barco privativo",it:"Barca privata",de:"Privates Boot"}};
// [título, saludo, código, excursión, fecha, personas, recogida, pagado, método, fecha del pago, total, pendiente, transacción, nota, efectivo, tarjeta]
const T={
 es:["Recibo de pago","Hola, {n}. Recibimos tu pago. ¡Gracias por reservar con Beditours!","Código","Excursión","Fecha de la excursión","Personas","Hotel o punto de encuentro","Pagado","Método de pago","Fecha del pago","Total de la excursión","Pendiente de pago","Transacción","Guarda este correo como comprobante de tu pago. No es una factura fiscal.","Efectivo","Tarjeta"],
 en:["Payment receipt","Hi {n}, we have received your payment. Thank you for booking with Beditours!","Code","Tour","Tour date","People","Hotel or meeting point","Paid","Payment method","Payment date","Tour total","Balance due","Transaction","Keep this email as proof of your payment. It is not a tax invoice.","Cash","Card"],
 fr:["Reçu de paiement","Bonjour {n}, nous avons bien reçu votre paiement. Merci d’avoir réservé avec Beditours !","Code","Excursion","Date de l’excursion","Personnes","Hôtel ou point de rencontre","Payé","Mode de paiement","Date du paiement","Total de l’excursion","Reste à payer","Transaction","Conservez cet e-mail comme preuve de votre paiement. Ce n’est pas une facture fiscale.","Espèces","Carte"],
 pt:["Recibo de pagamento","Olá, {n}. Recebemos seu pagamento. Obrigado por reservar com a Beditours!","Código","Passeio","Data do passeio","Pessoas","Hotel ou ponto de encontro","Pago","Forma de pagamento","Data do pagamento","Total do passeio","Saldo a pagar","Transação","Guarde este e-mail como comprovante do seu pagamento. Não é uma nota fiscal.","Dinheiro","Cartão"],
 it:["Ricevuta di pagamento","Ciao {n}, abbiamo ricevuto il tuo pagamento. Grazie per aver prenotato con Beditours!","Codice","Escursione","Data dell’escursione","Persone","Hotel o punto di incontro","Pagato","Metodo di pagamento","Data del pagamento","Totale dell’escursione","Saldo da pagare","Transazione","Conserva questa e-mail come prova del pagamento. Non è una fattura fiscale.","Contanti","Carta"],
 de:["Zahlungsbeleg","Hallo {n}, wir haben Ihre Zahlung erhalten. Vielen Dank für Ihre Buchung bei Beditours!","Code","Ausflug","Datum des Ausflugs","Personen","Hotel oder Treffpunkt","Bezahlt","Zahlungsart","Zahlungsdatum","Gesamtpreis","Restbetrag","Transaktion","Bewahren Sie diese E-Mail als Zahlungsnachweis auf. Sie ist keine Steuerrechnung.","Bar","Karte"]};
// [título del abono, título del pago completo, abono anterior]
const P={es:["Recibo del abono del 40 %","Recibo de pago completo","Abono pagado antes"],en:["40% deposit receipt","Full payment receipt","Deposit paid earlier"],fr:["Reçu de l’acompte de 40 %","Reçu de paiement complet","Acompte déjà payé"],pt:["Recibo do sinal de 40%","Recibo de pagamento completo","Sinal pago antes"],it:["Ricevuta dell’acconto del 40%","Ricevuta del pagamento completo","Acconto già pagato"],de:["Beleg für die Anzahlung von 40 %","Beleg für die vollständige Zahlung","Bereits gezahlte Anzahlung"]};
const N={es:"Número de recibo",en:"Receipt number",fr:"Numéro du reçu",pt:"Número do recibo",it:"Numero della ricevuta",de:"Belegnummer"};
// Mismo código que la reserva (y que la factura de PayPal): con él se encuentran todas las pruebas. Privadas: -1 abono, -2 pago completo.
export const receiptNumber=x=>x.reference.replace(/^BED-/,"REC-")+(x.part==="deposit"?"-1":x.part==="full"?"-2":"");
const lang=x=>Object.hasOwn(T,x.lang||"")?x.lang:"es";
const paidDay=at=>new Intl.DateTimeFormat("en-GB",{timeZone:"America/Santo_Domingo",day:"2-digit",month:"2-digit",year:"numeric"}).format(new Date(at));
const left=x=>Math.max(0,Number(x.total)-Number(x.amount)-Number(x.prior||0));
const title=x=>x.part==="deposit"?P[lang(x)][0]:x.part==="full"?P[lang(x)][1]:T[lang(x)][0];
function rows(x){
 const w=T[lang(x)];
 return [[N[lang(x)],receiptNumber(x)],[w[2],x.reference],[w[3],(parkName(x.tour,lang(x))||boats[x.tour]?.[lang(x)])||clean(x.tour)],[w[4],day(x.date)],...(x.people?[[w[5],x.people]]:[]),...(x.pickup?[[jetMeeting(x)?.label||w[6],jetMeeting(x)?.place||clean(x.pickup,200)]]:[]),
  [w[7],usd(x.amount)],[w[8],x.method==="cash"?w[14]:x.method==="card"?w[15]:"PayPal"],[w[9],paidDay(x.at)],...(x.prior?[[P[lang(x)][2],usd(x.prior)]]:[]),[w[10],usd(x.total)],[w[11],usd(left(x))],...(x.capture?[[w[12],clean(x.capture,40)]]:[])];
}
const hello=x=>T[lang(x)][1].replace("{n}",()=>clean(x.customer,80));
export function receiptMail(x,from){
 const w=T[lang(x)],r=rows(x);
 return {from,to:[x.email],subject:"Beditours · "+title(x)+" · "+x.reference,text:[title(x),hello(x),r.map(([k,v])=>k+": "+v).join("\n"),w[13],"WhatsApp +1 829 977 2410 · https://beditours.com"].join("\n\n"),
  html:'<div style="background:#eff8f6;padding:14px;font:16px/1.5 Arial,sans-serif;color:#143c42"><div style="max-width:560px;margin:auto;background:white;border-radius:16px;overflow:hidden"><div style="background:#064e52;color:white;padding:20px;font-weight:bold;font-size:25px"><span style="color:#f6ce76">☀</span> Beditours</div><div style="padding:20px"><h2>✅ '+esc(title(x))+"</h2><p>"+esc(hello(x))+'</p><table style="width:100%;border-collapse:collapse">'
   +r.map(([k,v])=>'<tr><td style="padding:8px 4px;border-bottom:1px solid #dcebe8;color:#4d6b6f">'+esc(k)+'</td><td style="padding:8px 4px;border-bottom:1px solid #dcebe8;text-align:right;font-weight:bold">'+esc(v)+"</td></tr>").join("")
   +"</table><p>"+esc(w[13])+'</p><p><a href="https://wa.me/18299772410">WhatsApp +1 829 977 2410</a> · <a href="https://beditours.com">beditours.com</a></p></div></div></div>'};
}
// Copia idéntica para el propietario, para guardarla como prueba.
export function receiptCopy(x,from,owner){
 const m=receiptMail(x,from),who="Copia del recibo de "+clean(x.customer)+" · "+(x.email?"enviado a "+clean(x.email,254):"el cliente no dejó correo")+(x.phone?" · WhatsApp "+clean(x.phone,20):"");
 return {...m,to:[owner],subject:"Copia · "+m.subject,text:who+"\n\n"+m.text,html:'<p style="font:14px Arial,sans-serif;color:#4d6b6f">'+esc(who)+"</p>"+m.html};
}
export function receiptWhatsapp(x){
 const d=String(x.phone||"").replace(/\D/g,"");
 return x.consent&&d.length>=8&&d.length<=15?"https://wa.me/"+d+"?text="+encodeURIComponent("🧾 "+title(x)+" · Beditours\n"+hello(x)+"\n\n"+rows(x).map(([k,v])=>k+": "+v).join("\n")):null;
}
const how={cash:"💵 Efectivo",card:"💳 Tarjeta",paypal:"🅿️ PayPal"};
export function receiptTelegram(x){
 const url=receiptWhatsapp(x);
 return {text:"💰 PAGO RECIBIDO · "+usd(x.amount)+"\n\n"+clean(x.customer)+" · "+clean(x.tour)+" · "+day(x.date)+"\nReserva: "+x.reference+"\nRecibo: "+receiptNumber(x)+(x.people?"\nPersonas: "+x.people:"")+"\nPagó con: "+(how[x.method]||x.method)+"\nPendiente: "+usd(left(x))+"\n\n"
  +(x.email?"🧾 El recibo sale a su correo: "+clean(x.email,254)+"\nTe llega una copia a tu correo para guardarla.":"⚠️ No dejó correo."+(url?" Envíale el recibo por WhatsApp.":"")),
  reply_markup:{inline_keyboard:[...(url?[[{text:"🧾 Enviar recibo por WhatsApp",url}]]:[]),[{text:"Ver reserva",callback_data:"detail:"+x.reference},{text:"‹ Menú",callback_data:"menu"}]]}};
}
// Efectivo: el sistema no puede saber si el dinero se entregó; lo confirma el propietario.
export const cashButton=x=>({text:"💵 Ya cobré "+usd(x.total)+" · enviar recibo",callback_data:"cash:"+x.reference});
export const cashQuestion=x=>"💵 CONFIRMAR COBRO\n\n"+clean(x.customer)+" · "+clean(x.tour)+" · "+day(x.date)+"\n"+x.reference+(x.people?"\nPersonas: "+x.people:"")+"\n\n¿Ya tienes en la mano "+usd(x.total)+"?\n"+(x.email?"Al confirmar, el cliente recibe el recibo en su correo.":"No dejó correo: después podrás enviarle el recibo por WhatsApp, si lo aceptó.");
export const cashBlocked=s=>({paid:"✅ Esa reserva ya está pagada.",cancelled:"Esa reserva está cancelada.",jetski:"Primero acepta la solicitud de jet ski; todavía no se cobra.",private:"Las privadas se cobran desde «Reservas privadas».",dolphin:"Esa reserva de delfines no se cobra en efectivo o todavía no tiene el turno confirmado.",paypal:"Tiene un pago con PayPal o tarjeta empezado. Revísalo primero en el panel.",changed:"El total cambió. Vuelve a abrir la reserva."})[s]||"No se pudo registrar el cobro.";
