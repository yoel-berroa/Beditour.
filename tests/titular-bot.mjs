// Botones Aprobar y Rechazar del pago retenido. Todo simulado.
import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
const env={SUPABASE_URL:'https://t.invalid',SUPABASE_SERVICE_ROLE_KEY:'k',TELEGRAM_BOT_TOKEN:'123456789:'+'a'.repeat(35),TELEGRAM_CHAT_ID:'12345678'};let handler,said,calls,data,live,mailed,buttons,u=1;
globalThis.Deno={env:{get:k=>env[k]},serve:f=>{handler=f}};
globalThis.fetch=async(url,o)=>{const op=url.split('/').pop(),b=JSON.parse(o.body);calls.push(op);
 if(op==='paypal-live'){assert.deepEqual(b,{action:'status',link:'L'});return live}
 if(op==='bt_notify_pickup')return Response.json(data);if(op==='emails'){mailed=b;return Response.json({id:'m'})}if(op==='bt_notify_payer')return Response.json(data);if(op==='bt_notify_bot')return Response.json(b.p.op==='answer'?{ref:'BED-AAAAAAAAAAAA',op:'time'}:true);
 if(op==='bt_notify_manage'){calls.push(b.p.value);return Response.json(true)}
 if(op==='sendMessage'){said.push(b.text);buttons=b.reply_markup?.inline_keyboard?.flat()||[]}return Response.json({ok:true,result:{message_id:1}})};
await import('../.github/beditours-notifications/operations.ts');
const secret=createHash('sha256').update('beditours-webhook-v1:'+env.TELEGRAM_BOT_TOKEN+':k').digest('hex'),id='11111111-1111-4111-8111-111111111111';
async function press(choice,d,from=12345678){said=[];calls=[];data={fresh:true,held:true,paid:false,decision:choice,photo_msg:9,reference:'BED-AAAAAAAAAAAA',customer:'Ana',payer:'Pedro',link:'L',lang:'es',tour:'Isla Saona',date:'2026-12-24',email:'a@example.invalid',phone:'+18095550101',consent:true,...d};
 const r=await handler(new Request('https://t.invalid/f',{method:'POST',headers:{'X-Telegram-Bot-Api-Secret-Token':secret},body:JSON.stringify({update_id:u++,callback_query:{id:'1',data:'py:'+id+':'+choice,from:{id:from},message:{message_id:5,chat:{id:12345678,type:'private'},from:{is_bot:true}}}})}));assert.equal(r.status,204);return said.join('\n')}
