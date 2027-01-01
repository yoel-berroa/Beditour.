import {owedButton,owedReply} from "./cuanto.ts";
import {refundLine} from "./devoluciones.ts";
import {jetAction,jetButtons} from "./jetski.ts";
import {read,report,periods,MissingToken} from "./visitas.ts";
import {bookingLines,bookingReport} from "./embudo.ts";
import {aiLines} from "./ia.ts";
import {uniqueLines} from "./unicas.ts";
import {driverList,driverCheck,roomButton,driverButton,driverMessage,spotButtons,spotName} from "./chofer.ts";
import {channelReport,spans} from "./canales.ts";
import {rivalReport} from "./competencia.ts";
import {email as reviewEmail,whatsappLink,videoLink} from "./reviews.ts";
import {privates,parseDate,parseTime,weekday} from "./privadas.ts";
import {sendPdf} from "./disputas.ts";
import {transfers} from "./traslado.ts";
import {payerWhatsapp,refusedWhatsapp} from "./titular.ts";
import {pickupWhatsapp,pickupMail} from "./recogida.ts";
import {cashButton,cashQuestion,cashBlocked} from "./recibo.ts";
import {status as checkinStatus,proof} from "./verificacion.ts";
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
 [["📊 Visitas de la web","traffic"]],
 [["📣 De dónde vienen los clientes","found"]],
 [["🔎 Competencia","rivals"]],
 [["✅ Verificación de hoy","checkin"]],
 [["🚐 Chofer: enviadas y pendientes","drivers"]],
 [["🔒 Seguridad de la web","security"]],
 [["🛥 Reservas privadas","private"]],
 [["🚐 Recogidas por coordinar","transfer"]],
 [["Nuevas de hoy","new"],["Hoy","today"],["Mañana","tomorrow"]],
 [["Próximas","next"],["Confirmadas","confirmed"],["Canceladas","cancelled"]],
 [["Sin contactar","uncontacted"],["Contactados","contacted"]],
 [["Sin hora","missing"],["Con hora","times"]],
 [["Pago pendiente","unpaid"],["Con pagos","paid"]],
 [["Ventas día","day"],["Semana","week"],["Mes","month"]],
 [["Cobros y saldos","balance"],["Notificaciones","stats"]],
 [["Sistema y SEO","seo"],["Guías","guides"]],
 [["Alertas y errores","errors"],["Social AI","social"]],
 [["Control general","control"],["DEV CORE","devcore"]]
];
const cb=(text,callback_data)=>({text,callback_data}),back=[cb("‹ Menú","menu"),urlButton];
const labels=Object.fromEntries(groups.flat().map(([label,k])=>[k,label]));
const menu=groups.map(row=>row.map(([label,k])=>cb(label,k))).concat([[urlButton]]);
const say=(text,keys=[back])=>tg("sendMessage",{chat_id:chat,text:text.slice(0,4000),link_preview_options:{is_disabled:true},protect_content:true,reply_markup:Array.isArray(keys)?{inline_keyboard:keys}:keys});
// Privadas: la base valida y registra cada confirmación.
const boats=privates({call:p=>db("private",{p}),say,cb,back,ask:async(text,key,ref)=>{
 const r=await say(text,{force_reply:true});
 if(r.data.result?.message_id)await bot({op:"prompt",id:r.data.result.message_id,key,ref});
}});
const money=n=>"US$"+Number(n).toLocaleString("en-US");
const rides=transfers({call:p=>db("transfer",{p}),say,cb,back,ask:async(text,key,ref)=>{
 const r=await say(text,{force_reply:true});
 if(r.data.result?.message_id)await bot({op:"prompt",id:r.data.result.message_id,key,ref});
}});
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
// The existing webhook authenticates the owner and deduplicates updates before entering these handlers.
const stBack=[cb("‹ Social AI","social"),cb("‹ Operaciones","menu")];
const stTours=["General","Isla Saona","Isla Catalina","Santo Domingo","Samaná","Buggy","Lancha privada","Barco privado"];
const stPlatforms={f:"facebook",i:"instagram",t:"tiktok"};
const stNames={facebook:"Facebook",instagram:"Instagram",tiktok:"TikTok",evaluation:"Evaluación",semi:"Semiautónomo",autonomous:"Autónomo",pending:"Pendiente",approved:"Aprobado",revision:"Revisión",rejected:"Rechazado",published:"Publicado",processing:"Procesando",publishing:"Enviando",review:"Revisión manual",assisted:"Asistido",ready:"Disponible",excluded:"Excluido",reserved:"Carga pendiente",connected:"Conectado",passed:"Correcta",failed:"Falló"};
const stName=x=>stNames[x]||x||"Sin datos";
const stId=x=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x||"");
const stOffset=x=>/^\d{1,3}$/.test(x||"")?Math.min(200,Number(x)):0;
async function socialTelegram(p_cmd){
 const key=env("SUPABASE_SERVICE_ROLE_KEY");
 const endpoint=["mode","pause","platform","disarm"].includes(p_cmd.action)?"beditour_social_set_config":"beditour_social_telegram";
 const r=await fetch(root+"/rest/v1/rpc/"+endpoint,{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({p_cmd}),signal:AbortSignal.timeout(10000)});
 if(!r.ok){
  const x=await r.json().catch(()=>({})),v=x.message;
  const allowed=["Selecciona el modo y una plataforma Meta activa","Pruebas privadas pendientes","Verificación de Meta pendiente","Archivo no disponible","Confirmación vencida o utilizada","La configuración cambió; confirma de nuevo","El material cambió; vuelve a confirmar","Una publicación está en curso; vuelve a intentar","Archivo no encontrado","Borrador no editable","Material no autorizado","Archivo sin autorización","Excursión incorrecta"];
  throw Error(allowed.includes(v)?v:"No se guardó el cambio. Vuelve a abrir Social AI.");
 }
 return r.json();
}
async function socialCreative(p_cmd){
 const key=env("SUPABASE_SERVICE_ROLE_KEY");
 const r=await fetch(root+"/rest/v1/rpc/beditour_social_creative_bot",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({p_cmd}),signal:AbortSignal.timeout(10000)});
 if(!r.ok){const d=await r.json().catch(()=>({}));throw Error(["Generación no disponible","Solicitud inválida","Límite preventivo diario"].includes(d.message)?d.message:"No se pudo consultar el motor creativo.")}
 return r.json();
}
async function creativeMenu(){
 const c=await socialCreative({action:"status"});
 const enabled=c.config?.enabled&&c.config?.graphic_verified;
 return say(["MOTOR DE CONTENIDO PROPIO",enabled?"Generación activa":"Generación pendiente de validación", "Imágenes informativas: "+(c.config?.graphic_verified?"verificadas":"pendientes"),"Reels originales: "+(c.config?.reel_verified?"verificados":"pendientes"),"Archivos generados: "+c.generated,"Elige un tema. No necesitas subir fotos; si existe una fotografía auténtica autorizada y clasificada para el tema, el sistema puede utilizarla. La solicitud manual genera borradores para aprobar."].join("\n"),[...(enabled?(c.topics||[]).map(t=>[cb(t.title.slice(0,50),"stcreatetopic:"+t.code)]):[]),stBack]);
}
async function creativeExport(id){
 const s=await social({action:"status"}),d=s.drafts.find(x=>x.id===id&&x.platform==="tiktok"&&!x.published_at&&["approved","pending","assisted","revision"].includes(x.state));
 const m=s.media.find(x=>d&&x.id===d.media_id&&x.state==="ready"&&x.rights);
 if(!m||!/^[0-9a-f-]{36}\.(jpg|png|webp|mp4|mov)$/.test(m.path))return say("Material no disponible o sin derechos confirmados.",[stBack]);
 const key=env("SUPABASE_SERVICE_ROLE_KEY"),r=await fetch(root+"/storage/v1/object/sign/beditours-originals/"+encodeURIComponent(m.path),{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({expiresIn:300}),signal:AbortSignal.timeout(10000)});
 const z=await r.json();if(!r.ok||typeof z.signedURL!=="string"||!z.signedURL.startsWith("/object/sign/beditours-originals/"))return say("No se pudo preparar el archivo.",[stBack]);
 const video=m.mime.startsWith("video/"),field=video?"video":"photo";
 const out=await tg(video?"sendVideo":"sendPhoto",{chat_id:chat,[field]:root+"/storage/v1"+z.signedURL,caption:"La descripción va abajo, lista para copiar.",protect_content:false,reply_markup:{inline_keyboard:[[cb("Registrar publicación manual","stmanual:"+id)],stBack]}});
 if(!out.ok)return say("Telegram no pudo exportar este archivo. Puedes descargarlo desde el panel privado.",[stBack]);
 const esc=t=>t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
 // Sin protección y como código: se copia entera con un toque.
 return tg("sendMessage",{chat_id:chat,parse_mode:"HTML",text:"📋 Descripción para TikTok. Toca el texto y se copia completo:\n\n<code>"+esc(d.caption.trim().slice(0,3000))+"</code>",link_preview_options:{is_disabled:true},protect_content:false,reply_markup:{inline_keyboard:[[cb("Registrar publicación manual","stmanual:"+id)],stBack]}});
}
// Publicaciones que no salieron, con su motivo (bt_social.failures).
const stFailed=s=>(s.failures||[]).slice(0,4).map(f=>"⚠️ No salió: "+f.title+" ("+f.networks.join(" e ")+", "+time(f.target)+"). Motivo: "+f.reason);
async function socialMenu(){
 const s=await social({action:"status"}),c=s.config;
 const p=s.drafts.filter(d=>["pending","revision","approved"].includes(d.state));
 const m=s.media.filter(x=>x.state==="ready");
 const lines=s.connections.map(x=>stName(x.platform)+": "+stName(x.result.status)+" · seguidores "+(x.result.followers??"sin datos"));
 return say(["BEDITOURS SOCIAL AI","Modo: "+stName(c.mode)+" · "+(c.paused?"Pausado":"Activo"),c.authorized?"Publicación pública AUTORIZADA":"Publicación automática no autorizada",...lines,"Pendientes: "+p.length+" · Archivos: "+m.length,...stFailed(s),"Material sin derechos confirmados: "+m.filter(x=>!x.rights).length,"Envía fotos o videos originales aquí (hasta 20 MB por archivo)."].join("\n"),
 [[cb("📷 Biblioteca y permisos","stmedia:0"),cb("📝 Publicaciones","stdrafts:0")],
  [cb("✨ Crear contenido propio","stcreative")],
  [cb("⚙️ Modo y autorización","stsettings"),cb("📊 Estadísticas","ststats")],
  [cb(c.paused?"Reactivar sistema":"⏸ Pausar sistema",c.paused?"stresume":"stpause"),cb("Redes y credenciales","stconnections")],
  stBack]);
}
async function socialSettings(notice=""){
 const s=await social({action:"status"}),c=s.config;
 const buttons=[[cb(c.mode==="evaluation"?"✓ Evaluación":"Evaluación","stmode:evaluation")],
 [cb(c.mode==="semi"?"✓ Semiautónomo":"Semiautónomo","stmode:semi"),cb(c.mode==="autonomous"?"✓ Autónomo":"Autónomo","stmode:autonomous")],
 [cb(c.fb?"✓ Facebook · pausar":"Facebook · activar","stplatform:f"+(c.fb?"0":"1")),cb(c.ig?"✓ Instagram · pausar":"Instagram · activar","stplatform:i"+(c.ig?"0":"1"))],
 [cb("TikTok · asistido","stconnections")]];
 if(c.authorized)buttons.push([cb("🛑 Revocar publicación pública","stdisarm")]);
 else if(c.mode!=="evaluation"&&!c.paused)buttons.push([cb("🔐 Autorizar publicación pública","starm")]);
 buttons.push([cb(c.paused?"Reactivar":"Pausar",c.paused?"stresume":"stpause")],stBack);
 return say([notice,"CONTROL Y PERMISOS","Modo: "+stName(c.mode),"Evaluación: solo borradores.","Semiautónomo: solo borradores aprobados.","Autónomo: también permite borradores programados con archivos autorizados para uso automático.","Publicación pública: "+(c.authorized?"autorizada":"bloqueada"),"Cambiar modo, plataforma o pausa revoca la autorización; puedes concederla nuevamente. TikTok se gestiona de forma asistida."].filter(Boolean).join("\n"),buttons);
}
async function socialConnections(){
 const s=await social({action:"status"});
 const lines=s.connections.map(x=>{const r=x.result||{},d=r.token_debug;
  return [stName(x.platform)+" · "+stName(r.status),"Última comprobación: "+time(x.observed),
  "Seguidores: "+(r.followers??"sin datos"),d?"Token: "+d.status+"\nCaducidad: "+(d.expires_at===0?"sin fecha programada":d.expires_at?time(new Date(d.expires_at*1000).toISOString()):"sin datos")+"\nAcceso a datos: "+(d.data_access_expires_at?time(new Date(d.data_access_expires_at*1000).toISOString()):"sin fecha informada"):""].filter(Boolean).join("\n")});
 return say(["CONEXIONES Y CREDENCIALES",...lines,"Los permisos externos de Meta/TikTok requieren su portal oficial cuando soliciten iniciar sesión, verificar identidad o renovar credenciales. No envíes tokens al bot."].join("\n\n"),[stBack]);
}
async function socialStats(){
 const s=await social({action:"status"}),c=s.config;
 const creative=await socialCreative({action:"status"}).catch(()=>null);
 const rows=s.drafts,tests=s.runs?.find(r=>r.result?.tests?.length)?.result?.tests||[];
 return say(["RENDIMIENTO SOCIAL","Modo: "+stName(c.mode)+" · "+(c.authorized?"publicación autorizada":"publicación bloqueada"),
 ...s.connections.map(x=>stName(x.platform)+": "+(x.result.followers??"sin datos")+" seguidores · "+(x.result.posts??"sin datos")+" publicaciones"),
 "Pendientes: "+rows.filter(d=>["pending","revision"].includes(d.state)).length+" · aprobadas: "+rows.filter(d=>d.state==="approved").length,
 "Publicadas verificadas: "+rows.filter(d=>d.state==="published").length+" · revisión: "+rows.filter(d=>d.state==="review").length,
 "Sesiones sociales (30 días): "+(s.attribution?.social_sessions??"sin datos"),"Reservas atribuidas (30 días): "+(s.attribution?.social_bookings??"sin datos"),
 "Biblioteca: "+Math.round((s.bytes||0)/1e5)/10+" / 200 MB",
 creative?"Contenido propio: "+creative.generated+" archivos · "+creative.post_metrics+" lecturas por publicación":"Motor creativo: sin datos",
 ...(creative?.research||[]).slice(0,3).map(x=>"Tema "+x.topic+": "+x.evidence+" observaciones · "+x.post_sessions+" visitas atribuidas · "+x.confirmed+" reservas confirmadas"),
 "Últimas pruebas privadas: "+(tests.length?tests.map(t=>stName(t.status)).join(", "):"sin datos recientes")].join("\n"),[stBack]);
}
async function mediaMenu(offset=0){
 const s=await social({action:"status"}),rows=s.media;
 const keys=rows.slice(offset,offset+6).map(m=>[cb((m.state==="excluded"?"🚫":m.rights?(m.automatic?"✅":"🔒"):"⚠️")+" "+m.filename.slice(0,35),"stfile:"+m.id)]);
 const nav=[];if(offset>0)nav.push(cb("Anterior","stmedia:"+Math.max(0,offset-6)));if(rows.length>offset+6)nav.push(cb("Siguiente","stmedia:"+(offset+6)));if(nav.length)keys.push(nav);
 return say("BEDITOURS MEDIA CENTER\n"+rows.length+" archivos · "+Math.round((s.bytes||0)/1e5)/10+" / 200 MB\n✅ Uso automático · 🔒 Solo manual · ⚠️ Sin derechos · 🚫 Excluido\nSelecciona un archivo para gestionar sus derechos, clasificarlo o crear publicaciones.",[...keys,stBack]);
}
async function mediaDetails(id){
 const s=await social({action:"status"}),m=s.media.find(x=>x.id===id);
 if(!m)return say("Archivo no encontrado.",[stBack]);
 const rows=[[cb("Volver a biblioteca","stmedia:0")]],buttons=[];
 if(m.state==="ready"){
  buttons.push([cb("Ver archivo","stview:"+id)],[cb("Autorizar uso automático","strights:"+id+":a"),cb("Solo uso manual","strights:"+id+":m")]);
  if(m.rights)buttons.push([cb("Revocar derechos","strevoke:"+id)]);
  buttons.push([cb("Clasificar","sttourmenu:"+id),cb("Editar descripción","stdesc:"+id)]);
  if(m.rights)buttons.push([cb("Crear Facebook","stnew:"+id+":f"),cb("Crear Instagram","stnew:"+id+":i")],[cb("Crear TikTok asistido","stnew:"+id+":t")]);
  buttons.push([cb("Excluir archivo","stexclude:"+id)]);
 }else if(m.state==="excluded")buttons.push([cb("Restaurar sin permisos","strestore:"+id)]);
 buttons.push([cb("Eliminar archivo","stdelete:"+id)],...rows,stBack);
 return say([m.filename,"Estado: "+stName(m.state)+" · "+(m.bytes/1e6).toFixed(2)+" MB","Excursión: "+m.tour,"Origen: "+({owner:"Material del propietario",generated_graphic:"Diseño informativo original",edited_photo:"Diseño con foto auténtica",generated_reel:"Reel original de Beditours"}[m.origin]||"Material del propietario"),"Descripción: "+(m.description||"sin descripción"),
 "Derechos: "+(m.rights?"confirmados":"no confirmados"),"Uso automático: "+(m.automatic?"autorizado":"no autorizado"),
 "Borradores vinculados: "+s.drafts.filter(d=>d.media_id===id).length].join("\n"),buttons);
}
async function socialPreview(id){
 const s=await social({action:"status"}),m=s.media.find(x=>x.id===id&&x.state==="ready");
 if(!m||!/^[0-9a-f-]{36}\.(jpg|png|webp|mp4|mov)$/.test(m.path))return say("Archivo no disponible.",[stBack]);
 const key=env("SUPABASE_SERVICE_ROLE_KEY");
 const r=await fetch(root+"/storage/v1/object/sign/beditours-originals/"+encodeURIComponent(m.path),{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({expiresIn:300}),signal:AbortSignal.timeout(10000)});
 const obj=await r.json();if(!r.ok||typeof obj.signedURL!=="string"||!obj.signedURL.startsWith("/object/sign/beditours-originals/"))return say("No se pudo abrir el original.",[stBack]);
 const u=root+"/storage/v1"+obj.signedURL,video=m.mime.startsWith("video/"),method=video?"sendVideo":"sendPhoto",field=video?"video":"photo";
 const res=await tg(method,{chat_id:chat,[field]:u,caption:m.filename.slice(0,200),protect_content:true,reply_markup:{inline_keyboard:[[cb("Gestionar archivo","stfile:"+id)],stBack]}});
 if(!res.ok)return say("Telegram no pudo mostrar este formato. El original sigue guardado en la biblioteca.",[stBack]);
}
async function draftMenu(offset=0){
 const s=await social({action:"status"}),rows=s.drafts;
 const keys=rows.slice(offset,offset+6).map(d=>[cb(((s.failures||[]).some(f=>f.ids.includes(d.id))?"⚠️ ":"")+stName(d.platform)+" · "+stName(d.state)+" · "+d.tour.slice(0,20),"stdraft:"+d.id)]);
 const nav=[];if(offset>0)nav.push(cb("Anterior","stdrafts:"+Math.max(0,offset-6)));if(rows.length>offset+6)nav.push(cb("Siguiente","stdrafts:"+(offset+6)));if(nav.length)keys.push(nav);
 return say("PUBLICACIONES Y CALENDARIO\n"+rows.length+" borradores y publicaciones. Selecciona uno para editar, aprobar, programar o revisar. Crea contenido propio o elige un archivo de la biblioteca.",[...keys,[cb("Crear desde biblioteca","stmedia:0"),cb("Crear contenido propio","stcreative")],stBack]);
}
async function draftDetails(id){
 const s=await social({action:"status"}),d=s.drafts.find(x=>x.id===id);if(!d)return say("Borrador no encontrado.",[stBack]);
 const m=s.media.find(x=>x.id===d.media_id),buttons=[];
 if(["pending","approved","revision","rejected","assisted"].includes(d.state)&&!d.published_at){
  buttons.push([cb("Aprobar","sapprove:"+id),cb("Rechazar","sreject:"+id),cb("Pedir cambios","srevision:"+id)],
    [cb("Editar texto","stcaption:"+id),cb("Programar","stschedule:"+id)],
    [cb("Elegir archivo","stchoose:"+id+":0")]);
  if(d.platform==="tiktok"){if(m?.rights&&m.state==="ready")buttons.push([cb("Exportar para TikTok","stexport:"+id)]);buttons.push([cb("Registrar publicación manual","stmanual:"+id)]);}
 }
 if(m)buttons.push([cb("Ver archivo vinculado","stfile:"+m.id)]);
 buttons.push([cb("Volver a publicaciones","stdrafts:0")],stBack);
 return say([stName(d.platform)+" · "+d.tour+" · "+stName(d.state),"Idioma: "+d.language.toUpperCase(),"Fecha: "+time(d.target_at),"Material: "+(m?m.filename+" · "+(m.rights?"autorizado":"sin derechos"):"sin archivo"),(f=>f?"⚠️ No salió. Motivo: "+f.reason:"")((s.failures||[]).find(f=>f.ids.includes(id))),d.caption,d.last_error?"Aviso: "+d.last_error:"",d.provider_id?"ID registrado: "+d.provider_id:""].filter(Boolean).join("\n\n"),buttons);
}
async function chooseMedia(id,offset){
 const s=await social({action:"status"}),rows=s.media.filter(m=>m.state==="ready"&&m.rights);
 const keys=rows.slice(offset,offset+6).map(m=>[cb(m.filename.slice(0,45),"stsetmedia:"+id+":"+m.id.slice(0,8))]);
 const nav=[];if(offset>0)nav.push(cb("Anterior","stchoose:"+id+":"+Math.max(0,offset-6)));if(rows.length>offset+6)nav.push(cb("Siguiente","stchoose:"+id+":"+(offset+6)));if(nav.length)keys.push(nav);
 return say("Selecciona un archivo con derechos confirmados. Al cambiarlo, el borrador vuelve a pendiente.",[...keys,[cb("Volver al borrador","stdraft:"+id)],stBack]);
}
async function socialPrompt(purpose,id,platform=null,language=null){
 const instructions={leccion:"🚫 No se publicará.\n\n¿Qué estaba mal? Respóndeme a este mensaje y lo anoto para que no se repita.",caption:"Responde a este mensaje con el nuevo texto (5–2000 caracteres). Volverá a pendiente.",schedule:"Responde con la fecha y hora local, por ejemplo 2027-01-02 16:30 (AAAA-MM-DD HH:MM, hasta 90 días).",description:"Responde con la descripción del archivo (hasta 500 caracteres).",new_draft:"Responde con el texto de la publicación (5–2000 caracteres). Se creará un borrador pendiente para revisar y programar.",manual_published:"Una vez que hayas publicado personalmente en TikTok, responde con su identificador o enlace (3–100 caracteres). No se publicará desde el bot."};
 const r=await say(instructions[purpose]+(purpose==="leccion"?"":"\nSolicitud válida durante 10 minutos."),{force_reply:true});
 if(r.ok&&r.data.result?.message_id)await socialTelegram({action:"bind_prompt",purpose,id,platform,language,message_id:r.data.result.message_id});
 else return say("No se pudo preparar la solicitud.",[stBack]);
}
async function socialConfirmation(purpose,id=null,automatic=false){
 const r=await socialTelegram({action:"prepare",purpose,id,automatic});
 let message;
 if(purpose==="authorize"){
  const s=await social({action:"status"}),c=s.config;
  message="CONFIRMAR PUBLICACIÓN PÚBLICA\nModo: "+stName(c.mode)+"\nRedes: "+[c.fb?"Facebook":null,c.ig?"Instagram":null].filter(Boolean).join(", ")+"\nAl confirmar, autorizas al sistema a publicar públicamente conforme a las reglas del modo elegido, permisos y pruebas. Puedes revocar el permiso o pausar cuando quieras. TikTok no se publicará automáticamente.";
 }else if(purpose==="rights")message="CONFIRMAR DERECHOS\nDeclaro que soy titular o tengo autorización para publicar este archivo y consentimiento de las personas identificables. "+(automatic?"Permito además el uso automático en publicaciones. Si es un video, se publicará pronto en Instagram, Facebook y TikTok.":"Solo autorizo su uso en borradores que gestione manualmente.");
 else message="ELIMINAR ORIGINAL\nSe retirará el archivo de la biblioteca privada permanentemente. No se eliminarán publicaciones ya realizadas en redes.";
 return say(message+"\nConfirmación válida 5 minutos.",[[cb("CONFIRMAR","stconfirm:"+r.id),cb("Cancelar","stcancel:"+r.id)],stBack]);
}
async function socialConfirm(id){
 const r=await socialTelegram({action:"confirm",id});
 if(r.purpose==="delete"&&r.path&&r.media_id){
  if(!/^[0-9a-f-]{36}\.(jpg|png|webp|mp4|mov)$/.test(r.path))throw Error("Archivo no disponible");
  const key=env("SUPABASE_SERVICE_ROLE_KEY");
  const response=await fetch(root+"/storage/v1/object/beditours-originals",{method:"DELETE",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({prefixes:[r.path]}),signal:AbortSignal.timeout(20000)});
  if(!response.ok)return say("El archivo quedó excluido, pero no se pudo eliminar. Vuelve a intentar desde Biblioteca.",[stBack]);
  await social({action:"delete_media",id:r.media_id});
  return say("Original eliminado de la biblioteca.",[[cb("Biblioteca","stmedia:0")],stBack]);
 }
 if(r.purpose==="authorize")return say("✅ Autorización pública registrada. El sistema publicará según el modo, calendario y pruebas. Puedes detenerlo en cualquier momento.",[[cb("Revocar autorización","stdisarm"),cb("Pausar","stpause")],stBack]);
 return say("✅ Derechos y permiso de uso guardados.",[[cb("Biblioteca","stmedia:0")],stBack]);
}
async function socialFile(m){
 const f=m.video||m.document||m.photo?.slice().sort((a,b)=>(b.file_size||0)-(a.file_size||0))[0];
 if(!f)return;
 const mime=m.photo?"image/jpeg":m.video?(f.mime_type||"video/mp4"):f.mime_type;
 if(!["image/jpeg","image/png","image/webp","video/mp4","video/quicktime"].includes(mime)||!f.file_size||f.file_size>20971520)return say("Archivo no admitido. Envía foto JPEG/PNG/WebP o video MP4/MOV de hasta 20 MB.",[stBack]);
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
  return say("✅ Archivo guardado en la biblioteca privada. Autoriza sus derechos y consentimiento aquí mismo. No se usará automáticamente sin tu autorización. Para conservar la calidad original, envía fotos y videos como archivo."+(mime==="video/mp4"?"\n🎬 Si tocas «Autorizar uso automático», el video se publica en Instagram, Facebook y TikTok con su sonido original. El texto que escribas al enviarlo será la descripción. Si es de un cliente, autorízalo solo si te dio permiso por escrito.":mime==="video/quicktime"?"\n⚠️ Este formato (MOV) no se publica solo. Envíalo otra vez como video normal, no como archivo.":""),[[cb("Autorizar uso automático","strights:"+reserved.id+":a"),cb("Solo uso manual","strights:"+reserved.id+":m")],[cb("Clasificar y gestionar","stfile:"+reserved.id)],stBack]);
 }catch{
  if(reserved)try{const key=env("SUPABASE_SERVICE_ROLE_KEY");await fetch(root+"/storage/v1/object/beditours-originals",{method:"DELETE",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({prefixes:[reserved.path]})});await social({action:"delete_media",id:reserved.id})}catch{}
  return say("No se pudo guardar el archivo; puede estar repetido, superar el límite o haber fallado la carga. Revisa la biblioteca.",[stBack]);
 }
}
const stActions=new Set(["stcreative","stcreatetopic","stcreate","stexport","stmedia","stfile","stview","strights","strevoke","stexclude","strestore","stdelete","sttourmenu","sttour","stdesc","stnew","stnewtext","stdrafts","stdraft","stcaption","stschedule","stmanual","stchoose","stsetmedia","stsettings","ststats","stconnections","stmode","stplatform","stpause","stresume","starm","stdisarm","stconfirm","stcancel","sapprove","sreject","srevision"]);
async function socialAction(k,arg,extra){
 try{
  if(k==="social")return await socialMenu();
  if(k==="stsettings")return await socialSettings();
  if(k==="stcreative")return await creativeMenu();
  if(k==="stcreatetopic"&&/^[a-z]{3,12}$/.test(arg||""))return say("Selecciona el idioma de las piezas originales.",[[cb("Español","stcreate:"+arg+":es"),cb("English","stcreate:"+arg+":en")],stBack]);
  if(k==="stcreate"&&/^[a-z]{3,12}$/.test(arg||"")&&["es","en"].includes(extra)){const r=await socialCreative({action:"request",topic:arg,language:extra});return say("✅ "+r.drafts+" borradores guardados. El sistema generará las piezas durante los próximos ciclos (uno por hora, sujeto a cuotas). Revisa y aprueba el resultado.",[[cb("Abrir publicaciones","stdrafts:0")],stBack])}
  if(k==="ststats")return await socialStats();
  if(k==="stconnections")return await socialConnections();
  if(k==="stmedia")return await mediaMenu(stOffset(arg));
  if(k==="stdrafts"||k==="socialdrafts")return await draftMenu(stOffset(arg));
  if(k==="stpause"||k==="stresume"||k==="socialpause"||k==="socialresume"){
    await socialTelegram({action:"pause",value:k==="stpause"||k==="socialpause"});return await socialMenu();
  }
  if(k==="stmode"&&["evaluation","semi","autonomous"].includes(arg)){const saved=await socialTelegram({action:"mode",mode:arg});if(!saved?.ok||saved.config?.mode!==arg||saved.config?.authorized!==false)throw Error("No se pudo verificar el cambio de modo.");return await socialSettings("✅ Modo guardado: "+stName(arg)+" · publicación pública bloqueada.")}
  if(k==="stplatform"&&/^[fi][01]$/.test(arg||"")){await socialTelegram({action:"platform",platform:stPlatforms[arg[0]],value:arg[1]==="1"});return await socialSettings()}
  if(k==="starm")return await socialConfirmation("authorize");
  if(k==="stdisarm"){await socialTelegram({action:"disarm"});return await socialSettings()}
  if(!stId(arg))return say("La opción venció. Abre Social AI nuevamente.",[stBack]);
  if(k==="stconfirm")return await socialConfirm(arg);
  if(k==="stcancel"){await socialTelegram({action:"cancel",id:arg});return say("Confirmación cancelada.",[stBack])}
  if(k==="stfile")return await mediaDetails(arg);
  if(k==="stview")return await socialPreview(arg);
  if(k==="strights"&&["a","m"].includes(extra))return await socialConfirmation("rights",arg,extra==="a");
  if(k==="stdelete")return await socialConfirmation("delete",arg);
  if(["strevoke","stexclude","strestore"].includes(k)){await socialTelegram({action:({strevoke:"revoke_rights",stexclude:"exclude",strestore:"restore"})[k],id:arg});
   if(k==="stexclude"){const x=(await social({action:"status"})).media.find(y=>y.id===arg);if(String(x?.mime||"").startsWith("video/"))return await socialPrompt("leccion",arg)}
   return await mediaDetails(arg)}
  if(k==="sttourmenu")return say("Selecciona la excursión.",[...stTours.map((t,i)=>[cb(t,"sttour:"+arg+":"+i)]),[cb("Volver al archivo","stfile:"+arg)],stBack]);
  if(k==="sttour"&&/^[0-7]$/.test(extra||"")){await socialTelegram({action:"tour",id:arg,tour:stTours[Number(extra)]});return await mediaDetails(arg)}
  if(k==="stdesc")return await socialPrompt("description",arg);
  if(k==="stnew"&&stPlatforms[extra])return say("Selecciona el idioma de la publicación.",[[cb("Español","stnewtext:"+arg+":"+extra+"-es"),cb("English","stnewtext:"+arg+":"+extra+"-en")],stBack]);
  if(k==="stnewtext"&&/^[fit]-(es|en)$/.test(extra||""))return await socialPrompt("new_draft",arg,stPlatforms[extra[0]],extra.slice(2));
  if(k==="stdraft")return await draftDetails(arg);
  if(k==="stexport")return await creativeExport(arg);
  if(k==="stcaption")return await socialPrompt("caption",arg);
  if(k==="stschedule")return await socialPrompt("schedule",arg);
  if(k==="stmanual")return await socialPrompt("manual_published",arg);
  if(k==="stchoose")return await chooseMedia(arg,stOffset(extra));
  if(k==="stsetmedia"&&/^[0-9a-f]{8}$/i.test(extra||"")){
   const s=await social({action:"status"}),m=s.media.filter(x=>x.id.startsWith(extra)&&x.state==="ready"&&x.rights);
   if(m.length!==1)return say("El material cambió. Selecciónalo nuevamente.",[stBack]);
   await socialTelegram({action:"attach",id:arg,media_id:m[0].id});return await draftDetails(arg);
  }
  if(["sapprove","sreject","srevision"].includes(k)){
   try{await social({action:({sapprove:"approve",sreject:"reject",srevision:"revision"})[k],id:arg});return await draftDetails(arg)}
   catch{return say("No se pudo cambiar el estado. Revisa el archivo y confirma sus derechos.",[[cb("Abrir borrador","stdraft:"+arg)],stBack])}
  }
 }catch(e){return say(e?.message&&e.message.length<150&&!e.message.includes("http")&&!e.message.includes("rpc")?e.message:"No se pudo completar. Vuelve a abrir Social AI.",[stBack])}
}
const liveKeys=[
 [cb("Ahora","v:now"),cb("Hoy","v:1"),cb("Ayer","v:y")],[cb("7 días","v:7"),cb("30 días","v:30")],
];
async function liveVisits(period){
 const keys=[...liveKeys,[cb("↻ Actualizar","v:"+period)],[cb("📝 Reservas a medias","funnel")],[cb("Reservas y clics","cc_web:7"),cb("‹ Menú","menu")]];
 try{
  const span=period==="y"?{p_days:1,p_back:1}:{p_days:Number(period)};
  const [rows,funnel,ai,unique]=await Promise.all([read(env("CF_ANALYTICS_TOKEN"),period),period==="now"?null:db("funnel",span).catch(()=>null),period==="now"?null:db("ai",span).catch(()=>null),period==="now"?null:db("unique",span).catch(()=>null)]);
  return say(report(rows,period,undefined,Number(unique?.people||0)+Number(unique?.loose||0))+(unique?"\n\n🙋 Visitas únicas\n"+uniqueLines(unique,span.p_days).join("\n"):"")+(ai?"\n\n🤖 Visitas por IA\n"+aiLines(ai).join("\n"):"")+(funnel?"\n\n📝 Formulario de reserva\n"+bookingLines(funnel).join("\n"):""),keys);
 }
 catch(e){return say(e instanceof MissingToken
  ?"📊 Falta un paso para ver las visitas en vivo: guardar la llave de lectura de Cloudflare (CF_ANALYTICS_TOKEN) en los secretos de Supabase."
  :"No se pudo consultar Cloudflare. Pulsa Actualizar en unos minutos; si sigue fallando, revisa la llave de lectura.",keys)}
}
async function foundReport(arg){
 const days=Object.hasOwn(spans,arg)?Number(arg):30;
 const keys=[[cb("7 días","found:7"),cb("30 días","found:30"),cb("Todo","found:0")],[cb("Visitas de la web","v:1"),cb("‹ Menú","menu")]];
 try{return say(channelReport(await db("channels",{p_days:days}),days),keys)}
 catch{return say("No se pudo leer el resumen por canal. Inténtalo de nuevo en unos minutos.",keys)}
}
async function rivals(){
 const keys=[[cb("📣 De dónde vienen","found"),cb("‹ Menú","menu")]];
 try{return say(rivalReport(await db("rivals",{p:{op:"read"}})),keys)}
 catch{return say("No se pudo leer el análisis de la competencia. Inténtalo de nuevo en unos minutos.",keys)}
}
async function unfinished(){
 const keys=[[cb("↻ Actualizar","funnel")],[cb("Visitas de la web","v:1"),cb("‹ Menú","menu")]];
 try{return say(bookingReport(await db("funnel",{p_days:1,p_back:1}),await db("funnel",{p_days:7})),keys)}
 catch{return say("No se pudo leer el formulario de reserva. Pulsa Actualizar en unos minutos.",keys)}
}
// Reservas y clics: recuento anónimo de todos los visitantes (sumas por día) y todas las reservas. Solo sumas.
function visitReport(data,days){
 const v=data.visits||{},t=v.total||{},period=data.period||{},a=data.commercial?.current||{};
 const ok=n=>Number.isSafeInteger(n)&&n>=0;
 const count=n=>ok(n)?n.toLocaleString("es-DO"):"N/D";
 const stamp=s=>new Intl.DateTimeFormat("es-DO",{timeZone:"America/Santo_Domingo",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date(s));
 const entries=x=>Array.isArray(x)?x:[];
 const rows=["📊 Reservas y clics · "+(days===1?"Hoy":"Últimos "+days+" días")];
 if(period.from&&period.to)rows.push((days===1?"":date(period.from)+" – ")+date(period.to)+(data.measured_at?" · "+stamp(data.measured_at):"")+" (RD)");
 if(!ok(t.visits))return rows.concat("","Medición no disponible. Pulsa Actualizar para volver a consultar.").join("\n");
 rows.push("","Llegadas a la web · "+count(t.visits));
 const full=v.started&&period.from&&String(v.started)<=String(period.from);
 if(v.started&&period.previous_from&&String(v.started)<=String(period.previous_from))rows.push((days===1?"Ayer (día completo)":"Periodo anterior completo")+" · "+count(v.previous));
 if(period.today_partial)rows.push("Hoy sigue en curso.");
 if(!full&&v.started)rows.push("Las visitas se miden desde el "+date(v.started)+".");
 rows.push("Páginas vistas · "+count(t.views),"","Lo que hicieron","Clics en WhatsApp · "+count(t.contacts),"Formularios de reserva empezados · "+count(t.starts),"Formularios enviados · "+count(t.submits));
 const done=ok(a.confirmed)&&ok(a.completed)?a.confirmed+a.completed:undefined;
 rows.push("","Reservas hechas en estos días","Total · "+count(a.reservations),"Confirmadas o completadas · "+count(done),"Pendientes · "+count(a.pending)+" · Canceladas · "+count(a.cancelled));
 const source={direct:"Directo o sin referencia",google:"Google",bing:"Bing",search:"Otros buscadores",social:"Redes sociales",paid:"Publicidad",chatgpt:"ChatGPT",perplexity:"Perplexity",claude:"Claude",copilot:"Copilot",metaai:"Meta AI",grok:"Grok",deepseek:"DeepSeek",gemini:"Gemini",other:"Otros"};
 const paths={"/":"Inicio","/samana":"Samaná","/isla-saona":"Isla Saona","/saona-vip-4-playas":"Saona Vip 4 playas","/delfines-funtastic-punta-cana":"Delfines · Funtastic","/delfines-explorer-punta-cana":"Delfines · Explorer","/delfines-royal-excellence-punta-cana":"Delfines · Royal Excellence","/delfines-punta-cana":"Delfines en Punta Cana","/buggy":"Buggies","/jet-ski-punta-cana":"Jet ski","/buggy-vip-punta-cana":"Buggy VIP","/polaris-punta-cana":"Polaris","/zip-line-punta-cana":"Zip line","/paseo-a-caballo-punta-cana":"Paseo a caballo","/sacred-river-punta-cana":"Sacred River","/polaris-de-noche-punta-cana":"Polaris de noche","/sacred-river-de-noche-punta-cana":"Sacred River de noche","/catamaran-privado-punta-cana":"Catamarán privado","/bavaro-adventure-park-punta-cana":"Adventure Park","/isla-saona-desde-santo-domingo":"Saona desde Santo Domingo","/isla-saona-desde-bayahibe":"Saona desde Bayahíbe","/isla-catalina-desde-bayahibe":"Catalina desde Bayahíbe","/isla-catalina-desde-santo-domingo":"Catalina desde Santo Domingo","/saona-vip-desde-bayahibe":"Saona VIP desde Bayahíbe","/saona-vip-desde-santo-domingo":"Saona VIP desde Santo Domingo","/santo-domingo-desde-bayahibe":"Santo Domingo desde Bayahíbe","/samana-desde-bayahibe":"Samaná desde Bayahíbe","/guias":"Guías","/isla-catalina":"Isla Catalina","/santo-domingo":"Santo Domingo","/barco-privado":"Barco privado","/lancha-privada":"Lancha privada"};
 const top=(label,list,key,name,limit)=>{
  const ranked=entries(list).filter(r=>r&&ok(r[key])&&r[key]>0).slice().sort((x,y)=>y[key]-x[key]).slice(0,limit);
  if(ranked.length)rows.push("",label,...ranked.map(r=>name(r)+" · "+count(r[key])));
 };
 top("Páginas más vistas",v.pages,"views",r=>paths[r.page]||String(r.page).split(/[?#]/)[0].slice(0,90),5);
 top("De dónde llegan",v.channels,"visits",r=>source[r.channel]||"Otros",5);
 if(t.visits>0&&ok(v.mobile))rows.push("","Teléfono · "+count(v.mobile)+" · Computadora · "+count(Math.max(0,t.visits-v.mobile)));
 if(days===7){
  const daily=entries(v.days).slice().sort((x,y)=>String(x.day).localeCompare(String(y.day))).slice(-7);
  if(daily.length)rows.push("","Llegadas por día",...daily.map(x=>date(x.day).slice(0,5)+" · "+count(x.visits)));
 }
 rows.push("","Cuenta a todos los visitantes, sin guardar quiénes son. Quedan fuera los robots, tus equipos marcados y quien pide no ser contado. Quien entra dos veces suma dos llegadas.");
 return rows.join("\n");
}
// Delfines: primero otro turno de la hoja; si no hay, otro día. La base comprueba fecha, turno y versión.
const clock=t=>{const [h,m]=String(t).split(":");return (h%12||12)+":"+m+(h<12?" AM":" PM")};
const turnName=t=>t==="B"?"único":t;
// Quien va por su cuenta no tiene recogida: se muestra la hora de llegada al parque.
const dolphinWhen=(d,t)=>d.route.pending?"Hora por poner":d.route.own?"Llegada "+clock(d.route.slots[t][0]):"Recogida "+clock(d.route.slots[t][0]);
const dolphinPrefix=x=>x.ref+" · "+x.hotel+" · "+date(x.date);
// Si el texto del chofer ya se confirmó, cualquier cambio de la recogida genera uno nuevo.
async function driverUpdate(ref){
 const x=await db("driver",{p:{ref}}).catch(()=>null);
 if(!x?.made||!x.changed||!x.fresh||!x.ready||x.cancelled)return;
 const sent=await tg("sendMessage",{chat_id:chat,...driverMessage(x)});
 if(sent.ok)await manage({op:"driver",ref,auto:"yes"});
}
async function roomSaved(ref){
 const x=await db("pickup",{p:{ref}});
 await say("🛏 Habitación guardada: "+x.room+"\n"+x.customer+" · "+x.place+"\n"+ref+(x.time?"\n\nYa está en los datos para el chofer.":"\n\nFalta la hora de recogida."),
  [[x.time?driverButton(ref):cb("🕐 Poner hora","time:"+ref)],[roomButton(ref,x.room)],[cb("‹ Ver reserva","detail:"+ref)],back]);
 return driverUpdate(ref);
}
async function meetingSaved(ref){
 const x=await db("pickup",{p:{ref}});
 return x.time?pickupSaved(ref):say("📌 Punto de encuentro guardado · "+ref+"\n"+x.place+"\n\nFalta la hora de recogida.",[[cb("🕐 Poner hora","time:"+ref)],back]);
}
async function pickupSaved(ref){
 const x=await db("pickup",{p:{ref}}),was=x.old&&x.old.slice(0,5)!==x.time.slice(0,5),url=pickupWhatsapp(x);
 await say((was?"🔄 Hora cambiada: "+clock(x.old)+" → "+clock(x.time):"✅ Recogida registrada: "+clock(x.time))+"\n"+x.customer+" · "+x.tour+" · "+date(x.date)+"\n"+ref+(spotName[x.spot]?"\n📍 "+spotName[x.spot]:x.exact&&!x.dolphin?"\n📌 "+x.exact:"")+(x.room?"\n🛏 Habitación "+x.room:"")
  +(x.cancelled?"\n⚠️ Esta reserva está cancelada.":x.past?"\n⚠️ La fecha de esta excursión ya pasó.":"")
  +(x.dolphin||x.spot||x.exact?"":"\n\n¿Dónde lo recogen? Si no está en un hotel, pon el punto exacto.")+"\n\nEl cliente todavía no lo sabe: envíaselo.",
  [...(x.dolphin||x.spot||x.exact?[]:spotButtons(ref)),...(url?[[{text:"💬 Enviarle la hora por WhatsApp",url}]]:[]),...(!url&&x.email?[[cb("✉️ Enviarle la hora por correo","hm:"+ref)]]:[]),...(x.cancelled?[]:[[owedButton(ref)]]),[driverButton(ref)],...(!x.dolphin&&(x.spot||x.exact)?spotButtons(ref,x.spot,x.exact):[]),[roomButton(ref,x.room)],[cb("🕐 Cambiar la hora","time:"+ref)],back]);
 return driverUpdate(ref);
}
async function dolphinDay(ref,day,rev=null,slot=null){
 const x=await db("dolphin",{p:{op:"details",ref}}),d=x.details,cd=(title,op)=>cb(title,"df:"+ref+":"+op+"."+d.rev);
 if(rev!==null&&rev!==d.rev||!["requested","proposed"].includes(d.state))return say("Esta tarjeta ya cambió. Abre los detalles actualizados.");
 if(!day)return say("No entendí la fecha. Escríbela así: 15/01/2027.",[[cd("Volver a elegir día","days")],back]);
 const slots=Object.keys(d.route.slots),key=day.replaceAll("-","");
 if(!slot&&slots.length>1)return say(dolphinPrefix(x)+" · ¿Qué turno le propones el "+weekday(day)+" "+date(day)+"?",[...slots.map(t=>[cd("Turno "+t+" · "+dolphinWhen(d,t),"d"+key+t)]),[cd("Elegir otro día","days")],back]);
 const t=slot||slots[0];
 return say(dolphinPrefix(x)+"\n\nProponer: "+weekday(day)+" "+date(day)+" · turno "+turnName(t)+" · "+dolphinWhen(d,t).toLowerCase()+(d.route.schedule_review?"\nVerifica previamente la recogida con el operador.":"")+(x.paid?"\nYa pagó: si no acepta, tendrás que devolverle el dinero.":"")+"\n\nLa fecha solo cambia si el cliente acepta.",[[cd("📅 Sí, proponer","y"+key+t)],[cd("Elegir otro día","days")],back]);
}
async function handle(u){
 const q=u.callback_query,m=q?.message||u.message;
 if(q)await tg("answerCallbackQuery",{callback_query_id:q.id});
 if(!await bot({op:"update",id:u.update_id}))return;
 // «Ya la publiqué»: borra de este chat la historia y su texto. En las redes sigue publicada.
 const done=q&&String(q.data||"").match(/^stdone:(\d{1,12})$/);
 if(done){
  for(const id of [m.message_id,Number(done[1])])if(id)await tg("deleteMessage",{chat_id:chat,message_id:id});
  return;
 }
 if(!q&&(m.photo||m.video||m.document))return socialFile(m);
 const at=m.location,place=at&&Number.isFinite(at.latitude)&&Number.isFinite(at.longitude)?"https://maps.google.com/?q="+at.latitude.toFixed(6)+","+at.longitude.toFixed(6):null;
 if(!q&&m.reply_to_message?.from?.is_bot&&place){
  // Ubicación compartida desde Telegram: solo sirve como punto de encuentro.
  const target=await bot({op:"answer",id:m.reply_to_message.message_id});
  if(target?.op!=="meeting")return say("Aquí no hace falta una ubicación. Vuelve a pulsar el botón de la reserva.");
  try{await manage({...target,value:place});return await meetingSaved(target.ref)}
  catch{return say("No se guardó el punto. Vuelve a pulsar el botón.")}
 }
 if(!q&&m.reply_to_message?.from?.is_bot&&m.text&&!m.text.startsWith("/")){
  let result=null;
  try{result=await socialTelegram({action:"consume_prompt",message_id:m.reply_to_message.message_id,value:m.text})}catch{}
  if(result?.handled){
    if(!result.ok)return say(result.reason||"La solicitud no se pudo guardar.",[stBack]);
    if(result.purpose==="description")return mediaDetails(result.id);
    if(result.purpose==="leccion")return say("✅ Anotado. El video no sale y la corrección queda en la lista para que no se repita. Si lo quieres arreglado hoy mismo, pídeselo a Claude en el chat.",[stBack]);
    return draftDetails(result.id);
  }
  const target=await bot({op:"answer",id:m.reply_to_message.message_id});
  if(!target)return say("La solicitud de edición venció. Vuelve a pulsar el botón de la reserva.");
  if(["vessel","vessela","newdate"].includes(target.op))return boats.answer(target.ref,m.text,target.op);
  if(target.op==="transfer")return rides.answer(target.ref,m.text);
  if(target.op==="dfdate")return dolphinDay(target.ref,parseDate(m.text));
  try{
   if(target.op==="time"){
    const at=parseTime(m.text);
    if(!at){
     const r=await say(target.ref+" · No entendí la hora. Responde a este mensaje con AM o PM. Ejemplo: 6:45 AM",{force_reply:true});
     if(r.data.result?.message_id)await bot({op:"prompt",id:r.data.result.message_id,key:"time",ref:target.ref});
     return;
    }
    await manage({...target,value:at});
    return pickupSaved(target.ref);
   }
   if(target.op==="room"){
    const room=m.text.replace(/[^\p{L}\p{N} .\-\/#]+/gu," ").replace(/\s+/g," ").trim();
    if(!room||room.length>20)return say("Escribe solo el número de habitación (máximo 20 caracteres).",[[roomButton(target.ref)],back]);
    await manage({...target,value:room});return await roomSaved(target.ref);
   }
   await manage({...target,value:m.text});
   return await meetingSaved(target.ref);
  }catch{return say("No se guardó. Pulsa otra vez el botón y verifica el formato de la hora o del punto de encuentro.")}
 }
 const command=(m.text||"").split(/[ @]/)[0].toLowerCase();
 const [k,arg,extra]=String(q?.data||({"/verificados":"checkin","/hora":"missing","/visitas":"traffic","/chofer":"drivers","/seguridad":"security","/canales":"found","/competencia":"rivals","/privadas":"private","/coordinar":"transfer","/trafico":"traffic","/hoy":"today","/manana":"tomorrow","/estado":"stats","/seo":"seo","/social":"social","/devcore":"devcore","/control":"control"})[command]||"menu").split(":");
 if(k==="df"&&/^BED-[A-F0-9]{12}$/.test(arg)&&/^(approve|reject|list|slot[1235]|yes[1235]|confirm|close|days|write|d20\d{6}[1235B]?|y20\d{6}[1235B])[.][0-9]{1,8}$/.test(extra||"")){
  const [action,revision]=extra.split("."),rev=Number(revision);
  const run=(op,slot=null)=>db("dolphin",{p:{op,slot,rev,ref:arg}});
  const button=(title,op)=>cb(title,"df:"+arg+":"+op+"."+rev);
  try{
   const x=await run("details"),d=x.details;
   if(rev!==d.rev||!["requested","proposed"].includes(d.state))return say("Esta tarjeta ya cambió. Abre los detalles actualizados.");
   const choices=Object.keys(d.route.slots).filter(t=>t!==d.requested&&t!==d.offer);
   const prefix=arg+" · "+x.hotel+" · "+date(x.date);
   if(action==="days"||action==="list"&&!choices.length){
    const days=x.days.map(v=>button(weekday(v)+" "+date(v).slice(0,5),"d"+v.replaceAll("-",""))),rows=[];
    while(days.length)rows.push(days.splice(0,2));
    return say(prefix+(action==="list"?" · Este hotel no tiene otro turno.":"")+" · ¿Qué día le propones?"+(d.route.zone==="Bayahibe"?" Desde Bayahíbe solo hay salidas lunes y jueves.":""),[...rows,[button("✍️ Escribir otra fecha","write")],back]);
   }
   if(action==="write"){
    const r=await say(prefix+" · Responde a este mensaje con la fecha que propones. Ejemplo: 15/01/2027.",{force_reply:true});
    if(r.data.result?.message_id)await bot({op:"prompt",id:r.data.result.message_id,key:"dfdate",ref:arg});
    return;
   }
   if(/^[dy]20/.test(action)){
    const day=action.slice(1,5)+"-"+action.slice(5,7)+"-"+action.slice(7,9),slot=action.slice(9);
    if(slot&&!Object.hasOwn(d.route.slots,slot))return say("Turno no válido.");
    if(action[0]==="d")return await dolphinDay(arg,day,rev,slot||null);
    try{await db("dolphin",{p:{op:"propose",ref:arg,rev,slot,date:day}})}
    catch(e){if(!/_P0001$/.test(e.message))throw e;return say("⚠️ No se pudo proponer ese día: ya pasó, está cerrado o no hay salida. Elige otro.",[[button("Elegir otro día","days")],back])}
    return say("📅 Propuesta enviada · "+arg+" · "+weekday(day)+" "+date(day)+" · turno "+turnName(slot)+" · "+dolphinWhen(d,slot).toLowerCase()+"\nEl cliente recibe un correo para aceptar o rechazar.");
   }
   if(action==="list")return say(prefix+" · Elige otro turno. Si ninguno sirve, propón otro día.",[...choices.map(t=>[button("Turno "+t+" · "+dolphinWhen(d,t),"slot"+t)]),[button("📅 No hay turno: otro día","days")],back]);
   if(action==="approve"||action==="reject"||action.startsWith("slot")){
    const t=action==="approve"?d.requested:action.slice(-1);
    if(action.startsWith("slot")&&!choices.includes(t))return say("Turno no válido.");
    const label=action==="reject"?(x.paid?"Rechazar (ya pagó: devolver)":"Rechazar sin cobrar"):(action==="approve"?"Confirmar":"Proponer")+" turno "+t+" · "+(d.route.own||d.route.pending?dolphinWhen(d,t):clock(d.route.slots[t][0]));
    return say(prefix+" · "+label+(d.route.schedule_review&&action!=="reject"?" · Verifica previamente la recogida con el operador.":""),[[button(label,action==="reject"?"close":action==="approve"?"confirm":"yes"+t)],back]);
   }
   const op=action==="confirm"?"approve":action==="close"?"reject":"propose";
   await run(op,op==="propose"?action.slice(-1):null);
   return say(prefix+" · "+({approve:"Turno confirmado",reject:x.paid?"Cerrada · Devuelve el dinero desde PayPal":"Cerrada sin cobro",propose:"Esperando aceptación del cliente"})[op]+(op==="approve"&&d.route.pending?"\n\n🕐 Este hotel no tiene hora en la hoja de Dolphin Explorer: pónsela tú.":""),op==="approve"&&d.route.pending?[[cb("🕐 Poner hora","time:"+arg)],back]:undefined);
  }catch{return say("No se pudo verificar la acción. Revisa el estado de "+arg+" en el panel antes de reintentar.")}
 }
 if(["private","pv","pvu","pva","pvd","pvgo"].includes(k))return boats.handle(k,arg,extra);
 if(["transfer","tr"].includes(k))return rides.handle(k,arg,extra);
 if(k==="rv"&&/^BED-[A-F0-9]{12}$/.test(arg)&&["mail","wa","done","no"].includes(extra)){
  try{
   const x=await db("review",{p:{op:"choose",ref:arg,choice:extra}});
   if(!x)return say("Ya habías respondido sobre "+arg+".");
   if(extra==="done")return say("✅ Anotado: ya le pediste la reseña · "+arg);
   if(extra==="no")return say("De acuerdo, no se le pedirá reseña · "+arg);
   if(extra==="wa"){
    const url=whatsappLink(x);
    if(url)return say("Mensaje listo para "+x.customer+". Toca para abrir WhatsApp y envíalo.\n\n🎥 Con el segundo botón le pides un video o una foto para tus redes. Si te responde que autoriza, reenvíamelo aquí.",[[{text:"💬 Pedir reseña",url}],[{text:"🎥 Pedir video o foto",url:videoLink(x)}],back]);
   }else{
    const r=await mail("emails",reviewEmail(x,sender),"review-"+arg);
    if(r.ok&&r.data.id)return say("✉️ Solicitud de reseña enviada a "+x.customer+" · "+arg+(videoLink(x)?"\n\n🎥 También puedes pedirle por WhatsApp un video o una foto para tus redes.":""),videoLink(x)?[[{text:"🎥 Pedir video o foto",url:videoLink(x)}],back]:undefined);
   }
   await db("review",{p:{op:"undo",ref:arg}});
   return say("No se pudo completar. Vuelve a pulsar el botón en la pregunta.");
  }catch{return say("No se pudo completar. Vuelve a intentarlo.")}
 }

 if(k==="rivals")return rivals();
 if(k==="security"){
  const keys=[[cb("↻ Volver a probar","security")],[cb("‹ Menú","menu")]];
  try{
   const key=env("SUPABASE_SERVICE_ROLE_KEY");
   const r=await fetch(root+"/functions/v1/security-audit",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:"{}",signal:AbortSignal.timeout(25000)});
   const d=await r.json();if(!Array.isArray(d.probes))throw Error("audit");
   const head=d.ok?"🔒 Seguridad · ✅ "+d.passed+"/"+d.total+" pruebas pasaron":"🔒 Seguridad · ⚠️ "+d.failed+" de "+d.total+" FALLARON";
   return say(head+"\n\n"+d.probes.map(p=>(p.ok?"✅ ":"❌ ")+p.id+(p.ok?"":" — "+p.detail)).join("\n")+"\n\nPruebas suaves contra la web en vivo: solo lecturas y solicitudes que deben rechazarse. No crean reservas ni afectan a los clientes. Se repiten solas cada lunes.",keys);
  }catch{return say("No se pudo ejecutar la auditoría ahora. Vuelve a intentarlo en un momento.",keys)}
 }
 if(k==="drivers"){
  try{const m=driverList(await db("driver_list"));return say(m.text,m.keys)}
  catch{return say("No se pudo leer la lista. Vuelve a intentarlo.",[[cb("↻ Actualizar","drivers")],back])}
 }
 if(["dsent","dwait"].includes(k)&&/^BED-[A-F0-9]{12}$/.test(arg)){
  const more=[[cb("🚐 Ver la lista del chofer","drivers")],[cb("‹ Ver reserva","detail:"+arg)],back];
  try{
   if(k==="dwait"){await manage({op:"driver_unsent",ref:arg});return say("⏳ Queda pendiente de enviar al chofer · "+arg,more)}
   if(!/^[0-9a-f]{8}$/.test(extra||"")||!await manage({op:"driver_sent",ref:arg,value:extra}))return say("Ese texto ya no es el último. Genera el actual y envíaselo al chofer.",[[driverButton(arg)],back]);
   return say("✅ Marcado como enviado al chofer · "+arg,more);
  }catch{return say("No se pudo guardar. Vuelve a pulsar el botón.",more)}
 }
 if(["drv","spot"].includes(k)&&/^BED-[A-F0-9]{12}$/.test(arg)){
  try{
   if(k==="spot"){
    if(!Object.hasOwn(spotName,extra||""))return say("Opción no válida.");
    await manage({op:"spot",ref:arg,value:extra});
    const p=await db("pickup",{p:{ref:arg}});
    return p.time?pickupSaved(arg):say("📍 "+spotName[extra]+" · "+arg+"\nFalta la hora de recogida.",[[cb("🕐 Poner hora","time:"+arg)],back]);
   }
   const x=await db("driver",{p:{ref:arg}});
   if(!x)return say("No encontré la reserva "+arg+".");
   // Sin la confirmación del propietario solo se enseña qué hay y qué falta.
   if(extra!=="ok"||!x.ready){const m=driverCheck(x);return say(m.text,m.keys)}
   const sent=await tg("sendMessage",{chat_id:chat,...driverMessage(x)});
   if(sent.ok)await manage({op:"driver",ref:arg});
   return sent;
  }catch{return say("No se pudo completar. Vuelve a pulsar el botón.",[[cb("Ver reserva","detail:"+arg)],back])}
 }
 if(k==="hm"&&/^BED-[A-F0-9]{12}$/.test(arg)){
  try{
   const x=await db("pickup",{p:{ref:arg}});
   if(!x?.time||!x.email)return say("Falta la hora o el correo de "+arg+".");
   const sent=await mail("emails",pickupMail(x,sender),"pickup-"+arg+"-"+x.date+"-"+(x.old||"")+"-"+x.time+"-"+[...((x.spot||"")+(x.place||""))].reduce((h,s)=>(h*31+s.codePointAt(0))>>>0,7));
   return say(sent.ok&&sent.data.id?"✉️ Hora enviada por correo a "+x.customer+" · "+arg:"No se pudo enviar el correo. Vuelve a pulsar el botón.");
  }catch{return say("No se pudo enviar el correo. Vuelve a pulsar el botón.")}
 }
 if(k==="py"&&/^[0-9a-f-]{36}$/.test(arg)&&["ok","no"].includes(extra)){
  try{
   const x=await db("payer",{p:{id:arg,choice:extra}});
   if(!x)return say("Ese pago ya no existe.");
   // La foto del documento se borra en cuanto hay una decisión.
   if(x.photo_msg)await tg("deleteMessage",{chat_id:chat,message_id:x.photo_msg});
   if(x.paid)return say("Ese pago ya se cobró · "+x.reference);
   if(!x.fresh)return say((x.expired?"El plazo ya había vencido y el pago no se cobró":x.decision==="ok"?"Ya lo habías aprobado":"Ya lo habías rechazado")+" · "+x.reference);
   const no=x.decision==="no"?refusedWhatsapp(x):null,told=(x.email?"\nLe avisamos por correo.":"\nNo dejó correo.")+(no?" También puedes avisarle por WhatsApp:":""),tell=[...(no?[[{text:"💬 Avisarle por WhatsApp",url:no}]]:[]),back];
   if(x.held){
    const key=env("SUPABASE_SERVICE_ROLE_KEY");
    const now=await fetch(root+"/functions/v1/paypal-live",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({action:"status",link:x.link}),signal:AbortSignal.timeout(38000)}).then(r=>r.json()).catch(()=>null);
    if(x.decision==="ok")return say(now?.received?"✅ Aprobado y cobrado: "+money(now.received)+" · "+x.reference:"✅ Aprobado · "+x.reference+"\nPayPal todavía está procesando el cobro. Te aviso cuando termine.");
    return say("❌ Rechazado · "+x.reference+"\n"+(now?.hold?.state==="released"?"Se soltó el dinero; no se cobró nada.":"No se cobrará. Estoy soltando el dinero en PayPal.")+" No lo lleves a la excursión: la reserva sigue sin pagar. Cancélala en el panel."+told,tell);
   }
   if(x.decision==="no")return say("❌ Rechazado · "+x.reference+"\nNo se cobró nada. No lo lleves a la excursión sin un pago aprobado."+told,tell);
   const url=payerWhatsapp({...x,kind:"payer_ok"});
   return say("✅ Aprobado: "+x.payer+" · "+x.reference+"\nTodavía no se ha cobrado: el cliente tiene que completar el pago en su enlace."+(x.email?"\nSe lo avisamos por correo.":""),[...(url?[[{text:"💬 Avisarle por WhatsApp",url}]]:[]),back]);
  }catch{return say("No se pudo guardar tu respuesta. Vuelve a pulsar el botón.")}
 }
 if(k==="checkin"){
  try{const x=await db("checkin",{p:{op:"today"}});for(const m of checkinStatus(x.day,x.rows))await say(m.text,m.reply_markup);return}
  catch{return say("No se pudo consultar la verificación. Pulsa Actualizar en unos minutos.",[[cb("↻ Actualizar","checkin")],back])}
 }
 if(command==="/prueba"||k==="proof"){
  const ref=(k==="proof"?arg:(m.text||"").trim().split(/\s+/)[1]||"").toUpperCase().replace(/^REC-([A-F0-9]{12})(-[12])?$/,"BED-$1");
  if(!/^BED-[A-F0-9]{12}$/.test(ref))return say("Escribe /prueba y el código de la reserva o el número del recibo. Ejemplo: /prueba BED-0123456789AB");
  try{
   const x=await db("checkin",{p:{op:"proof",ref}});
   // Sin protección: el propietario necesita copiar la prueba para PayPal.
   if(x)await sendPdf(token,chat,x);
   return x?tg("sendMessage",{chat_id:chat,text:proof(x).slice(0,4000),link_preview_options:{is_disabled:true},reply_markup:{inline_keyboard:[back]}}):say("No existe la reserva "+ref+".");
  }catch{return say("No se pudo leer la prueba de "+ref+". Vuelve a intentarlo.")}
 }
 if(k==="found")return foundReport(arg);
 if(k==="funnel")return unfinished();
 if(k==="traffic"||k==="v"||k==="cc_cf")return liveVisits(k==="v"&&Object.hasOwn(periods,arg)?arg:"1");
 if(k.startsWith("social")||stActions.has(k))return socialAction(k,arg,extra);
 if(k==="control"||["cc_sales","cc_web","cc_seo","cc_social","cc_ai","cc_system"].includes(k)){
  const web=k==="cc_web";
  const days=[1,7,30,90,365].includes(Number(arg))?Number(arg):web?1:30;
  const mode=k;
  const nav=web?[
   [cb("Hoy","cc_web:1"),cb("7 días","cc_web:7"),cb("30 días","cc_web:30"),cb("90 días","cc_web:90")],
   [cb("↻ Actualizar",mode+":"+days),cb("Visitas en vivo","traffic")],
   [cb("Control general","control:"+days),cb("‹ Menú","menu")],
   [{text:"Abrir estadísticas en el panel",url:panel+"#control"}]
  ]:[[cb("Hoy",mode+":1"),cb("7 días",mode+":7"),cb("30 días",mode+":30"),cb("365 días",mode+":365")],
   [cb("Comercial","cc_sales:"+days),cb("Tráfico","cc_web:"+days),cb("SEO","cc_seo:"+days)],
   [cb("Redes","cc_social:"+days),cb("IA","cc_ai:"+days),cb("Sistema","cc_system:"+days)],
   [{text:"Abrir centro de control",url:panel+"#control"}],[cb("‹ Menú","menu")]];
  try{
   const key=env("SUPABASE_SERVICE_ROLE_KEY");
   const r=await fetch(root+"/rest/v1/rpc/beditour_control_bot",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({p_days:days}),signal:AbortSignal.timeout(9000)});
   if(!r.ok)throw Error("control_rpc");
   const d=await r.json(),a=d.commercial?.current||{},w=d.web?.current||{},seo=d.seo||{},i=seo.index||{},s=d.social||{},ai=d.ai||{},f=d.infrastructure||{},g=seo.google?.totals||{};
   const n=v=>v==null?"N/D":Number(v).toLocaleString("es-DO");const usd=v=>v==null?"N/D":money(v);
   const status=v=>({ok:"Correcto",partial:"Parcial",error:"Error",succeeded:"Correcto",failed:"Falló",autonomous:"Autónomo",semi:"Supervisado",evaluation:"Manual / evaluación",connected:"Conectado",assisted:"Asistido",missing:"Pendiente de conexión"})[v]||v||"N/D";
   if(web)return say(visitReport(d,days),nav);
   const lines=({
    cc_sales:["Reservas: "+n(a.reservations)+" · Confirmadas: "+n(a.confirmed)+" · Completadas: "+n(a.completed),"Pendientes: "+n(a.pending)+" · Canceladas: "+n(a.cancelled),"Clientes por correo distinto: "+n(a.clients),"Valor reservado: "+usd(a.booked_value),"Cobros registrados: "+usd(a.recorded_received),"Saldo no canceladas: "+usd(a.outstanding),"Capturas PayPal en periodo: "+usd(d.commercial?.paypal_captured_period),"Comisiones y neto: no registrados",...(d.commercial?.tours||[]).slice(0,8).map(x=>x.excursion+": "+n(x.confirmed)+" confirmadas/completadas")],
    cc_seo:["Indexación confirmada: "+n(i.indexed)+" / "+n(i.inspected),"Sin confirmación: "+n(i.pending)+" · "+(i.day||"sin fecha"),"Sitemap: "+n(seo.sitemap_urls)+" · Artículos: "+n(seo.articles),"Impresiones Google: "+n(g.impressions)+" · Clics: "+n(g.clicks),"CTR: "+(g.ctr==null?"N/D":n(100*g.ctr)+" %")+" · Posición: "+n(g.position),"Oportunidades: "+n(seo.opportunities)+" · Incidencias: "+n(seo.issues)],
    cc_social:["Modo: "+status(s.config?.mode)+" · Autorización: "+(s.config?.authorized===true?"Sí":s.config?.authorized===false?"No":"N/D"),"Pendientes: "+n(s.pending)+" · Publicadas: "+n(s.published)+" · Generadas: "+n(s.created),...(s.platforms||[]).map(x=>x.platform+" · "+status(x.status)+" · Seguidores: "+n(x.followers)),"Reservas atribuidas a post: "+n(s.attributed_bookings),"Último ciclo: "+status(s.last_run?.state)+" · "+time(s.last_run?.finished)],
    cc_ai:["Crecimiento: "+(ai.enabled?"Activo":"Pausado o sin dato"),"Ciclos: "+n(ai.runs)+" · Errores/parciales: "+n(ai.errors),"Tareas abiertas: "+n(ai.tasks_open)+" · Resueltas: "+n(ai.tasks_resolved),"Consultas: "+n(ai.calls),"Último ciclo: "+status(ai.last_run?.state)+" · "+time(ai.last_run?.finished),"Decisión: "+(ai.decision||"N/D")],
    cc_system:["Supabase: consulta respondida","Base: "+n(f.database_bytes==null?null:Math.round(f.database_bytes/1e6))+" MB","Funciones activas (inventario): "+n(f.edge_active),...(f.cron||[]).map(x=>x.jobname+" · "+status(x.last_status)+" · "+time(x.last_start)),...(f.notification||[]).map(x=>x.channel+" · "+n(x.accepted)+" aceptados / "+n(x.failed_review)+" fallos o revisión"),"Correo (intentos UTC): "+n(f.notification_config?.daily)+"/100 día · "+n(f.notification_config?.monthly)+"/3000 mes"]
   })[k]||["Reservas: "+n(a.reservations)+" · Confirmadas: "+n(a.confirmed),"Valor reservado: "+usd(a.booked_value)+" · Cobros registrados: "+usd(a.recorded_received),"Sesiones propias: "+n(w.sessions)+" · Indexadas: "+n(i.indexed)+"/"+n(i.inspected),"Social: "+status(s.config?.mode)+" · Pendientes "+n(s.pending),"Crecimiento: "+status(ai.last_run?.state)+" · Social "+status(s.last_run?.state),"Cron activos: "+n((f.cron||[]).filter(x=>x.active).length)+" / "+n((f.cron||[]).length)];
   return say("BEDITOURS CONTROL CENTER · "+days+" días\n"+(d.period?.from||"")+" a "+(d.period?.to||"")+" (RD)\n"+lines.join("\n")+"\nN/D = sin datos. Valor reservado no equivale a ingreso cobrado; registros pueden incluir pruebas históricas.",nav);
  }catch{return say("No se pudo consultar el centro de control. Abre el panel privado.",nav)}
 }
 if(k==="devcore"||["dc_tasks","dc_tests","dc_issues","dc_history"].includes(k)){
  const navigation=[[cb("Tareas","dc_tasks"),cb("Pruebas","dc_tests")],[cb("Errores y bloqueos","dc_issues"),cb("Avances","dc_history")],[{text:"Abrir DEV CORE",url:panel+"#devcore"}],[cb("‹ DEV CORE","devcore"),cb("‹ Menú","menu")]];
  try{
   const key=env("SUPABASE_SERVICE_ROLE_KEY");
   // Antes de responder se comprueba GitHub; si no contesta a tiempo, vale la última copia.
   await fetch(root+"/functions/v1/devcore-sync",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key},signal:AbortSignal.timeout(9000)}).then(r=>r.body?.cancel()).catch(()=>{});
   const r=await fetch(root+"/rest/v1/rpc/beditour_devcore_bot",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:"{}",signal:AbortSignal.timeout(6500)});
   if(!r.ok)throw Error("devcore_rpc");
   const d=await r.json();if(!d.available)return say("DEV CORE · Aún no hay copia sincronizada.",navigation);
   const tasks=d.tasks||[],n=tasks.filter(t=>t.estado==="Verificada").length,total=tasks.filter(t=>t.estado!=="Cancelada").length;
   const rows=k==="dc_tasks"?tasks.map(t=>t.id+" · "+t.estado+" · "+t.descripcion):k==="dc_tests"?(d.tests||[]).map(t=>t.id+" · "+t.resultado+" · "+t.detalle):k==="dc_issues"?[...(d.blockers||[]),...(d.issues||[]).map(t=>t.id+" · "+t.estado+" · "+t.descripcion)]:k==="dc_history"?(d.history||[]).map(t=>t.fecha+" · "+t.resumen):[
    "Estado: "+d.state,"Verificadas: "+n+"/"+total,"Activa: "+(d.active?.descripcion||"Ninguna"),"Siguiente: "+(d.next?.siguiente_accion||"Sin tarea resoluble"),"Último avance: "+(d.last_completed||"Sin registro"),"Commit: "+d.commit,"Memoria: "+time(d.updated_at),"Sincronizada: "+time(d.synced_at),"Despliegue: "+(d.deployment||"Sin verificar")];
   return say("BEDITOURS DEV CORE — consulta\n"+(rows.join("\n")||"Sin registros.")+"\nEl bot solo consulta; no ejecuta desarrollo.",navigation);
  }catch{return say("No se pudo consultar DEV CORE. Revisa la sincronización en el panel.",navigation)}
 }
 if(k==="menu")return say("BEDITOURS · Operaciones\nRepública Dominicana · elige una consulta",menu);
 if(k==="jk"&&/^BED-[A-F0-9]{12}$/.test(arg)&&["ask","askno","yes","no"].includes(extra)){
  try{const m=await jetAction(arg,extra,p=>db("jetski",{p}));return say(m.text,m.keys)}
  catch{return say("No se pudo guardar. Vuelve a pulsar el botón.",[[cb("Ver reserva","detail:"+arg)],back])}
 }
 if(k==="owe"&&/^BED-[A-F0-9]{12}$/.test(arg)){
  const see=[cb("Ver reserva","detail:"+arg),cb("‹ Menú","menu")];
  try{
   const [x,info,boat]=await Promise.all([db("driver",{p:{ref:arg}}),db("pickup",{p:{ref:arg}}),db("private",{p:{op:"read",ref:arg}})]);
   if(!x)return say("No encontré esa reserva.");
   if(x.cancelled)return say("Esta reserva está cancelada: no hay nada que cobrar.\n"+arg,[see]);
   const m=owedReply(x,info,boat);return say(m.text,m.keys);
  }catch{return say("No se pudo preparar el mensaje. Vuelve a pulsar el botón.",[see])}
 }
 if(["cash","cashok"].includes(k)&&/^BED-[A-F0-9]{12}$/.test(arg)){
  const see=[cb("Ver reserva","detail:"+arg),cb("‹ Menú","menu")];
  try{
   const go=k==="cashok"&&/^\d{1,7}$/.test(extra||""),x=await db("cash",{p:go?{op:"confirm",ref:arg,amount:Number(extra)}:{op:"read",ref:arg}});
   if(!x)return say("No encontré esa reserva.");
   if(x.done)return say("✅ Cobro registrado: "+money(x.total)+" · "+x.customer+"\n"+arg+(x.email?"\nEl recibo va en camino a su correo.":""),[see]);
   if(x.state!=="due")return say(cashBlocked(x.state)+"\n"+arg,[see]);
   return say(cashQuestion(x),[[cb("✅ Sí, recibí "+money(x.total),"cashok:"+arg+":"+x.total)],[cb("Todavía no","detail:"+arg)]]);
  }catch{return say("No se pudo registrar el cobro. Abre la reserva y vuelve a intentarlo.",[see])}
 }
 if(["contact","time","meeting","room","detail"].includes(k)&&/^BED-[A-F0-9]{12}$/.test(arg)){
  if(k==="contact"){await manage({op:"contact",ref:arg});return say("✅ Contacto registrado · "+arg)}
  if(k==="detail"){
   const [data,due,p]=await Promise.all([manage({op:"record",ref:arg}),db("cash",{p:{op:"read",ref:arg}}).catch(()=>null),db("pickup",{p:{ref:arg}}).catch(()=>null)]),c=data.contact,back=await db("refund",{p:{op:"card",ref:arg}}).catch(()=>null);
   return say(["🔖 "+arg,...(p?["👤 "+p.customer+"\n🏝️ "+p.tour+"\n📅 "+date(p.date)]:[]),...(back?.state?[refundLine(back)]:[]),"📍 RECOGIDA\nHora: "+(c?.pickup_time?clock(c.pickup_time):"pendiente")+"\nHotel: "+(p?.place||"sin indicar")+"\nLugar: "+([spotName[c?.pickup_spot],c?.meeting].filter(Boolean).join(" · ")||"sin indicar")+"\nHabitación: "+(p?.room||"sin indicar"),"💬 Le escribiste: "+(c?.contacted?time(c.contacted):"todavía no"),...(due?.state==="jetski"?["🌊 Falta confirmar la disponibilidad"]:[]),...(due?.state==="due"?["💵 Falta cobrar: "+money(due.total)]:due?.state==="paid"?["✅ Pagada"]:[])].join("\n\n"),[...(due?.state==="jetski"?jetButtons(arg):[]),...(due?.state==="due"?[[cashButton(due)]]:[]),...(due&&due.state!=="cancelled"?[[owedButton(arg)]]:[]),...(c?.pickup_time?[[driverButton(arg)]]:[]),...spotButtons(arg,c?.pickup_spot,c?.meeting),[roomButton(arg,p?.room)],[{text:"Ver reserva completa",url:panel+"?reserva="+arg}],[cb("Contactado","contact:"+arg),cb(c?.pickup_time?"Cambiar hora":"Poner hora","time:"+arg)],[cb("🧾 Prueba de servicio","proof:"+arg)],back]);
  }
  if(k==="time"){
   const x=await db("dolphin",{p:{op:"details",ref:arg}}).catch(()=>null),d=x?.details,slot=d&&(d.final||d.offer||d.requested);
   if(slot&&!d.route.pending&&d.route.own)return say("🐬 "+arg+" · Va al parque por su cuenta: no hay recogida. Llega al parque a las "+clock(d.route.slots[slot][0])+". Para cambiar la hora, propón otro turno.");
   if(slot&&!d.route.pending)return say("🐬 "+arg+" · La recogida de delfines ya es exacta: "+clock(d.route.slots[slot][0])+". Para cambiarla, propón otro turno.");
  }
  if(k==="meeting"&&(await db("pickup",{p:{ref:arg}}).catch(()=>null))?.dolphin)return say("🐬 "+arg+" · En delfines el punto de encuentro lo fija la hoja de Dolphin Explorer.");
  const now=k==="time"?(await db("pickup",{p:{ref:arg}}).catch(()=>null))?.time:null;
  const r=await say(arg+" · "+(now?"Hora actual: "+clock(now)+". ":"")+(k==="room"?"Responde a este mensaje con el número de habitación. Ejemplo: 1204":k==="time"?"Responde a este mensaje con la hora exacta de recogida. Ejemplo: 6:45 AM":"Responde a este mensaje con el punto de encuentro exacto: escribe la dirección y una referencia, pega un enlace de Google Maps o comparte la ubicación desde Telegram. Máximo 200 caracteres."),{force_reply:true});
  if(r.data.result?.message_id)await bot({op:"prompt",id:r.data.result.message_id,key:k,ref:arg});
  return;
 }
 if(!Object.hasOwn(labels,k))return;
 if(k==="stats")return say(stats(await manage({op:"stats"})));
 if(["day","week","month","balance"].includes(k)){
  const s=await bot({op:"sales",key:k});
  return say(labels[k]+" · por fecha de registro, sin canceladas\nReservas: "+s.n+"\nVentas confirmadas: "+money(s.total)+"\nRecibido: "+money(s.paid)+"\nSaldo de solicitudes y reservas: "+money(s.balance));
 }
 if(["seo","guides","errors"].includes(k)){
  const a=await bot({op:"ai"});
  return say(({seo:"BEDITOURS AI 2.0 · "+(a.active?"activo":"pausado")+"\nÚltimo ciclo: "+(a.run?.[0]||"—")+" · "+time(a.run?.[1])+"\nPáginas en sitemap: "+(a.pages??"—")+"\n"+stats(await manage({op:"stats"})),
   guides:"Guías enlazadas en la web · "+a.guides.length+"\n"+a.guides.map(x=>"https://beditours.com"+x).join("\n"),
   errors:"Errores de ciclos en 24 h: "+a.errors+"\nTareas abiertas recientes\n"+(a.alerts||[]).join("\n")+"\n"+stats(await manage({op:"stats"}))})[k]);
 }
 const offset=/^\d{1,6}$/.test(arg)?Number(arg):0;
 const rows=await bot({op:"list",key:k,offset});
 const keys=rows.slice(0,6).map(r=>[cb(date(r.excursion_date)+" · "+r.customer_name.slice(0,32)+" · "+r.reference,"detail:"+r.reference)]);
 const nav=[];if(offset>0)nav.push(cb("Anterior",k+":"+Math.max(0,offset-6)));if(rows.length>6)nav.push(cb("Siguiente",k+":"+(offset+6)));if(nav.length)keys.push(nav);
 const lines=rows.slice(0,6).map(r=>"👤 "+r.customer_name+"\n🏝️ "+r.excursion+" · "+date(r.excursion_date)+"\n🕐 "+(r.pickup_time?clock(r.pickup_time):"sin hora")+" · 💵 saldo "+money(r.balance)+"\n🔖 "+r.reference);
 return say(labels[k]+"\n"+"\n"+(lines.join("\n\n")||"Sin resultados."),[...keys,back]);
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
