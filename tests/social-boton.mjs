// Botón de Facebook, texto de Instagram e historia lista. Todo simulado: no llama a Meta ni a Telegram.
import assert from "node:assert/strict";
const env={SUPABASE_URL:"https://project.invalid",SUPABASE_SERVICE_ROLE_KEY:"qa",META_PAGE_ACCESS_TOKEN:"qa",META_PAGE_ID:"182920031572904",META_INSTAGRAM_ID:"17841463630698587",TELEGRAM_BOT_TOKEN:"12345678:"+"a".repeat(35),TELEGRAM_CHAT_ID:"123456"};
let handler,queue=[],writes=[],saves=[],tg=[],reject=null,storage=true;
globalThis.Deno={env:{get:k=>env[k]},serve:f=>handler=f};
globalThis.fetch=async(url,o={})=>{const u=String(url),b=typeof o.body==="string"&&o.body.startsWith("{")?JSON.parse(o.body):o.body;
 if(u.endsWith("/beditour_social_worker"))return Response.json(b.p_action==="claim"?{probe:false,planned:0,mode:"autonomous"}:{ok:true});
 if(u.endsWith("/beditour_social_delivery")){if(b.p_action==="take")return Response.json(queue.shift()||null);if(b.p_action==="save")saves.push(b.p_result);return Response.json(true)}
 if(u.includes("/object/sign/beditours-originals/")&&o.method==="POST")return Response.json({signedURL:"/object/sign/beditours-originals/x?token=1"});
 if(u.includes("/storage/v1/"))return storage?new Response(new Uint8Array(10)):new Response("",{status:500});
 if(u.includes("api.telegram.org")){tg.push([u,o.body]);return Response.json({ok:true})}
 if(u.includes("graph.facebook.com")){if(o.method==="POST"){const p=Object.fromEntries(o.body);writes.push([u.split("/").pop(),p]);if(reject&&p.call_to_action)return Response.json({error:{code:reject[1]}},{status:reject[0]});return Response.json({id:"182920031572904_12345"})}
  const id=new URL(u).pathname.split("/").pop();return Response.json({id,status_code:"FINISHED"})}
 if(u.includes("/rpc/"))return Response.json(null);
 if(u.endsWith("cola.json"))return new Response("",{status:404});
 throw Error("Llamada inesperada: "+u)};
await import("../supabase/functions/social-cycle/index.ts");
const run=async d=>{writes=[];saves=[];tg=[];queue=[d];assert.equal((await handler(new Request("https://x.invalid",{method:"POST",body:JSON.stringify({ticket:"1decd6fb-4a18-4c74-8263-3bafbafcb5ef"})}))).status,204)};
const id="1173e9e7-a9c7-4251-97b2-284dbe0f4e53",path="1173e9e7-a9c7-4251-97b2-284dbe0f4e53",url="https://beditours.com/samana?utm_source=facebook&utm_medium=organic_social&utm_campaign=beditours_social&bt_post="+id;
const fb={id,platform:"facebook",route:"/samana",path:path+".jpg",mime:"image/jpeg",origin:"edited_photo",caption:"Samaná\n#Beditours\n"+url};
await run(fb);assert.equal(writes[0][0],"feed");assert.equal(writes[0][1].link,url);assert.deepEqual(JSON.parse(writes[0][1].call_to_action),{type:"BOOK_TRAVEL",value:{link:url}});assert.equal(writes[0][1].message,"Samaná\n#Beditours");assert.equal(saves.at(-1).state,"published");assert.equal(tg.length,0);
await run({...fb,mime:"video/mp4",path:path+".mp4",origin:"generated_reel"});assert.equal(writes[0][0],"videos");assert.ok(writes[0][1].call_to_action.includes("/samana"));assert.ok(writes[0][1].description.includes(url));
await run({...fb,origin:"owner"});assert.equal(writes[0][0],"photos");assert.equal(writes.length,1);
await run({...fb,path:null,mime:null,origin:null,caption:"Aviso sin enlace"});assert.equal(writes[0][0],"feed");assert.ok(!writes[0][1].call_to_action);
reject=[400,100];await run(fb);assert.deepEqual(writes.map(w=>w[0]),["feed","photos"]);assert.equal(saves.at(-1).state,"published");
reject=[500,1];await run(fb);assert.deepEqual(writes.map(w=>w[0]),["feed"],"un fallo dudoso no se repite");assert.equal(saves.at(-1).state,"review");reject=null;
const ig={...fb,platform:"instagram",caption:"Hola\nReserva en Beditours.com o escríbenos",container_id:null};
await run(ig);assert.match(writes[0][1].caption,/Beditours\.com \(enlace en el perfil\) o/);assert.equal(tg.length,0);
await run({...ig,caption:"Book at Beditours.com (link in bio) or"});assert.equal(writes[0][1].caption,"Book at Beditours.com (link in bio) or");
await run({...ig,container_id:"1234567"});assert.equal(saves.at(-1).state,"published");assert.equal(tg.length,1);const key=JSON.parse(tg[0][1].get("reply_markup")).inline_keyboard[0][0];assert.equal(key.copy_text.text,url.replace("facebook","instagram"));assert.ok(key.copy_text.text.length<=256&&tg[0][1].get("caption").includes(key.copy_text.text));
storage=false;await run({...ig,container_id:"1234567"});assert.equal(saves.at(-1).state,"published","si Telegram o el archivo fallan, la publicación sigue contada");assert.equal(tg.length,0);
console.log("Botón de Facebook, perfil de Instagram e historia lista correctos");
