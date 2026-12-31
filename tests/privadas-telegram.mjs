import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const R="BED-AAAAAAAAAAAA",I="11111111-1111-4111-8111-111111111111";let handler,log=[],id=0,prompt=null,mode="ok",vessels=[],mid=100;
const env={TELEGRAM_BOT_TOKEN:"123456:ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijk",TELEGRAM_CHAT_ID:"123456789",SUPABASE_URL:"https://project.invalid",SUPABASE_SERVICE_ROLE_KEY:"QA-only",RESEND_API_KEY:"qa"};
globalThis.Deno={env:{get:k=>env[k]},serve:fn=>handler=fn};
const base={ref:R,tour:"Lancha privada",date:"2027-01-12",customer:"Ana <b>",phone:"+18095550101",lang:"en",people:4,pickup:"Hotel",total:1050,deposit:420,state:"requested",policy:true};
let bal={amount:630,method:null,open:true,link:'22222222-2222-4222-8222-222222222222'},override={},notice=null,dolphin={ref:R,hotel:'Viva',date:'2027-01-18',paid:false,days:['2027-01-14','2027-01-21','2027-01-25'],details:{state:'requested',rev:3,requested:'B',route:{zone:'Bayahibe',slots:{B:['08:45']}}}};
globalThis.fetch=async(u,o={})=>{
 const url=String(u),b=JSON.parse(o.body||"{}");log.push([url,b]);
 if(url.endsWith('bt_notify_bot')){const p=b.p;if(p.op==='prompt'){prompt=p;return Response.json(true)}if(p.op==='answer')return Response.json(prompt&&p.id===prompt.id?{ref:prompt.ref,op:prompt.key}:null);return Response.json(true)}
 if(url.endsWith('beditour_social_telegram')||url.includes('social'))return Response.json({handled:false});
 if(url.endsWith('bt_notify_dolphin')){if(b.p.op==='propose'&&b.p.date==='2027-12-25')return Response.json({code:'P0001'},{status:400});return Response.json(dolphin)}
 if(url.endsWith('bt_notify_private')){const p=b.p;
  if(p.op==='list')return Response.json([{...base,customer:"Ana"},{...base,ref:'BED-BBBBBBBBBBBB',state:'approved',vessel:'LANCHA1'},{...base,ref:'BED-CCCCCCCCCCCC',state:'secured',paid:true}]);
  if(p.op==='read')return Response.json({...base,...override,vessels:vessels.length?vessels:undefined,days:["2027-01-11","2027-01-13","2027-01-14"]});
  if(p.op==='prepare'&&p.action==='propose')return Response.json({...base,intent:I,offer:p.date,asked:base.date});
  if(p.op==='balance_link')return Response.json(mode==='closed'?{error:'BALANCE_CLOSED',ref:R}:{...base,state:'secured',consent:true,balance:bal});
  if(p.op==='prepare'&&p.action==='cash')return Response.json({...base,state:'secured',intent:I,action:'cash',balance:bal});
  if(p.op==='prepare'&&p.action==='assign')return Response.json({...base,state:'secured',intent:I,action:'assign',vessel:p.vessel});
  if(p.op==='prepare')return Response.json(p.action==='approve'&&!/^[A-Z0-9 ]+$/i.test(p.vessel)?{error:"BEDITOUR_VESSEL_REQUIRED",ref:R}:{...base,intent:I,vessel:p.vessel});
  if(mode==='cash')return Response.json({...base,state:'secured',action:'cash',paid:true,balance:bal});
  if(mode==='assign')return Response.json({...base,state:'secured',action:'assign',vessel:'LANCHA1'});
  if(mode==='again')return Response.json({again:true,ref:R,state:"approved"});
  if(mode==='occupied')return Response.json({error:"OCCUPIED",ref:R});
  if(mode==='propose')return Response.json({...base,state:'proposed',asked:base.date,date:'2027-01-13'});
  if(mode==='reject')return Response.json({...base,state:"rejected"});
  return Response.json({...base,state:"approved",vessel:"LANCHA1",link:I});}
 if(url.endsWith('beditour_notice_take'))return Response.json(notice);
 if(url.endsWith('beditour_notice_finish'))return new Response(null,{status:204});
 if(url.startsWith('https://api.resend.com'))return Response.json({id:"m"});
 if(url.startsWith('https://api.telegram.org'))return Response.json({ok:true,result:{message_id:++mid}});
 throw Error('unexpected '+url);
};
await import('../.github/beditours-notifications/operations.ts');
const auth=createHash('sha256').update("beditours-webhook-v1:"+env.TELEGRAM_BOT_TOKEN+":"+env.SUPABASE_SERVICE_ROLE_KEY).digest('hex');
const send=async(x,who=123456789)=>{log=[];const from={id:who,is_bot:false},chat={type:"private",id:who};
 const u=x.data?{callback_query:{id:"q",data:x.data,from,message:{chat,from:{is_bot:true}}}}:{message:{chat,from,text:x.text,...(x.reply?{reply_to_message:{message_id:x.reply,from:{is_bot:true}}}:{})}};
 assert.equal((await handler(new Request("https://project.invalid/functions/v1/beditours-operations",{method:"POST",headers:{"X-Telegram-Bot-Api-Secret-Token":auth},body:JSON.stringify({update_id:++id,...u})}))).status,204);
 const m=log.filter(([u])=>u.endsWith('/sendMessage')).at(-1)?.[1];for(const b of m?.reply_markup?.inline_keyboard?.flat()||[])if(b.callback_data)assert(Buffer.byteLength(b.callback_data)<=64,b.callback_data);
 return {m,text:m?.text||"",keys:JSON.stringify(m?.reply_markup||{}),ops:log.filter(([u])=>u.endsWith('bt_notify_private')).map(([,b])=>b.p.op)}};
