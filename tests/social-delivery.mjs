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
assert.ok(!calls.some(([u,o])=>u.includes("graph.facebook.com")&&!/\/(media|published_posts|videos)\?fields=/.test(u)));
mode="semi";calls.length=0;take={id:"test",platform:"facebook",caption:"private test"};permit=false;
assert.equal((await handler(req(t))).status,204);
assert.ok(calls.some(([u,b])=>u.endsWith("/beditour_social_delivery")&&b.p_action==="save"&&b.p_result.state==="approved"));
assert.ok(!calls.some(([u,o])=>u.includes("graph.facebook.com")&&!/\/(media|published_posts|videos)\?fields=/.test(u)));
console.log("Social delivery: invalid ticket, evaluation, and denied delivery gate do not write to Meta");
