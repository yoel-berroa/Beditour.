import assert from "node:assert/strict";
const {approved,approvedMessage,readApproved}=await import("../.github/beditours-notifications/aprobado.ts");
const unit=p=>({status:"APPROVED",purchase_units:[{payments:p}]});
assert(approved(unit(undefined)));
assert(!approved(unit({captures:[{}]})));assert(!approved(unit({authorizations:[{}]})));
assert(!approved({status:"CREATED"}));assert(!approved({status:"COMPLETED"}));assert(!approved(null));
const m=approvedMessage({customer:"Juan\u202e Pérez",phone:"+18095550127",reference:"BED-AAAAAAAAAAAA",tour:"Isla Saona",date:"2027-01-03",amount:130,link:"00000000-0000-4000-8000-000000000000"});
assert(m.includes("NO se le ha cobrado")&&m.includes("03/01/2027")&&m.includes("US$130")&&m.includes("/pago#00000000")&&!m.includes("\u202e")&&!m.includes("undefined"));
const calls=[];
globalThis.fetch=async(url,o={})=>{
 calls.push([o.method||"GET",url]);
 const reply=(status,body)=>({status,json:async()=>body});
 if(url.endsWith("/oauth2/token"))return reply(200,{access_token:"t"});
 if(url.endsWith("AAAAAAAA1"))return reply(200,unit(undefined));
 if(url.endsWith("BBBBBBBB2"))return reply(200,{status:"CREATED"});
 if(url.endsWith("CCCCCCCC3"))return reply(404,{});
 return reply(500,{});
};
const r=await readApproved("id","secret",["AAAAAAAA1","BBBBBBBB2","CCCCCCCC3","DDDDDDDD4","../mal"]);
assert.deepEqual(r.items,[{order:"AAAAAAAA1",approved:true},{order:"BBBBBBBB2",approved:false},{order:"CCCCCCCC3",approved:false}]);
// Solo se lee: el único POST es el de la autorización.
assert(calls.every(([m,u])=>m==="GET"||u.endsWith("/oauth2/token")));
assert.deepEqual(await readApproved("","",[]),{error:"config"});
console.log("Aviso de pago aprobado sin terminar OK");
