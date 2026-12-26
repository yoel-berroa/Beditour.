import {parkName} from "./parque.ts";
// Confirmación del cliente el día de la excursión: correo, borrador de WhatsApp, avisos y prueba para una reclamación.
const clean=(s,n=120)=>String(s??"").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g," ").trim().slice(0,n);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const day=s=>String(s||"").split("-").reverse().join("/");
const when=(s,o={hour:"numeric",minute:"2-digit",hour12:true})=>new Date(s).toLocaleString("es-DO",{timeZone:"America/Santo_Domingo",...o});
const boats={"Jet ski en Cañitas":{es:"Jet ski en Cañitas",en:"Jet ski in Cañitas",fr:"Jet ski à Cañitas",pt:"Jet ski em Cañitas",it:"Moto d’acqua a Cañitas",de:"Jetski in Cañitas"},"Lancha privada":{en:"Private speedboat",fr:"Bateau rapide privé",pt:"Lancha privativa",it:"Motoscafo privato",de:"Privates Schnellboot"},"Barco privado":{en:"Private boat",fr:"Bateau privé",pt:"Barco privativo",it:"Barca privata",de:"Privates Boot"},"Delfines en Punta Cana":{en:"Dolphin Explorer · Punta Cana",fr:"Dolphin Explorer · Punta Cana",pt:"Dolphin Explorer · Punta Cana",it:"Dolphin Explorer · Punta Cana",de:"Dolphin Explorer · Punta Cana"}};
const T={
 es:["Confirma que estás en tu excursión","Hola, {n}. Hoy es tu excursión: {t}. Cuando ya estés con nosotros, abre este enlace y confirma que la estás realizando.","Confirmar mi excursión"],
 en:["Confirm you are on your excursion","Hi {n}, today is your excursion: {t}. Once you are with us, open this link and confirm that you are taking part.","Confirm my excursion"],
 fr:["Confirmez votre participation à l’excursion","Bonjour {n}, c’est aujourd’hui votre excursion : {t}. Une fois avec nous, ouvrez ce lien et confirmez que vous y participez.","Confirmer mon excursion"],
 pt:["Confirme que você está no passeio","Olá, {n}. Hoje é o seu passeio: {t}. Quando já estiver conosco, abra este link e confirme que está participando.","Confirmar meu passeio"],
 it:["Conferma che sei in escursione","Ciao {n}, oggi è il giorno della tua escursione: {t}. Quando sarai con noi, apri questo link e conferma che stai partecipando.","Conferma la mia escursione"],
 de:["Bestätigen Sie Ihre Teilnahme am Ausflug","Hallo {n}, heute ist Ihr Ausflug: {t}. Sobald Sie bei uns sind, öffnen Sie diesen Link und bestätigen Sie Ihre Teilnahme.","Meinen Ausflug bestätigen"]};
