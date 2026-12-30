// «¿Cuánto tengo que pagar?»: mensaje para el cliente en su idioma, con los importes que da la base.
// No envía nada solo: el propietario lo abre en WhatsApp y lo manda él.
import {phoneDigits} from "./reviews.ts";
const clean=(s,n=80)=>String(s??"").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g," ").trim().slice(0,n);
const usd=n=>"US$"+Number(n).toLocaleString("en-US");
export const owedButton=ref=>({text:"💵 Enviarle cuánto paga",callback_data:"owe:"+ref});
const T={
 es:{hi:"Hola, {n}. Sobre tu excursión {t} del {d}:",total:"Total: {x}",paid:"Ya pagado: {x}",due:"Te falta pagar: {x}",cash:"Se paga en efectivo el día de la excursión.",online:"El pago en línea todavía está pendiente.",done:"Ya está todo pagado: no tienes que pagar nada más.",bye:"¡Gracias! Beditours"},
 en:{hi:"Hi {n}. About your {t} excursion on {d}:",total:"Total: {x}",paid:"Already paid: {x}",due:"Amount left to pay: {x}",cash:"You pay in cash on the day of the excursion.",online:"The online payment is still pending.",done:"Everything is paid: there is nothing else to pay.",bye:"Thank you! Beditours"},
 fr:{hi:"Bonjour {n}. À propos de votre excursion {t} du {d} :",total:"Total : {x}",paid:"Déjà payé : {x}",due:"Reste à payer : {x}",cash:"Le paiement se fait en espèces le jour de l’excursion.",online:"Le paiement en ligne est encore en attente.",done:"Tout est payé : vous n’avez plus rien à payer.",bye:"Merci ! Beditours"},
 pt:{hi:"Olá, {n}. Sobre o seu passeio {t} do dia {d}:",total:"Total: {x}",paid:"Já pago: {x}",due:"Falta pagar: {x}",cash:"O pagamento é em dinheiro no dia do passeio.",online:"O pagamento online ainda está pendente.",done:"Está tudo pago: não precisa de pagar mais nada.",bye:"Obrigado! Beditours"},
 it:{hi:"Ciao {n}. Riguardo alla tua escursione {t} del {d}:",total:"Totale: {x}",paid:"Già pagato: {x}",due:"Resta da pagare: {x}",cash:"Si paga in contanti il giorno dell’escursione.",online:"Il pagamento online è ancora in sospeso.",done:"È tutto pagato: non devi pagare altro.",bye:"Grazie! Beditours"},
 de:{hi:"Hallo {n}. Zu Ihrem Ausflug {t} am {d}:",total:"Gesamtbetrag: {x}",paid:"Bereits bezahlt: {x}",due:"Noch zu zahlen: {x}",cash:"Bezahlt wird bar am Tag des Ausflugs.",online:"Die Online-Zahlung steht noch aus.",done:"Alles ist bezahlt: Sie müssen nichts mehr zahlen.",bye:"Vielen Dank! Beditours"}};
// c: check de bt_notify_driver. lang: idioma del cliente.
export function owedText(c,lang){
 const t=T[lang]||T.es,day=String(c.date||"").split("-").reverse().join("/"),total=Number(c.total),paid=Number(c.paid)||0,due=total-paid;
 const put=(s,x)=>s.replace("{x}",usd(x));
 return [t.hi.replace("{n}",()=>clean(c.customer).split(" ")[0]).replace("{t}",()=>clean(c.tour)).replace("{d}",day),"",put(t.total,total),
  ...(due<=0?[t.done]:[...(paid>0?[put(t.paid,paid)]:[]),put(t.due,due),...(c.method==="efectivo"?[t.cash]:paid>0?[]:[t.online])]),"",t.bye].join("\n");
}
// Respuesta del bot: el texto, para verlo, y el botón que abre WhatsApp.
export function owedReply(x,info){
 const c=x.check,text=owedText(c,info?.lang),digits=phoneDigits({phone:info?.phone||c.phone,consent:info?.consent});
 const keys=digits?[[{text:"💬 Enviárselo por WhatsApp",url:"https://wa.me/"+digits+"?text="+encodeURIComponent(text)}]]:[];
 keys.push([{text:"‹ Ver reserva",callback_data:"detail:"+x.reference},{text:"Menú",callback_data:"menu"}]);
 const warn=(x.warn||[]).filter(w=>!w.startsWith("Falta indicar el lugar")&&!w.startsWith("El cliente va al parque"));
 return {text:["💵 CUÁNTO PAGA · "+x.reference,...warn.map(w=>"⚠️ "+w),...(digits?[]:["⚠️ Este cliente no aceptó WhatsApp: copia el texto y envíaselo por donde te escriba."]),"","Mensaje para el cliente:","",text].join("\n"),keys};
}
