import assert from "node:assert/strict";
import {createHash} from "node:crypto";
let handler,visits,cfRows,funnel;const log=[];
const env={TELEGRAM_BOT_TOKEN:"123456:ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijk",TELEGRAM_CHAT_ID:"123456789",SUPABASE_URL:"https://project.invalid",SUPABASE_SERVICE_ROLE_KEY:"QA-only"};
globalThis.Deno={env:{get:k=>env[k]},serve:fn=>handler=fn};
globalThis.fetch=async(u,o={})=>{
 const url=String(u),body=JSON.parse(o.body||"{}");log.push([url.replace(env.TELEGRAM_BOT_TOKEN,"REDACTED"),body]);
 if(url.endsWith("/rpc/bt_notify_dolphin"))return Response.json({hotel:'Aqua',date:'2090-04-10',details:{requested:'3',rev:0,state:'requested',route:{slots:{3:['09:30','10:40'],5:['12:00','13:10']}}}});
 if(url.endsWith("/rpc/bt_notify_funnel"))return funnel?Response.json(funnel):new Response(null,{status:503});
 if(url.endsWith("/rpc/bt_notify_bot"))return Response.json(true);
 if(url.endsWith("/rpc/beditour_control_bot")&&visits)return visits==='error'?new Response(null,{status:503}):Response.json(visits);
 if(url.endsWith("/rpc/beditour_control_bot"))return Response.json({period:{from:"2026-12-14",to:"2026-12-20"},commercial:{current:{reservations:7,confirmed:4,booked_value:2755,recorded_received:0}},seo:{index:{indexed:8,inspected:14}},web:{current:{sessions:0}},social:{config:{mode:"autonomous",authorized:true},pending:6,last_run:{state:"ok"}},ai:{last_run:{state:"ok"}},infrastructure:{cron:[{active:true}]}});
 if(url.endsWith("/sendMessage")||url.endsWith("/answerCallbackQuery"))return Response.json({ok:true,result:{message_id:1}});
 if(url==="https://api.cloudflare.com/client/v4/graphql")return cfRows?Response.json({data:{viewer:{accounts:[{r0:cfRows}]}}}):new Response(null,{status:403});
 throw Error("Unexpected request");
};
await import("../.github/beditours-notifications/operations.ts");
const auth=createHash("sha256").update("beditours-webhook-v1:"+env.TELEGRAM_BOT_TOKEN+":"+env.SUPABASE_SERVICE_ROLE_KEY).digest("hex");
let i=0;const req=(text,id=123456789,secret=auth)=>new Request("https://project.invalid/functions/v1/beditours-operations",{method:"POST",headers:{"X-Telegram-Bot-Api-Secret-Token":secret},body:JSON.stringify({update_id:++i,message:{chat:{type:"private",id},from:{id,is_bot:false},text}})});
assert.equal((await handler(req("/control",123456789,"wrong"))).status,403);assert.equal(log.length,0);
assert.equal((await handler(req("/control",987654321))).status,204);assert.equal(log.length,0);
assert.equal((await handler(req("/menu"))).status,204);assert.ok(log.some(([u,b])=>u.endsWith("/sendMessage")&&JSON.stringify(b.reply_markup).includes("Control general")));
assert.equal((await handler(req("/control"))).status,204);assert.ok(log.some(([u,b])=>u.endsWith("/sendMessage")&&b.text.includes("Indexadas: 8/14")&&b.text.includes("Reservas: 7")));
const q=new Request("https://project.invalid/functions/v1/beditours-operations",{method:"POST",headers:{"X-Telegram-Bot-Api-Secret-Token":auth},body:JSON.stringify({update_id:++i,callback_query:{id:"q",data:"cc_sales:7",from:{id:123456789,is_bot:false},message:{chat:{type:"private",id:123456789},from:{is_bot:true}}}})});
assert.equal((await handler(q)).status,204);assert.ok(log.some(([u,b])=>u.endsWith("/rpc/beditour_control_bot")&&b.p_days===7));assert.ok(log.some(([u,b])=>u.endsWith("/sendMessage")&&b.text.includes("Comisiones y neto: no registrados")));
console.log("Control Telegram: private owner, menu, summary, filters and financial warnings OK");

const callback=async (action,id=123456789)=>{
 log.length=0;
 const query={id:'q',data:'df:BED-AAAAAAAAAAAA:'+action,from:{id,is_bot:false},message:{chat:{type:'private',id},from:{is_bot:true}}};
 await handler(new Request('https://project.invalid/functions/v1/beditours-operations',{method:'POST',headers:{'X-Telegram-Bot-Api-Secret-Token':auth},body:JSON.stringify({update_id:++i,callback_query:query})}));
 return JSON.stringify(log);
};
assert.equal(await callback('confirm.0',123456777),'[]');
const list=await callback('list.0');
assert(list.includes('slot5.0')&&!list.includes('slot1.0')&&!list.includes('slot3.0'));
for(const [button,op] of [['confirm','approve'],['yes5','propose'],['close','reject']]){
 await callback(button+'.0');
 assert(log.some(([u,b])=>u.endsWith('/rpc/bt_notify_dolphin')&&b.p.op===op));
}
assert((await callback('confirm.1')).includes('ya cambió'));
console.log('Delfines Telegram · solo titular, alternativa válida, confirmación, rechazo y revisión OK');

