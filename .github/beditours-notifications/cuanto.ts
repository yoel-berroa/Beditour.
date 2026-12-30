// «¿Cuánto tengo que pagar?»: mensaje para el cliente en su idioma, con los importes que da la base.
// No envía nada solo: el propietario lo abre en WhatsApp y lo manda él.
import {phoneDigits} from "./reviews.ts";
import {balanceLink} from "./saldo.ts";
const clean=(s,n=80)=>String(s??"").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g," ").trim().slice(0,n);
const usd=n=>"US$"+Number(n).toLocaleString("en-US");
export const owedButton=ref=>({text:"💵 Enviarle cuánto paga",callback_data:"owe:"+ref});
const T={
 es:{hi:"Hola, {n}. Sobre tu excursión {t} del {d}:",total:"Total: {x}",paid:"Ya pagado: {x}",due:"Te falta pagar: {x}",cash:"Se paga en efectivo el día de la excursión.",online:"El pago en línea todavía está pendiente.",done:"Ya está todo pagado: no tienes que pagar nada más.",ask:"¿Cómo prefieres pagar el resto: en efectivo o con tarjeta?",restCash:"El resto lo pagas en efectivo, antes de embarcar.",restOnline:"El resto lo pagas con {m}, antes de embarcar.",here:"Puedes pagarlo aquí:",card:"tarjeta",either:"Con tarjeta o PayPal puedes pagarlo aquí:",mixed:"El resto: {c} en efectivo antes de embarcar y {o} con tarjeta o PayPal.",bye:"¡Gracias! Beditours"},
 en:{hi:"Hi {n}. About your {t} excursion on {d}:",total:"Total: {x}",paid:"Already paid: {x}",due:"Amount left to pay: {x}",cash:"You pay in cash on the day of the excursion.",online:"The online payment is still pending.",done:"Everything is paid: there is nothing else to pay.",ask:"How would you like to pay the rest: in cash or by card?",restCash:"You pay the rest in cash, before boarding.",restOnline:"You pay the rest by {m}, before boarding.",here:"You can pay it here:",card:"card",either:"To pay by card or PayPal, use this link:",mixed:"The rest: {c} in cash before boarding and {o} by card or PayPal.",bye:"Thank you! Beditours"},
 fr:{hi:"Bonjour {n}. À propos de votre excursion {t} du {d} :",total:"Total : {x}",paid:"Déjà payé : {x}",due:"Reste à payer : {x}",cash:"Le paiement se fait en espèces le jour de l’excursion.",online:"Le paiement en ligne est encore en attente.",done:"Tout est payé : vous n’avez plus rien à payer.",ask:"Comment préférez-vous régler le reste : en espèces ou par carte ?",restCash:"Le reste se règle en espèces, avant l’embarquement.",restOnline:"Le reste se règle par {m}, avant l’embarquement.",here:"Vous pouvez le régler ici :",card:"carte",either:"Pour payer par carte ou PayPal, utilisez ce lien :",mixed:"Le reste : {c} en espèces avant l’embarquement et {o} par carte ou PayPal.",bye:"Merci ! Beditours"},
 pt:{hi:"Olá, {n}. Sobre o seu passeio {t} do dia {d}:",total:"Total: {x}",paid:"Já pago: {x}",due:"Falta pagar: {x}",cash:"O pagamento é em dinheiro no dia do passeio.",online:"O pagamento online ainda está pendente.",done:"Está tudo pago: não precisa de pagar mais nada.",ask:"Como prefere pagar o restante: em dinheiro ou com cartão?",restCash:"O restante é pago em dinheiro, antes do embarque.",restOnline:"O restante é pago com {m}, antes do embarque.",here:"Pode pagar aqui:",card:"cartão",either:"Com cartão ou PayPal pode pagar aqui:",mixed:"O restante: {c} em dinheiro antes do embarque e {o} com cartão ou PayPal.",bye:"Obrigado! Beditours"},
 it:{hi:"Ciao {n}. Riguardo alla tua escursione {t} del {d}:",total:"Totale: {x}",paid:"Già pagato: {x}",due:"Resta da pagare: {x}",cash:"Si paga in contanti il giorno dell’escursione.",online:"Il pagamento online è ancora in sospeso.",done:"È tutto pagato: non devi pagare altro.",ask:"Come preferisci pagare il resto: in contanti o con carta?",restCash:"Il resto si paga in contanti, prima dell’imbarco.",restOnline:"Il resto si paga con {m}, prima dell’imbarco.",here:"Puoi pagarlo qui:",card:"carta",either:"Con carta o PayPal puoi pagarlo qui:",mixed:"Il resto: {c} in contanti prima dell’imbarco e {o} con carta o PayPal.",bye:"Grazie! Beditours"},
 de:{hi:"Hallo {n}. Zu Ihrem Ausflug {t} am {d}:",total:"Gesamtbetrag: {x}",paid:"Bereits bezahlt: {x}",due:"Noch zu zahlen: {x}",cash:"Bezahlt wird bar am Tag des Ausflugs.",online:"Die Online-Zahlung steht noch aus.",done:"Alles ist bezahlt: Sie müssen nichts mehr zahlen.",ask:"Wie möchten Sie den Restbetrag bezahlen: bar oder mit Karte?",restCash:"Den Restbetrag zahlen Sie bar, vor dem Einsteigen.",restOnline:"Den Restbetrag zahlen Sie per {m}, vor dem Einsteigen.",here:"Hier können Sie bezahlen:",card:"Karte",either:"Mit Karte oder PayPal können Sie hier bezahlen:",mixed:"Der Restbetrag: {c} bar vor dem Einsteigen und {o} mit Karte oder PayPal.",bye:"Vielen Dank! Beditours"}};
