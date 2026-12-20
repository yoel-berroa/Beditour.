const env=k=>Deno.env.get(k)?.trim()||"";
const rawToken=env("TELEGRAM_BOT_TOKEN"),rawChat=env("TELEGRAM_CHAT_ID");
const token=rawToken.replace(/[\s\u200B-\u200F\uFEFF]/g,"").replace(/%3A/ig,":").replace(/：/g,":").match(/(?:^|\D)([0-9]{5,15}:[A-Za-z0-9_-]{30,60})(?![\w-])/)?.[1]||"";
const chat=rawChat.match(/^(?:(?:TELEGRAM_CHAT_ID|Id)\s*[:=]\s*)?["']?([1-9]\d{4,15})["']?$/i)?.[1]||"";
const resend=env("RESEND_API_KEY");
const root=env("SUPABASE_URL"), sender="Beditours <reservas@beditours.com>";
async function db(name,body={}){
 const key=env("SUPABASE_SERVICE_ROLE_KEY");
 const r=await fetch(root+"/rest/v1/rpc/bt_notify_"+name,{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify(body),signal:AbortSignal.timeout(6500)});
 if(!r.ok){const code=(await r.json().catch(()=>({}))).code;throw Error("rpc_"+name+"_"+r.status+"_"+(/^[A-Z0-9]+$/.test(code)?code:"error"))}
 const content=await r.text();return content?JSON.parse(content):null;
}
async function provider(url,body,headers={}){
 try{
  const r=await fetch(url,{method:body?"POST":"GET",headers:{"Content-Type":"application/json",...headers},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(8500),redirect:"error"});
  const data=await r.json().catch(()=>({}));
  return {status:r.status,ok:r.ok,data,wait:Number(r.headers.get("retry-after"))||data.parameters?.retry_after,quota:Object.fromEntries([...r.headers].filter(([k,v])=>/quota|ratelimit/.test(k)&&/^[0-9.]+$/.test(v)))};
 }catch{return {status:0,ok:false,data:{}}}
}
const tg=(op,data={})=>provider("https://api.telegram.org/bot"+token+"/"+op,data);
const mail=(path,body=null,key="")=>provider("https://api.resend.com/"+path,body,{Authorization:"Bearer "+resend,...(key?{"Idempotency-Key":key}:{})});
const bot=p=>db("bot",{p}),manage=p=>db("manage",{p});
async function hookSecret(){
 const data=new TextEncoder().encode("beditours-webhook-v1:"+token+":"+env("SUPABASE_SERVICE_ROLE_KEY"));
 return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",data)),b=>b.toString(16).padStart(2,"0")).join("");
}
function stats(s){
 return ["Reservas: "+s.bookings+" · Con seguimiento: "+s.tracked,"Correo aceptado · Admin "+s.admin+" · Clientes "+s.client,"Telegram aceptado: "+s.telegram+" · Webhook "+(s.quota.hook?"activo":"por revisar"),"Pendientes: "+s.pending+" · Fallos: "+s.failed+" · Revisar: "+s.review,"Entregas verificadas: "+s.delivered+" · Rechazos: "+s.rejected,"Uso conservador Resend: "+s.quota.day+"/100 día · "+s.quota.month+"/3000 mes","Base de datos: "+s.size+" MiB"].join("\n");
}
const panel="https://beditours.com/admin-reservas";
const urlButton={text:"Abrir panel privado",url:panel};
const groups=[
 [["Nuevas de hoy","new"],["Hoy","today"],["Mañana","tomorrow"]],
 [["Próximas","next"],["Confirmadas","confirmed"],["Canceladas","cancelled"]],
 [["Sin contactar","uncontacted"],["Contactados","contacted"]],
 [["Sin hora","missing"],["Con hora","times"]],
 [["Pago pendiente","unpaid"],["Con pagos","paid"]],
 [["Ventas día","day"],["Semana","week"],["Mes","month"]],
 [["Cobros y saldos","balance"],["Notificaciones","stats"]],
 [["Sistema y SEO","seo"],["Guías","guides"],["Tráfico","traffic"]],
 [["Alertas y errores","errors"],["Social AI","social"]]
];
const cb=(text,callback_data)=>({text,callback_data}),back=[cb("‹ Menú","menu"),urlButton];
const labels=Object.fromEntries(groups.flat().map(([label,k])=>[k,label]));
const menu=groups.map(row=>row.map(([label,k])=>cb(label,k))).concat([[urlButton]]);
const say=(text,keys=[back])=>tg("sendMessage",{chat_id:chat,text:text.slice(0,4000),link_preview_options:{is_disabled:true},protect_content:true,reply_markup:Array.isArray(keys)?{inline_keyboard:keys}:keys});
const money=n=>"US$"+Number(n).toLocaleString("en-US");
const date=s=>s?.split("-").reverse().join("/");
const time=s=>s?new Date(s).toLocaleString("es-DO",{timeZone:"America/Santo_Domingo"}):"Sin registro";
function allowed(u){
 const m=u.callback_query?.message||u.message,from=u.callback_query?.from||u.message?.from;
 return !!(chat&&m?.chat?.type==="private"&&String(m.chat.id)===chat&&String(from?.id)===chat&&!from.is_bot&&(!u.callback_query||m.from?.is_bot));
}
// Social AI: shares the existing authenticated private-chat and update deduplication gate.
async function social(p_cmd){
 const key=env("SUPABASE_SERVICE_ROLE_KEY");
 const r=await fetch(root+"/rest/v1/rpc/beditour_social_bot",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({p_cmd}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error("social_rpc");return r.json();
}
const socialBack=[cb("‹ Social AI","social"),{text:"Abrir Media Center",url:panel+"#social"}];
async function socialMenu(){
 const s=await social({action:"status"}),c=s.config;
 const lines=s.connections.map(x=>x.platform+": "+x.result.status+" · seguidores "+(x.result.followers??"sin datos"));
 const pending=s.drafts.filter(d=>["pending","revision","approved"].includes(d.state));
 return say(["BEDITOURS SOCIAL AI","Modo: "+c.mode+" · "+(c.paused?"Pausado":"Activo"),c.authorized?"Publicación autorizada":"Publicación automática no autorizada",...lines,"Pendientes: "+pending.length,"Archivos: "+s.media.filter(m=>m.state==="ready").length,"Sesiones sociales (30 días): "+(s.attribution?.social_sessions??"sin datos"),"Reservas atribuidas: "+(s.attribution?.social_bookings??"sin datos"),"Envíame fotos o videos originales (hasta 20 MB). Confirma tus derechos desde Media Center."].join("\n"),[[cb("Ver borradores","socialdrafts"),cb(c.paused?"Reactivar":"Pausar",c.paused?"socialresume":"socialpause")],socialBack,back]);
}
async function socialFile(m){
 const f=m.video||m.document||m.photo?.slice().sort((a,b)=>(b.file_size||0)-(a.file_size||0))[0];
 if(!f)return;
 const mime=m.photo?"image/jpeg":m.video?(f.mime_type||"video/mp4"):f.mime_type;
 if(!["image/jpeg","image/png","image/webp","video/mp4","video/quicktime"].includes(mime)||!f.file_size||f.file_size>20971520)return say("Archivo no admitido. Envía foto JPEG/PNG/WebP o video MP4/MOV de hasta 20 MB.",[socialBack]);
 let reserved=null;
 try{
  const result=await tg("getFile",{file_id:f.file_id}),path=result.data.result?.file_path;
  if(!result.ok||typeof path!=="string"||!/^[-\w]+\/[-\w.]+$/.test(path))throw Error("getfile");
  const response=await fetch("https://api.telegram.org/file/bot"+token+"/"+path,{redirect:"error",signal:AbortSignal.timeout(20000)});
  if(!response.ok)throw Error("download");
  const size=Number(response.headers.get("content-length"));if(size>20971520)throw Error("size");
  const file=await response.arrayBuffer();if(file.byteLength>20971520||file.byteLength===0)throw Error("size");
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",file)),x=>x.toString(16).padStart(2,"0")).join("");
  reserved=await social({action:"reserve_media",filename:f.file_name||path.split("/").pop(),bytes:file.byteLength,mime,tour:"General",description:(m.caption||"").slice(0,500),digest});
  const key=env("SUPABASE_SERVICE_ROLE_KEY");
  const upload=await fetch(root+"/storage/v1/object/beditours-originals/"+encodeURIComponent(reserved.path),{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":mime,"x-upsert":"false"},body:file,signal:AbortSignal.timeout(20000)});
  if(!upload.ok)throw Error("upload");
  await social({action:"finalize_media",id:reserved.id});
  return say("Archivo guardado en la biblioteca privada. No se utilizará automáticamente hasta que confirmes los derechos y el consentimiento en Media Center. Para conservar la calidad original, envía las fotos como archivo.",[socialBack]);
 }catch{
  if(reserved)try{const key=env("SUPABASE_SERVICE_ROLE_KEY");await fetch(root+"/storage/v1/object/beditours-originals",{method:"DELETE",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({prefixes:[reserved.path]})});await social({action:"delete_media",id:reserved.id})}catch{}
  return say("No se pudo guardar el archivo; puede estar repetido, superar el límite o haber fallado la carga. Revisa Media Center.",[socialBack]);
 }
}
async function socialAction(k,arg){
 if(k==="social")return socialMenu();
 if(k==="socialpause"||k==="socialresume"){await social({action:"pause",value:k==="socialpause"});return socialMenu()}
 if(k==="socialdrafts"){
  const s=await social({action:"status"}),rows=s.drafts.filter(x=>["pending","approved","revision"].includes(x.state)).slice(0,5);
  if(!rows.length)return say("No hay borradores pendientes.",[socialBack]);
  for(const d of rows)await say(d.platform+" · "+d.tour+" · "+d.state+"\n"+d.caption,[[cb("Aprobar","sapprove:"+d.id),cb("Rechazar","sreject:"+d.id),cb("Cambios","srevision:"+d.id)],socialBack]);
  return;
 }
 if(["sapprove","sreject","srevision"].includes(k)&&/^[0-9a-f-]{36}$/i.test(arg)){
  try{await social({action:({sapprove:"approve",sreject:"reject",srevision:"revision"})[k],id:arg});return say("Estado actualizado.",[socialBack])}
  catch{return say("No se pudo cambiar el estado. Revisa los derechos del material y los datos del borrador.",[socialBack])}
 }
}
async function handle(u){
 const q=u.callback_query,m=q?.message||u.message;
 if(q)await tg("answerCallbackQuery",{callback_query_id:q.id});
 if(!await bot({op:"update",id:u.update_id}))return;
 if(!q&&(m.photo||m.video||m.document))return socialFile(m);
 if(!q&&m.reply_to_message?.from?.is_bot&&m.text&&!m.text.startsWith("/")){
  const target=await bot({op:"answer",id:m.reply_to_message.message_id});
  if(!target)return say("La solicitud de edición venció. Vuelve a pulsar el botón de la reserva.");
  try{
   await manage({...target,value:m.text});
   return say("Guardado · "+target.ref+" · "+m.text.trim().slice(0,200));
  }catch{return say("No se guardó. Pulsa otra vez el botón y verifica el formato de la hora o del punto de encuentro.")}
 }
 const command=(m.text||"").split(/[ @]/)[0].toLowerCase();
 const [k,arg]=String(q?.data||({"/hoy":"today","/manana":"tomorrow","/estado":"stats","/seo":"seo","/social":"social"})[command]||"menu").split(":");
 if(k.startsWith("social")||["sapprove","sreject","srevision"].includes(k))return socialAction(k,arg);
 if(k==="menu")return say("BEDITOURS · Operaciones\nRepública Dominicana · elige una consulta",menu);
 if(["contact","time","meeting","detail"].includes(k)&&/^BED-[A-F0-9]{12}$/.test(arg)){
  if(k==="contact"){await manage({op:"contact",ref:arg});return say("✅ Contacto registrado · "+arg)}
  if(k==="detail"){
   const data=await manage({op:"record",ref:arg}),c=data.contact;
   return say([arg,"Contacto: "+time(c?.contacted),"Recogida: "+(c?.pickup_time?.slice(0,5)||"pendiente"),"Punto: "+(c?.meeting||"pendiente")].join("\n"),[[{text:"Ver reserva completa",url:panel+"?reserva="+arg}],[cb("Contactado","contact:"+arg),cb("Hora","time:"+arg),cb("Punto","meeting:"+arg)],back]);
  }
  const r=await say(arg+" · "+(k==="time"?"Responde a este mensaje con la hora local en formato HH:MM de 24 horas.":"Responde a este mensaje con el punto de encuentro definitivo (2–200 caracteres)."),{force_reply:true});
  if(r.data.result?.message_id)await bot({op:"prompt",id:r.data.result.message_id,key:k,ref:arg});
  return;
 }
 if(!Object.hasOwn(labels,k))return;
 if(k==="stats")return say(stats(await manage({op:"stats"})));
 if(["day","week","month","balance"].includes(k)){
  const s=await bot({op:"sales",key:k});
  return say(labels[k]+" · por fecha de registro, sin canceladas\nReservas: "+s.n+"\nVentas confirmadas: "+money(s.total)+"\nRecibido: "+money(s.paid)+"\nSaldo de solicitudes y reservas: "+money(s.balance));
 }
 if(["seo","guides","traffic","errors"].includes(k)){
  const a=await bot({op:"ai"});
  return say(({seo:"BEDITOURS AI 2.0 · "+(a.active?"activo":"pausado")+"\nÚltimo ciclo: "+(a.run?.[0]||"—")+" · "+time(a.run?.[1])+"\nPáginas en sitemap: "+(a.pages??"—")+"\n"+stats(await manage({op:"stats"})),
   guides:"Guías enlazadas en la web · "+a.guides.length+"\n"+a.guides.map(x=>"https://beditours.com"+x).join("\n"),
   traffic:"Cloudflare · última lectura: "+(a.traffic?.join(" · ")||"sin datos")+" visitas\nSesiones internas registradas en 24 h: "+a.sessions,
   errors:"Errores de ciclos en 24 h: "+a.errors+"\nTareas abiertas recientes\n"+(a.alerts||[]).join("\n")+"\n"+stats(await manage({op:"stats"}))})[k]);
 }
 const offset=/^\d{1,6}$/.test(arg)?Number(arg):0;
 const rows=await bot({op:"list",key:k,offset});
 const keys=rows.slice(0,6).map(r=>[cb(date(r.excursion_date)+" · "+r.customer_name.slice(0,32)+" · "+r.reference,"detail:"+r.reference)]);
 const nav=[];if(offset>0)nav.push(cb("Anterior",k+":"+Math.max(0,offset-6)));if(rows.length>6)nav.push(cb("Siguiente",k+":"+(offset+6)));if(nav.length)keys.push(nav);
 const lines=rows.slice(0,6).map(r=>r.reference+" · "+r.excursion+" · "+(r.pickup_time?.slice(0,5)||"sin hora")+" · saldo "+money(r.balance));
 return say(labels[k]+"\n"+(lines.join("\n")||"Sin resultados."),[...keys,back]);
}
async function receiveMail(req){
 const fail=()=>new Response(null,{status:403});
 const secret=env("RESEND_WEBHOOK_SECRET");
 if(!secret||req.method!=="POST")return fail();
 const id=req.headers.get("svix-id"),stamp=req.headers.get("svix-timestamp"),sig=req.headers.get("svix-signature");
 if(!id||!sig||!/^\d{10}$/.test(stamp)||Math.abs(Date.now()/1000-Number(stamp))>300||Number(req.headers.get("content-length"))>65536)return fail();
 let data;
 try{
  const raw=await req.text();
  if(raw.length>65536)return fail();
  const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const key=await crypto.subtle.importKey("raw",bytes(secret.replace(/^whsec_/,"")),{name:"HMAC",hash:"SHA-256"},false,["verify"]);
  const message=new TextEncoder().encode(id+"."+stamp+"."+raw);
  let valid=false;
  for(const item of sig.split(" ").slice(0,5)){
   const [version,value]=item.split(",");
   if(version==="v1"&&await crypto.subtle.verify("HMAC",key,bytes(value),message))valid=true;
  }
  if(!valid)return fail();
  data=JSON.parse(raw);
 }catch{return fail()}
 if(!/^email\.(delivered|bounced|failed|complained|suppressed|opened|clicked)$/.test(data?.type)||!data.data?.email_id)return new Response(null,{status:204});
 try{
  const saved=await db("event",{p:{id,event:data.type.slice(6),provider:data.data.email_id}});
  return new Response(null,{status:!saved&&Date.now()-Date.parse(data.created_at)<60000?503:204});
 }catch{return new Response(null,{status:503})}
}
Deno.serve(async req=>{
 if(new URL(req.url).pathname.endsWith("/resend"))return receiveMail(req);
 if(req.method!=="POST"||!token||!chat||req.headers.get("X-Telegram-Bot-Api-Secret-Token")!==await hookSecret())return new Response(null,{status:403});
 if(Number(req.headers.get("content-length"))>65536)return new Response(null,{status:413});
 try{
  const u=await req.json();
  if(Number.isSafeInteger(u.update_id)&&allowed(u))await handle(u);
  return new Response(null,{status:204});
 }catch{return new Response(null,{status:503})}
});