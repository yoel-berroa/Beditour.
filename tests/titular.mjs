// Titular del pago, aceptación y reclamaciones. Todo simulado; sin red ni cobros.
import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';import fs from 'node:fs';
let handler;const env={SUPABASE_URL:'https://test.invalid',SUPABASE_SERVICE_ROLE_KEY:'test',PAYPAL_LIVE_CLIENT_ID:randomUUID(),PAYPAL_LIVE_CLIENT_SECRET:randomUUID()};
globalThis.Deno={env:{get:k=>env[k]},serve:fn=>{handler=fn}};
const db='https://test.invalid/rest/v1/',path='https://api-m.paypal.com/v2/checkout/orders';
let row,orders,n=0,captures,payer,accepted,seen,broken;
globalThis.fetch=async(url,o={})=>{
 const p=o.body?.startsWith?.('{')?JSON.parse(o.body):undefined;
 if(url===db+'rpc/beditour_payable')return Response.json(!row.paypal_received_usd);
 if(url===db+'rpc/beditour_payer'){if(broken)return new Response('',{status:500});seen.push(p.p);return Response.json({allow:p.p.same!==false||accepted})}
 if(url.startsWith(db+'beditour_reservations?')){if(o.method==='PATCH')Object.assign(row,p);return Response.json([row])}
 if(url.endsWith('/v1/oauth2/token'))return Response.json({access_token:'t',scope:'payments',expires_in:500});
 if(url===path){const id='TITULAR000'+ ++n;orders[id]={...p,id,status:'CREATED',links:[{rel:'approve',href:'https://www.paypal.com/checkoutnow?token='+id}]};return Response.json(orders[id])}
 const m=url.match(/orders\/([A-Z0-9]+)(\/capture)?$/);const q=orders[m[1]];
 if(m[2]){captures++;q.status='COMPLETED';q.purchase_units[0].payments={captures:[{id:'CAPTURA001',amount:q.purchase_units[0].amount,status:'COMPLETED'}]}}
 return Response.json({...q,...(q.status!=='CREATED'&&payer?{payer:{name:payer}}:{})});
};
const {sameName}=await import('../supabase/functions/paypal-live/index.ts');
for(const [a,b,r] of [['Juan Pérez','JUAN PEREZ',true],['Juan Pérez','Pérez Gómez, Juan Carlos',true],['María de la Cruz','Maria Cruz',true],['Jon Smith','J Smith',true],['Katherine Jones','Catherine Jones',true],['Juan','Juan Pérez',true],['Søren Groß','Soren Gross',true],
 ['Juan Pérez','María Pérez',false],['Juan Pérez','Pedro Gómez',false],['Ana López','Ann Lee',false],['J P','Juan Pérez',false],['Juan Pérez','',null],['Иван Петров','Иван Петров',true],['Иван Петров','Ivan Petrov',false]])assert.equal(sameName(a,b),r,a+' / '+b);
