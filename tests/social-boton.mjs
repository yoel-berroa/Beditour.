// Botón de Facebook y texto de Instagram. Todo simulado: no llama a Meta ni a Telegram.
import assert from "node:assert/strict";
const env={SUPABASE_URL:"https://project.invalid",SUPABASE_SERVICE_ROLE_KEY:"qa",META_PAGE_ACCESS_TOKEN:"qa",META_PAGE_ID:"182920031572904",META_INSTAGRAM_ID:"17841463630698587",TELEGRAM_BOT_TOKEN:"12345678:"+"a".repeat(35),TELEGRAM_CHAT_ID:"123456"};
let handler,queue=[],writes=[],saves=[],tg=[],reject=null,storage=true,estado="FINISHED";
globalThis.Deno={env:{get:k=>env[k]},serve:f=>handler=f};
globalThis.fetch=async(url,o={})=>{const u=String(url),b=typeof o.body==="string"&&o.body.startsWith("{")?JSON.parse(o.body):o.body;
 if(u.endsWith("/beditour_social_worker"))return Response.json(b.p_action==="claim"?{probe:false,planned:0,mode:"autonomous"}:{ok:true});
 if(u.endsWith("/beditour_social_delivery")){if(b.p_action==="take")return Response.json(queue.shift()||null);if(b.p_action==="save")saves.push(b.p_result);return Response.json(true)}
 if(u.includes("/storage/v1/")){if(storage===false)return new Response("",{status:500});if(typeof storage==="number"&&storage-->0)return new Response("",{status:503})}
 if(u.includes("/object/sign/beditours-originals/")&&o.method==="POST")return Response.json({signedURL:"/object/sign/beditours-originals/x?token=1"});
 if(u.includes("/storage/v1/"))return new Response(new Uint8Array(10));
 if(u.includes("api.telegram.org")){tg.push([u,o.body]);return Response.json({ok:true})}
 if(u.includes("graph.facebook.com")){if(o.method==="POST"){const p=Object.fromEntries(o.body);writes.push([u.split("/").pop(),p]);if(reject&&p.call_to_action)return Response.json({error:{code:reject[1]}},{status:reject[0]});return Response.json({id:/\/photos$|\/media$/.test(u)&&!p.caption?"12345678":"182920031572904_12345",post_id:"182920031572904_12345"})}
  const id=new URL(u).pathname.split("/").pop();return Response.json({id,status_code:estado})}
 if(u.includes("/rpc/"))return Response.json(null);
 if(u.endsWith("cola.json"))return new Response("",{status:404});
 throw Error("Llamada inesperada: "+u)};
await import("../supabase/functions/social-cycle/index.ts");
const run=async d=>{writes=[];saves=[];tg=[];queue=[d];assert.equal((await handler(new Request("https://x.invalid",{method:"POST",body:JSON.stringify({ticket:"1decd6fb-4a18-4c74-8263-3bafbafcb5ef"})}))).status,204)};
const id="1173e9e7-a9c7-4251-97b2-284dbe0f4e53",path="1173e9e7-a9c7-4251-97b2-284dbe0f4e53",url="https://beditours.com/samana?utm_source=facebook&utm_medium=organic_social&utm_campaign=beditours_social&bt_post="+id;
const fb={id,platform:"facebook",route:"/samana",path:path+".jpg",mime:"image/jpeg",origin:"edited_photo",caption:"Samaná\n#Beditours\n"+url};
await run(fb);assert.equal(writes[0][0],"feed");assert.equal(writes[0][1].link,url);assert.deepEqual(JSON.parse(writes[0][1].call_to_action),{type:"BOOK_TRAVEL",value:{link:url}});assert.equal(writes[0][1].message,"Samaná\n#Beditours");assert.equal(saves.at(-1).state,"published");assert.equal(tg.length,0);
await run({...fb,mime:"video/mp4",path:path+".mp4",origin:"generated_reel"});assert.equal(writes[0][0],"videos");assert.ok(!writes[0][1].call_to_action);assert.ok(writes[0][1].description.includes(url));
await run({...fb,origin:"owner"});assert.equal(writes[0][0],"photos");assert.equal(writes.length,1);
await run({...fb,path:null,mime:null,origin:null});assert.equal(writes[0][0],"feed");assert.equal(writes[0][1].link,url);assert.ok(writes[0][1].call_to_action);assert.ok(!writes[0][1].message.includes("https://"));
await run({...fb,path:null,mime:null,origin:null,caption:"Aviso sin enlace"});assert.equal(writes[0][0],"feed");assert.ok(!writes[0][1].call_to_action);
reject=[400,100];await run(fb);assert.deepEqual(writes.map(w=>w[0]),["feed","photos"]);assert.equal(saves.at(-1).state,"published");
reject=[500,1];await run(fb);assert.deepEqual(writes.map(w=>w[0]),["feed"],"un fallo dudoso no se repite");assert.equal(saves.at(-1).state,"review");reject=null;
const ig={...fb,platform:"instagram",caption:"Hola\nReserva en Beditours.com o escríbenos",container_id:null};
await run({...ig,caption:"Hola\n\nReserva en Beditours.com\n#Samana #Beditours"});assert.equal(writes[0][1].caption,"Hola\n\nReserva en Beditours.com\n\n👉 Para reservar, entra a nuestro perfil y toca el enlace de nuestra página.\n#Samana #Beditours");
await run({...ig,language:"en",caption:"Hi"});assert.equal(writes[0][1].caption,"Hi\n\n👉 To book, visit our profile and tap the link to our website.");
await run({...ig,caption:"a".repeat(2190)});assert.equal(writes[0][1].caption.length,2190);
await run({...ig,container_id:"1234567"});assert.equal(saves.at(-1).state,"published");assert.equal(tg.length,0);
// Historias: Facebook sube la foto sin publicar y la convierte en historia; Instagram usa STORIES y sale en el mismo turno.
const h={...fb,clase:"historia1",origin:"generated_graphic"};
await run(h);assert.deepEqual(writes.map(w=>w[0]),["photos","photo_stories"]);assert.equal(writes[0][1].published,"false");assert.equal(saves.at(-1).state,"published");
await run({...h,platform:"instagram",container_id:null});assert.deepEqual(writes.map(w=>w[0]),["media","media_publish"]);assert.equal(writes[0][1].media_type,"STORIES");assert.deepEqual(saves.map(x=>x.state),["processing","published"]);
// Almacén: un corte breve se repite; un fallo antes de publicar vuelve a la cola y no a revisión.
storage=2;await run({...fb,attempts:1});assert.equal(saves.at(-1).state,"published","dos cortes seguidos se superan");
storage=false;await run({...h,attempts:1});assert.equal(saves.at(-1).state,"approved");assert.equal(saves.at(-1).reset,true);assert.equal(writes.length,0);
await run({...h,attempts:6});assert.equal(saves.at(-1).state,"review");storage=true;
estado="ERROR";await run({...h,platform:"instagram",container_id:"1234567",attempts:2});assert.equal(saves.at(-1).state,"approved");estado="FINISHED";
console.log("Botón de Facebook y perfil de Instagram correctos");