live=Response.json({ok:true,received:130});assert.match(await press('ok'),/Aprobado y cobrado: US\$130/);assert(calls.includes('deleteMessage'));
live=Response.json({ok:true,received:0,hold:{state:'approved'}});assert.match(await press('ok'),/todavía está procesando/);
live=Response.json({ok:true,received:0,hold:{state:'released'}});assert.match(await press('no'),/Se soltó el dinero/);
{const u=decodeURIComponent(buttons.find(b=>b.url?.includes('wa.me')).url);assert.match(u,/18095550101.*No pudimos verificar el pago de la reserva BED-AAAAAAAAAAAA \(Isla Saona, 24\/12\/2026\)/)}
live=new Response('x',{status:500});assert.match(await press('no'),/Estoy soltando/);
await press('no',{consent:false});assert(!buttons.some(b=>b.url?.includes('wa.me'))&&/Le avisamos por correo\.$/.test(said[0]));assert.match(await press('no',{held:false,email:null}),/No dejó correo/);assert(buttons.some(b=>b.url?.includes('wa.me')));
assert.match(await press('no',{fresh:false,decision:'ok'}),/Ya lo habías aprobado/);assert(!calls.includes('paypal-live'));
assert.match(await press('ok',{held:false}),/Todavía no se ha cobrado/);assert(!calls.includes('paypal-live'));
await press('ok',{},999);assert(!calls.includes('bt_notify_payer'));
// Hora de recogida
const {parseTime}=await import('../.github/beditours-notifications/privadas.ts');
for(const [t,v] of [['6:45','06:45'],['6:45 AM','06:45'],['7 am','07:00'],['645','06:45'],['1:10 p. m.','13:10'],['13:10','13:10'],['12:05 pm','12:05'],['12:05 am','00:05'],['06:45','06:45'],['1:10',null],['25:00',null],['7',null],['6:75',null],['mañana',null],['14 pm',null]])assert.equal(parseTime(t),v,t);
async function reply(text,limit){said=[];calls=[];data=limit;await handler(new Request('https://t.invalid/f',{method:'POST',headers:{'X-Telegram-Bot-Api-Secret-Token':secret},body:JSON.stringify({update_id:u++,message:{message_id:6,text,chat:{id:12345678,type:'private'},from:{id:12345678},reply_to_message:{message_id:5,from:{is_bot:true}}}})}));return said.join('\n')}
const z={reference:'BED-AAAAAAAAAAAA',customer:'Ana',tour:'Isla Saona',date:'2026-12-24',phone:'+18095550101',email:'a@example.invalid',consent:true,lang:'en',time:'06:45:00',old:null,place:'Hotel Riu',limit:'2026-12-24T09:45:00Z'};
assert.match(await reply('6:45 am',z),/registrada: 6:45 AM/);assert(calls.includes('06:45'));let wa=decodeURIComponent(buttons.find(b=>b.url?.includes('wa.me')).url);assert.match(wa,/18095550101.*Your pickup for Isla Saona on 24\/12\/2026 is at 6:45 AM\. Place: Hotel Riu/);assert(buttons.some(b=>b.callback_data==='time:BED-AAAAAAAAAAAA'));
assert.match(await reply('7:15',{...z,old:'06:45:00',time:'07:15:00',limit:null}),/cambiada: 6:45 AM → 7:15 AM/);assert.match(decodeURIComponent(buttons.find(b=>b.url?.includes('wa.me')).url),/new time is 7:15 AM instead of 6:45 AM/);assert(!/verificar/.test(said[0]));
await reply('7:15',{...z,consent:false});assert(!buttons.some(b=>b.url?.includes('wa.me'))&&buttons.some(b=>b.callback_data==='hm:BED-AAAAAAAAAAAA'));
assert.match(await reply('1:10',z),/AM o PM/);assert(!calls.includes('bt_notify_manage'));
async function tap(d){said=[];calls=[];data=z;await handler(new Request('https://t.invalid/f',{method:'POST',headers:{'X-Telegram-Bot-Api-Secret-Token':secret},body:JSON.stringify({update_id:u++,callback_query:{id:'1',data:d,from:{id:12345678},message:{message_id:5,chat:{id:12345678,type:'private'},from:{is_bot:true}}}})}));return said.join('\n')}
assert.match(await tap('hm:BED-AAAAAAAAAAAA'),/enviada por correo/);assert(mailed.text.includes('6:45 AM'));assert.match(await tap('time:BED-AAAAAAAAAAAA'),/Hora actual: 6:45 AM/);
const {pickupText}=await import('../.github/beditours-notifications/recogida.ts');for(const lang of ['es','en','fr','pt','it','de'])for(const old of [null,'08:00:00'])assert(!/[{}]|undefined|null/.test(pickupText({...z,lang,old})));
console.log('Decisión del pago retenido desde Telegram OK');
// Cobro en efectivo: pregunta antes de registrar y no cobra dos veces.
{const old=globalThis.fetch,seen=[];let cash;globalThis.fetch=async(url,o)=>{if(url.endsWith('/bt_notify_cash')){const p=JSON.parse(o.body).p;seen.push(p);return Response.json(cash(p))}return old(url,o)};
const c={reference:'BED-AAAAAAAAAAAA',customer:'Ana',tour:'Isla Saona',date:'2026-12-24',people:2,total:130,email:true,state:'due',done:false};
cash=()=>c;assert.match(await tap('cash:BED-AAAAAAAAAAAA'),/en la mano US\$130/);assert(buttons.some(b=>b.callback_data==='cashok:BED-AAAAAAAAAAAA:130'));assert.equal(seen[0].op,'read');
cash=()=>({...c,state:'paid',done:true});assert.match(await tap('cashok:BED-AAAAAAAAAAAA:130'),/Cobro registrado: US\$130/);assert.deepEqual(seen[1],{op:'confirm',ref:'BED-AAAAAAAAAAAA',amount:130});
cash=()=>({...c,state:'paid'});assert.match(await tap('cashok:BED-AAAAAAAAAAAA:130'),/ya está pagada/);globalThis.fetch=old;}
