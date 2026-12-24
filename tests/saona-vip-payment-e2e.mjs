// Node 24. Executes the production booking and payment handlers together.
// All DB/PayPal IO is replaced with in-memory fixtures: never creates a real reservation or payment.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

let handler;
const env={SUPABASE_URL:'https://database.invalid',SUPABASE_SERVICE_ROLE_KEY:'qa-only',
 PAYPAL_LIVE_CLIENT_ID:randomUUID(),PAYPAL_LIVE_CLIENT_SECRET:randomUUID()};
globalThis.Deno={env:{get:k=>env[k]},serve:fn=>{handler=fn}};
await import('../supabase/functions/create-reservation/index.ts');
const booking=handler;
await import('../supabase/functions/paypal-live/index.ts');
const payment=handler;
const rows=[],orders=new Map(),counts={orders:0,captures:0};
const date='2099-02-02'; // Monday, distant future for reproducible handler validation.
assert.equal(new Date(date+'T00:00:00Z').getUTCDay(),1);
const response=(body,status=200)=>Response.json(body,{status});
const call=async(fn,body)=>{
 const r=await fn(new Request('https://handler.invalid',{method:'POST',headers:{origin:'https://beditours.com','content-type':'application/json'},body:JSON.stringify(body)}));
 return {status:r.status,body:await r.json()};
};
const known=new Set(['https://database.invalid','https://api-m.paypal.com']);
function match(row,params){
 for(const [k,v] of params.entries()){
  if(['select','limit','created_at','excursion_date'].includes(k))continue;
  if(v.startsWith('eq.')&&String(row[k])!==v.slice(3))return false;
  if(v==='is.null'&&row[k]!=null)return false;
 }
 return true;
}
let available=true,forceFull=false;
globalThis.fetch=async(url,opts={})=>{
 const u=new URL(url); assert(known.has(u.origin),'Unexpected external request');
 const method=opts.method||'GET';
 const obj=opts.body?.startsWith('{')?JSON.parse(opts.body):undefined;
 if(u.origin==='https://database.invalid'){
  if(u.pathname.endsWith('/rpc/beditour_window')){
   const dow=new Date(obj.p_date+'T00:00:00Z').getUTCDay();
   return response({reason:available&&[1,3,5].includes(dow)?null:'schedule'});
  }
  if(u.pathname.endsWith('/rpc/beditour_payer'))return Response.json({allow:true});
  if(u.pathname.endsWith('/rpc/beditour_payable')){
   return response(available&&rows.some(r=>r.paypal_link===obj.p_link&&r.payment_status==='pending'));
  }
  assert(u.pathname.endsWith('/beditour_reservations'));
  if(method==='POST'){
   if(forceFull)return response({message:'BEDITOUR_NO_AVAILABILITY',code:'P0001'},400);
   assert.equal(obj.excursion,'Saona Vip 4 playas');
   assert.equal(obj.adult_rate_usd,105); assert.equal(obj.child_rate_usd,70); assert.equal(obj.extra_usd,30);
   const r={...obj,id:randomUUID(),reference:'BED-QA-'+(rows.length+1),availability:null,tracking_key:null,paypal_state:null,paypal_attempt:null,
    total_usd:obj.adults*obj.adult_rate_usd+obj.children*obj.child_rate_usd+obj.extra_usd,
    passenger_count:obj.adults+obj.children+obj.infants};
   rows.push(r);return response([r],201);
  }
  const found=rows.filter(r=>match(r,u.searchParams));
  if(method==='PATCH'){assert.equal(found.length,1);Object.assign(found[0],obj);}
  return response(found);
 }
 if(u.pathname==='/v1/oauth2/token')return response({access_token:'simulated',scope:'payments',expires_in:500});
 const prefix='/v2/checkout/orders';
 if(u.pathname===prefix&&method==='POST'){
  assert.equal(obj.intent,'CAPTURE');assert.equal(obj.purchase_units[0].amount.currency_code,'USD');
  const id='QAORDER'+String(++counts.orders).padStart(4,'0');
  const order={...obj,id,status:'CREATED',links:[{rel:'approve',href:'https://www.paypal.com/checkoutnow?token='+id}]};
  orders.set(id,order);return response(order,201);
 }
 const [id,action]=u.pathname.slice(prefix.length+1).split('/');
 const order=orders.get(id);assert(order);
 if(action==='capture'){
  assert.equal(order.status,'APPROVED');counts.captures++;
  order.status='COMPLETED';order.purchase_units[0].payments={captures:[{id:'QACAPTURE'+String(counts.captures).padStart(4,'0'),amount:order.purchase_units[0].amount,status:'COMPLETED'}]};
 }
 return response(order);
};
const base={tour:'saona-vip-4-playas',origin:'Bayahibe',excursion_date:date,adults:1,children:1,infants:1,
 customer_name:'Prueba Interna',pickup:'Hotel de prueba',email:'qa@example.invalid',whatsapp:'+18095550100',whatsapp_opt_in:false,contact:"email"};
