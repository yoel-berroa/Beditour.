// Saldo del 60 %: cobro, elección, textos y correos. Todo simulado; sin red ni cobros.
import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
let handler;const env={SUPABASE_URL:'https://test.invalid',SUPABASE_SERVICE_ROLE_KEY:'test',PAYPAL_LIVE_CLIENT_ID:randomUUID(),PAYPAL_LIVE_CLIENT_SECRET:randomUUID()};
globalThis.Deno={env:{get:k=>env[k]},serve:fn=>{handler=fn}};
const post=async b=>handler(new Request('https://f.invalid',{method:'POST',body:JSON.stringify(b)})),read=async b=>(await post(b)).json();
const dep=randomUUID(),link=randomUUID(),db='https://test.invalid/rest/v1/',path='https://api-m.paypal.com/v2/checkout/orders',id='SALDOTEST01';
let trip,bal,order,captures=0,choices=[],onCapture=null;
const reset=()=>{trip={reference:'BED-TEST',excursion:'Lancha privada',excursion_date:'2099-02-03',total_usd:1050,reservation_status:'confirmed',availability:'secured',payment_status:'pending'};
 bal={amount:630,method:null,cash_at:null,paypal_order_id:null,paypal_attempt:null,paypal_state:null,paypal_received_usd:null,paypal_checkout_method:null};captures=0;order=null};
