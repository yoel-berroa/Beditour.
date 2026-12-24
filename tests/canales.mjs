// Resumen por canal: texto, botón y comando del bot, solo para el titular. Sin red.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {channelReport} from '../.github/beditours-notifications/canales.ts';
const d={rows:[{channel:'maps',bookings:3,paid:2,received:260,cancelled:0},{channel:'other',bookings:1,paid:0,received:0,cancelled:1},{channel:'none',bookings:1,paid:1,received:65,cancelled:0}],notes:['Un folleto\ndel hotel']};
const t=channelReport(d,7);
assert(t.includes('Total: 5 reservas · 3 pagadas · US$325')&&t.includes('Google Maps\n   3 reservas · 2 pagadas · US$260')&&t.includes('1 reserva · 0 pagadas · US$0 · 1 cancelada')&&t.includes('Un folleto del hotel')&&!/undefined|NaN/.test(t));
assert(channelReport({rows:[],notes:[]},30).includes('Todavía no hay reservas'));
let handler;const log=[],env={TELEGRAM_BOT_TOKEN:'123456:ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijk',TELEGRAM_CHAT_ID:'123456789',SUPABASE_URL:'https://project.invalid',SUPABASE_SERVICE_ROLE_KEY:'QA-only'};
globalThis.Deno={env:{get:k=>env[k]},serve:f=>handler=f};
globalThis.fetch=async(u,o={})=>{const b=JSON.parse(o.body||'{}');log.push([String(u),b]);return Response.json(String(u).endsWith('/rpc/bt_notify_channels')?d:String(u).includes('/rpc/')?true:{ok:true,result:{message_id:1}})};
await import('../.github/beditours-notifications/operations.ts');
const auth=createHash('sha256').update('beditours-webhook-v1:'+env.TELEGRAM_BOT_TOKEN+':'+env.SUPABASE_SERVICE_ROLE_KEY).digest('hex');
let i=0;const post=async(data,id=123456789)=>{log.length=0;const m={chat:{type:'private',id},from:{id,is_bot:false}};
 await handler(new Request('https://project.invalid/x',{method:'POST',headers:{'X-Telegram-Bot-Api-Secret-Token':auth},body:JSON.stringify({update_id:++i,...(data[0]==='/'?{message:{...m,text:data}}:{callback_query:{id:'q',data,from:m.from,message:{...m,from:{is_bot:true}}}})})}));
 return [log.find(([u])=>u.endsWith('channels'))?.[1].p_days,log.find(([u])=>u.endsWith('/sendMessage'))?.[1].text||'']};
for(const [a,n] of [['found',30],['found:7',7],['found:0',0],['found:x',30],['/canales',30]]){const [days,text]=await post(a);assert.equal(days,n,a);assert(text.includes('De dónde vienen'))}
assert.deepEqual(await post('found:7',5),[undefined,'']);
console.log('Resumen por canal: totales, periodos, comando y acceso del titular OK');