const link=randomUUID(),post=async b=>handler(new Request('https://f.invalid',{method:'POST',headers:{'x-forwarded-for':'203.0.113.9, 1.1.1.1','user-agent':'QA'},body:JSON.stringify({link,...b})})),read=async b=>(await post(b)).json();
const ok={accept:true,statement:'Soy titular de la tarjeta y autorizo este pago de prueba.'};
const reset=who=>{row={customer_name:'Juan Pérez',availability:null,reservation_status:'confirmed',payment_status:'pending',excursion:'Isla Saona',excursion_date:'2099-02-03',total_usd:130,reference:'BED-TEST'};orders={};captures=0;accepted=broken=false;seen=[];payer=who};
for(const act of ['create','create_card']){
 reset({given_name:'Juan',surname:'Perez'});
 assert.equal((await post({action:act})).status,409);assert.equal(n,Object.keys(orders).length+n);assert.equal(Object.keys(orders).length,0);
 let r=await read({action:act,...ok});assert.deepEqual([seen[0].op,seen[0].ip,seen[0].statement],['accept','203.0.113.9',ok.statement]);
 orders[r.order].status='APPROVED';r=await read({action:'capture',order:r.order});assert.equal(r.received,130);assert.equal(captures,1);assert(seen.at(-1).paid&&seen.at(-1).same===true);
 // Nombre distinto: no se cobra; al aceptarlo, se completa la misma orden.
 reset({given_name:'Pedro',surname:'Gómez'});r=await read({action:act,...ok});const id=r.order;orders[id].status='APPROVED';
 r=await read({action:'capture',order:id});assert(r.name_hold&&!r.received&&r.can_pay&&!JSON.stringify(r).includes('Pedro')&&!JSON.stringify(r).includes('Juan'));assert.equal(captures,0);
 r=await read({action:'status'});assert(r.name_hold&&!r.approved);
 accepted=true;r=await read({action:'status'});assert.equal(r.approved,id);r=await read({action:'capture',order:id});assert.equal(r.received,130);assert.equal(captures,1);
 // O paga con otro medio: orden nueva y la detenida ya no se puede cobrar.
 reset({given_name:'Pedro',surname:'Gómez'});r=await read({action:act,...ok});const old=r.order;orders[old].status='APPROVED';await read({action:'capture',order:old});
 r=await read({action:act==='create'?'create_card':'create',...ok});assert(r.order&&r.order!==old);assert.equal((await post({action:'capture',order:old})).status,409);assert.equal(captures,0);
 // Si no se puede comprobar, no se cobra. Sin nombre de PayPal, se cobra y se avisa.
 reset({given_name:'Juan',surname:'Pérez'});r=await read({action:act,...ok});orders[r.order].status='APPROVED';broken=true;assert.equal((await post({action:'capture',order:r.order})).status,503);assert.equal(captures,0);
 reset(null);r=await read({action:act,...ok});orders[r.order].status='APPROVED';r=await read({action:'capture',order:r.order});assert.equal(r.received,130);assert(seen.at(-1).same===null&&seen.at(-1).paid);
}
const {payerMail,payerTelegram,payerWhatsapp}=await import('../.github/beditours-notifications/titular.ts');
const x={id:randomUUID(),reference:'BED-AAAAAAAAAAAA',customer:'Ana <b>',payer:'Pedro',tour:'Isla Saona',date:'2026-12-30',total:130,email:'a@example.invalid',phone:'+18095550101',consent:true,link};
for(const lang of ['es','en','fr','pt','it','de']){const m=payerMail({...x,lang},'f');assert(m.text.includes((lang==='es'?'':'/'+lang)+'/pago#'+link)&&!/undefined|\{[nr]\}|<b>Ana/.test(m.html+m.text)&&payerWhatsapp({...x,lang}))}
const hold=payerTelegram({...x,kind:'payer_hold'});assert(hold.reply_markup.inline_keyboard.flat().every(b=>b.url||b.callback_data.length<=64)&&hold.text.includes('No se ha cobrado'));
assert(payerTelegram({...x,kind:'payer_late'}).text.includes('PAGO COBRADO'));
const {shape,disputeMessage,evidencePdf,readDisputes}=await import('../.github/beditours-notifications/disputas.ts');
const raw={dispute_id:'PP-R-ABC-1',create_time:'2026-12-20T10:00:00Z',update_time:'2026-12-20T11:00:00Z',reason:'UNAUTHORISED',status:'WAITING_FOR_SELLER_RESPONSE',dispute_life_cycle_stage:'CHARGEBACK',dispute_channel:'EXTERNAL',dispute_amount:{currency_code:'USD',value:'130.00'},seller_response_due_date:'2026-12-30T10:00:00Z',disputed_transactions:[{seller_transaction_id:'CAPTURA001',invoice_number:'BED-AAAAAAAAAAAA-'+link,buyer:{name:'Pedro'}}]};
const s=shape(raw);assert.deepEqual([s.captures,s.refs],[['CAPTURA001'],['BED-AAAAAAAAAAAA']]);
const proof={...x,people:2,pickup:'Hotel Bávaro (lobby) \\ norte',created:raw.create_time,received:130,received_at:raw.create_time,capture:'CAPTURA001',payers:[{payer:'Pedro',same:false,decision:'ok',auth:{status:'Y',shift:'POSSIBLE'}}],consents:[{at:raw.create_time,statement:ok.statement,ip:'203.0.113.9',agent:'QA'}],checks:[{confirmed:raw.create_time,lat:18.3,lng:-68.8,accuracy:9,ip:'203.0.113.9',agent:'Mozilla/5.0 '.repeat(20),statement:'Sí, estoy'}]};
const msg=disputeMessage(s,'new',proof);assert(msg.includes('CONTRACARGO DEL BANCO')&&msg.includes('+18095550101')&&msg.includes('Responde antes de')&&msg.includes('no reconoce')&&!/undefined|null/.test(msg)&&msg.length<4000);
assert(disputeMessage({...s,captures:[]},'new',null).includes('no corresponde a una reserva'));
assert(disputeMessage({...s,status:'RESOLVED',data:{...s.data,outcome:'RESOLVED_SELLER_FAVOUR'}},'change',proof).includes('A tu favor'));
fs.writeFileSync(process.env.PDF_OUT||'/dev/null',evidencePdf(proof));
const old=globalThis.fetch;let status=200;globalThis.fetch=async u=>String(u).includes('token')?Response.json({access_token:'t'}):String(u).includes('?')?(status===200?Response.json({items:[raw]}):new Response('{}',{status})):Response.json(raw);
assert.equal((await readDisputes('a','b',{},true)).items.length,1);assert.equal((await readDisputes('a','b',{'PP-R-ABC-1':raw.update_time},false)).items.length,0);status=403;assert((await readDisputes('a','b',{},true)).permission);globalThis.fetch=old;
console.log('Titular del pago, aceptación, reclamaciones y PDF OK');
