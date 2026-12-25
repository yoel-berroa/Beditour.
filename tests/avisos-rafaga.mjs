// 10 reservas juntas: una sola tanda envía los 10 avisos de Telegram y se detiene cuando la base marca pausa o Telegram rechaza.
import assert from "node:assert/strict";
import {registerHooks,stripTypeScriptTypes} from "node:module";
import fs from "node:fs";
registerHooks({load(u,c,n){return u.endsWith(".ts")?{format:"module",source:stripTypeScriptTypes(fs.readFileSync(new URL(u),"utf8")),shortCircuit:true}:n(u,c)}});
let handler,queue,sent,report,reject=0;
globalThis.Deno={env:{get:k=>({TELEGRAM_BOT_TOKEN:"12345678:"+"A".repeat(35),TELEGRAM_CHAT_ID:"123456",RESEND_API_KEY:"x",SUPABASE_URL:"https://db.test",SUPABASE_SERVICE_ROLE_KEY:"k"})[k]},serve:f=>handler=f};
const data={reference:"BED-AAAAAAAAAAAA",customer:"Prueba Uno",tour:"Isla Saona",origin:"Punta Cana",date:"2027-01-13",pickup:"Hotel",phone:"+12025550100",email:"qa@example.invalid",adults:2,children:0,infants:0,people:2,total:130,deposit:0,received:0,method:"cash",paid:"pending",status:"confirmed",created:"2026-12-25T14:00:00Z",lang:"es",consent:true};
globalThis.fetch=async(url,o)=>{
 url=String(url);const b=o?.body?JSON.parse(o.body):{};
 if(url.endsWith("bt_notify_call")){if(b.report){report=b.report;return new Response(null,{status:204})}return Response.json({kind:"drain",email:"qa@example.invalid"})}
 if(url.endsWith("bt_notify_claim")){const l=b.lane;return Response.json(queue[l]-->0?{lease:"l",key:"k",channel:l==="telegram"?l:"client",data}:null)}
 if(url.endsWith("bt_notify_done"))return Response.json(true);
 if(url.endsWith("bt_notify_bot"))return Response.json(null);
 if(url.includes("api.telegram.org")){if(reject)return Response.json({ok:false,parameters:{retry_after:5}},{status:429});sent.telegram++;return Response.json({ok:true,result:{message_id:1}})}
 if(url.includes("api.resend.com")){sent.mail++;return Response.json({id:"m"})}
 throw Error(url);
};
await import("../.github/beditours-notifications/dispatcher.ts");
const run=async q=>{queue=q;sent={telegram:0,mail:0};report=null;const r=await handler(new Request("https://x.test",{method:"POST",body:JSON.stringify({dispatch:"00000000-0000-4000-8000-000000000000"})}));assert.equal(r.status,204);return sent};
assert.deepEqual(await run({telegram:10,mail:20}),{telegram:10,mail:10});assert.deepEqual(report,{results:[10,10]});
assert.deepEqual(await run({telegram:3,mail:0}),{telegram:3,mail:0});
assert.deepEqual(await run({telegram:0,mail:0}),{telegram:0,mail:0});assert.deepEqual(report,{results:[0,0]});
reject=1;assert.deepEqual(await run({telegram:10,mail:2}),{telegram:0,mail:2});assert.equal(queue.telegram,9);
console.log("avisos en ráfaga: OK");
