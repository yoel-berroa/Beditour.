// Datos para el chofer y lugar de recogida: bot y mensaje al cliente. Sin red ni reservas reales.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {driverMessage} from '../.github/beditours-notifications/chofer.ts';
import {pickupText} from '../.github/beditours-notifications/recogida.ts';
const ref='BED-AAAAAAAAAAAA',x={reference:ref,ready:true,dolphin:false,spot:'lobby',warn:[],due:130,text:'RECOGIDA · BEDITOURS\n\nHora de recogida: 7:15 AM\nCliente: Ana <b> & Luis'};
let m=driverMessage(x);
assert(m.protect_content===false&&m.text.includes('<code>RECOGIDA')&&m.text.includes('Ana &lt;b&gt; &amp; Luis')&&m.text.includes('El chofer cobra US$130'));
const url=new URL(m.reply_markup.inline_keyboard[0][0].url);assert(url.origin+url.pathname==='https://wa.me/'&&url.searchParams.get('text')===x.text);
assert(JSON.stringify(driverMessage({...x,spot:null}).reply_markup).includes('spot:'+ref+':entrance')&&!JSON.stringify(driverMessage({...x,spot:null,dolphin:true}).reply_markup).includes('spot:'));
assert(!JSON.stringify(driverMessage({...x,text:'ñ'.repeat(900)}).reply_markup).includes('wa.me'));
for(const lang of ['es','en','fr','pt','it','de'])for(const spot of ['lobby','entrance',null]){const t=pickupText({lang,spot,customer:'Ana',tour:'Isla Saona',date:'2027-02-01',time:'07:15:00',place:'Hotel Riu'});assert(!/undefined|null|\{/.test(t)&&t.includes('Hotel Riu'+(spot?', ':'.')))}
let handler,time='07:15:00',spot=null,exact=null,room=null,prompt='meeting',ready=true;const log=[],env={TELEGRAM_BOT_TOKEN:'123456:ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijk',TELEGRAM_CHAT_ID:'123456789',SUPABASE_URL:'https://project.invalid',SUPABASE_SERVICE_ROLE_KEY:'QA-only'};
globalThis.Deno={env:{get:k=>env[k]},serve:f=>handler=f};
globalThis.fetch=async(u,o={})=>{u=String(u);const b=JSON.parse(o.body||'{}');log.push([u,b]);
 if(u.endsWith('notify_driver'))return Response.json({...x,ready});
 if(u.endsWith('notify_pickup'))return Response.json({reference:ref,customer:'Ana',tour:'Isla Saona',date:'2027-02-01',phone:'+18095550101',consent:true,lang:'en',time,spot,exact,room,place:exact||'Hotel Riu',dolphin:false});
 if(u.endsWith('notify_manage')){if(b.p.op==='spot'){spot=b.p.value;exact=null}if(b.p.op==='room')room=b.p.value;if(b.p.op==='meeting'){exact=b.p.value;spot=null}return Response.json(b.p.op==='record'?{contact:{pickup_time:time,pickup_spot:spot}}:true)}
 if(u.endsWith('notify_bot')&&b.p.op==='answer')return Response.json({ref,op:prompt});
 if(u.endsWith('social_telegram')||u.includes('social'))return Response.json({handled:false});
 if(u.endsWith('notify_cash'))return Response.json(null);
 return Response.json(u.includes('/rpc/')?true:{ok:true,result:{message_id:1}})};
await import('../.github/beditours-notifications/operations.ts');
const auth=createHash('sha256').update('beditours-webhook-v1:'+env.TELEGRAM_BOT_TOKEN+':'+env.SUPABASE_SERVICE_ROLE_KEY).digest('hex');
let i=0;const press=async(data,id=123456789)=>{log.length=0;const from={id,is_bot:false};
 await handler(new Request('https://project.invalid/x',{method:'POST',headers:{'X-Telegram-Bot-Api-Secret-Token':auth},body:JSON.stringify({update_id:++i,callback_query:{id:'q',data,from,message:{chat:{type:'private',id},from:{is_bot:true}}}})}));
 return log.find(([u])=>u.endsWith('/sendMessage'))?.[1]};
m=await press('spot:'+ref+':lobby');assert.equal(spot,'lobby');let k=JSON.stringify(m.reply_markup);
assert(m.text.includes('Lobby del hotel')&&k.includes('✅ Lobby')&&k.includes('drv:'+ref)&&decodeURIComponent(k).includes('Hotel Riu, in the lobby'));
m=await press('drv:'+ref);assert(m.parse_mode==='HTML'&&m.protect_content===false&&m.text.includes('7:15 AM'));
ready=false;m=await press('drv:'+ref);assert(m.text.includes('Primero pon la hora')&&JSON.stringify(m.reply_markup).includes('time:'+ref));
spot='lobby';await press('spot:'+ref+':otro');assert.equal(spot,'lobby');assert(!log.some(([u])=>u.endsWith('notify_manage')));
m=await press('detail:'+ref);assert(JSON.stringify(m.reply_markup).includes('drv:'+ref));
// Punto exacto: texto o ubicación compartida; quita lobby o entrada y va al cliente.
const answer=async extra=>{log.length=0;const from={id:123456789,is_bot:false};await handler(new Request('https://project.invalid/x',{method:'POST',headers:{'X-Telegram-Bot-Api-Secret-Token':auth},body:JSON.stringify({update_id:++i,message:{message_id:9,chat:{type:'private',id:123456789},from,reply_to_message:{message_id:8,from:{is_bot:true}},...extra}})}));return log.find(([u])=>u.endsWith('/sendMessage'))?.[1]};
m=await press('meeting:'+ref);assert(m.reply_markup.force_reply&&m.text.includes('punto de encuentro exacto'));
m=await answer({text:'Calle 5, frente al colmado'});assert.equal(spot,null);assert(m.text.includes('📌 Calle 5')&&!m.text.includes('¿Dónde lo recogen')&&decodeURIComponent(JSON.stringify(m.reply_markup)).includes('Place: Calle 5, frente al colmado.')&&JSON.stringify(m.reply_markup).includes('✅ Punto de encuentro exacto'));
m=await answer({location:{latitude:18.5,longitude:-68.37}});assert.equal(exact,'https://maps.google.com/?q=18.500000,-68.370000');assert(m.text.includes(exact));
m=await press('room:'+ref);assert(m.reply_markup.force_reply&&m.text.includes('número de habitación'));
prompt='room';m=await answer({text:' 12-04\nB '});assert.equal(room,'12-04 B');assert(m.text.includes('Habitación guardada: 12-04 B')&&JSON.stringify(m.reply_markup).includes('drv:'+ref));
m=await answer({text:'9'.repeat(40)});assert.equal(room,'12-04 B');assert(m.text.includes('máximo 20'));m=await press('detail:'+ref);assert(m.text.includes('Habitación: 12-04 B'));
prompt='vessel';exact=null;await answer({location:{latitude:18.5,longitude:-68.37}});assert.equal(exact,null);assert(!log.some(([u])=>u.endsWith('notify_manage')));
time=null;m=await press('detail:'+ref);assert(!JSON.stringify(m.reply_markup).includes('drv:'));m=await press('spot:'+ref+':entrance');assert(m.text.includes('Falta la hora'));
assert.equal(await press('drv:'+ref,5),undefined);
console.log('Chofer: copia, WhatsApp, lobby o entrada, hora obligatoria, seis idiomas y acceso del titular OK');
