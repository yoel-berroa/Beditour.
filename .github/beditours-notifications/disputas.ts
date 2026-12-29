// Reclamaciones de PayPal: aviso, datos del cliente y PDF con las pruebas (PayPal admite PDF).
const clean=(s,n=200)=>String(s??"").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g," ").trim().slice(0,n);
const when=s=>s?new Date(s).toLocaleString("es-DO",{timeZone:"America/Santo_Domingo",dateStyle:"short",timeStyle:"short"}):"—";
const reasons={MERCHANDISE_OR_SERVICE_NOT_RECEIVED:"Dice que no recibió el servicio",MERCHANDISE_OR_SERVICE_NOT_AS_DESCRIBED:"Dice que el servicio no fue como se describió",UNAUTHORISED:"Dice que no reconoce o no autorizó el pago",CREDIT_NOT_PROCESSED:"Dice que no recibió un reembolso",DUPLICATE_TRANSACTION:"Dice que se le cobró dos veces",INCORRECT_AMOUNT:"Dice que el importe es incorrecto",PAYMENT_BY_OTHER_MEANS:"Dice que pagó por otra vía",CANCELED_RECURRING_BILLING:"Dice que canceló un pago recurrente",PROBLEM_WITH_REMITTANCE:"Problema con el envío del dinero",OTHER:"Otro motivo"};
const states={OPEN:"Abierto",WAITING_FOR_BUYER_RESPONSE:"Esperando al cliente",WAITING_FOR_SELLER_RESPONSE:"PayPal espera TU respuesta",UNDER_REVIEW:"PayPal lo está revisando",RESOLVED:"Resuelto",OTHER:"Otro"};
const outcomes={RESOLVED_BUYER_FAVOUR:"❌ A favor del cliente",RESOLVED_SELLER_FAVOUR:"✅ A tu favor",RESOLVED_WITH_PAYOUT:"✅ PayPal cubrió el importe",CANCELED_BY_BUYER:"✅ El cliente la canceló",ACCEPTED:"Aceptaste la reclamación",DENIED:"Rechazada",NONE:"Sin resultado"};
export function shape(d){
 const t=d.disputed_transactions||[],list=f=>[...new Set(t.map(f).filter(v=>typeof v==="string"&&v))];
 const refs=[...new Set(t.flatMap(x=>[x.invoice_number,x.custom]).flatMap(v=>String(v||"").match(/BED-[A-F0-9]{12}/g)||[]))];
 return {id:d.dispute_id,status:d.status,stage:d.dispute_life_cycle_stage,updated:d.update_time,captures:list(x=>x.seller_transaction_id),refs,
  data:{reason:d.reason,channel:d.dispute_channel,amount:d.dispute_amount?.value,currency:d.dispute_amount?.currency_code,created:d.create_time,due:d.seller_response_due_date||null,outcome:d.dispute_outcome?.outcome_code||null,buyer:clean(t[0]?.buyer?.name)||null}};
}
export function disputeMessage(s,news,proof){
 const d=s.data,bank=d.channel==="EXTERNAL",x=proof;
 const title=news==="change"?"🔄 CAMBIO EN UNA RECLAMACIÓN":bank?"🚨 CONTRACARGO DEL BANCO":"🚨 RECLAMACIÓN EN PAYPAL";
 return [title,"","Caso: "+s.id,"Motivo: "+(reasons[d.reason]||clean(d.reason)||"—"),"Importe: "+(d.currency==="USD"?"US$":clean(d.currency,5)+" ")+(d.amount||"—"),"Estado: "+(states[s.status]||clean(s.status)||"—"),
  ...(d.outcome?["Resultado: "+(outcomes[d.outcome]||clean(d.outcome))]:[]),"Abierta: "+when(d.created),...(d.due&&s.status!=="RESOLVED"?["⏰ Responde antes de: "+when(d.due)]:[]),"",
  ...(x?["CLIENTE","Nombre: "+clean(x.customer),"WhatsApp: "+(x.phone||"—"),"Correo: "+(clean(x.email,254)||"—"),"Reserva: "+x.reference+" · "+clean(x.tour)+" · "+x.date.split("-").reverse().join("/")]:["Este pago no corresponde a una reserva de la web."+(d.buyer?"\nComprador según PayPal: "+d.buyer:""),"Busca el caso en PayPal para ver sus datos."]),
  ...(x&&s.status!=="RESOLVED"?["",x.checks.some(c=>c.confirmed)?"✅ El cliente confirmó desde su teléfono que hizo la excursión.":"⚠️ El cliente no confirmó la excursión desde su enlace. Añade fotos, chats de WhatsApp o testimonio del guía.",...((x.photos||[]).length?["📸 El PDF lleva "+x.photos.length+(x.photos.length===1?" foto":" fotos")+" de asistencia."]:["📷 No hay fotos de asistencia de esta reserva."]),"Te envío el PDF con las pruebas. Súbelo en PayPal → Centro de resoluciones → este caso, junto con los chats de WhatsApp."]:[])].join("\n");
}
// PDF de texto, sin dependencias. Helvetica con codificación WinAnsi.
const extra={"€":128,"‘":145,"’":146,"“":147,"”":148,"•":149,"–":150,"—":151};
function bytes(s){return [...String(s).replace(/\u202f|\u2009/g," ")].map(c=>{const n=c.codePointAt(0);return extra[c]||(n>=32&&n<127||n>=160&&n<256?n:63)})}
const literal=s=>"("+bytes(s).map(n=>n===40||n===41||n===92?"\\"+String.fromCharCode(n):n<127?String.fromCharCode(n):"\\"+n.toString(8).padStart(3,"0")).join("")+")";
function wrap(s,n){
 const out=[];
 for(const raw of String(s).split("\n")){
  let line="";
  for(let w of raw.split(" ")){
   while(w.length>n){if(line){out.push(line);line=""}out.push(w.slice(0,n));w=w.slice(n)}
   if((line+" "+w).trim().length>n){out.push(line);line=w}else line=(line+" "+w).trim();
  }
  out.push(line);
 }
 return out;
}
export function evidence(x){
 const day=s=>String(s||"").split("-").reverse().join("/"),full=s=>s?new Date(s).toLocaleString("en-GB",{timeZone:"America/Santo_Domingo",day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit",second:"2-digit"})+" (UTC-4)":"—";
 const checks=x.checks.filter(c=>c.confirmed),L=[["h","PRUEBA DE SERVICIO / PROOF OF SERVICE"],["","Beditours · https://beditours.com · "+x.reference],
  ["h","Reserva / Booking"],["","Cliente / Customer: "+clean(x.customer)],["","Correo / Email: "+(clean(x.email,254)||"—")],["","Teléfono / Phone: "+(x.phone||"—")],["","Excursión / Excursion: "+clean(x.tour)+" · "+day(x.date)+" (dd/mm/yyyy)"],["","Personas / People: "+x.people],["","Recogida / Pickup: "+clean(x.pickup,200)],["","Reserva hecha / Booked on: "+full(x.created)],
  ["h","Pago / Payment"],["","Total: US$"+x.total]];
 if(x.capture)L.push(["","PayPal: US$"+x.received+" · "+full(x.received_at)+" · "+x.capture]);
 if(x.balance_capture)L.push(["","PayPal (60 %): US$"+x.balance_received+" · "+full(x.balance_at)+" · "+x.balance_capture]);
 for(const p of x.payers||[]){L.push(["","Pagador / Payer: "+(clean(p.payer)||"—")+(p.same?" · mismo nombre que la reserva / same name as booking":"")]);if(p.agreed)L.push(["","Autorización del pago / Payment authorization: "+full(p.agreed.at)+" · IP "+(p.agreed.ip||"—")],["","“"+clean(p.agreed.statement,500)+"”"],["","Dispositivo / Device: "+(clean(p.agreed.agent,300)||"—")]);if(p.identity)L.push(["","Identidad comprobada con foto y "+({passport:"pasaporte / Identity checked with photo and passport",id:"cédula / Identity checked with photo and national ID",license:"licencia / Identity checked with photo and driver’s license"}[p.agreed?.document]||"documento / Identity checked with photo and ID")+": "+full(p.identity)]);if(p.auth)L.push(["","3D Secure: "+clean(p.auth.status||"—",20)+" · liability shift: "+clean(p.auth.shift||"—",20)])}
 if((x.consents||[]).length)L.push(["h","Aceptación al pagar / Consent at payment"]);
 for(const c of x.consents||[])L.push(["",full(c.at)+" · IP "+(c.ip||"—")],["","“"+clean(c.statement,500)+"”"],["","Dispositivo / Device: "+(clean(c.agent,300)||"—")]);
 if(x.policy)L.push(["","Política de cancelación aceptada / Cancellation policy accepted: "+full(x.policy)]);
 L.push(["h","Asistencia / Attendance"]);
 if(!checks.length)L.push(["","Sin confirmación electrónica del cliente. / No electronic confirmation by the customer."]);
 for(const c of checks)L.push(["","El cliente confirmó desde su enlace privado que estaba realizando la excursión. / The customer confirmed from a private link that they were taking the excursion."],["","Fecha y hora / Date and time: "+full(c.confirmed)],["","“"+clean(c.statement,300)+"”"],["","Ubicación / Location: "+(c.lat==null?"no compartida / not shared":c.lat+", "+c.lng+" (±"+(c.accuracy??"?")+" m) · https://maps.google.com/?q="+c.lat+","+c.lng)],["","IP: "+(c.ip||"—")],["","Dispositivo / Device: "+(clean(c.agent,300)||"—")]);
 if((x.photos||[]).length)L.push(["h","Fotos de asistencia / Attendance photos"]);
 for(const [i,f] of (x.photos||[]).entries())L.push(["",(i+1)+". "+photoTitle(f)+" · "+full(f.taken)],["","SHA-256: "+f.sha+(f.ip?" · IP "+f.ip:"")]);
 return L;
}
const photoTitle=f=>f.kind==="selfie"?"Selfie del cliente desde su enlace privado / Customer selfie from their private link":"Foto del cliente tomada por el guía en la excursión / Photo of the customer taken by the guide on the excursion";
// Medidas de un JPEG, sin librerías. null si no lo es.
export function jpegSize(b){
 if(b?.[0]!==0xff||b[1]!==0xd8)return null;
 for(let i=2;i+9<b.length;){if(b[i]!==0xff){i++;continue}const m=b[i+1];if(m===0xff){i++;continue}if(m>=0xc0&&m<=0xc2)return {h:b[i+5]<<8|b[i+6],w:b[i+7]<<8|b[i+8],n:b[i+9]};if(m>=0xd0&&m<=0xd9){i+=2;continue}i+=2+(b[i+2]<<8|b[i+3])}
 return null;
}
const raw=b=>{let s="";for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return s};
// Las fotos salen de la carpeta privada solo para armar el PDF.
export async function photoFiles(x){
 const env=k=>globalThis.Deno?.env.get(k)?.trim()||"",key=env("SUPABASE_SERVICE_ROLE_KEY"),out=[];
 for(const f of (x.photos||[]).filter(f=>/^[0-9a-f-]{36}$/.test(f.id)).slice(0,6))try{
  const r=await fetch(env("SUPABASE_URL")+"/storage/v1/object/authenticated/beditours-pruebas/"+f.id+".jpg",{headers:{apikey:key,Authorization:"Bearer "+key},signal:AbortSignal.timeout(9000)});
  if(!r.ok)continue;const b=new Uint8Array(await r.arrayBuffer()),z=jpegSize(b);if(z&&z.n===3)out.push({...f,...z,bytes:b});
 }catch{}
 return out;
}
export function evidencePdf(x,images=[]){
 const pages=[[]];let y=790;
 for(const [kind,text] of evidence(x))for(const [i,line] of wrap(text,kind?60:92).entries()){
  const size=kind?13:10;y-=kind&&!i?26:15;
  if(y<50){pages.push([]);y=780}
  pages.at(-1).push("BT /F"+(kind?2:1)+" "+size+" Tf 50 "+y+" Td "+literal(line)+" Tj ET");
 }
 const objs=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Count "+(pages.length+images.length)+" /Kids ["+[...pages.map((_,i)=>5+i*2),...images.map((_,i)=>5+pages.length*2+i*3)].map(n=>n+" 0 R").join(" ")+"] >>",...["Helvetica","Helvetica-Bold"].map(f=>"<< /Type /Font /Subtype /Type1 /BaseFont /"+f+" /Encoding /WinAnsiEncoding >>")];
 pages.forEach((p,i)=>{const s=p.join("\n");objs.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents "+(6+i*2)+" 0 R >>","<< /Length "+s.length+" >>\nstream\n"+s+"\nendstream")});
 images.forEach((f,i)=>{
  const id=5+pages.length*2+i*3,k=Math.min(495/f.w,650/f.h),w=Math.round(f.w*k),h=Math.round(f.h*k),date=new Date(f.taken).toLocaleString("en-GB",{timeZone:"America/Santo_Domingo"})+" (UTC-4)";
  const s=[...wrap((i+1)+". "+photoTitle(f)+" · "+date+" · "+x.reference,92).map((l,j)=>"BT /F1 10 Tf 50 "+(800-j*15)+" Td "+literal(l)+" Tj ET"),"q "+w+" 0 0 "+h+" "+Math.round((595-w)/2)+" "+(755-h)+" cm /Im Do Q"].join("\n");
  objs.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << /Im "+(id+2)+" 0 R >> >> /Contents "+(id+1)+" 0 R >>","<< /Length "+s.length+" >>\nstream\n"+s+"\nendstream","<< /Type /XObject /Subtype /Image /Width "+f.w+" /Height "+f.h+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+f.bytes.length+" >>\nstream\n"+raw(f.bytes)+"\nendstream");
 });
 let out="%PDF-1.4\n";const at=[];
 objs.forEach((o,i)=>{at.push(out.length);out+=(i+1)+" 0 obj\n"+o+"\nendobj\n"});
 const start=out.length;
 out+="xref\n0 "+(objs.length+1)+"\n0000000000 65535 f \n"+at.map(n=>String(n).padStart(10,"0")+" 00000 n \n").join("")+"trailer\n<< /Size "+(objs.length+1)+" /Root 1 0 R >>\nstartxref\n"+start+"\n%%EOF";
 return Uint8Array.from(out,c=>c.charCodeAt(0));
}
export async function sendPdf(token,chat,x){
 try{
  const f=new FormData();f.set("chat_id",chat);f.set("caption","Pruebas para PayPal · "+x.reference);f.set("document",new Blob([evidencePdf(x,await photoFiles(x))],{type:"application/pdf"}),"Prueba-"+x.reference+".pdf");
  const r=await fetch("https://api.telegram.org/bot"+token+"/sendDocument",{method:"POST",body:f,signal:AbortSignal.timeout(25000)});
  return r.status;
 }catch{return 0}
}
// Lectura de PayPal; nunca responde ni acepta un caso.
export async function readDisputes(id,secret,known,first){
 if(!id||!secret)return {error:"config"};
 const base="https://api-m.paypal.com",get=async(url,o={})=>{const r=await fetch(url,{signal:AbortSignal.timeout(9000),...o});return {status:r.status,data:await r.json().catch(()=>null)}};
 const a=await get(base+"/v1/oauth2/token",{method:"POST",headers:{Authorization:"Basic "+btoa(id+":"+secret),"Content-Type":"application/x-www-form-urlencoded"},body:"grant_type=client_credentials"});
 if(!a.data?.access_token)return {error:"auth_"+a.status};
 const headers={Authorization:"Bearer "+a.data.access_token},since=new Date(Date.now()-(first?170:14)*864e5).toISOString();
 const l=await get(base+"/v1/customer/disputes?page_size=50&update_time_after="+encodeURIComponent(since),{headers});
 if(l.status===401||l.status===403)return {permission:true};
 if(l.status!==200)return {error:"list_"+l.status};
 const out=[];
 for(const d of (l.data?.items||[]).filter(d=>/^[A-Za-z0-9-]{1,60}$/.test(d.dispute_id||"")&&known[d.dispute_id]!==d.update_time).slice(0,5)){
  const one=await get(base+"/v1/customer/disputes/"+d.dispute_id,{headers});
  if(one.status===200)out.push(shape({...one.data,update_time:d.update_time}));
 }
 return {items:out};
}
