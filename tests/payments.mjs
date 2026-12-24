// Run with Node 24. Every provider and storage request is intercepted. No network access.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
let handler;
const env={SUPABASE_URL:'https://test.invalid',SUPABASE_SERVICE_ROLE_KEY:'test',
 PAYPAL_LIVE_CLIENT_ID:randomUUID(),PAYPAL_LIVE_CLIENT_SECRET:randomUUID()};
globalThis.Deno={env:{get:k=>env[k]},serve:fn=>{handler=fn}};
const json=obj=>Response.json(obj);
const post=async body=>handler(new Request('https://function.invalid',{method:'POST',body:JSON.stringify(body)}));
const read=async body=>(await post(body)).json();
let row,captures,order,count;
const db='https://test.invalid/rest/v1/';
const pp='https://api-m.paypal.com';
const path=pp+'/v2/checkout/orders';
const id='SANDBOXTEST01';
globalThis.fetch=async (url,opts)=>{
 const payload=opts.body&&opts.body.startsWith('{')?JSON.parse(opts.body):undefined;
 if(url===db+'rpc/beditour_payer')return json({allow:true});
 if(url===db+'rpc/beditour_payable')return json((row.availability==='approved'||row.availability==null)&&!row.paypal_received_usd);
 if(url.startsWith(db+'beditour_reservations?')){
  if(opts.method==='PATCH'){
   const params=new URL(url).searchParams;
   for(const name of ['availability','reservation_status','payment_status','paypal_state','paypal_attempt']){
    if(params.has(name))assert.equal(params.get(name),row[name]?'eq.'+row[name]:'is.null');
   }
   Object.assign(row,payload);
  }
  return json([row]);
 }
 count++;
 if(url===pp+'/v1/oauth2/token')return json({access_token:'test',scope:'payments',expires_in:500});
 if(url===path){
  order={...payload,id,status:'CREATED',links:[{rel:'approve',href:'https://www.paypal.com/checkoutnow?token='+id}]};
  return json(order);
 }
 if(url===path+'/'+id+'/capture'){
  captures++;
  assert.equal(order.status,'APPROVED');
  assert.equal(opts.headers['PayPal-Request-Id'],'p-'+row.paypal_attempt);
  order.status='COMPLETED';
  order.purchase_units[0].payments={captures:[{id:'TESTCAPTURE1',amount:order.purchase_units[0].amount,status:'COMPLETED'}]};
  return json(order);
 }
 if(url===path+'/'+id)return json(order);
 throw Error('Unrecognized test URL');
};
await import('../supabase/functions/paypal-live/index.ts');
for(const [excursion,prices] of [['Barco privado',[2565,3675,4785,5895,6995,7995]],['Lancha privada',[1050,1995,2995,3995]]]){
 for(const total_usd of prices){
  count=captures=0;
  row={availability:'requested',reservation_status:'pending',payment_status:'pending',excursion,excursion_date:'2099-02-03',total_usd,reference:'BED-TEST'};
  const link=randomUUID(),create={action:'create',link,accept:true,owner:'own',statement:'Acepto el pago y la política de cancelación (prueba).'},capture={action:'capture',link,order:id};
  assert.equal((await post(create)).status,409);
  assert.equal((await post(capture)).status,409);
  assert.equal(count,0);
  row.availability='approved';
  const response=await read(create);
  assert.equal(response.amount,total_usd*0.4);
  const money=order.purchase_units[0].amount;
  assert.deepEqual(money,{currency_code:'USD',value:(total_usd*0.4).toFixed(2)});
  assert.equal((await post(capture)).status,409);
  order.status='APPROVED';money.currency_code='EUR';
  assert.equal((await post(capture)).status,409);
  money.currency_code='USD';assert.equal(captures,0);
  const result=await read(capture);
  assert.equal(result.reservation,'confirmed');
  assert.equal(result.received,total_usd*0.4);
  assert.equal(result.payment,'pending');
  assert.equal(result.can_pay,false);
  assert.equal((await read(capture)).received,total_usd*0.4);
  assert.equal(captures,1);
 }
}
console.log('10 private tiers, no pre-approval checkout, currency, 40%, confirmation, duplicate capture OK');
// Live guest card: same canonical booking amount and one order/capture, no wallet redirect.
for(const [excursion,total_usd,availability] of [['Isla Saona',65,null],['Lancha privada',1050,'approved']]){
  row={availability,reservation_status:availability?'pending':'confirmed',payment_status:'pending',excursion,excursion_date:'2099-02-03',total_usd,reference:'BED-CARD'};
  captures=0;
  const link=randomUUID(), card={action:'create_card',link,accept:true,owner:'own',statement:'Acepto el pago y la política de cancelación (prueba).'};
  const c=await read(card); assert.equal(c.checkout_method,'card');assert.equal(c.order,id);
  assert.equal(c.url,undefined); assert.equal(order.payment_source,undefined);
  assert.deepEqual(order.purchase_units[0].amount,{currency_code:'USD',value:(availability?total_usd*0.4:total_usd).toFixed(2)});
  assert.equal((await read(card)).order,id);assert.equal((await post({action:'create',link,accept:true,owner:'own',statement:'Acepto el pago y la política de cancelación (prueba).'})).status,409);
  assert.equal((await post({action:'capture',link,order:id})).status,409);assert.equal(captures,0);
  order.status='APPROVED';assert.equal((await read({action:'status',link})).approved,id);
  assert.equal((await read({action:'capture',link,order:id})).received,availability?total_usd*0.4:total_usd);
  await read({action:'capture',link,order:id});assert.equal(captures,1);
}
row={availability:'requested',reservation_status:'pending',payment_status:'pending',excursion:'Lancha privada',excursion_date:'2099-02-03',total_usd:1050,reference:'BED-CARD'};
assert.equal((await post({action:'create_card',link:randomUUID(),accept:true,owner:'own',statement:'Acepto el pago y la política de cancelación (prueba).'})).status,409);
console.log('Guest card: real-order shape, regular full payment, private approval / 40%, method locking and idempotency OK');
await import('../supabase/functions/booking-notices/index.ts');
let event,phone,outcomes,requests;
globalThis.fetch=async (url,opts)=>{
 const obj=JSON.parse(opts.body);
 if(url===db+'rpc/beditour_notice_take')return json({event,whatsapp:phone,email:'qa@example.invalid',tour:'Barco privado',date:'2099-01-01',reference:'BED-TEST',deposit:1026,link:event==='approved'?id:null});
 if(url===db+'rpc/beditour_notice_finish'){outcomes=obj;return new Response(null,{status:204})}
 requests.push(obj);
 if(url==='https://api.resend.com/emails')return json({id:'mock'});
 if(url.startsWith('https://graph.facebook.com/'))return json({messages:[{id:'mock'}]});
 throw Error('Unrecognized test URL');
};
event='requested';requests=[];
assert.equal((await post({ticket:randomUUID()})).status,204);
assert.equal(outcomes.p_email,'unconfigured');assert.equal(outcomes.p_wa,'unconfigured');assert.equal(requests.length,0);
Object.assign(env,{RESEND_API_KEY:'test',BEDITOUR_FROM:'qa@example.invalid',WHATSAPP_GRAPH_VERSION:'v24.0',WHATSAPP_PHONE_NUMBER_ID:'1',WHATSAPP_ACCESS_TOKEN:'test',WHATSAPP_TEMPLATE:'mock',BEDITOUR_ADMIN_WHATSAPP:'+18095550123'});
for(event of ['requested','proposed','rejected','approved','secured']){
 requests=[];phone='+18095550100';
 assert.equal((await post({ticket:randomUUID()})).status,204);
 assert.equal(outcomes.p_email,'accepted');assert.equal(outcomes.p_wa,'accepted');
 assert.equal(requests.length,2);
 for(const msg of requests)assert.equal(JSON.stringify(msg).includes('/pago#'+id),event==='approved');
}
requests=[];phone=null;
await post({ticket:randomUUID()});
assert.equal(outcomes.p_wa,'declined');assert.equal(requests.length,1);
console.log('Notification templates and consent with mocked providers OK');