// Resto de una privada: cómo lo pagará, o la pregunta si todavía no lo dijo.
function rest(t,b,lang){
 const link=b.open&&b.link?balanceLink({lang,link:b.link}):null;
 if(b.method==="mixed"&&b.state!=="paid")return [t.mixed.replace("{c}",usd(b.cash_part)).replace("{o}",usd(b.amount-b.cash_part)),...(link?[t.here+" "+link]:[])];
 if(b.method==="mixed")return [t.restCash];
 if(!b.method)return [t.ask,...(link?[t.either+" "+link]:[])];
 if(b.method==="cash")return [t.restCash,...(link?[t.either+" "+link]:[])];
 return [t.restOnline.replace("{m}",b.method==="paypal"?"PayPal":t.card),...(link?[t.here+" "+link]:[])];
}
// c: check de bt_notify_driver. lang: idioma del cliente. balance: saldo de una privada con el anticipo pagado.
export function owedText(c,lang,balance){
 const t=T[lang]||T.es,day=String(c.date||"").split("-").reverse().join("/"),total=Number(c.total),paid=Number(c.paid)||0,due=total-paid;
 const put=(s,x)=>s.replace("{x}",usd(x));
 return [t.hi.replace("{n}",()=>clean(c.customer).split(" ")[0].replace(/^\p{Ll}/u,x=>x.toUpperCase())).replace("{t}",()=>clean(c.tour)).replace("{d}",day),"",put(t.total,total),
  ...(due<=0?[t.done]:[...(paid>0?[put(t.paid,paid)]:[]),put(t.due,due),...(balance?rest(t,balance,lang):c.method==="efectivo"?[t.cash]:paid>0?[]:[t.online])]),"",t.bye].join("\n");
}
// Respuesta del bot: el texto, para verlo, y el botón que abre WhatsApp.
export function owedReply(x,info,boat){
 const c=x.check,text=owedText(c,info?.lang,boat?.state==="secured"&&!boat.balance?.cash?boat.balance:null),digits=phoneDigits({phone:info?.phone||c.phone,consent:info?.consent});
 const keys=digits?[[{text:"💬 Enviárselo por WhatsApp",url:"https://wa.me/"+digits+"?text="+encodeURIComponent(text)}]]:[];
 keys.push([{text:"‹ Ver reserva",callback_data:"detail:"+x.reference},{text:"Menú",callback_data:"menu"}]);
 const warn=(x.warn||[]).filter(w=>!w.startsWith("Falta indicar el lugar")&&!w.startsWith("El cliente va al parque"));
 return {text:["💵 CUÁNTO PAGA · "+x.reference,...warn.map(w=>"⚠️ "+w),...(digits?[]:["⚠️ Este cliente no aceptó WhatsApp: copia el texto y envíaselo por donde te escriba."]),"","Mensaje para el cliente:","",text].join("\n"),keys};
}