let r=await send({data:"pvgo:"+I},987654321);assert.equal(log.length,0);
r=await send({text:"/menu"});assert.match(r.keys,/Reservas privadas/);
r=await send({text:"/privadas"});assert.match(r.text,/Por responder: 1[\s\S]*Falta el anticipo: 1[\s\S]*Confirmadas, falta el 60 %: ninguna[\s\S]*Pagadas por completo: 1/);assert.match(r.keys,/LANCHA1.*pv:BED-BBBBBBBBBBBB:open/);assert.match(r.keys,new RegExp("pv:"+R+":open"));
r=await send({data:"pv:"+R+":open"});assert.match(r.text,/US\$420/);assert.match(r.keys,/:approve/);
r=await send({data:"pv:"+R+":approve"});assert(r.m.reply_markup.force_reply);assert.equal(prompt.key,"vessel");assert.deepEqual(r.ops,["read"]);
r=await send({text:"lancha 1",reply:prompt.id});assert.match(r.text,/CONFIRMAR APROBACIÓN/);assert.deepEqual(r.ops,["prepare"]);assert.match(r.keys,new RegExp("pvgo:"+I));
r=await send({text:"@@",reply:prompt.id});assert.match(r.text,/solo admite letras/);
vessels=[{code:"A".repeat(40),busy:false},{code:"LANCHA2",busy:true}];
r=await send({data:"pv:"+R+":approve"});assert.match(r.text,/Ocupadas ese día: LANCHA2/);assert(!r.keys.includes("pvu:"+R+":LANCHA2"));
r=await send({data:"pvu:"+R+":LANCHA1"});assert.deepEqual(r.ops,["prepare"]);
r=await send({data:"pvgo:"+I});assert.match(r.text,/✅ Aprobada/);const wa=new URL(r.m.reply_markup.inline_keyboard[0][0].url);assert.equal(wa.pathname,"/18095550101");assert.match(wa.searchParams.get("text"),/private speedboat[\s\S]*US\$420[\s\S]*\/en\/pago#1111/);
mode="again";r=await send({data:"pvgo:"+I});assert.match(r.text,/Ya estaba hecho/);
mode="occupied";r=await send({data:"pvgo:"+I});assert.match(r.text,/ya está apartada/);
r=await send({data:"pv:"+R+":reject"});assert.match(r.text,/CONFIRMAR RECHAZO/);assert.deepEqual(r.ops,["prepare"]);
mode="reject";r=await send({data:"pvgo:"+I});assert.match(r.text,/Sin cobro/);
r=await send({data:"pv:"+R+":date"});assert.match(r.keys,new RegExp("pvd:"+R+":2027-01-13"));
r=await send({data:"pvd:"+R+":2027-01-13"});assert.match(r.text,/Nueva fecha: mié 13\/01\/2027/);
r=await send({data:"pv:"+R+":write"});assert.equal(prompt.key,"newdate");
r=await send({text:"15/01/2027",reply:prompt.id});assert.match(r.text,/15\/01\/2027/);
r=await send({text:"mañana",reply:prompt.id});assert.match(r.text,/No entendí la fecha/);assert.deepEqual(r.ops,[]);
mode="propose";r=await send({data:"pvgo:"+I});assert.match(r.text,/Propuesta enviada/);assert.match(new URL(r.m.reply_markup.inline_keyboard[0][0].url).searchParams.get("text"),/on Jan 12, 2027, but we can take you on Jan 13, 2027/);
const {parseDate}=await import('../.github/beditours-notifications/privadas.ts'),now=new Date("2026-12-23T02:00:00Z");
assert.deepEqual(["5/1","31/12","22/12","30-2-2027","2027-1-5","x"].map(t=>parseDate(t,now)),["2027-01-05","2026-12-31","2026-12-22",null,"2027-01-05",null]);
for(const bad of ["pvgo:x","pv:BED-1:approve","pv:"+R+":borrar","pvu:"+R+":a b"]){r=await send({data:bad});assert.deepEqual(r.ops,[])}
override={state:'secured',instant:true};vessels=[{code:'LANCHA1',busy:false}];
r=await send({data:"pv:"+R+":open"});assert.match(r.text,/sin asignar/);assert.match(r.keys,/:assign/);assert(!r.keys.includes(':reject'));
r=await send({data:"pv:"+R+":assign"});assert.match(r.keys,new RegExp("pva:"+R+":LANCHA1"));
r=await send({data:"pva:"+R+":LANCHA1"});assert.match(r.text,/CONFIRMAR EMBARCACIÓN/);
mode="assign";r=await send({data:"pvgo:"+I});assert.match(r.text,/🛥 Asignada/);
r=await send({data:"pv:"+R+":newa"});assert.equal(prompt.key,"vessela");r=await send({text:"lancha 9",reply:prompt.id});assert.match(r.text,/CONFIRMAR EMBARCACIÓN/);
override={state:'approved',instant:true,payable:false};r=await send({data:"pv:"+R+":open"});assert.match(r.text,/Reserva directa[\s\S]*Ya es para mañana/);assert.match(r.keys,/Cancelar reserva/);
for(const [m,yes,no] of [['cash',':cash',':link'],['card',':link',':cash'],['paypal',':link',':cash']]){
 bal.method=m;override={state:'secured',vessel:'L1',balance:bal};r=await send({data:"pv:"+R+":open"});assert.match(r.text,/Por cobrar \(60 %\): US\$630/);assert(r.keys.includes(yes)&&!r.keys.includes(no),r.keys);
}
r=await send({data:"pv:"+R+":pay"});assert(r.keys.includes(':cash')&&r.keys.includes(':link'));
r=await send({data:"pv:"+R+":cash"});assert.match(r.text,/¿Ya tienes en la mano US\$630/);assert.deepEqual(r.ops,["prepare"]);
mode="cash";r=await send({data:"pvgo:"+I});assert.match(r.text,/PAGADA POR COMPLETO/);
r=await send({data:"pv:"+R+":link"});assert.deepEqual(r.ops,["balance_link"]);assert.match(r.text,/\/en\/pago#22222222/);assert(r.keys.includes('wa.me/18095550101'));
mode="closed";r=await send({data:"pv:"+R+":link"});assert.match(r.text,/ya está pagado/);
override={state:'secured',vessel:'L1',paid:true,balance:{...bal,open:false}};r=await send({data:"pv:"+R+":open"});assert.match(r.text,/Pago: completo/);assert(!r.keys.includes(':cash'));
override={};
const df=a=>send({data:"df:"+R+":"+a+".3"}),sent=()=>log.filter(([u])=>u.endsWith('bt_notify_dolphin')).map(([,b])=>b.p).filter(p=>p.op==='propose');
r=await df("list");assert.match(r.text,/no tiene otro turno.*lunes y jueves/);assert.match(r.keys,/d20270121\.3/);
r=await df("d20270121");assert.match(r.text,/jue 21\/01\/2027 · turno único · recogida 8:45 am/);assert.deepEqual(sent(),[]);assert.match(r.keys,/y20270121B\.3/);
r=await df("y20270121B");assert.match(r.text,/Propuesta enviada/);assert.deepEqual(sent(),[{op:"propose",ref:R,rev:3,slot:"B",date:"2027-01-21"}]);
r=await df("y20271225B");assert.match(r.text,/No se pudo proponer ese día/);
r=await df("write");assert.equal(prompt.key,"dfdate");r=await send({text:"25/1/2027",reply:prompt.id});assert.match(r.text,/lun 25\/01\/2027/);
r=await send({text:"luego",reply:prompt.id});assert.match(r.text,/No entendí/);
dolphin={...dolphin,hotel:'Majestic',details:{...dolphin.details,requested:'3',route:{zone:'Bávaro',slots:{1:['07:50'],3:['09:50'],5:['12:20']}}}};
r=await df("list");assert.match(r.keys,/slot1\.3.*slot5\.3.*otro día/);assert(!r.keys.includes('slot3'));
r=await df("d20270121");assert.match(r.text,/¿Qué turno/);assert.match(r.keys,/d202701213\.3/);
r=await df("d202701215");assert.match(r.keys,/y202701215\.3/);
r=await send({data:"df:"+R+":d20270121.2"});assert.match(r.text,/ya cambió/);
const {compose}=await import('../supabase/functions/booking-notices/index.ts');
for(const lang of ["es","en","fr","pt","it","de"])for(const event of ["proposed","approved","rejected","secured"]){
 notice={event,lang,customer:"Ana <b>",tour:"Barco privado",date:"2027-01-12",reference:R,deposit:1026,email:"qa@example.invalid",whatsapp:"+18095550101",link:event==="approved"?I:null};
 const c=compose(notice);assert(!/undefined|\{a\}/.test(JSON.stringify(c)));
 if(event==="approved"){assert.equal(c.link,"https://beditours.com"+(lang==="es"?"":"/"+lang)+"/pago#"+I);assert.match(c.message,/US\$1026/)}
 log=[];assert.equal((await handler(new Request("https://x.invalid",{method:"POST",body:JSON.stringify({ticket:I})}))).status,204);
 const mail=log.find(([u])=>u.includes('resend'))[1];assert(mail.html.includes("&lt;b&gt;")&&!mail.html.includes("<b>Ana"));assert.equal(mail.to[0],"qa@example.invalid");
 assert.equal(log.at(-1)[1].p_email,"accepted");assert(!log.some(([u])=>u.includes('graph.facebook')));
}
console.log('Privadas por Telegram: autorización, unidad, confirmación única, rechazo, otra fecha, delfines (turno u otro día) y 24 correos en 6 idiomas OK');
