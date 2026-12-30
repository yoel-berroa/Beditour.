import {aire} from "./carta.ts";
import {day} from "./fecha.ts";
import {isPark} from "./parque.ts";
// Aprobar o rechazar reservas privadas desde el chat del titular. Las reglas viven en la base (manage_core); aquí solo hay pantallas.
import {owedButton} from "./cuanto.ts";
import {balanceButtons,balanceLink,balanceWhatsapp,methods,usd as money} from "./saldo.ts";
export const reference=/^BED-[A-F0-9]{12}$/;
const uuid=/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
// Admite 15/01/2027, 15/1 (próxima vez que llegue ese día) y 2027-01-15. Devuelve AAAA-MM-DD o null.
export function parseDate(text,now=new Date()){
 const today=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Santo_Domingo"}).format(now),t=String(text||"").trim();
 let m=t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/),y,mo,d;
 if(m)[,y,mo,d]=m;
 else if(m=t.match(/^(\d{1,2})[\/. -](\d{1,2})(?:[\/. -](\d{4}))?$/))[,d,mo,y]=m;
 else return null;
 const make=year=>{const v=[year,String(mo).padStart(2,"0"),String(d).padStart(2,"0")].join("-"),x=new Date(v+"T00:00:00Z");return Number.isFinite(x.getTime())&&x.toISOString().slice(0,10)===v?v:null};
 if(y)return make(y);
 const year=Number(today.slice(0,4)),first=make(year);
 return first&&first>=today?first:make(year+1);
}
// Hora de recogida: 6:45, 6:45 AM, 7 am, 645, 13:10. De 1 a 4 sin AM ni PM es dudosa y se vuelve a preguntar.
export function parseTime(text){
 const m=String(text||"").trim().toLowerCase().replace(/\s+/g," ").match(/^(\d{1,2})(?:[:. h]?(\d{2}))?(?: ?h)?(?: ?(a|p)\.? ?m\.?)?$/);
 if(!m||!m[2]&&!m[3])return null;
 let h=Number(m[1]);const min=Number(m[2]||0);
 if(min>59||h>23||m[3]&&(h<1||h>12)||!m[3]&&h>0&&h<5)return null;
 if(m[3])h=h%12+(m[3]==="p"?12:0);
 return String(h).padStart(2,"0")+":"+String(min).padStart(2,"0");
}
export const weekday=s=>new Date(s+"T00:00:00Z").toLocaleDateString("es-DO",{weekday:"short",timeZone:"UTC"}).replace(".","");
const usd=n=>"US$"+Number(n).toLocaleString("en-US");
const clean=s=>String(s??"").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g," ").trim().slice(0,200);
const states={requested:"Pendiente de tu respuesta",proposed:"Otra fecha propuesta al cliente",approved:"Aprobada · falta el anticipo",secured:"Confirmada",rejected:"Rechazada"};
const problems={EXPIRED:"La confirmación venció (dura 10 minutos). Empieza de nuevo.",OCCUPIED:"Esa embarcación ya está apartada ese día. Elige otra.",BEDITOUR_STALE:"La reserva cambió mientras tanto. Ábrela de nuevo para ver su estado actual.",
 BEDITOUR_CLOSED:"No se puede aprobar: la fecha ya pasó o está bloqueada en el calendario.",BEDITOUR_VESSEL_REQUIRED:"El código de la embarcación solo admite letras y números (hasta 40).",BEDITOUR_VESSEL_TYPE:"Ese código ya pertenece al otro tipo de embarcación. Usa uno distinto.",
 BALANCE_CLOSED:"El 60 % ya está pagado, hay un cobro en curso o la fecha ya pasó.",BEDITOUR_CHECK_PAYPAL_FIRST:"El cliente tiene un pago en curso o hecho. Revísalo primero en PayPal.",NOT_FOUND:"No encontré esa reserva privada.",INVALID_DATE:"No entendí la fecha. Escríbela así: 15/01/2027.",SAME_DATE:"Esa ya es la fecha pedida o la que propusiste. Elige otra.",CLOSED_DATE:"Esa fecha ya pasó, está bloqueada o cerró para reservar. Elige otra."};
