// Titular del pago, aceptación y reclamaciones. Todo simulado; sin red ni cobros.
import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';import fs from 'node:fs';
let handler;const env={SUPABASE_URL:'https://test.invalid',SUPABASE_SERVICE_ROLE_KEY:'test',PAYPAL_LIVE_CLIENT_ID:randomUUID(),PAYPAL_LIVE_CLIENT_SECRET:randomUUID()};
globalThis.Deno={env:{get:k=>env[k]},serve:fn=>{handler=fn}};
const db='https://test.invalid/rest/v1/',api='https://api-m.paypal.com',path=api+'/v2/checkout/orders';
let row,orders,n=0,moves,payer,state,seen,broken,noAuth,noCapture;
// Imita la decisión de la base: nombre distinto o tarjeta ajena se retiene hasta que se decida.
const check=p=>{seen.push(p);if(p.op==='accept'){state.owner=p.owner;return{ok:true}}if(p.op==='settled'){state.settled=p.outcome;return{ok:true}}
 if(p.op==='hold'){state.told=true;state.held=p.held;state.amount=p.amount}else state.bad=p.same===false||state.owner!=='own';
 return{allow:state.decision!=='no'&&(state.decision==='ok'||!!p.paid||!state.bad),decision:state.decision||null,token:'tok',until:'2099-01-01T00:00:00Z',sent:!!state.sent,told:!!state.told,held:!!state.held,friend:state.owner!=='own'}};
