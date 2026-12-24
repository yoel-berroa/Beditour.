// Botones Aprobar y Rechazar del pago retenido. Todo simulado.
import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
const env={SUPABASE_URL:'https://t.invalid',SUPABASE_SERVICE_ROLE_KEY:'k',TELEGRAM_BOT_TOKEN:'123456789:'+'a'.repeat(35),TELEGRAM_CHAT_ID:'12345678'};let handler,said,calls,data,live,u=1;
globalThis.Deno={env:{get:k=>env[k]},serve:f=>{handler=f}};
globalThis.fetch=async(url,o)=>{const op=url.split('/').pop(),b=JSON.parse(o.body);calls.push(op);
 if(op==='paypal-live'){assert.deepEqual(b,{action:'status',link:'L'});return live}
 if(op==='bt_notify_payer')return Response.json(data);if(op==='bt_notify_bot')return Response.json(true);
 if(op==='sendMessage')said.push(b.text);return Response.json({ok:true,result:{message_id:1}})};
await import('../.github/beditours-notifications/operations.ts');
const secret=createHash('sha256').update('beditours-webhook-v1:'+env.TELEGRAM_BOT_TOKEN+':k').digest('hex'),id='11111111-1111-4111-8111-111111111111';
async function press(choice,d,from=12345678){said=[];calls=[];data={fresh:true,held:true,paid:false,decision:choice,photo_msg:9,reference:'BED-AAAAAAAAAAAA',customer:'Ana',payer:'Pedro',link:'L',lang:'es',phone:'+18095550101',consent:true,...d};
 const r=await handler(new Request('https://t.invalid/f',{method:'POST',headers:{'X-Telegram-Bot-Api-Secret-Token':secret},body:JSON.stringify({update_id:u++,callback_query:{id:'1',data:'py:'+id+':'+choice,from:{id:from},message:{message_id:5,chat:{id:12345678,type:'private'},from:{is_bot:true}}}})}));assert.equal(r.status,204);return said.join('\n')}
live=Response.json({ok:true,received:130});assert.match(await press('ok'),/Aprobado y cobrado: US\$130/);assert(calls.includes('deleteMessage'));
live=Response.json({ok:true,received:0,hold:{state:'approved'}});assert.match(await press('ok'),/todavía está procesando/);
live=Response.json({ok:true,received:0,hold:{state:'released'}});assert.match(await press('no'),/Se soltó el dinero/);
live=new Response('x',{status:500});assert.match(await press('no'),/Estoy soltando/);
assert.match(await press('no',{fresh:false,decision:'ok'}),/Ya lo habías aprobado/);assert(!calls.includes('paypal-live'));
assert.match(await press('ok',{held:false}),/Todavía no se ha cobrado/);assert(!calls.includes('paypal-live'));
await press('ok',{},999);assert(!calls.includes('bt_notify_payer'));
console.log('Decisión del pago retenido desde Telegram OK');