const approvedText={
 es:"Hola, {n}. ¡Buenas noticias! Tu reserva de {t} para el {d} está aprobada. Para apartar la fecha, paga el anticipo de {a} (40 %) aquí:",
 en:"Hi {n}, good news! Your {t} booking for {d} is approved. To hold the date, please pay the {a} deposit (40%) here:",
 fr:"Bonjour {n}, bonne nouvelle ! Votre réservation ({t}) du {d} est approuvée. Pour bloquer la date, réglez l’acompte de {a} (40 %) ici :",
 pt:"Olá, {n}. Boas notícias! Sua reserva de {t} para {d} foi aprovada. Para garantir a data, pague o sinal de {a} (40%) aqui:",
 it:"Ciao {n}, buone notizie! La tua prenotazione ({t}) del {d} è approvata. Per bloccare la data, paga l’acconto di {a} (40%) qui:",
 de:"Hallo {n}, gute Nachrichten! Ihre Buchung ({t}) am {d} ist genehmigt. Um den Termin zu sichern, zahlen Sie bitte hier die Anzahlung von {a} (40 %):"};
const proposedText={
 es:"Hola, {n}. Para el {o} no tenemos disponibilidad de {t}, pero podemos llevarte el {d}. ¿Te va bien esa fecha? No se ha cobrado nada.",
 en:"Hi {n}, we have no availability for the {t} on {o}, but we can take you on {d}. Does that date work for you? Nothing has been charged.",
 fr:"Bonjour {n}, nous n’avons pas de disponibilité ({t}) le {o}, mais nous pouvons vous emmener le {d}. Cette date vous convient-elle ? Rien n’a été débité.",
 pt:"Olá, {n}. Não temos disponibilidade de {t} para {o}, mas podemos levá-lo em {d}. Essa data serve para você? Nada foi cobrado.",
 it:"Ciao {n}, non abbiamo disponibilità ({t}) per il {o}, ma possiamo accompagnarti il {d}. Ti va bene questa data? Non è stato addebitato nulla.",
 de:"Hallo {n}, am {o} haben wir leider keine Verfügbarkeit ({t}), aber wir können Sie am {d} mitnehmen. Passt Ihnen dieser Termin? Es wurde nichts berechnet."};