const lang=x=>Object.hasOwn(T,x.lang||"")?x.lang:"es";
const tour=x=>(parkName(x.tour,lang(x))||boats[x.tour]?.[lang(x)])||clean(x.tour);
const body=x=>T[lang(x)][1].replace(/\{([nt])\}/g,(_,k)=>k==="n"?clean(x.customer,80):tour(x));
export const checkinLink=x=>"https://beditours.com/confirmar?l="+lang(x)+"#"+x.link;
export function checkinWhatsapp(x){
 const phone=String(x.phone||"").replace(/\D/g,"");
 return x.consent&&phone.length>=8&&phone.length<=15?"https://wa.me/"+phone+"?text="+encodeURIComponent(body(x)+"\n"+checkinLink(x)):null;
}
export function checkinMail(x,from){
 const w=T[lang(x)],summary=[tour(x),day(x.date),x.reference].join(" · "),link=checkinLink(x);
 return {from,to:[x.email],subject:"Beditours · "+w[0]+" · "+x.reference,text:[w[0],summary,body(x),link].join("\n\n"),
  html:'<div style="font:16px/1.5 Arial,sans-serif;color:#143c42;max-width:560px;margin:auto"><h2>Beditours</h2><h3>'+esc(w[0])+"</h3><p><b>"+esc(summary)+"</b></p><p>"+esc(body(x))+'</p><p><a href="'+esc(link)+'" style="display:inline-block;background:#087567;color:white;border-radius:10px;padding:14px 20px;text-decoration:none">'+esc(w[2])+"</a></p></div>"};
}
const line=x=>clean(x.customer,40)+" · "+clean(x.tour,40)+" · "+x.reference;
const total=rows=>rows.reduce((n,x)=>n+(Number(x.people)||0),0),persons=n=>n===1?"1 persona":n+" personas";
// Lo que necesita el guía para ubicar a quien falta: nombre, hotel y cuántos son.
const pending=x=>"⏳ "+clean(x.customer,60)+(x.people?" · "+persons(Number(x.people)):"")+"\n🏨 "+(clean(x.hotel,120)||"Sin hotel registrado")+"\n"+clean(x.tour,40)+" · "+x.reference+(checkinWhatsapp(x)?"":x.mail?" · solo correo":"");
export function counts(rows){
 const n=rows.filter(x=>x.confirmed).length,left=rows.length-n;
 return "Verificados: "+n+" de "+rows.length+" · "+(left?"Faltan: "+left+(total(rows.filter(x=>!x.confirmed))?" ("+persons(total(rows.filter(x=>!x.confirmed)))+")":""):"No falta ninguno");
}
const again=[{text:"↻ Actualizar",callback_data:"checkin"},{text:"‹ Menú",callback_data:"menu"}];
// Telegram limita el tamaño de los botones: ocho clientes por mensaje.
function parts(head,rows,foot){
 const out=[];
 for(let i=0;i===0||i<rows.length;i+=8){
  const some=rows.slice(i,i+8);
  out.push({text:[i?"(continuación)":head,some.map(pending).join("\n\n"),i+8>=rows.length?foot:""].filter(Boolean).join("\n\n"),
   reply_markup:{inline_keyboard:[...some.filter(checkinWhatsapp).map(x=>[{text:"💬 "+clean(x.customer,30)+" · "+clean(x.tour,20),url:checkinWhatsapp(x)}]),...(i+8>=rows.length?[again]:[])]}});
 }
 return out;
}
export const morning=(d,rows,all)=>parts("📲 Verificación de hoy · "+day(d)+"\n"+counts(all),rows,"El correo sale solo. Para WhatsApp, toca cada nombre y pulsa enviar.");
export function status(d,rows,closing=false){
 const title=(closing?"🌙 Resumen de verificación · ":"✅ Verificación · ")+day(d);
 if(!rows.length)return [{text:title+"\n\nHoy no hay clientes por verificar.",reply_markup:{inline_keyboard:[again]}}];
 const ok=rows.filter(x=>x.confirmed),left=rows.filter(x=>!x.confirmed),shown=ok.slice(0,25);
 const head=title+"\n"+counts(rows)+(ok.length?"\n\n"+shown.map(x=>"✅ "+line(x)+" · "+when(x.confirmed)).join("\n")+(ok.length>25?"\n… y "+(ok.length-25)+" más":""):"");
 return parts(head,left,left.length?"Toca un nombre para recordárselo por WhatsApp.":"");
}
export function confirmed(x,rows){
 const left=rows.filter(r=>!r.confirmed);
 return {text:"✅ "+clean(x.customer)+" confirmó que está en la excursión\n"+clean(x.tour)+" · "+x.reference+"\nHora: "+when(x.confirmed)+"\nUbicación: "+(x.lat==null?"no la compartió":"https://maps.google.com/?q="+x.lat+","+x.lng)+"\n\n"+counts(rows)+(left.length?"\n"+"\n"+left.slice(0,12).map(pending).join("\n\n")+(left.length>12?"\n\n… y "+(left.length-12)+" más en /verificados":""):""),
  reply_markup:{inline_keyboard:[[{text:"🧾 Ver prueba",callback_data:"proof:"+x.reference}],again]}};
}
export function proof(x){
 const full={dateStyle:"short",timeStyle:"medium"},checks=x.checks.filter(c=>c.confirmed);
 return ["PRUEBA DE SERVICIO · "+x.reference,"Cliente: "+clean(x.customer),"Correo: "+(clean(x.email,254)||"—"),"WhatsApp: "+(x.phone||"—"),"Excursión: "+clean(x.tour)+" · "+day(x.date)+" · "+x.people+" personas","Recogida: "+clean(x.pickup,200),
  "Reserva hecha: "+when(x.created,full),"Total: US$"+x.total+(x.capture?"\nPayPal: US$"+x.received+" · "+when(x.received_at,full)+" · transacción "+x.capture:""),...(x.policy?["Política de cancelación aceptada: "+when(x.policy,full)]:[]),"",
  ...(x.payers||[]).map(c=>"Pagador en PayPal: "+(clean(c.payer)||"sin nombre")+" · "+(c.same?"coincide con la reserva":c.decision==="ok"?"distinto, aceptado por Beditours":c.same===false?"no coincide":"sin comprobar")+(c.identity?"\nIdentidad comprobada por Beditours con foto y "+({passport:"pasaporte",id:"cédula",license:"licencia de conducir"}[c.agreed?.document]||"documento")+": "+when(c.identity,full):"")+(c.agreed?"\nAUTORIZÓ EL PAGO: "+when(c.agreed.at,full)+" · IP "+(c.agreed.ip||"—")+"\n«"+clean(c.agreed.statement,500)+"»":"")+(c.auth?"\n3D Secure: "+clean(c.auth.status||"—",20)+" · responsabilidad del banco: "+clean(c.auth.shift||"—",20):"")),
  ...(x.consents||[]).map(c=>"ACEPTÓ AL PAGAR: "+when(c.at,full)+" · IP "+(c.ip||"—")+"\n«"+clean(c.statement,500)+"»\nDispositivo: "+(clean(c.agent,160)||"—")),"",
  ...(checks.length?checks.flatMap(c=>["CONFIRMADO POR EL CLIENTE: "+when(c.confirmed,full)+" (hora de República Dominicana)","Texto que aceptó: «"+clean(c.statement,300)+"»","Ubicación: "+(c.lat==null?"no compartida":c.lat+", "+c.lng+" (±"+(c.accuracy??"?")+" m) https://maps.google.com/?q="+c.lat+","+c.lng),"Conexión (IP): "+(c.ip||"—"),"Dispositivo: "+(clean(c.agent,200)||"—")]):["El cliente no confirmó esta excursión desde su enlace."])].join("\n");
}
