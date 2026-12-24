// Node 24. Executes the production booking and payment handlers together.
// All DB/PayPal IO is replaced with in-memory fixtures: never creates a real reservation or payment.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
const hotels=JSON.parse(readFileSync('assets/delfines/hoteles.json','utf8'));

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
   return response({reason:available?null:'schedule'});
  }
  if(u.pathname.endsWith('/rpc/beditour_payer'))return Response.json({allow:true});
  if(u.pathname.endsWith('/rpc/beditour_payable')){
   return response(available&&rows.some(r=>r.paypal_link===obj.p_link&&r.payment_status==='pending'));
  }
  assert(u.pathname.endsWith('/beditour_reservations'));
  if(method==='POST'){
   if(forceFull)return response({message:'BEDITOUR_NO_AVAILABILITY',code:'P0001'},400);
   assert.equal(obj.excursion,'Delfines en Punta Cana');
   const route=hotels[obj.pickup],q=obj.dolphin.qty,base=q[0]*120+q[1]*120+q[2]*200+q[3]*35;
   const total=base+(route?.zone==='Bayahibe'?15*q.slice(0,4).reduce((a,b)=>a+b,0):0);
   if(!route||!route.slots[obj.dolphin.requested]||obj.origin!==(route.zone==='Bayahibe'?'Bayahibe':'Punta Cana')||route.days&&!route.days.includes(new Date(obj.excursion_date+'T00:00:00Z').getUTCDay())||total!==obj.dolphin.expected_total)return response({code:'P0001',message:'INVALID_DOLPHIN_REQUEST'},400);
   assert.equal(obj.reservation_status,'pending');
   assert(!obj.paypal_link);
   const r={...obj,id:randomUUID(),reference:'BED-AAAAAAAAAAAA',tracking_key:randomUUID(),availability:null,paypal_state:null,paypal_attempt:null,group_size:6,extra_usd:total,total_usd:total,passenger_count:q.reduce((a,b)=>a+b,0),hotel_zone:route.zone};
   r.dolphin={...obj.dolphin,state:'requested',route,cost:123};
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
  order.status='COMPLETED';order.purchase_units[0].payments={captures:[{id:'QACAPTURE'+String(counts.captures).padStart(4,'0'),seller_receivable_breakdown:{paypal_fee:{currency_code:'USD',value:'9.25'}},amount:order.purchase_units[0].amount,status:'COMPLETED'}]};
 }
 return response(order);
};
const request=method=>({tour:'delfines-punta-cana',origin:'Punta Cana',excursion_date:date,qty:[1,1,1,1,2],slot:'3',payment_method:method,quote_version:'dolphin-2026-12-21-v3',expected_total:475,
 customer_name:'Prueba Interna',pickup:'Majestic Mirage',email:'qa@example.invalid',whatsapp:'+18095550100',whatsapp_opt_in:false,contact:"email",request_id:randomUUID()});
for(const override of [{origin:'Bayahibe'},{qty:[0,0,0,0,1]},{qty:[1,0,0,0,-1]},{qty:[0,1.5,0,0,0]},{slot:'4'},{slot:'2'},{quote_version:'legacy'},{expected_total:1},{pickup:'Nickelodeon',slot:'5'},{state:'confirmed'},{action:'approve'},{cost:20},{paypal_link:randomUUID()},{payment_status:'paid'}]){
 assert.equal((await call(booking,{...request('cash'),...override})).status,400);
}
for(const method of ['cash','card','paypal']){
 const req=request(method);
 const res=await call(booking,req);
 assert.equal(res.status,201);assert.equal(res.body.total_usd,475);
 const r=rows.at(-1);
 assert.equal(res.body.tracking,r.tracking_key);
 assert.equal(res.body.paypal_link,null);assert(!('dolphin' in res.body));
 assert.equal((await call(booking,req)).body.tracking,r.tracking_key);
 assert.equal((await call(booking,{...req,slot:'5'})).status,409);
 if(method==='cash')continue;
 const link=r.paypal_link=randomUUID(),action=method==='card'?'create_card':'create';
 for(const state of ['proposed','rejected']){
  r.dolphin.state=state;
  const before={...counts};
  for(const a of [action,'capture'])assert.equal((await call(payment,{action:a,link,order:'QAORDER0001'})).status,409);
  assert.deepEqual(counts,before);
 }
 // PayPal: se paga al reservar, con el turno sin confirmar. Tarjeta: se paga después de confirmarlo.
 if(method==='paypal')r.dolphin.state='requested';
 else{r.reservation_status='confirmed';r.dolphin.state='confirmed';r.dolphin.final='5';}
 const first=await call(payment,{action,link,accept:true,owner:'own',statement:'Acepto el pago y la política de cancelación (prueba).'}),order=first.body.order;
 assert.equal(first.status,200);assert.equal(first.body.deposit,false);assert.equal(first.body.amount,475);
 assert.equal((await call(payment,{action,link,accept:true,owner:'own',statement:'Acepto el pago y la política de cancelación (prueba).'})).body.order,order);
 const paypal=orders.get(order);
 assert.deepEqual(paypal.purchase_units[0].amount,{currency_code:'USD',value:'475.00'});
 paypal.status='APPROVED';
 for(let i=0;i<2;i++){
  const cap=await call(payment,{action:'capture',link,order});
  assert.equal(cap.status,200);assert.equal(cap.body.received,475);assert.equal(cap.body.payment,'paid');assert(!('dolphin_fee' in cap.body));
 }
 assert.equal(r.dolphin_fee,9.25);
}
assert.equal(rows.length,3);assert.deepEqual(counts,{orders:2,captures:2});
for(const [hotel,route] of Object.entries(hotels).filter(([,v])=>v.zone==='Bayahibe')){
 const req={...request('cash'),origin:'Bayahibe',slot:'B',pickup:hotel,expected_total:535,request_id:randomUUID(),email:randomUUID()+'@example.invalid',whatsapp:'+1809'+String(5550000+Object.keys(hotels).indexOf(hotel))};
 for(const date of ['2099-02-02','2099-02-05']){
  const r=await call(booking,{...req,excursion_date:date,request_id:randomUUID()});
  assert.equal(r.status,201,JSON.stringify(r));assert.equal(r.body.total_usd,535);
 }
 for(const date of ['2099-02-03','2099-02-04','2099-02-06','2099-02-07','2099-02-08']){
  const r=await call(booking,{...req,excursion_date:date,request_id:randomUUID()});assert.equal(r.status,400);
 }
 const free=await call(booking,{...req,qty:[1,0,0,0,3],expected_total:135,request_id:randomUUID()});
 assert.equal(free.status,201);assert.equal(free.body.total_usd,135);
}
assert.deepEqual(counts,{orders:2,captures:2});
console.log('Delfines · tres modalidades, dos pagos íntegros simulados, bloqueo antes de aprobar y captura única OK');
