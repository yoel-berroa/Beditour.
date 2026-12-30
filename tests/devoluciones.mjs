import assert from "node:assert/strict";
const {readRefunds,refundMessage,refundLine}=await import("../.github/beditours-notifications/devoluciones.ts");
const calls=[];
globalThis.fetch=async(url,o={})=>{
 calls.push([o.method||"GET",url]);
 const reply=(status,body)=>({status,json:async()=>body});
 if(url.endsWith("/oauth2/token"))return reply(200,{access_token:"t"});
 if(url.endsWith("/captures/FULLAAAA1"))return reply(200,{status:"REFUNDED",amount:{value:"130.00"}});
 if(url.endsWith("/captures/PARTBBBB2"))return reply(200,{status:"PARTIALLY_REFUNDED",amount:{value:"130.00"}});
 if(url.endsWith("/orders/ORDERBBB2"))return reply(200,{purchase_units:[{payments:{refunds:[{status:"COMPLETED",amount:{currency_code:"USD",value:"40.00"}},{status:"PENDING",amount:{currency_code:"USD",value:"5.00"}}]}}]});
 if(url.endsWith("/captures/DONECCCC3"))return reply(200,{status:"COMPLETED"});
 return reply(500,{});
};
const r=await readRefunds("id","secret",[{capture:"FULLAAAA1"},{capture:"PARTBBBB2",order:"ORDERBBB2"},{capture:"DONECCCC3"},{capture:"ERRORDDD4"},{capture:"../mal"}]);
assert.deepEqual(r.items,[{capture:"FULLAAAA1",state:"full",amount:130},{capture:"PARTBBBB2",state:"partial",amount:40},{capture:"DONECCCC3",state:"none",amount:0}]);
// Solo se lee: el único POST es el de la autorización.
assert(calls.every(([m,u])=>m==="GET"||u.endsWith("/oauth2/token")));
const m=refundMessage({state:"full",amount:130,paid:130,customer:"Juan\u202e Pérez",reference:"BED-AAAAAAAAAAAA",tour:"Isla Saona",date:"2027-01-03",cancelled:false});
assert(m.includes("REEMBOLSADO: US$130")&&m.includes("03/01/2027")&&m.includes("NO se canceló")&&!m.includes("\u202e")&&!m.includes("undefined"));
assert.equal(refundLine({state:"partial",amount:40,paid:130}),"↩️ REEMBOLSADO EN PARTE: US$40 de US$130");
assert(refundLine({state:"partial",amount:0,paid:130}).includes("mira el importe"));
assert.deepEqual(await readRefunds("","",[]),{error:"config"});
console.log("Reembolsos de PayPal OK");
