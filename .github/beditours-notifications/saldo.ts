import {parkName} from "./parque.ts";
// Saldo del 60 % de las privadas: textos para el titular y para el cliente.
const clean=(s,n=120)=>String(s??"").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g," ").trim().slice(0,n);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const day=s=>String(s||"").split("-").reverse().join("/");
export const usd=n=>"US$"+Number(n).toLocaleString("en-US");
export const methods={cash:"💵 Efectivo",card:"💳 Tarjeta",paypal:"🅿️ PayPal"};
const boats={"Lancha privada":{es:"Lancha privada",en:"Private speedboat",fr:"Bateau rapide privé",pt:"Lancha privativa",it:"Motoscafo privato",de:"Privates Schnellboot"},"Barco privado":{es:"Barco privado",en:"Private boat",fr:"Bateau privé",pt:"Barco privativo",it:"Barca privata",de:"Privates Boot"}};
const T={
 es:["Paga el 60 % restante","Hola, {n}. Este es el enlace para pagar el 60 % restante ({a}) de tu excursión del {d}. Puedes pagar con tarjeta o PayPal antes de embarcar.","Pagar {a}","Pago completo","Hola, {n}. Recibimos el 60 % restante ({a}). Tu excursión del {d} está pagada por completo. ¡Buen viaje!"],
 en:["Pay the remaining 60%","Hi {n}, here is the link to pay the remaining 60% ({a}) for your excursion on {d}. You can pay by card or PayPal before boarding.","Pay {a}","Fully paid","Hi {n}, we received the remaining 60% ({a}). Your excursion on {d} is fully paid. Enjoy your trip!"],
 fr:["Régler les 60 % restants","Bonjour {n}, voici le lien pour régler les 60 % restants ({a}) de votre excursion du {d}. Vous pouvez payer par carte ou PayPal avant l’embarquement.","Payer {a}","Entièrement réglé","Bonjour {n}, nous avons reçu les 60 % restants ({a}). Votre excursion du {d} est entièrement réglée. Bon voyage !"],
 pt:["Pague os 60% restantes","Olá, {n}. Este é o link para pagar os 60% restantes ({a}) do seu passeio de {d}. Você pode pagar com cartão ou PayPal antes do embarque.","Pagar {a}","Pagamento completo","Olá, {n}. Recebemos os 60% restantes ({a}). Seu passeio de {d} está totalmente pago. Boa viagem!"],
 it:["Paga il restante 60%","Ciao {n}, ecco il link per pagare il restante 60% ({a}) della tua escursione del {d}. Puoi pagare con carta o PayPal prima dell’imbarco.","Paga {a}","Pagamento completo","Ciao {n}, abbiamo ricevuto il restante 60% ({a}). La tua escursione del {d} è interamente pagata. Buon viaggio!"],
 de:["Restliche 60 % zahlen","Hallo {n}, hier ist der Link für die restlichen 60 % ({a}) Ihres Ausflugs am {d}. Sie können vor dem Einsteigen mit Karte oder PayPal zahlen.","{a} zahlen","Vollständig bezahlt","Hallo {n}, wir haben die restlichen 60 % ({a}) erhalten. Ihr Ausflug am {d} ist vollständig bezahlt. Gute Fahrt!"]};
const lang=x=>T[x.lang]?x.lang:"es";
const fill=(s,x)=>s.replace(/\{([nad])\}/g,(_,k)=>({n:clean(x.customer),a:usd(x.amount),d:day(x.date)})[k]);
export const balanceLink=x=>"https://beditours.com"+(lang(x)==="es"?"":"/"+lang(x))+"/pago#"+x.link;
export function balanceWhatsapp(x){
 if(x.consent===false||!x.link||!/^\+[1-9]\d{6,14}$/.test(x.phone||""))return null;
 return "https://wa.me/"+x.phone.slice(1)+"?text="+encodeURIComponent(fill(T[lang(x)][1],x)+"\n"+balanceLink(x));
}
export function balanceMail(x,from){
 const w=T[lang(x)],due=x.kind==="balance_link",title=w[due?0:3],body=fill(w[due?1:4],x),summary=[(parkName(x.tour,lang(x))||boats[x.tour]?.[lang(x)])||clean(x.tour),day(x.date),x.reference].join(" · ");
 return {from,to:[x.email],subject:"Beditours · "+title+" · "+x.reference,text:[title,summary,body,due?balanceLink(x):""].filter(Boolean).join("\n\n"),
  html:'<div style="font:16px/1.5 Arial,sans-serif;color:#143c42;max-width:560px;margin:auto"><h2>Beditours</h2><h3>'+esc(title)+"</h3><p><b>"+esc(summary)+"</b></p><p>"+esc(body)+"</p>"+(due?'<p><a href="'+esc(balanceLink(x))+'" style="display:inline-block;background:#087567;color:white;border-radius:10px;padding:14px 20px;text-decoration:none">'+esc(fill(w[2],x))+"</a></p>":"")+"</div>"};
}
// Un solo botón según lo que eligió el cliente, y otro por si cambia de idea.
export function balanceButtons(ref,method){
 const cash={text:"✅ Confirmar pago en efectivo",callback_data:"pv:"+ref+":cash"},link={text:"🔗 Enviar enlace de pago",callback_data:"pv:"+ref+":link"},other={text:"↔️ Pagará de otra forma",callback_data:"pv:"+ref+":pay"};
 return method==="cash"?[[cash],[other]]:method?[[link],[other]]:[[cash],[link]];
}
export function balanceTelegram(x){
 const info="🛥 "+clean(x.tour)+" · "+x.reference+"\nCliente: "+clean(x.customer)+"\nFecha: "+day(x.date)+(x.vessel?"\nEmbarcación: "+x.vessel:"");
 const see=[{text:"Ver reserva",callback_data:"pv:"+x.reference+":open"}];
 if(x.kind==="balance_paid")return {text:"💰 SALDO RECIBIDO · "+usd(x.amount)+"\n\n"+info+"\n\nPagada por completo: "+usd(x.total)+". Puede embarcar.",reply_markup:{inline_keyboard:[see]}};
 return {text:"El cliente pagará el 60 % con: "+methods[x.choice]+"\n\n"+info+"\nPor cobrar: "+usd(x.amount)+"\n\n"+(x.choice==="cash"?"Cuando recibas el efectivo, confírmalo aquí.":"El día de la excursión, envíale el enlace desde aquí."),reply_markup:{inline_keyboard:[...balanceButtons(x.reference,x.choice),see]}};
}