const open=()=>trip.payment_status==='pending'&&!bal.cash_at&&!bal.paypal_received_usd;
globalThis.fetch=async(url,o={})=>{
 const p=o.body?.startsWith?.('{')?JSON.parse(o.body):undefined;
 if(url===db+'rpc/beditour_payer')return Response.json({allow:true});
 if(url===db+'rpc/beditour_payable')return Response.json(p.p_link===link&&open());
 if(url===db+'rpc/beditour_balance'){assert.equal(p.p_link,dep);if(p.p_method){if(!open())return Response.json({error:true});choices.push(p.p_method);bal.method=p.p_method}return Response.json({amount:630,method:bal.method,open:open()})}
 if(url.startsWith(db+'beditour_reservations?')){const q=new URL(url).searchParams;return Response.json(q.get('paypal_link')==='eq.'+dep?[{...trip,paypal_state:'paid',paypal_received_usd:420,paypal_attempt:'x',paypal_order_id:'OLDORDER1'}]:[])}
 if(url.startsWith(db+'beditour_balances?')){
  const q=new URL(url).searchParams;if(q.get('link')!=='eq.'+link)return Response.json([]);
  if(o.method==='PATCH'){
   for(const k of ['paypal_state','paypal_attempt'])if(q.get(k)!==(bal[k]?'eq.'+bal[k]:'is.null'))return Response.json([]);
   if(q.has('cash_at')&&bal.cash_at||q.has('amount')&&q.get('amount')!=='eq.630')return Response.json([]);
   assert(!('payment_status' in p)&&!('availability' in p));const old={...trip};Object.assign(bal,p);if(p.paypal_state==='paid')trip.payment_status='paid';return Response.json([{...bal,booking:old}]);
  }
  return Response.json([{...bal,booking:trip}]);
 }
 if(url.endsWith('/v1/oauth2/token'))return Response.json({access_token:'t',scope:'payments',expires_in:500});
 if(url===path){order={...p,id,status:'CREATED',links:[{rel:'approve',href:'https://www.paypal.com/checkoutnow?token='+id}]};return Response.json(order)}
 if(url===path+'/'+id+'/capture'){captures++;order.status='COMPLETED';order.purchase_units[0].payments={captures:[{id:'SALDOCAP01',amount:order.purchase_units[0].amount,status:'COMPLETED'}]};return Response.json(order)}
 if(url===path+'/'+id)return Response.json(order);
 throw Error('unexpected '+url);
};
await import('../supabase/functions/paypal-live/index.ts');
reset();let r=await read({action:'status',link:dep});assert.deepEqual([r.received,r.amount,r.can_pay,r.balance.amount,r.balance.open,r.balance_payment],[420,420,false,630,true,false]);
assert.equal((await post({action:'balance',link:dep,method:'bitcoin'})).status,400);
assert.equal((await read({action:'balance',link:dep,method:'card'})).balance.method,'card');assert.deepEqual(choices,['card']);
assert.equal((await post({action:'balance',link,method:'cash'})).status,404);
for(const act of ['create','create_card']){
 reset();r=await read({action:'status',link});assert.deepEqual([r.amount,r.deposit,r.can_pay,r.balance_payment,r.received],[630,false,true,true,0]);
 r=await read({action:act,link,accept:true,owner:'own',statement:'Acepto el pago y la política de cancelación (prueba).'});assert.equal(r.order,id);assert.deepEqual(order.purchase_units[0].amount,{currency_code:'USD',value:'630.00'});assert.match(order.purchase_units[0].description,/Saldo del 60%/);
 assert.equal((await post({action:'capture',link,order:id})).status,409);assert.equal(captures,0);
 order.status='APPROVED';r=await read({action:'capture',link,order:id});assert.deepEqual([r.received,r.payment,r.can_pay],[630,'paid',false]);
 await read({action:'capture',link,order:id});assert.equal(captures,1);
}
// Si ya confirmaste el efectivo, una orden abierta no se puede cobrar.
reset();await read({action:'create',link,accept:true,owner:'own',statement:'Acepto el pago y la política de cancelación (prueba).'});order.status='APPROVED';bal.cash_at='x';trip.payment_status='paid';r=await read({action:'capture',link,order:id});assert.equal(captures,0);assert.equal(r.can_pay,false);
reset();await read({action:'create',link,accept:true,owner:'own',statement:'Acepto el pago y la política de cancelación (prueba).'});order.status='APPROVED';order.purchase_units[0].amount.value='1.00';assert.equal((await post({action:'capture',link,order:id})).status,409);assert.equal(captures,0);
reset();trip.reservation_status='cancelled';assert.equal((await post({action:'create',link,accept:true,owner:'own',statement:'Acepto el pago y la política de cancelación (prueba).'})).status,409);
const {balanceMail,balanceTelegram,balanceWhatsapp}=await import('../.github/beditours-notifications/saldo.ts');
for(const lang of ['es','en','fr','pt','it','de'])for(const kind of ['balance_link','balance_paid']){
 const x={kind,lang,reference:'BED-AAAAAAAAAAAA',customer:'Ana <b>',tour:'Lancha privada',date:'2027-01-22',amount:630,total:1050,email:'a@example.com',phone:'+18095550101',consent:true,link:kind==='balance_link'?link:null};
 const m=balanceMail(x,'f');assert(!/undefined|\{[nad]\}|<b>Ana|null/.test(m.html+m.text)&&m.text.includes('US$630')&&m.text.includes(x.lang==='en'?'Jan 22, 2027':'22/01/2027'));
 assert.equal(m.text.includes('/pago#'+link),kind==='balance_link');if(lang!=='es'&&kind==='balance_link')assert(balanceWhatsapp(x).includes(encodeURIComponent('/'+lang+'/pago#')));
}
const x={kind:'balance_choice',reference:'BED-AAAAAAAAAAAA',customer:'Ana',tour:'Lancha privada',date:'2027-01-22',amount:630,total:1050};
const keys=c=>JSON.stringify(balanceTelegram({...x,choice:c}).reply_markup);
assert(keys('cash').includes(':cash')&&!keys('cash').includes(':link'));for(const c of ['card','paypal'])assert(keys(c).includes(':link')&&!keys(c).includes(':cash'));
assert.match(balanceTelegram({...x,kind:'balance_paid'}).text,/SALDO RECIBIDO · US\$630/);
console.log('Saldo 60 %: elección, enlace, tarjeta y PayPal, cobro único, efectivo previo, importe y textos en 6 idiomas OK');
