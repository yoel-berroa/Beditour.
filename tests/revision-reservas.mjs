// Con el encabezado de la revisión diaria, create-reservation nunca escribe en la tabla de reservas.
import assert from 'node:assert/strict';
let handler,calls=[],reply;
globalThis.Deno={env:{get:k=>({SUPABASE_SERVICE_ROLE_KEY:'x',SUPABASE_URL:'https://local.invalid'})[k]},serve:f=>handler=f};
console.error=()=>{};
globalThis.fetch=async(u,o={})=>{u=String(u);calls.push([o.method||'GET',u,o.body]);const J=x=>new Response(JSON.stringify(x));
 if(u.includes('beditour_window'))return J({reason:null});
 if(u.includes('bt_notify_booking_try'))return J(reply);
 return J(o.method==='POST'?[{reference:'REAL',total_usd:65}]:[])};
await import(new URL('../supabase/functions/create-reservation/index.ts',import.meta.url));
const send=async trial=>{calls=[];const r=await handler(new Request('https://x/',{method:'POST',headers:{...(trial===undefined?{}:{'x-beditours-prueba':trial})},body:JSON.stringify({tour:'isla-saona',origin:'Punta Cana',adults:1,children:0,infants:0,excursion_date:new Date(Date.now()+30*864e5).toISOString().slice(0,10),customer_name:'Prueba Interna',whatsapp:'+18095550100',email:'qa@example.invalid',pickup:'Hotel',payment_method:'cash',whatsapp_opt_in:true,request_id:crypto.randomUUID()})}));return [r.status,await r.json()]};
const wrote=()=>calls.some(([m,u])=>m==='POST'&&u.includes('/beditour_reservations'));
reply={row:{reference:'PRUEBA',total_usd:65}};
let [s,b]=await send(crypto.randomUUID());assert.equal(s,201);assert.equal(b.reference,'PRUEBA');assert(!wrote());
for(const t of ['','x']){[s]=await send(t);assert(!wrote(),'un encabezado inválido tampoco guarda');assert.equal(JSON.parse(calls.find(c=>c[1].includes('booking_try'))[2]).p_ticket,null)}
reply={code:'P0001',message:'BEDITOUR_NO_AVAILABILITY'};[s]=await send(crypto.randomUUID());assert.equal(s,409);
reply={code:'23514',message:'beditour_pricing'};[s]=await send(crypto.randomUUID());assert.equal(s,500);assert(!wrote());
[s,b]=await send();assert.equal(s,201);assert.equal(b.reference,'REAL');assert(wrote());
// Buggy directo al rancho: no se guarda «Muelle».
{calls=[];const r=await handler(new Request('https://x/',{method:'POST',body:JSON.stringify({tour:'buggy',origin:'Punta Cana',transport:'own',buggy_shift:1,buggy_atv:1,group_size:2,excursion_date:new Date(Date.now()+30*864e5).toISOString().slice(0,10),customer_name:'Prueba Interna',whatsapp:'+18095550100',email:'qa@example.invalid',pickup:'Rancho',notes:'Idioma: es',payment_method:'cash',whatsapp_opt_in:true,request_id:crypto.randomUUID()})})),row=JSON.parse(calls.find(c=>c[0]==='POST'&&c[1].includes('/beditour_reservations'))[2]);
assert.equal(r.status,201);assert.equal(row.pickup,'Rancho de los buggies · https://maps.google.com/?q=18.735775,-68.547382');assert.equal(row.notes,'Idioma: es');assert.equal(row.transport,'own');assert.equal(row.extra_usd,55)}
console.log('Revisión diaria: nunca guarda, detecta fallos y no altera las reservas reales OK');