globalThis.fetch=async(url,o={})=>{
 const p=/^[{[]/.test(o.body||'')?JSON.parse(o.body):undefined;
 if(url===db+'rpc/beditour_payable')return Response.json(!row.paypal_received_usd);
 if(url===db+'rpc/beditour_payer')return broken?new Response('',{status:500}):Response.json(check(p.p));
 if(url.startsWith(db+'beditour_reservations?')){
  if(o.method==='PATCH'){const q=new URL(url).searchParams;for(const k of ['paypal_state','paypal_attempt'])if(q.get(k)!==(row[k]?'eq.'+row[k]:'is.null'))return Response.json([]);Object.assign(row,p)}
  return Response.json([row]);
 }
 if(url.endsWith('/v1/oauth2/token'))return Response.json({access_token:'t',scope:'payments',expires_in:500});
 if(url===path){const id='TITULAR000'+ ++n;orders[id]={...p,id,status:'CREATED',links:[{rel:'approve',href:'https://www.paypal.com/checkoutnow?token='+id}]};return Response.json(orders[id])}
 const a=url.match(/payments\/authorizations\/(\w+)\/(capture|void)$/);
 if(a){
  const q=Object.values(orders).find(v=>v.purchase_units[0].payments?.authorizations?.[0].id===a[1]),h=q.purchase_units[0].payments.authorizations[0];moves.push(a[2]);
  if(noCapture)return new Response('{}',{status:422});
  if(a[2]==='void'){h.status='VOIDED';return new Response(null,{status:204})}
  assert.deepEqual(p,{amount:{currency_code:'USD',value:'130.00'},final_capture:true});assert(o.headers['PayPal-Request-Id'].startsWith('p-'));
  h.status='CAPTURED';q.purchase_units[0].payments.captures=[{id:'CAPTURA002',amount:h.amount,status:'COMPLETED'}];return Response.json({});
 }
 const m=url.match(/orders\/([A-Z0-9]+)(?:\/(capture|authorize))?$/),q=orders[m[1]];
 if(o.method==='PATCH'){assert.equal(p[0].path,'/intent');q.intent=p[0].value;return new Response(null,{status:204})}
 if(m[2]==='authorize'){if(noAuth)return new Response('{}',{status:422});assert.equal(q.intent,'AUTHORIZE');moves.push('authorize');q.status='COMPLETED';q.purchase_units[0].payments={authorizations:[{id:'RETENIDO01',amount:q.purchase_units[0].amount,status:'CREATED'}]}}
 if(m[2]==='capture'){assert.equal(q.intent,'CAPTURE');moves.push('charge');q.status='COMPLETED';q.purchase_units[0].payments={captures:[{id:'CAPTURA001',amount:q.purchase_units[0].amount,status:'COMPLETED'}]}}
 return Response.json({...q,...(q.status!=='CREATED'&&payer?{payer:{name:payer}}:{})});
};
const {sameName}=await import('../supabase/functions/paypal-live/index.ts');
for(const [a,b,r] of [['Juan Pérez','JUAN PEREZ',true],['Juan Pérez','Pérez Gómez, Juan Carlos',true],['María de la Cruz','Maria Cruz',true],['Jon Smith','J Smith',true],['Katherine Jones','Catherine Jones',true],['Juan','Juan Pérez',true],['Søren Groß','Soren Gross',true],
 ['Juan Pérez','María Pérez',false],['Juan Pérez','Pedro Gómez',false],['Ana López','Ann Lee',false],['J P','Juan Pérez',false],['Juan Pérez','',null],['Иван Петров','Иван Петров',true],['Иван Петров','Ivan Petrov',false]])assert.equal(sameName(a,b),r,a+' / '+b);
const link=randomUUID(),post=async b=>handler(new Request('https://f.invalid',{method:'POST',headers:{'x-forwarded-for':'203.0.113.9, 1.1.1.1','user-agent':'QA'},body:JSON.stringify({link,...b})})),read=async b=>(await post(b)).json();
const ok={accept:true,owner:'own',statement:'Soy titular de la tarjeta y autorizo este pago de prueba.'},bad={given_name:'Pedro',surname:'Gómez'},good={given_name:'Juan',surname:'Perez'};
const reset=who=>{row={customer_name:'Juan Pérez',availability:null,reservation_status:'confirmed',payment_status:'pending',excursion:'Isla Saona',excursion_date:'2099-02-03',total_usd:130,reference:'BED-TEST'};orders={};moves=[];state={};broken=noAuth=noCapture=false;seen=[];payer=who};
for(const act of ['create','create_card']){
 const pay=async(who,owner='own')=>{reset(who);const r=await read({action:act,...ok,owner});orders[r.order].status='APPROVED';return r.order};
 // Normal: se cobra directo, sin retención.
 reset(good);assert.equal((await post({action:act})).status,409);assert.equal((await post({action:act,...ok,owner:'x'})).status,409);assert.equal(Object.keys(orders).length,0);
 let id=await pay(good),r=await read({action:'capture',order:id});assert.deepEqual([seen[0].op,seen[0].ip,seen[0].owner],['accept','203.0.113.9','own']);assert.equal(r.received,130);assert.deepEqual(moves,['charge']);
 // Sospechoso y tarjeta ajena: se retiene, no se cobra.
 for(const [who,owner] of [[bad,'own'],[good,'friend'],[bad,'partner']]){
  id=await pay(who,owner);r=await read({action:'capture',order:id});
  assert.deepEqual([r.hold.state,r.hold.held,r.hold.link,r.hold.friend,r.received,r.can_pay],['waiting',true,'tok',owner!=='own',0,false]);assert(!JSON.stringify(r).includes('Pedro')&&!JSON.stringify(r).includes('Juan'));assert.deepEqual(moves,['authorize']);assert.equal(state.amount,130);
  await read({action:'capture',order:id});await read({action:'status'});await read({action:act,...ok});assert.deepEqual(moves,['authorize']);assert.equal(row.paypal_state,'pending');
  state.decision='ok';r=await read({action:'status'});assert.equal(r.received,130);assert.deepEqual(moves,['authorize','capture']);assert.equal(state.settled,'charged');assert.equal(row.paypal_capture_id,'CAPTURA002');
  await read({action:'status'});assert.equal(moves.length,2);
 }
 // Rechazado: se suelta y la reserva queda sin pagar.
 id=await pay(bad);await read({action:'capture',order:id});state.decision='no';r=await read({action:'status'});assert.deepEqual([r.hold.state,r.received,row.paypal_state,row.payment_status],['released',0,null,'pending']);assert.deepEqual(moves,['authorize','void']);assert.equal(state.settled,'released');
 // PayPal falla al cobrar: sigue retenido y se reintenta.
 id=await pay(bad);await read({action:'capture',order:id});state.decision='ok';noCapture=true;r=await read({action:'status'});assert.deepEqual([r.hold.state,r.received,row.paypal_state],['approved',0,'pending']);noCapture=false;r=await read({action:'status'});assert.equal(r.received,130);
 // PayPal no permite retener: no se cobra, y al aprobar se cobra la orden original.
 id=await pay(bad);noAuth=true;r=await read({action:'capture',order:id});assert.deepEqual([r.hold.held,r.received,r.can_pay,row.paypal_state,orders[id].intent],[false,0,true,'created','CAPTURE']);assert.deepEqual(moves,[]);
 r=await read({action:'status'});assert(r.hold&&!r.approved);state.decision='ok';r=await read({action:'status'});assert.equal(r.approved,id);r=await read({action:'capture',order:id});assert.equal(r.received,130);assert.deepEqual(moves,['charge']);
 // Se cortó justo al retener.
 id=await pay(bad);row.paypal_state='pending';r=await read({action:'status'});assert.equal(r.hold.state,'waiting');assert.deepEqual(moves,['authorize']);
 // Sin poder comprobar no se cobra. Sin nombre de PayPal, se cobra y se avisa.
 id=await pay(good);broken=true;assert.equal((await post({action:'capture',order:id})).status,503);assert.deepEqual(moves,[]);
 id=await pay(null);r=await read({action:'capture',order:id});assert.equal(r.received,130);assert(seen.at(-1).same===null&&seen.at(-1).paid);
}
const {payerMail,payerTelegram,payerWhatsapp,identityLink}=await import('../.github/beditours-notifications/titular.ts');
const x={id:randomUUID(),reference:'BED-AAAAAAAAAAAA',customer:'Ana <b>',payer:'Pedro',tour:'Isla Saona',date:'2026-12-30',total:130,email:'a@example.invalid',phone:'+18095550101',consent:true,link};
const base={...x,token:link,until:'2026-12-29T04:00:00Z',held:true,reasons:['name'],need_photo:true,amount:130};
const kinds=[['id_request',{}],['id_request',{held:false}],['id_request',{reasons:['friend']}],['id_request',{reasons:['several'],need_photo:false}],['payer_ok',{}],['id_ok',{}],['id_no',{}]];
for(const lang of ['es','en','fr','pt','it','de']){
 const all=kinds.map(([kind,v])=>payerMail({...base,...v,kind,lang},'f'));assert.equal(new Set(all.map(m=>m.subject)).size,7);
 for(const [i,m] of all.entries()){assert(!/undefined|\{[nru]\}|<b>Ana/.test(m.html+m.text),lang+i);assert(m.text.includes(i<4?identityLink({...base,lang}):(lang==='es'?'':'/'+lang)+'/pago#'+link))}
}
const hold=payerTelegram({...base,kind:'id_hold',reasons:['partner','soon']});assert(hold.reply_markup.inline_keyboard.flat().every(b=>b.url||b.callback_data.length<=64)&&hold.text.includes('de su pareja')&&hold.text.includes('dueño de la tarjeta')&&decodeURIComponent(hold.reply_markup.inline_keyboard[0][0].url).includes('/verificar?l=es#'+link));
const {refusedWhatsapp}=await import('../.github/beditours-notifications/titular.ts');for(const lang of ['es','en','fr','pt','it','de'])for(const tour of ['Isla Saona','Barco privado']){const u=decodeURIComponent(refusedWhatsapp({...base,lang,tour}));assert(u.includes('BED-AAAAAAAAAAAA')&&!/[{}]|undefined/.test(u))}assert(payerTelegram({...base,kind:'id_expired'}).reply_markup.inline_keyboard[0][0].url.includes('text='));
for(const kind of ['payer_late','payer_unknown','id_expired','id_remind','id_charged','id_failed'])assert(!/undefined|null/.test(payerTelegram({...base,kind}).text));
// Subida de la foto o la conformidad
let first,calls,tgFail;Object.assign(env,{TELEGRAM_BOT_TOKEN:'123456789:'+'a'.repeat(35),TELEGRAM_CHAT_ID:'12345678'});
globalThis.fetch=async(url,o)=>{
 if(url.endsWith('/rpc/beditour_identity')){const p=JSON.parse(o.body).p;calls.push(p.op);if(p.op==='sent'){first.sent=true;calls.push(p);return Response.json({old:77})}return Response.json(p.op==='claim'?first.open?{...first,...base}:{error:true}:first)}
 calls.push(url.split('/').pop());if(o.body instanceof FormData)calls.push(o.body.get('caption')||o.body.get('text'));return tgFail?Response.json({ok:false},{status:400}):Response.json({ok:true,result:{message_id:9}});
};
await import('../supabase/functions/identidad/index.ts');
const start=v=>{first={id:x.id,reference:x.reference,open:true,photo:true,sent:false,...v};calls=[];tgFail=false},say=encodeURIComponent('Soy el dueño de la tarjeta y autorizo este pago.');
const jpg=new Uint8Array(9000).fill(1);jpg.set([255,216,255]);
const send=(body,h={})=>handler(new Request('https://f.invalid',{method:'POST',headers:{'x-token':link,...h},body}));
start();let r=await(await send('{}')).json();assert(r.ok&&!('id' in r));assert(!calls.includes('claim'));
assert.equal((await send('{}',{'x-statement':say})).status,400);assert.equal((await send(jpg,{'content-type':'image/jpeg'})).status,400);assert.equal((await send(new Uint8Array(9000),{'content-type':'image/jpeg','x-statement':say})).status,400);assert(!calls.includes('sendPhoto'));
r=await(await send(jpg,{'content-type':'image/jpeg','x-statement':say,'x-document':'license'})).json();assert(calls.some(c=>typeof c==='string'&&c.includes('Documento: Licencia de conducir'))&&calls.find(c=>c.op==='sent').document==='license');assert(r.sent&&calls.includes('sendPhoto')&&calls.includes('deleteMessage')&&calls.find(c=>c.op==='sent').photo===true&&calls.find(c=>c.op==='sent').statement.startsWith('Soy el dueño'));
start({photo:false});r=await(await send('{}',{'x-statement':say})).json();assert(r.sent&&calls.includes('sendMessage')&&calls.find(c=>c.op==='sent').photo===false);
start();tgFail=true;assert.equal((await send(jpg,{'content-type':'image/jpeg','x-statement':say})).status,503);assert(!calls.includes('sent'));
start({open:false});await send(jpg,{'content-type':'image/jpeg','x-statement':say});assert(!calls.includes('sendPhoto'));
const {shape,disputeMessage,evidencePdf,readDisputes}=await import('../.github/beditours-notifications/disputas.ts');
const raw={dispute_id:'PP-R-ABC-1',create_time:'2026-12-20T10:00:00Z',update_time:'2026-12-20T11:00:00Z',reason:'UNAUTHORISED',status:'WAITING_FOR_SELLER_RESPONSE',dispute_life_cycle_stage:'CHARGEBACK',dispute_channel:'EXTERNAL',dispute_amount:{currency_code:'USD',value:'130.00'},seller_response_due_date:'2026-12-30T10:00:00Z',disputed_transactions:[{seller_transaction_id:'CAPTURA001',invoice_number:'BED-AAAAAAAAAAAA-'+link,buyer:{name:'Pedro'}}]};
const s=shape(raw);assert.deepEqual([s.captures,s.refs],[['CAPTURA001'],['BED-AAAAAAAAAAAA']]);
const proof={...x,people:2,pickup:'Hotel Bávaro (lobby) \\ norte',created:raw.create_time,received:130,received_at:raw.create_time,capture:'CAPTURA001',payers:[{payer:'Pedro',same:false,decision:'ok',identity:raw.create_time,agreed:{at:raw.create_time,statement:'Soy el dueño y autorizo',ip:'203.0.113.7',agent:'QA'},auth:{status:'Y',shift:'POSSIBLE'}}],consents:[{at:raw.create_time,statement:ok.statement,ip:'203.0.113.9',agent:'QA'}],checks:[{confirmed:raw.create_time,lat:18.3,lng:-68.8,accuracy:9,ip:'203.0.113.9',agent:'Mozilla/5.0 '.repeat(20),statement:'Sí, estoy'}]};
const msg=disputeMessage(s,'new',proof);assert(msg.includes('CONTRACARGO DEL BANCO')&&msg.includes('+18095550101')&&msg.includes('Responde antes de')&&msg.includes('no reconoce')&&!/undefined|null/.test(msg)&&msg.length<4000);
assert(disputeMessage({...s,captures:[]},'new',null).includes('no corresponde a una reserva'));
assert(disputeMessage({...s,status:'RESOLVED',data:{...s.data,outcome:'RESOLVED_SELLER_FAVOUR'}},'change',proof).includes('A tu favor'));
fs.writeFileSync(process.env.PDF_OUT||'/dev/null',evidencePdf(proof));
const old=globalThis.fetch;let status=200;globalThis.fetch=async u=>String(u).includes('token')?Response.json({access_token:'t'}):String(u).includes('?')?(status===200?Response.json({items:[raw]}):new Response('{}',{status})):Response.json(raw);
assert.equal((await readDisputes('a','b',{},true)).items.length,1);assert.equal((await readDisputes('a','b',{'PP-R-ABC-1':raw.update_time},false)).items.length,0);status=403;assert((await readDisputes('a','b',{},true)).permission);globalThis.fetch=old;
console.log('Titular del pago, aceptación, reclamaciones y PDF OK');
