import {day} from "./fecha.ts";
import {parkName} from "./parque.ts";
// Confirmación del cliente el día de la excursión: correo, borrador de WhatsApp, avisos y prueba para una reclamación.
const clean=(s,n=120)=>String(s??"").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g," ").trim().slice(0,n);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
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
 const w=T[lang(x)],summary=[tour(x),day(x.date,lang(x)),x.reference].join(" · "),link=checkinLink(x);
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
// Los pasos de cada reserva: check-in y, solo si pagó en línea, selfie del cliente y foto que sube el guía.
const cash=x=>x.photos===false;
const hour=s=>s?" · "+when(s):"";
export const steps=x=>(x.confirmed?"✅":"⏳")+" Check-in"+hour(x.confirmed)+"\n"+(cash(x)?"💵 Paga en efectivo: no hacen falta fotos":(x.selfie?"✅":"⏳")+" Selfie del cliente"+hour(x.selfie)+"\n"+(x.group?"✅":"⏳")+" Foto del guía"+hour(x.group));
const short=x=>cash(x)?"💵 efectivo, sin fotos":(x.selfie?"✅":"⏳")+" selfie · "+(x.group?"✅":"⏳")+" foto del guía";
export function photoCounts(all){const rows=all.filter(x=>!cash(x));if(!rows.length&&all.length)return "💵 Todos pagan en efectivo: no hacen falta fotos";const n=k=>rows.filter(x=>x[k]).length;return "Selfies: "+n("selfie")+" de "+rows.length+" · Con foto del guía: "+n("group")+" de "+rows.length}
export const guideLink=t=>"https://beditours.com/foto#"+t;
const people=x=>x.people?" ("+x.people+(x.people===1?" persona":" personas")+")":"";
// Un botón por reserva: abre WhatsApp con el mensaje listo y el propietario elige al guía. El guía no marca a nadie.
export function guideButtons(rows){
 return rows.filter(x=>x.guide&&!x.group&&!cash(x)).map(x=>[{text:"📤 Al guía · "+clean(x.customer,24)+" · "+clean(x.tour,20)+(x.opened?" (ya lo abrió)":""),url:"https://wa.me/?text="+encodeURIComponent("📸 Beditours · "+clean(x.tour,60)+" · "+day(x.date)+"\nCliente: "+clean(x.customer,60)+people(x)+"\nCuando estén en el lugar de la excursión, tómales una foto donde se les vea bien y súbela aquí:\n"+guideLink(x.guide))}]);
}
const again=[{text:"↻ Actualizar",callback_data:"checkin"},{text:"‹ Menú",callback_data:"menu"}];
export function photoNote(s){
 const x=s.rows.find(x=>s.refs.includes(x.reference))||{};
 return {caption:((s.kind==="selfie"?"🤳 SELFIE RECIBIDA\n":"📸 FOTO DEL GUÍA RECIBIDA\n")+clean(x.customer)+" · "+clean(s.tour)+" · "+s.refs[0]+"\n\n"+steps(x)+(x.confirmed&&x.selfie&&x.group?"\n\nPrueba completa.":"")).slice(0,1000),
  reply_markup:{inline_keyboard:[...guideButtons([x]),[{text:"🧾 Ver prueba",callback_data:"proof:"+s.refs[0]}],again]}};
}
// Los enlaces para el guía van en su propio mensaje, ocho por mensaje.
function guideParts(rows){
 const left=rows.filter(x=>x.guide&&!x.group&&!cash(x)),out=[];
 for(let i=0;i<left.length;i+=8)out.push({text:(i?"(continuación)":"📸 FALTA LA FOTO DEL GUÍA\nToca el nombre y mándale el enlace al guía de ese grupo.")+"\n\n"+left.slice(i,i+8).map(x=>"⏳ "+clean(x.customer,40)+people(x)+" · "+clean(x.tour,40)).join("\n"),reply_markup:{inline_keyboard:[...guideButtons(left.slice(i,i+8)),again]}});
 return out;
}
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
export const morning=(d,rows,all)=>[...parts("📲 Verificación de hoy · "+day(d)+"\n"+counts(all)+"\n"+photoCounts(all),rows,"El correo sale solo. Para WhatsApp, toca cada nombre y pulsa enviar."),...guideParts(all)];
export function status(d,rows,closing=false){
 const title=(closing?"🌙 Resumen de verificación · ":"✅ Verificación · ")+day(d);
 if(!rows.length)return [{text:title+"\n\nHoy no hay clientes por verificar.",reply_markup:{inline_keyboard:[again]}}];
 const ok=rows.filter(x=>x.confirmed),left=rows.filter(x=>!x.confirmed),shown=ok.slice(0,25);
 const head=title+"\n"+counts(rows)+"\n"+photoCounts(rows)+(ok.length?"\n\n"+shown.map(x=>"✅ "+line(x)+" · "+when(x.confirmed)+"\n     "+short(x)).join("\n")+(ok.length>25?"\n… y "+(ok.length-25)+" más":""):"");
 return [...parts(head,left,left.length?"Toca un nombre para recordárselo por WhatsApp.":""),...guideParts(rows)];
}
export function confirmed(x,rows){
 const left=rows.filter(r=>!r.confirmed);
 return {text:"✅ "+clean(x.customer)+" confirmó que está en la excursión\n"+clean(x.tour)+" · "+x.reference+"\nHora: "+when(x.confirmed)+"\nUbicación: "+(x.lat==null?"no la compartió":"https://maps.google.com/?q="+x.lat+","+x.lng)+"\n\n"+steps(x)+"\n\n"+counts(rows)+(left.length?"\n"+"\n"+left.slice(0,12).map(pending).join("\n\n")+(left.length>12?"\n\n… y "+(left.length-12)+" más en /verificados":""):""),
  reply_markup:{inline_keyboard:[...guideButtons([x]),[{text:"🧾 Ver prueba",callback_data:"proof:"+x.reference}],again]}};
}
export function proof(x){
 const full={dateStyle:"short",timeStyle:"medium"},checks=x.checks.filter(c=>c.confirmed);
 return ["PRUEBA DE SERVICIO · "+x.reference,"Cliente: "+clean(x.customer),"Correo: "+(clean(x.email,254)||"—"),"WhatsApp: "+(x.phone||"—"),"Excursión: "+clean(x.tour)+" · "+day(x.date)+" · "+x.people+" personas","Recogida: "+clean(x.pickup,200),
  "Reserva hecha: "+when(x.created,full),"Total: US$"+x.total+(x.capture?"\nPayPal: US$"+x.received+" · "+when(x.received_at,full)+" · transacción "+x.capture:""),...(x.policy?["Política de cancelación aceptada: "+when(x.policy,full)]:[]),"",
  ...(x.payers||[]).map(c=>"Pagador en PayPal: "+(clean(c.payer)||"sin nombre")+" · "+(c.same?"coincide con la reserva":c.decision==="ok"?"distinto, aceptado por Beditours":c.same===false?"no coincide":"sin comprobar")+(c.identity?"\nIdentidad comprobada por Beditours con foto y "+({passport:"pasaporte",id:"cédula",license:"licencia de conducir"}[c.agreed?.document]||"documento")+": "+when(c.identity,full):"")+(c.agreed?"\nAUTORIZÓ EL PAGO: "+when(c.agreed.at,full)+" · IP "+(c.agreed.ip||"—")+"\n«"+clean(c.agreed.statement,500)+"»":"")+(c.auth?"\n3D Secure: "+clean(c.auth.status||"—",20)+" · responsabilidad del banco: "+clean(c.auth.shift||"—",20):"")),
  ...(x.consents||[]).map(c=>"ACEPTÓ AL PAGAR: "+when(c.at,full)+" · IP "+(c.ip||"—")+"\n«"+clean(c.statement,500)+"»\nDispositivo: "+(clean(c.agent,160)||"—")),"",
  ...(checks.length?checks.flatMap(c=>["CONFIRMADO POR EL CLIENTE: "+when(c.confirmed,full)+" (hora de República Dominicana)","Texto que aceptó: «"+clean(c.statement,300)+"»","Ubicación: "+(c.lat==null?"no compartida":c.lat+", "+c.lng+" (±"+(c.accuracy??"?")+" m) https://maps.google.com/?q="+c.lat+","+c.lng),"Conexión (IP): "+(c.ip||"—"),"Dispositivo: "+(clean(c.agent,200)||"—")]):["El cliente no confirmó esta excursión desde su enlace."]),"",...((x.photos||[]).length?x.photos.map(f=>(f.kind==="selfie"?"🤳 SELFIE DEL CLIENTE: ":"📸 FOTO DEL GUÍA: ")+when(f.taken,full)+" · va en el PDF"):["Sin fotos de asistencia."])].join("\n");
}
