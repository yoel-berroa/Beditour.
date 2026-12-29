// Video animado: se recoge una vez, se comprueba la huella, se envía por Telegram con botón y no publica nada por sí solo.
import assert from "node:assert/strict";
const bytes=new Uint8Array(200000).fill(7),sha=[...new Uint8Array(await crypto.subtle.digest("SHA-256",bytes))].map(b=>b.toString(16).padStart(2,"0")).join("");
const env={SUPABASE_URL:"https://project.invalid",SUPABASE_SERVICE_ROLE_KEY:"qa",TELEGRAM_BOT_TOKEN:"12345678:"+"a".repeat(35),TELEGRAM_CHAT_ID:"123456"};
let handler,manifest,isNew=true,stale=false,calls=[],finish,wa=null;
globalThis.Deno={env:{get:k=>env[k]},serve:f=>handler=f};
globalThis.fetch=async(url,o={})=>{const u=String(url),b=typeof o.body==="string"?JSON.parse(o.body):o.body;calls.push([u,b,o.method]);
 if(u.endsWith("cola.json"))return manifest?Response.json([{...manifest,id:"viejo-es",archivo:"viejo-es.mp4"},manifest]):new Response("",{status:404});
 if(u.endsWith(".mp4")&&u.includes("/releases/download/videos-animados/"))return new Response(bytes);
 if(u.endsWith("/beditour_social_worker")){if(b.p_action==="finish")finish=b.p_result;return Response.json(b.p_action==="claim"?{probe:false,planned:0,mode:"autonomous"}:{ok:true})}
 if(u.endsWith("/beditour_social_video"))return Response.json(b.p_action==="check"?{new:isNew&&!!b.p_data.id&&b.p_data.id!=="viejo-es",stale}:{ok:true,cuando:"el viernes 25/12 por la tarde"});
 if(u.endsWith("/beditour_social_whatsapp"))return Response.json(wa);
 if(u.includes("/storage/v1/"))return Response.json({ok:true});
 if(u.includes("api.telegram.org"))return Response.json({ok:true});
 if(u.includes("/rpc/"))return Response.json(null);
 throw Error("Llamada inesperada: "+u)};
await import("../supabase/functions/social-cycle/index.ts");
const run=async(solo=false)=>{calls=[];finish=null;assert.equal((await handler(new Request("https://x.invalid",{method:"POST",body:JSON.stringify({ticket:"1decd6fb-4a18-4c74-8263-3bafbafcb5ef",solo})}))).status,204);return calls};
const has=s=>calls.some(([u,b])=>u.includes(s)),reg=()=>calls.find(([u,b])=>u.endsWith("beditour_social_video")&&b.p_action==="register");
await run();assert.ok(!has("sendVideo")&&!reg(),"sin manifiesto no hace nada");
manifest={id:"samana-es-2026-12-23",archivo:"samana-es-2026-12-23.mp4",bytes:200000,sha256:sha,idioma:"es",tour:"Samaná",ruta:"/samana",titulo:"Samaná",caption:"Texto <b> & prueba\n#Beditours"};
await run();assert.equal(reg()[1].p_data.digest,sha);assert.equal(reg()[1].p_data.id,manifest.id);assert.equal(finish.creative.format,"animated");assert.ok(!has("graph.facebook.com")&&!has("api.telegram.org"),"al llegar no se envía: va el mismo día");
// Estado de WhatsApp: el video del día con botón y la descripción copiable; nada de Instagram ni TikTok a mano.
wa={id:"1173e9e7-a9c7-4251-97b2-284dbe0f4e53",path:"1173e9e7-a9c7-4251-97b2-284dbe0f4e53.mp4",clase:"video",pieza:"Video de las 7:30 p. m.",caption:manifest.caption,publicado:false};isNew=false;await run();
const tg=calls.find(([u])=>u.includes("sendVideo"))[1];assert.match(tg.get("caption"),/ESTADO DE WHATSAPP\nVideo de las 7:30 p\. m\./);const cb=JSON.parse(tg.get("reply_markup")).inline_keyboard[0][0].callback_data;assert.ok(cb.startsWith("stexclude:")&&cb.length<=64);
const copy=calls.filter(([u])=>u.includes("sendMessage")).map(x=>x[1]);assert.equal(copy.length,1);assert.ok(copy[0].text.endsWith("<code>Texto &lt;b&gt; &amp; prueba\n#Beditours</code>"));assert.equal(finish.whatsapp,"sent");assert.ok(calls.some(([u,b])=>u.endsWith("beditour_social_cleanup")&&b.p_action==="sent"));
wa={...wa,path:wa.path.replace("mp4","jpg"),clase:"historia1",pieza:"Historia de las 8:00 a. m.",publicado:true};await run(true);const doc=calls.find(([u])=>u.includes("sendDocument"))[1];assert.ok(!doc.get("reply_markup"));assert.ok(!has("cola.json"),"el turno a su hora no crea");wa=null;isNew=true;
isNew=false;await run();assert.ok(!has("sendVideo")&&!reg(),"no se repite");
isNew=true;manifest={...manifest,sha256:"0".repeat(64)};await run();assert.ok(!reg()&&!has("sendVideo")&&!has("/storage/"),"huella distinta: se descarta");
stale=true;isNew=false;await run();assert.ok(has("sendMessage"));
console.log("Video animado: recogida única, huella, botón y aviso correctos");
