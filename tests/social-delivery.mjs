import assert from "node:assert/strict";
let handler; const calls=[];
const env={SUPABASE_URL:"https://project.invalid",SUPABASE_SERVICE_ROLE_KEY:"qa-service",META_PAGE_ACCESS_TOKEN:"qa-token",META_PAGE_ID:"182920031572904",META_INSTAGRAM_ID:"17841463630698587"};
globalThis.Deno={env:{get:k=>env[k]},serve:fn=>handler=fn};
let mode="evaluation",take=null,permit=false,closed=false;
globalThis.fetch=async (url,options={})=>{
 const u=String(url),b=typeof options.body==="string"?JSON.parse(options.body):null;
 calls.push([u,b,options.method]);
 if(u.endsWith("/beditour_social_worker")){
  if(b.p_action==="claim")return Response.json({probe:false,planned:0,mode});
  if(b.p_action==="finish"){closed=true;return Response.json({ok:true})}
 }
 if(u.endsWith("/beditour_social_delivery")){
  if(b.p_action==="take"){const d=take;take=null;return Response.json(d)}
  if(b.p_action==="permit")return Response.json(permit);
  if(b.p_action==="save")return Response.json({ok:true});
 }
 throw Error("Unexpected external request: "+u);
};
await import("../supabase/functions/social-cycle/index.ts");
const req=ticket=>new Request("https://project.invalid/social-cycle",{method:"POST",body:JSON.stringify({ticket})});
assert.equal((await handler(req("invalid"))).status,403);
assert.equal(calls.length,0);
const t="1decd6fb-4a18-4c74-8263-3bafbafcb5ef";
assert.equal((await handler(req(t))).status,204);
assert.ok(closed);
assert.ok(!calls.some(([u,o])=>u.includes("graph.facebook.com")&&!/\/(media|photos|videos)\?fields=/.test(u)));
mode="semi";calls.length=0;take={id:"test",platform:"facebook",caption:"private test"};permit=false;
assert.equal((await handler(req(t))).status,204);
assert.ok(calls.some(([u,b])=>u.endsWith("/beditour_social_delivery")&&b.p_action==="save"&&b.p_result.state==="approved"));
assert.ok(!calls.some(([u,o])=>u.includes("graph.facebook.com")&&!/\/(media|photos|videos)\?fields=/.test(u)));
console.log("Social delivery: invalid ticket, evaluation, and denied delivery gate do not write to Meta");

// Carrusel: la foto diaria sale con su tarjeta y las 4 fotos de la excursión, en Instagram y en Facebook.
const extras=[2,3,4,5].map(i=>"city-es-"+i+".jpg");
let n=100;
globalThis.fetch=async (url,options={})=>{
 const u=String(url),b=typeof options.body==="string"?JSON.parse(options.body):options.body;
 calls.push([u,b,options.method]);
 if(u.endsWith("/beditour_social_worker"))return Response.json(b.p_action==="claim"?{probe:false,planned:0,mode:"semi"}:{ok:true});
 if(u.endsWith("/beditour_social_delivery")){
  if(b.p_action==="take"){const d=take;take=null;return Response.json(d)}
  return Response.json(b.p_action==="save"?{ok:true}:true);
 }
 if(u.endsWith("/carrusel/lista.json"))return Response.json({"/santo-domingo":{es:extras}});
 if(u.includes("/storage/v1/object/sign/"))return Response.json({signedURL:"/object/sign/beditours-originals/foto.jpg"});
 if(u.startsWith("https://graph.facebook.com/")){
  if(u.includes("fields=status_code"))return Response.json({status_code:"FINISHED"});
  if(options.method==="POST")return Response.json({id:u.endsWith("/feed")?"182920031572904_99999":String(1000000+n++)});
  return Response.json({id:u.split("/").pop().split("?")[0],data:[]});
 }
 return Response.json({});
};
const foto={id:"d",caption:"Santo Domingo https://beditours.com/santo-domingo",path:"1decd6fb-4a18-4c74-8263-3bafbafcb5ef.jpg",mime:"image/jpeg",origin:"generated_graphic",route:"/santo-domingo",language:"es",clase:"foto"};
const sent=p=>calls.filter(([u,,m])=>m==="POST"&&u.startsWith("https://graph.facebook.com/")&&u.endsWith(p)).map(c=>c[1]);
calls.length=0;take={...foto,platform:"instagram"};await handler(req(t));
assert.equal(sent("/media").filter(x=>x.get("is_carousel_item")==="true").length,5);
assert.equal(sent("/media").find(x=>x.get("media_type")==="CAROUSEL").get("children").split(",").length,5);
assert.equal(sent("/media_publish").length,1);
calls.length=0;take={...foto,platform:"facebook"};await handler(req(t));
assert.equal(sent("/photos").filter(x=>x.get("published")==="false").length,5);
assert.ok(sent("/feed")[0].get("attached_media[4]"));
assert.equal(sent("/feed").length,1);
calls.length=0;take={...foto,platform:"instagram",route:"/sin-carrusel"};await handler(req(t));
assert.equal(sent("/media").length,1);
console.log("Social delivery: carousel of 5 on Instagram and Facebook; single photo without a list");