const trafficCb=async (data,id=123456789)=>{
 log.length=0;
 const query={id:"qa",data,from:{id,is_bot:false},message:{chat:{type:"private",id},from:{is_bot:true}}};
 await handler(new Request("https://project.invalid/functions/v1/beditours-operations",{method:"POST",headers:{"X-Telegram-Bot-Api-Secret-Token":auth},body:JSON.stringify({update_id:++i,callback_query:query})}));
 return log.find(([u])=>u.endsWith("/sendMessage"))?.[1];
};
const report=async(command="/visitas")=>{
 log.length=0;
 assert.equal((await handler(req(command))).status,204);
 return log.find(([u])=>u.endsWith("/sendMessage"))?.[1];
};
const shortcuts=(await report("/menu")).reply_markup.inline_keyboard.flat();
assert(shortcuts.some(b=>b.text.includes("Visitas de la web")&&b.callback_data==="traffic"));
assert.equal(await trafficCb("traffic",123456777),undefined);
assert.equal(log.length,0);
assert.equal((await handler(req("/visitas",123456777))).status,204);assert(!log.length);
assert.equal((await handler(req("/visitas",123456789,"bad"))).status,403);assert(!log.length);
visits={period:{from:"2026-12-21",to:"2026-12-21",own_full:true,own_prior_full:true,today_partial:true,previous_from:"2026-12-20"},
 measured_at:"2026-12-21T05:32:00Z",visits:{total:{visits:0,views:0,starts:0,submits:0,contacts:0},previous:2,started:"2026-12-01"},web:{current:{sessions:0},prior:{sessions:2},external:{cf:{status:"missing"}},recorded_readings:[{source:"cloudflare",visits:981,day:"2026-11-20"}]}};
const empty=await trafficCb("cc_web:1");
assert(empty.text.includes("Llegadas a la web · 0")&&empty.text.includes("Ayer (día completo) · 2")&&empty.text.includes("01:32"));
assert(empty.protect_content&&log.some(([u,b])=>u.endsWith("/rpc/beditour_control_bot")&&b.p_days===1));
const buttons=empty.reply_markup.inline_keyboard.flat();
// Informe en vivo: sin llave avisa; con llave resume Cloudflare.
assert((await report("/visitas@BeditoursReservasBot")).text.includes("CF_ANALYTICS_TOKEN"));
env.CF_ANALYTICS_TOKEN="QA-only";
const row=(refererHost,requestPath,countryName,visits,count=visits)=>({count,avg:{sampleInterval:1},sum:{visits},dimensions:{refererHost,requestPath,countryName,deviceType:"mobile"}});
cfRows=[row("www.google.com","/isla-saona","US",4),row("com.google.android.googlequicksearchbox","/en/samana","DO",2),row("","/","DO",5,9),row("beditours.com","/buggy","DO",0,3),row("m.facebook.com","/","DO",1)];
const live=await report();
for(const x of ["Visitas: 12 · Páginas vistas: 19","orgánicas (buscadores): 6","Google (orgánico) · 6","Facebook · 1","Estados Unidos · 4","República Dominicana · 8","Isla Saona · 4","Samaná (EN) · 2","Inicio · 6","Buggy · 3","Móvil · 12"])assert(live.text.includes(x),x);
assert(live.protect_content&&live.reply_markup.inline_keyboard.flat().some(b=>b.callback_data==="v:30"));
const month=await trafficCb("v:30");
assert(month.text.includes("Últimos 30 días")&&log.filter(([u])=>u.includes("cloudflare")).length===1);
assert((await trafficCb("v:now")).text.includes("30 minutos"));
const ayer=await trafficCb("v:y"),cf=JSON.stringify(log.find(([u])=>u.includes("cloudflare"))[1]);
assert(ayer.text.includes("Ayer (")&&log.some(([u,b])=>u.endsWith("/rpc/bt_notify_funnel")&&b.p_days===1&&b.p_back===1));
{const [a,b]=[...cf.matchAll(/datetime_[gl]eq:\W*([0-9TZ:.-]+)/g)].map(m=>Date.parse(m[1])),hoy=Math.floor((Date.now()-14400000)/86400000)*86400000+14400000;assert.equal(a,hoy-86400000);assert.equal(b,hoy-1)}
assert.deepEqual(ayer.reply_markup.inline_keyboard.slice(0,2).flat().map(b=>b.text),["Ahora","Hoy","Ayer","7 días","30 días"]);
assert.equal(await trafficCb("v:1",123456777),undefined);assert(!log.length);
cfRows=null;assert((await trafficCb("v:1")).text.includes("No se pudo consultar Cloudflare"));
for(const n of [1,7,30,90]){
 assert(buttons.some(b=>b.callback_data==="cc_web:"+n));
 const v=await trafficCb("cc_web:"+n);
 assert(v.reply_markup.inline_keyboard.flat().some(b=>b.text.includes("Actualizar")&&b.callback_data==="cc_web:"+n));
 assert(log.some(([u,b])=>u.endsWith("/rpc/beditour_control_bot")&&b.p_days===n));
}
visits.visits={total:{visits:10,views:20,starts:5,submits:3,contacts:4},previous:2,started:"2026-12-20",mobile:8,channels:[{channel:"google",visits:6}],pages:[{page:"/samana",views:5},{page:"/",views:8}],days:[{day:"2026-12-20",visits:3}]};
visits.commercial={current:{reservations:4,confirmed:1,completed:1,pending:1,cancelled:1}};
const ranked=await trafficCb("cc_web:7");
for(const x of ["Google · 6","Teléfono · 8 · Computadora · 2","Samaná · 5","Inicio · 8","Total · 4","Confirmadas o completadas · 2","20/12 · 3","Clics en WhatsApp · 4","Formularios enviados · 3"])assert(ranked.text.includes(x),x);
assert(ranked.text.indexOf("Inicio · 8")<ranked.text.indexOf("Samaná · 5"));
visits.period.from="2026-11-22";
assert((await trafficCb("cc_web:30")).text.includes("Las visitas se miden desde"));
visits.visits={};
assert((await trafficCb("cc_web:1")).text.includes("Medición no disponible"));
visits="error";
assert((await trafficCb("cc_web:1")).text.includes("No se pudo consultar"));
console.log("Visitas · acceso privado, jornadas RD, periodos, páginas, dispositivos, origen y separación de históricos OK");

