import {day} from "./fecha.ts";
import {parseTime} from "./privadas.ts";
import {owedButton} from "./cuanto.ts";
// Recogida por coordinar: el titular fija precio y hora del traslado; la base valida y calcula el total.
const clean=(s,n=160)=>String(s??"").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g," ").trim().slice(0,n);
const usd=n=>"US$"+Number(n).toLocaleString("en-US");
const clock=t=>{const [h,m]=String(t).split(":").map(Number);return (h%12||12)+":"+String(m).padStart(2,"0")+(h<12?" AM":" PM")};
// «25 7:30 AM» o «0 8 am»: primero el precio, después la hora.
export function parseTransfer(text){
 const m=String(text||"").trim().match(/^(?:US)?\$?\s*(\d{1,4})(?:\s*(?:US)?\$)?[\s,;]+(.+)$/i),at=m&&parseTime(m[2]);
 return at&&Number(m[1])<=2000?{usd:Number(m[1]),time:at}:null;
}
const T={
 es:["Hola, {n}. Ya coordinamos tu recogida para {t} el {d}.","Hora: {h}","Lugar: {p}","Traslado: {f}","Total: {a}","Pagas en efectivo al chofer.","Puedes pagar aquí:"],
 en:["Hi {n}, your pickup for {t} on {d} is arranged.","Time: {h}","Place: {p}","Transfer: {f}","Total: {a}","You pay the driver in cash.","You can pay here:"],
 fr:["Bonjour {n}, votre prise en charge pour {t} le {d} est organisée.","Heure : {h}","Lieu : {p}","Transfert : {f}","Total : {a}","Vous payez en espèces au chauffeur.","Vous pouvez payer ici :"],
 pt:["Olá, {n}. Seu transporte para {t} em {d} está combinado.","Horário: {h}","Local: {p}","Traslado: {f}","Total: {a}","Você paga em dinheiro ao motorista.","Você pode pagar aqui:"],
 it:["Ciao {n}, il tuo trasferimento per {t} il {d} è organizzato.","Orario: {h}","Luogo: {p}","Trasferimento: {f}","Totale: {a}","Paghi in contanti all’autista.","Puoi pagare qui:"],
 de:["Hallo {n}, Ihre Abholung für {t} am {d} ist vereinbart.","Uhrzeit: {h}","Ort: {p}","Transfer: {f}","Gesamt: {a}","Sie zahlen bar beim Fahrer.","Hier können Sie bezahlen:"]};
export const payUrl=x=>x.link?"https://beditours.com"+(["en","fr","pt","it","de"].includes(x.lang)?"/"+x.lang:"")+"/pago"+(x.method==="card"?"?metodo=tarjeta":"")+"#"+x.link:null;
export function transferWhatsapp(x){
 if(x.state!=="set"||x.consent===false||!/^\+[1-9]\d{6,14}$/.test(x.phone||""))return null;
 const lang=T[x.lang]?x.lang:"es",w=T[lang],v={n:clean(x.customer),t:clean(x.tour),d:day(x.date,lang),h:clock(x.time),p:clean(x.hotel,200),f:usd(x.fee),a:usd(x.total)};
 const url=payUrl(x),lines=[w[0],"",w[1],w[2],...(x.fee?[w[3]]:[]),w[4],"",url?w[6]+"\n"+url:w[5]];
 return "https://wa.me/"+x.phone.slice(1)+"?text="+encodeURIComponent(lines.join("\n").replace(/\{([ntdhpfa])\}/g,(_,k)=>v[k]));
}
export function transfers({call,say,ask,cb,back}){
 const menu=cb("🚐 Por coordinar","transfer");
 const card=x=>[(x.state==="set"?"✅ Traslado coordinado":"⏳ Por coordinar")+" · "+x.ref,"Excursión: "+clean(x.tour),"Fecha: "+day(x.date),"Cliente: "+clean(x.customer)+" · "+x.people+" personas","WhatsApp: "+x.phone,"Se hospeda en: "+clean(x.hotel,200),...(x.state==="set"?["Hora: "+clock(x.time),"Traslado: "+usd(x.fee)]:[]),(x.state==="set"?"Total: ":"Total sin traslado: ")+usd(x.total),"Pago: "+(x.method==="cash"?"efectivo":x.method==="card"?"tarjeta":"PayPal")].join("\n");
 async function show(x,head=""){
  const keys=[];
  if(x.state==="pending"&&x.status==="pending")keys.push([cb("🚐 Fijar traslado","tr:"+x.ref+":ask")]);
  const wa=transferWhatsapp(x);if(wa)keys.push([{text:"💬 Enviar por WhatsApp",url:wa}]);
  if(x.state==="set")keys.push([owedButton(x.ref)]);
  return say(head+card(x),[...keys,[menu],back]);
 }
 const open=async ref=>{const x=await call({op:"read",ref});return x?show(x):say("No encontré esa reserva por coordinar.",[[menu],back])};
 const prompt=(ref,head="")=>ask(head+ref+" · Responde a este mensaje con el precio del traslado en US$ y la hora de recogida. Ejemplo: 25 7:30 AM. Si no hay extra, escribe 0 y la hora.","transfer",ref);
 async function confirm(ref,text){
  const v=parseTransfer(text);if(!v)return prompt(ref,"No entendí. ");
  const x=await call({op:"read",ref});if(!x||x.state!=="pending")return open(ref);
  return say("CONFIRMAR TRASLADO\n\n"+card(x)+"\n\nTraslado: "+usd(v.usd)+"\nHora: "+clock(v.time)+"\nTotal con traslado: "+usd(x.total+v.usd),[[cb("✅ Sí, fijar","tr:"+ref+":go."+v.usd+"."+v.time.replace(":",""))],[cb("Cambiar","tr:"+ref+":ask")],[menu],back]);
 }
 async function list(){
  const rows=await call({op:"list"}),keys=[],lines=[];
  for(const [title,state] of [["⏳ Por coordinar","pending"],["✅ Coordinadas","set"]]){
   const found=rows.filter(r=>r.state===state);lines.push(title+": "+(found.length||"ninguna"));
   for(const r of found.slice(0,20))keys.push([cb(title.split(" ")[0]+" "+day(r.date)+" · "+clean(r.customer,20)+" · "+clean(r.tour,20),"tr:"+r.ref+":open")]);
  }
  return say("🚐 RECOGIDAS DESDE OTRO LUGAR\n\n"+lines.join("\n"),[...keys,back]);
 }
 return {
  answer:confirm,
  async handle(k,ref,extra){
   try{
    if(k==="transfer")return await list();
    if(!/^BED-[A-F0-9]{12}$/.test(ref||""))return;
    if(extra==="open")return await open(ref);
    if(extra==="ask")return await prompt(ref);
    const m=String(extra||"").match(/^go\.(\d{1,4})\.([01]\d|2[0-3])([0-5]\d)$/);
    if(m){const x=await call({op:"set",ref,usd:Number(m[1]),time:m[2]+":"+m[3]});return x?await show(x,x.done?"Listo. Envíale el mensaje por WhatsApp.\n\n":"Ya estaba fijado o no se puede cambiar.\n\n"):await open(ref)}
   }catch{return say("No se pudo completar. Abre «Por coordinar» y revisa antes de repetir.",[[menu],back])}
  }
 };
}
