// El nombre del pagador no coincide con la reserva: aviso al titular del negocio y mensaje al cliente cuando se acepta.
const clean=(s,n=120)=>String(s??"").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g," ").trim().slice(0,n);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const day=s=>String(s||"").split("-").reverse().join("/");
const T={
 es:["Ya puedes completar tu pago","Hola, {n}. Verificamos los datos de tu pago para la reserva {r}. Abre este enlace para completarlo:","Completar el pago"],
 en:["You can now complete your payment","Hi {n}, we have checked the payment details for booking {r}. Open this link to complete it:","Complete payment"],
 fr:["Vous pouvez finaliser votre paiement","Bonjour {n}, nous avons vérifié les données de paiement de la réservation {r}. Ouvrez ce lien pour le finaliser :","Finaliser le paiement"],
 pt:["Você já pode concluir o pagamento","Olá, {n}. Verificamos os dados de pagamento da reserva {r}. Abra este link para concluir:","Concluir o pagamento"],
 it:["Ora puoi completare il pagamento","Ciao {n}, abbiamo verificato i dati di pagamento della prenotazione {r}. Apri questo link per completarlo:","Completa il pagamento"],
 de:["Sie können Ihre Zahlung jetzt abschließen","Hallo {n}, wir haben die Zahlungsdaten zur Buchung {r} geprüft. Öffnen Sie diesen Link, um die Zahlung abzuschließen:","Zahlung abschließen"]};
const lang=x=>Object.hasOwn(T,x.lang||"")?x.lang:"es";
const body=x=>T[lang(x)][1].replace(/\{([nr])\}/g,(_,k)=>k==="n"?clean(x.customer,80):x.reference);
const link=x=>"https://beditours.com"+(lang(x)==="es"?"":"/"+lang(x))+"/pago#"+x.link;
const wa=(x,text)=>{const d=String(x.phone||"").replace(/\D/g,"");return x.consent&&d.length>=8&&d.length<=15?"https://wa.me/"+d+(text?"?text="+encodeURIComponent(text):""):null};
export const payerWhatsapp=x=>wa(x,body(x)+"\n"+link(x));
export function payerMail(x,from){
 const w=T[lang(x)];
 return {from,to:[x.email],subject:"Beditours · "+w[0]+" · "+x.reference,text:[w[0],body(x),link(x)].join("\n\n"),
  html:'<div style="font:16px/1.5 Arial,sans-serif;color:#143c42;max-width:560px;margin:auto"><h2>Beditours</h2><h3>'+esc(w[0])+"</h3><p>"+esc(body(x))+'</p><p><a href="'+esc(link(x))+'" style="display:inline-block;background:#087567;color:white;border-radius:10px;padding:14px 20px;text-decoration:none">'+esc(w[2])+"</a></p></div>"};
}
export function payerTelegram(x){
 const info="Reserva: "+clean(x.customer)+"\nPaga: "+(clean(x.payer)||"PayPal no dio el nombre")+"\n"+clean(x.tour)+" · "+day(x.date)+" · US$"+x.total+"\n"+x.reference;
 const contact=wa(x)?[[{text:"💬 Escribir al cliente",url:wa(x)}]]:[],see=[{text:"🧾 Ver prueba",callback_data:"proof:"+x.reference}];
 if(x.kind==="payer_hold")return {text:"⚠️ PAGO DETENIDO · los nombres no coinciden\n\n"+info+"\n\nNo se ha cobrado nada. Puede ser un familiar que paga por otro. Habla con el cliente antes de aceptar."+(wa(x)?"":"\nCorreo: "+clean(x.email,254)),
  reply_markup:{inline_keyboard:[...contact,[{text:"✅ Aceptar pagador",callback_data:"py:"+x.id+":ok"},{text:"❌ No aceptar",callback_data:"py:"+x.id+":no"}]]}};
 return {text:(x.kind==="payer_late"?"⚠️ PAGO COBRADO · los nombres no coinciden":"ℹ️ PAGO COBRADO · nombre sin comprobar")+"\n\n"+info+"\n\nCompruébalo con el cliente antes de la excursión.",reply_markup:{inline_keyboard:[...contact,see]}};
}