// Reservas a medias: por excursión, con enlace, y sin romper las visitas si la consulta falla.
funnel={from:"2026-12-17",to:"2026-12-23",total:{starts:6,submits:1,contacts:1,people:3,people_sent:1,people_left:2,loose:1,loose_sent:0},tours:[{page:"/isla-saona",people:3,people_left:2,loose_left:0},{page:"/buggy",people:0,people_left:0,loose_left:1}],cases:[{day:"2026-12-23",page:"/isla-saona",channel:"direct",lang:"es",mobile:true,people_left:2,loose_left:0,contacts:1},{day:"2026-12-23",page:"/buggy",channel:"google",lang:"de",mobile:false,people_left:0,loose_left:1,contacts:0}]};
const half=await trafficCb("funnel");
for(const x of ["Abrieron el formulario · 3 personas","Lo enviaron · 1 persona","Isla Saona · 2 de 3 personas","Sin poder contar personas · 1 vez","Buggy · 1 vez a medias","23/12 · Isla Saona · móvil · español · desde directo · 2 personas · hubo clic en WhatsApp","https://beditours.com/isla-saona"])assert(half.text.includes(x),x);
assert(half.protect_content&&!/undefined|NaN/.test(half.text));
assert.equal(await trafficCb("funnel",123456777),undefined);assert(!log.length);
cfRows=[row("","/","DO",5)];
assert((await trafficCb("v:7")).text.includes("Isla Saona · 2 de 3 personas")&&log.some(([u,b])=>u.endsWith("/rpc/bt_notify_funnel")&&b.p_days===7));
funnel=null;
const plain=await trafficCb("v:7");assert(plain.text.includes("Visitas: 5")&&!plain.text.includes("Formulario de reserva"));
assert((await trafficCb("funnel")).text.includes("No se pudo leer"));
funnel={from:"2026-12-23",to:"2026-12-23",total:{starts:0,submits:0,contacts:0},tours:[],cases:[]};
assert((await trafficCb("funnel")).text.includes("Nadie abrió el formulario"));
// Informe diario del despachador: un solo envío y reintento solo si Telegram lo rechaza.
await import("../.github/beditours-notifications/dispatcher.ts");
const dispatchFetch=globalThis.fetch;let telegram=200,result;const sentTexts=[];
globalThis.fetch=async(u,o={})=>{
 const url=String(u),body=JSON.parse(o.body||"{}");
 if(url.endsWith("/rpc/bt_notify_call")){if(body.report){result=body.report;return new Response(null,{status:204})}return Response.json({kind:"funnel",email:"qa@example.invalid"})}
 if(url.endsWith("/sendMessage")){sentTexts.push(body);return Response.json({ok:telegram===200},{status:telegram})}
 return dispatchFetch(u,o);
};
const wake=()=>handler(new Request("https://project.invalid/functions/v1/beditours-dispatch",{method:"POST",body:JSON.stringify({dispatch:"11111111-1111-4111-8111-111111111111"})}));
assert.equal((await wake()).status,204);assert.equal(result.sent,true);assert.equal(sentTexts.length,1);assert(sentTexts[0].text.includes("ÚLTIMOS 7 DÍAS")&&sentTexts[0].chat_id==="123456789");
telegram=400;await wake();assert.equal(result.sent,false);
telegram=500;await wake();assert.equal(result.sent,true);
console.log("Reservas a medias · Telegram privado, informe diario, fallo tolerado y sin duplicados OK");
