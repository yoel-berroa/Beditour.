import assert from "node:assert/strict";
import {createHash} from "node:crypto";
let handler,seq=100,mode="evaluation",authorized=false,used=false;
const events=[],mediaId="11111111-1111-4111-8111-111111111111",draftId="22222222-2222-4222-8222-222222222222",intent="33333333-3333-4333-8333-333333333333";
const env={TELEGRAM_BOT_TOKEN:"123456:ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijk",TELEGRAM_CHAT_ID:"123456789",SUPABASE_URL:"https://project.invalid",SUPABASE_SERVICE_ROLE_KEY:"QA-only"};
const media={id:mediaId,filename:"playa.jpg",mime:"image/jpeg",state:"ready",rights:false,automatic:false,bytes:100,tour:"General",description:""};
const draft={id:draftId,platform:"facebook",tour:"General",language:"es",state:"pending",caption:"Prueba privada",target_at:"2027-01-01T20:00:00Z",media_id:mediaId};
const seen=new Set();let pendingPurpose=null,replyId=null;
globalThis.Deno={env:{get:k=>env[k]},serve:fn=>handler=fn};
globalThis.fetch=async(u,o={})=>{
 const url=String(u),b=JSON.parse(o.body||"{}");events.push([url.replace(env.TELEGRAM_BOT_TOKEN,"REDACTED"),b]);
 if(url.endsWith("/rpc/bt_notify_bot")){
  if(b.p.op==="update"){if(seen.has(b.p.id))return Response.json(false);seen.add(b.p.id);return Response.json(true)}
  return Response.json(null);
 }
 if(url.endsWith("/rpc/beditour_social_creative_bot")){
  if(b.p_cmd.action==="request"){assert.equal(b.p_cmd.topic,"saona");assert.equal(b.p_cmd.language,"es");return Response.json({ok:true,drafts:3})}
  return Response.json({config:{enabled:true,graphic_verified:true,reel_verified:true},topics:[{code:"saona",title:"Saona y Catalina"}],generated:2,research:[],post_metrics:0});
 }
 if(url.endsWith("/rpc/beditour_social_bot")){
   if(b.p_cmd.action==="approve"){draft.state="approved";return Response.json({ok:true})}
   return Response.json({config:{mode,paused:false,authorized,fb:true,ig:true,tt:false},connections:[],media:[media],drafts:[draft],failures:[{key:"x",title:"Video de prueba",networks:["Facebook"],target:"2026-12-26T20:00:00Z",reason:"El espacio estaba lleno.",ids:[draftId]}],bytes:100,attribution:{social_sessions:0,social_bookings:0},runs:[]});
 }
 if(url.endsWith("/rpc/beditour_social_telegram")||url.endsWith("/rpc/beditour_social_set_config")){
  const p=b.p_cmd;
  if(p.action==="mode"){mode=p.mode;authorized=false;return Response.json({ok:true,config:{mode,authorized,paused:false}})}
  if(p.action==="prepare"){pendingPurpose=p.purpose;used=false;return Response.json({ok:true,id:intent})}
  if(p.action==="confirm"){
   if(used)return Response.json({message:"Confirmación vencida o utilizada"},{status:400});used=true;
   if(pendingPurpose==="authorize")authorized=true;
   if(pendingPurpose==="rights"){media.rights=true;media.automatic=true}
   return Response.json({ok:true,purpose:pendingPurpose});
  }
  if(p.action==="disarm"){authorized=false;return Response.json({ok:true})}
  if(p.action==="bind_prompt"){replyId=p.message_id;return Response.json({ok:true})}
  if(p.action==="consume_prompt"){
   if(p.message_id!==replyId)return Response.json({handled:false});
   draft.caption=p.value;return Response.json({ok:true,handled:true,purpose:"caption",id:draftId});
  }
  return Response.json({ok:true});
 }
 if(url.endsWith("/answerCallbackQuery"))return Response.json({ok:true});
 if(url.endsWith("/deleteMessage"))return Response.json({ok:true,result:true});
 if(url.endsWith("/sendMessage"))return Response.json({ok:true,result:{message_id:seq++}});
 throw Error("Unexpected "+url);
};
await import("../.github/beditours-notifications/operations.ts");
const secret=createHash("sha256").update("beditours-webhook-v1:"+env.TELEGRAM_BOT_TOKEN+":"+env.SUPABASE_SERVICE_ROLE_KEY).digest("hex");
let upd=1;
const req=(body,auth=secret)=>new Request("https://project.invalid/functions/v1/beditours-operations",{method:"POST",headers:{"X-Telegram-Bot-Api-Secret-Token":auth},body:JSON.stringify({update_id:upd++,...body})});
const msg=(text,id=123456789,reply=null)=>req({message:{chat:{type:"private",id},from:{id,is_bot:false},text,...(reply?{reply_to_message:{message_id:reply,from:{is_bot:true}}}:{})}});
const cb=(data,id=123456789)=>req({callback_query:{id:"cb",data,from:{id,is_bot:false},message:{chat:{type:"private",id},from:{is_bot:true}}}});
const lastText=()=>events.filter(([u])=>u.endsWith("/sendMessage")).at(-1)?.[1].text;
const press=async(data)=>assert.equal((await handler(cb(data))).status,204);
assert.equal((await handler(cb("stconfirm:"+intent,999999999))).status,204);assert.equal(events.length,0);
await handler(msg("/social"));assert.ok(lastText().includes("Publicación automática no autorizada"));assert.ok(lastText().includes("⚠️ No salió: Video de prueba")&&lastText().includes("Motivo: El espacio estaba lleno."));
await press("stdraft:"+draftId);assert.ok(lastText().includes("⚠️ No salió. Motivo: El espacio estaba lleno."));
media.mime="video/mp4";await press("stexclude:"+media.id);assert.ok(lastText().includes("¿Qué estaba mal?"));assert.equal(events.filter(([u,b])=>b?.p_cmd?.action==="bind_prompt").at(-1)[1].p_cmd.purpose,"leccion");
await press("stcreative");assert.ok(lastText().includes("Generación activa"));
await press("stcreatetopic:saona");assert.ok(lastText().includes("Selecciona el idioma"));
await press("stcreate:saona:es");assert.ok(lastText().includes("3 borradores guardados"));
await press("stmedia:0");assert.ok(lastText().includes("MEDIA CENTER"));
await press("strights:"+mediaId+":a");assert.equal(media.rights,false);assert.ok(lastText().includes("CONFIRMAR DERECHOS"));
await press("stconfirm:"+intent);assert.equal(media.rights,true);assert.equal(media.automatic,true);
await press("stconfirm:"+intent);assert.ok(lastText().includes("vencida"));
await press("stmode:semi");assert.equal(mode,"semi");assert.equal(authorized,false);assert.ok(lastText().includes("Modo guardado: Semiautónomo"));
await press("starm");assert.equal(authorized,false);assert.ok(lastText().includes("CONFIRMAR PUBLICACIÓN PÚBLICA"));
await press("stconfirm:"+intent);assert.equal(authorized,true);
await press("stdisarm");assert.equal(authorized,false);
await press("stcaption:"+draftId);assert.ok(replyId);
await handler(msg("Texto actualizado",123456789,replyId));assert.equal(draft.caption,"Texto actualizado");
await press("sapprove:"+draftId);assert.equal(draft.state,"approved");
const antes=events.length;await press("stdone:77");
assert.ok(events.slice(antes).some(([url,b])=>url.endsWith("/deleteMessage")&&b.message_id===77),"«Ya la publiqué» borra la historia y su texto");
assert.ok(events.every(([url,b])=>!url.includes("graph.facebook.com")));
for(const [,b] of events)for(const row of b.reply_markup?.inline_keyboard||[])for(const x of row)if(x.callback_data)assert.ok(Buffer.byteLength(x.callback_data)<=64);
console.log("Telegram: biblioteca, confirmación de derechos, doble autorización, replay rechazado, revocación, edición, aprobación y callbacks <=64 bytes verificados con mocks.");