const boats={"Lancha privada":{es:"lancha privada",en:"private speedboat",fr:"bateau rapide privé",pt:"lancha privativa",it:"motoscafo privato",de:"privates Schnellboot"},"Barco privado":{es:"barco privado",en:"private boat",fr:"bateau privé",pt:"barco privativo",it:"barca privata",de:"privates Boot"}};
export const payLink=x=>x.link?"https://beditours.com"+(["en","fr","pt","it","de"].includes(x.lang)?"/"+x.lang:"")+"/pago#"+x.link:null;
export function clientWhatsapp(x){
 const url=payLink(x),proposal=x.state==="proposed";if(x.consent===false||!url&&!proposal||!/^\+[1-9]\d{6,14}$/.test(x.phone||""))return null;
 const lang=approvedText[x.lang]?x.lang:"es",values={n:clean(x.customer),o:day(x.asked,lang),t:boats[x.tour]?.[lang]||clean(x.tour),d:day(x.date,lang),a:usd(x.deposit)};
 return "https://wa.me/"+x.phone.slice(1)+"?text="+encodeURIComponent(aire((proposal?proposedText:approvedText)[lang]).replace(/\{([ntdao])\}/g,(_,k)=>values[k])+(proposal?"":"\n\n👉 "+url));
}
// Saldo mixto: con la parte en línea ya pagada solo queda el efectivo.
const onlineDone=b=>b?.method==="mixed"&&b.state==="paid";
const toCollect=b=>onlineDone(b)?b.cash_part:b.amount;
const split=b=>b.method!=="mixed"?(methods[b.method]||"el cliente aún no eligió cómo"):onlineDone(b)?"en línea ya pagó "+money(b.amount-b.cash_part):money(b.cash_part)+" en efectivo y "+money(b.amount-b.cash_part)+" en línea";
const debt=x=>({...x,amount:x.balance?.amount,link:x.balance?.link});
const card=x=>["🛥 "+x.tour+" · "+x.ref,"Cliente: "+clean(x.customer)+" · "+x.people+" personas","Fecha: "+day(x.date)+(x.state==="proposed"&&x.asked!==x.date?" (propuesta) · pidió "+day(x.asked):""),"Recogida: "+clean(x.pickup),...(x.consent===false?["Contacto: solo por correo · "+clean(x.email)]:[]),"Total: "+usd(x.total)+" · Anticipo 40 %: "+usd(x.deposit),"Estado: "+(x.instant&&x.state==="approved"?"Reserva directa · falta el anticipo":states[x.state]||x.state),...(["approved","secured"].includes(x.state)?["Embarcación: "+(x.vessel||"⚠️ sin asignar")]:[]),...(x.paid?["Pago: completo ✅"]:x.state==="secured"&&x.balance?["Por cobrar (60 %): "+money(toCollect(x.balance))+" · "+split(x.balance)]:[]),...(x.instant&&x.state==="approved"&&x.payable===false&&!x.vessel?["Ya es para mañana y no ha pagado: asígnale una lancha disponible para que pueda pagar."]:[])].join("\n");
export function privates({call,say,ask,cb,back}){
 const again=ref=>[cb("Ver reserva","pv:"+ref+":open"),cb("Privadas","private")];
 const fail=(x,ref)=>say("⚠️ "+(problems[x.error]||"No se pudo completar. Revisa la reserva en el panel antes de repetir."),[again(x.ref||ref),back]);
 async function open(ref){
  const x=await call({op:"read",ref});if(x.error)return fail(x,ref);
  const keys=[];
  if(["requested","proposed"].includes(x.state))keys.push([cb(x.state==="proposed"?"✅ Aceptó: aprobar "+day(x.date):"✅ Aprobar","pv:"+ref+":approve")],[cb("📅 Proponer otra fecha","pv:"+ref+":date"),cb("❌ Rechazar","pv:"+ref+":reject")]);
  if(x.balance?.open)keys.push(...balanceButtons(ref,x.balance.method));
  else if(!x.paid&&onlineDone(x.balance)&&!x.balance.cash)keys.push([cb("✅ Confirmar pago en efectivo","pv:"+ref+":cash")]);
  if(["approved","secured"].includes(x.state))keys.push([owedButton(ref)]);
  if(["approved","secured"].includes(x.state)&&!x.vessel&&!isPark(x.tour))keys.push([cb("🛥 Asignar embarcación","pv:"+ref+":assign")]);
  if(x.state==="approved")keys.push([cb(x.instant?"❌ Cancelar reserva":"❌ Cancelar aprobación","pv:"+ref+":reject")]);
  const wa=clientWhatsapp(x);if(wa)keys.push([{text:x.state==="proposed"?"💬 Preguntar por WhatsApp":"💬 Enviar enlace de pago por WhatsApp",url:wa}]);
  return say(card(x),[...keys,back]);
 }
 async function chooseVessel(ref,assign=false){
  const x=await call({op:"read",ref});if(x.error)return fail(x,ref);
  if(assign?!["approved","secured"].includes(x.state)||x.vessel:!["requested","proposed"].includes(x.state))return say(card(x)+(assign?"\n\nNo hace falta asignar embarcación.":"\n\nYa no está pendiente de aprobación."),[back]);
  if(!assign&&x.closed&&x.closed!=="cutoff")return fail({error:"BEDITOUR_CLOSED"},ref);
  const free=(x.vessels||[]).filter(v=>!v.busy).slice(0,20),busy=(x.vessels||[]).filter(v=>v.busy);
  if(!x.vessels?.length)return newVessel(ref,assign);
  return say(card(x)+"\n\n¿Qué embarcación asignas?"+(busy.length?"\nOcupadas ese día: "+busy.map(v=>v.code).join(", "):""),[...free.map(v=>[cb("🛥 "+v.code,(assign?"pva:":"pvu:")+ref+":"+v.code)]),[cb("➕ Otra embarcación","pv:"+ref+(assign?":newa":":new"))],[cb("Cancelar","pv:"+ref+":open")]]);
 }
 const newVessel=(ref,assign=false)=>ask(ref+" · Responde a este mensaje con el nombre o matrícula de la embarcación, solo letras y números. Ejemplo: LANCHA1. La próxima vez aparecerá como botón.",assign?"vessela":"vessel",ref);
 async function confirmAssign(ref,vessel){
  const x=await call({op:"prepare",ref,action:"assign",vessel});if(x.error)return fail(x,ref);
  return say("CONFIRMAR EMBARCACIÓN\n\n"+card(x)+"\n\nQuedará apartada para el "+day(x.date)+". Si ya pagó, no se podrá cambiar desde aquí.\nVálido 10 minutos.",[[cb("🛥 Sí, asignar","pvgo:"+x.intent)],[cb("Cancelar","pv:"+ref+":open")]]);
 }
 async function confirmApprove(ref,vessel){
  const x=await call({op:"prepare",ref,action:"approve",vessel});if(x.error)return fail(x,ref);
  return say("CONFIRMAR APROBACIÓN\n\n"+card(x)+(x.late?"\n\n⚠️ Ya pasó la hora de cierre: es una aprobación de última hora.":"")+(x.policy?"":"\n\nEl cliente no tiene registrada la aceptación de la política.")+"\n\nEl cliente recibirá el enlace para pagar el anticipo de "+usd(x.deposit)+". Aprobar no cobra nada.\nVálido 10 minutos.",
   [[cb("✅ Sí, aprobar","pvgo:"+x.intent)],[cb("Cancelar","pv:"+ref+":open")]]);
 }
 async function chooseDate(ref){
  const x=await call({op:"read",ref});if(x.error)return fail(x,ref);
  if(!["requested","proposed"].includes(x.state))return say(card(x)+"\n\nYa no se puede proponer otra fecha.",[back]);
  const days=(x.days||[]).map(d=>cb(weekday(d)+" "+day(d).slice(0,5),"pvd:"+ref+":"+d)),rows=[];
  while(days.length)rows.push(days.splice(0,2));
  return say(card(x)+"\n\n¿Qué fecha le propones?",[...rows,[cb("✍️ Escribir otra fecha","pv:"+ref+":write")],[cb("Cancelar","pv:"+ref+":open")]]);
 }
 const writeDate=ref=>ask(ref+" · Responde a este mensaje con la fecha que propones. Ejemplo: 15/01/2027.","newdate",ref);
 async function confirmDate(ref,date){
  const x=date?await call({op:"prepare",ref,action:"propose",date}):{error:"INVALID_DATE"};if(x.error)return fail(x,ref);
  return say("CONFIRMAR PROPUESTA\n\n"+card(x)+"\n\nNueva fecha: "+weekday(x.offer)+" "+day(x.offer)+"\n\nSe envía un correo al cliente. No se cobra nada. Cuando te diga que sí, entra en la reserva y apruébala.\nVálido 10 minutos.",[[cb("📅 Sí, proponer","pvgo:"+x.intent)],[cb("Cancelar","pv:"+ref+":open")]]);
 }
 async function confirmReject(ref){
  const x=await call({op:"prepare",ref,action:"reject"});if(x.error)return fail(x,ref);
  return say("CONFIRMAR RECHAZO\n\n"+card(x)+"\n\nLa solicitud se cierra sin cobro y se avisa al cliente por correo. No se puede deshacer.\nVálido 10 minutos.",[[cb("❌ Sí, rechazar","pvgo:"+x.intent)],[cb("Volver","pv:"+ref+":open")]]);
 }
 async function pay(ref){
  const x=await call({op:"read",ref});if(x.error)return fail(x,ref);
  if(!x.balance?.open)return fail({error:"BALANCE_CLOSED"},ref);
  return say(card(x)+"\n\n¿Cómo te va a pagar?",[...balanceButtons(ref,null),[cb("Volver","pv:"+ref+":open")]]);
 }
 async function confirmCash(ref){
  const x=await call({op:"prepare",ref,action:"cash"});if(x.error)return fail(x,ref);
  return say("CONFIRMAR PAGO EN EFECTIVO\n\n"+card(x)+"\n\n¿Ya tienes en la mano "+money(toCollect(x.balance))+"? La reserva quedará pagada por completo y el cliente recibirá un correo.\nVálido 10 minutos.",[[cb("✅ Sí, recibí "+money(toCollect(x.balance)),"pvgo:"+x.intent)],[cb("Todavía no","pv:"+ref+":open")]]);
 }
 async function sendLink(ref){
  const x=await call({op:"balance_link",ref});if(x.error)return fail(x,ref);
  const wa=balanceWhatsapp(debt(x));
  return say("🔗 Enlace de pago · "+money(x.balance.amount)+"\n"+x.ref+" · "+clean(x.customer)+"\n\nSe envía por correo al cliente."+(wa?" Mándaselo también por WhatsApp con el botón.":" Este cliente no usa WhatsApp.")+"\n\n"+balanceLink(debt(x))+"\n\nTe avisaré aquí cuando pague. No embarques hasta ver «SALDO RECIBIDO».",[...(wa?[[{text:"💬 Enviar por WhatsApp",url:wa}]]:[]),again(x.ref),back]);
 }
 async function go(id){
  const x=await call({op:"confirm",id});if(x.error)return fail(x,x.ref);
  if(x.again)return say("Ya estaba hecho · "+x.ref+" · "+(states[x.state]||x.state)+".",[again(x.ref),back]);
  if(x.action==="cash")return say("✅ PAGADA POR COMPLETO · "+x.ref+"\nEfectivo recibido: "+money(toCollect(x.balance))+" · Total: "+money(x.total)+"\nPuede embarcar.",[again(x.ref),back]);
  if(x.action==="assign")return say("🛥 Asignada · "+x.ref+" · "+x.vessel+" · "+day(x.date),[again(x.ref),back]);
  if(x.state==="proposed"){
   const wa=clientWhatsapp(x);
   return say("📅 Propuesta enviada · "+x.ref+" · "+day(x.date)+"\n"+(x.consent===false?"Este cliente no usa WhatsApp: responderá al correo.":"Pregúntale también por WhatsApp.")+" Cuando acepte, abre la reserva y apruébala.",[...(wa?[[{text:"💬 Preguntar por WhatsApp",url:wa}]]:[]),again(x.ref),back]);
  }
  if(x.state!=="approved")return say("❌ Rechazada · "+x.ref+"\nSin cobro. Se envía el aviso al cliente por correo.",[[cb("Privadas","private")],back]);
  const wa=clientWhatsapp(x);
  return say("✅ Aprobada · "+x.ref+" · "+x.vessel+"\nSe envía al cliente un correo con el enlace de pago. "+(x.consent===false?"Este cliente no usa WhatsApp.":"Mándaselo también por WhatsApp con el botón.")+"\n\nQuedará confirmada cuando pague el anticipo de "+usd(x.deposit)+".",[...(wa?[[{text:"💬 Enviar enlace por WhatsApp",url:wa}]]:[]),again(x.ref),back]);
 }
 async function list(){
  const rows=await call({op:"list"}),keys=[],lines=[];
  const groups=[["⏳ Por responder",["requested","proposed"]],["💳 Falta el anticipo",["approved"]],["✅ Confirmadas, falta el 60 %",["secured"]],["🟢 Pagadas por completo",["paid"]]];
  for(const [title,wanted] of groups){
   const found=rows.filter(r=>wanted.includes(r.paid?"paid":r.state));
   lines.push(title+": "+(found.length||"ninguna"));
   for(const r of found)keys.push([cb(title.split(" ")[0]+" "+day(r.date)+" · "+clean(r.customer).slice(0,20)+" · "+(r.vessel?r.vessel.slice(0,16):["approved","secured"].includes(r.state)&&!isPark(r.tour)?"sin lancha":usd(r.total)),"pv:"+r.ref+":open")]);
  }
  return say("🛥 RESERVAS PRIVADAS\n\n"+lines.join("\n")+(rows.length?"\n\nToca una para verla.":""),[...keys,back]);
 }
 const actions={open,pay,cash:confirmCash,link:sendLink,approve:ref=>chooseVessel(ref),assign:ref=>chooseVessel(ref,true),newa:ref=>newVessel(ref,true),reject:confirmReject,new:ref=>newVessel(ref),date:chooseDate,write:writeDate};
 return {
  answer:(ref,text,key)=>key==="newdate"?confirmDate(ref,parseDate(text)):key==="vessela"?confirmAssign(ref,text.trim().slice(0,60)):confirmApprove(ref,text.trim().slice(0,60)),
  async handle(k,arg,extra){
   try{
    if(k==="private")return await list();
    if(k==="pvgo"&&uuid.test(arg||""))return await go(arg);
    if(!reference.test(arg||""))return;
    if(k==="pvu"&&/^[A-Z0-9]{1,40}$/.test(extra||""))return await confirmApprove(arg,extra);
    if(k==="pva"&&/^[A-Z0-9]{1,40}$/.test(extra||""))return await confirmAssign(arg,extra);
    if(k==="pvd"&&/^\d{4}-\d{2}-\d{2}$/.test(extra||""))return await confirmDate(arg,extra);
    if(k==="pv"&&Object.hasOwn(actions,extra||""))return await actions[extra](arg);
   }catch{return say("No se pudo verificar la acción. Abre «Privadas» y revisa el estado antes de repetir.",[[cb("Privadas","private")],back])}
  }
 };
}
