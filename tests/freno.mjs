// Freno activo: sin comprobante válido nunca se guarda la reserva; con él, sí. Sin respuesta de la base, la reserva sigue. Sin red.
import assert from 'node:assert/strict';
let handler,wrote,need,vale,caida=false;
globalThis.Deno={env:{get:k=>({SUPABASE_SERVICE_ROLE_KEY:'x',SUPABASE_URL:'https://local.invalid'})[k]},serve:f=>handler=f};console.error=()=>{};
globalThis.fetch=async(u,o={})=>{u=String(u);const J=x=>new Response(JSON.stringify(x));
 if(u.includes('beditour_window'))return J({reason:null});
 if(u.includes('beditour_brake')){if(caida)throw Error('red');const p=JSON.parse(o.body).p;return J(p.op==='url'?{url:'https://humano.invalid/'}:{need:need&&!p.human,url:'https://humano.invalid/'})}
 if(u.startsWith('https://humano.invalid'))return J({ok:vale&&JSON.parse(o.body).token==='BUENO'});
 if(o.method==='POST'&&u.includes('/beditour_reservations')){wrote=true;return J([{reference:'REAL',total_usd:65}])}
 return J([])};
await import(new URL('../supabase/functions/create-reservation/index.ts',import.meta.url));
const post=async x=>{wrote=false;const r=await handler(new Request('https://x/',{method:'POST',body:JSON.stringify(x)}));return [r.status,await r.json()]};
const reserva={tour:'isla-saona',origin:'Punta Cana',adults:2,children:0,infants:0,excursion_date:new Date(Date.now()+30*864e5).toISOString().slice(0,10),customer_name:'Prueba Interna',whatsapp:'+18095550101',email:'qa@example.invalid',pickup:'Majestic Mirage',payment_method:'cash',whatsapp_opt_in:true,contact:'whatsapp',notes:'Idioma: es',website:''};
const go=more=>post({...reserva,request_id:crypto.randomUUID(),...more});
let s,b;
need=false;vale=true;[s,b]=await go();assert.equal(s,201);assert(wrote);
need=true;[s,b]=await go();assert.equal(s,428);assert.equal(b.code,'HUMAN');assert(!wrote);
for(const human of ['MALO','',5,'x'.repeat(3000)]){[s]=await go({human});assert.equal(s,428);assert(!wrote)}
[s]=await go({human:'BUENO'});assert.equal(s,201);assert(wrote);
vale=false;[s]=await go({human:'BUENO'});assert.equal(s,428);assert(!wrote);
caida=true;[s]=await go();assert.equal(s,201);assert(wrote);caida=false;vale=true;
[s,b]=await post({human_check:true,human:'BUENO'});assert.deepEqual([s,b.ok,wrote],[200,true,false]);[s,b]=await post({human_check:true,human:'MALO'});assert.equal(b.ok,false);
console.log('Freno en el servidor: bloquea sin comprobante, deja pasar a la persona y no corta reservas si falla OK');