const make=(method,extra={})=>({...base,payment_method:method,request_id:randomUUID(),...extra});
let req=make('cash');
let res=await call(booking,req);
assert.equal(res.status,201);assert.equal(res.body.total_usd,205);assert.equal(res.body.passenger_count,3);
assert.equal(res.body.reservation_status,'confirmed');assert.equal(res.body.payment_status,'pending');assert.equal(res.body.paypal_link,null);
assert.equal((await call(booking,req)).body.reference,res.body.reference);assert.equal(rows.length,1);
assert.equal((await call(booking,{...req,adults:2})).status,409);
assert.equal((await call(booking,make('card',{total_usd:1}))).status,400);
assert.equal((await call(booking,make('card',{origin:'Santo Domingo'}))).status,400);
assert.equal((await call(booking,make('card',{excursion_date:'2099-02-03'}))).status,409);
assert.equal((await call(booking,make('cash',{adults:1000}))).status,400);
forceFull=true;assert.equal((await call(booking,make('cash'))).status,409);forceFull=false;
console.log('1. Reserva efectivo, total US$205, 3 pasajeros, reenvío sin duplicar, tarifa/origen/fecha/cupos inválidos rechazados.');

for(const method of ['card','paypal']){
 req=make(method);res=await call(booking,req);
 assert.equal(res.status,201);assert.equal(res.body.total_usd,205);assert.equal(res.body.payment_status,'pending');
 const link=res.body.paypal_link;assert.match(link,/^[0-9a-f-]{36}$/);
 let p=await call(payment,{action:'status',link});assert.equal(p.body.amount,205);assert.equal(p.body.can_pay,true);assert.equal(p.body.deposit,false);
 const ca={action:method==='card'?'create_card':'create',link,accept:true,owner:'own',statement:'Acepto el pago y la política de cancelación (prueba).'};
 p=await call(payment,ca);assert.equal(p.status,200);assert.equal(p.body.checkout_method,method);
 assert.equal(p.body.amount,205);assert.equal(p.body.received,0);
 if(method==='card')assert.equal(p.body.url,undefined);else assert(p.body.url.startsWith('https://www.paypal.com/'));
 const id=p.body.order, order=orders.get(id), capturesBefore=counts.captures;
 assert.deepEqual(order.purchase_units[0].amount,{currency_code:'USD',value:'205.00'});
 assert.equal((await call(payment,ca)).body.order,id);
 assert.equal((await call(payment,{action:'capture',link,order:id})).status,409);
 assert.equal(counts.captures,capturesBefore);
 order.status='APPROVED';
 order.purchase_units[0].amount.value='1.00';
 assert.equal((await call(payment,{action:'capture',link,order:id})).status,409);
 order.purchase_units[0].amount.value='205.00';
 const c=await call(payment,{action:'capture',link,order:id});
 assert.equal(c.status,200);assert.equal(c.body.received,205);assert.equal(c.body.payment,'paid');
 assert.equal(c.body.reservation,'confirmed');assert.equal(c.body.can_pay,false);
 const again=await call(payment,{action:'capture',link,order:id});
 assert.equal(again.body.received,205);assert.equal(counts.captures,capturesBefore+1);
 console.log('2. '+method+': orden íntegra US$205, autorización previa obligatoria, importe manipulado rechazado, captura única, pago ejecutado y reserva confirmada (simulado).');
}
assert.equal(counts.orders,2);assert.equal(counts.captures,2);assert.equal(rows.length,3);
assert(rows.every(r=>r.whatsapp_notice==='declined'));
console.log('PASS: 3 reservas en memoria, 2 capturas SIMULADAS, 0 solicitudes reales, 0 cobros, 0 notificaciones.');
