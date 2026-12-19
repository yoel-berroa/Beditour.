import assert from "node:assert/strict";
import {createHmac,randomBytes} from "node:crypto";
import fs from "node:fs";
const source=fs.readFileSync('operations.ts','utf8');
const key=randomBytes(32);let saved=0;
const verify=new Function("env","db",source.slice(source.indexOf('async function receiveMail'),source.indexOf('Deno.serve'))+";return receiveMail")(()=> 'whsec_'+key.toString("base64"),async()=>!!++saved);
const body=JSON.stringify({type:'email.delivered',data:{email_id:'test'}});
const now=Math.floor(Date.now()/1000);
function make(timestamp,raw){
 const sig=createHmac('sha256',key).update("id."+timestamp+"."+body).digest('base64');
 return new Request('https://example.com/resend',{method:"POST",body:raw,headers:{"svix-timestamp":String(timestamp),"svix-id":"id","svix-signature":"v1,"+sig}});
}
assert.equal((await verify(make(now,body))).status,204);
assert.equal((await verify(make(now,body+" "))).status,403);
assert.equal((await verify(make(now-3600,body))).status,403);
assert.equal(saved,1);
console.log("Webhook signature, changed body and expiry OK");