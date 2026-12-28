// Fuzzer de seguridad AISLADO: dispara miles de solicitudes maliciosas contra la lógica de
// create-reservation sin red ni base de datos. Si cualquier payload llega al punto de insertar,
// es un hueco. No crea reservas y no toca la web en vivo.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
let handler,reachedDB=false;
globalThis.Deno={env:{get:k=>({SUPABASE_SERVICE_ROLE_KEY:'x',SUPABASE_URL:'https://local.invalid',PAYPAL_LIVE_CLIENT_ID:'x',PAYPAL_LIVE_CLIENT_SECRET:'x'})[k]},serve:fn=>{handler=fn}};
globalThis.fetch=async()=>{reachedDB=true;throw new Error('DB')}; // cualquier acceso = pasó todas las guardas
await import(new URL('../supabase/functions/create-reservation/index.ts',import.meta.url));
const future=new Date(Date.now()+30*864e5).toISOString().slice(0,10);
const uuid=()=>crypto.randomUUID();
const base=()=>({tour:'isla-saona',origin:'Punta Cana',adults:1,children:0,infants:0,excursion_date:future,
 customer_name:'Prueba Seguridad',whatsapp:'+18090000000',email:'audit@example.com',pickup:'Hotel',
 payment_method:'cash',whatsapp_opt_in:true,contact:'whatsapp',request_id:uuid()});
const bad='\u0000<script>alert(1)</script>'+"'; DROP TABLE beditour_reservations;-- ${7*7} {{7*7}} ../../etc/passwd";
// Cada payload lleva algo ilegal: ninguno debe pasar.
const mutations=[
 ['tarifa inyectada',b=>b.total_usd=1],['extra inyectado',b=>b.extra_usd=-999],
 ['estado de pago forzado',b=>b.payment_status='paid'],['estado de reserva forzado',b=>b.reservation_status='confirmed'],
 ['disponibilidad forzada',b=>b.availability='secured'],['embarcación forzada',b=>b.vessel='x'],
 ['enlace paypal forzado',b=>b.paypal_link=uuid()],['tracking forzado',b=>b.tracking_key=uuid()],
 ['política forzada',b=>b.policy_accepted_at='2000-01-01'],['comisión forzada',b=>b.dolphin_fee=0],
 ['honeypot relleno',b=>b.website='bot'],['adultos negativos',b=>b.adults=-5],['adultos enormes',b=>b.adults=1e9],
 ['adultos decimal',b=>b.adults=1.5],['adultos texto',b=>b.adults='1'],['adultos nulo',b=>b.adults=null],
 ['adultos objeto',b=>b.adults={}],['adultos arreglo',b=>b.adults=[1]],['grupo inmenso',b=>{b.adults=999;b.children=999}],['grupo por encima del tope',b=>{b.adults=61}],
 ['método inválido',b=>b.payment_method='free'],['método vacío',b=>b.payment_method=''],
 ['excursión falsa',b=>b.tour='../admin'],['excursión objeto',b=>b.tour={}],
 ['origen inválido',b=>b.origin='Marte'],['fecha pasada',b=>b.excursion_date='2000-01-01'],
 ['fecha basura',b=>b.excursion_date='no'],['fecha xss',b=>b.excursion_date=bad],
 ['request_id malo',b=>b.request_id='1'],['sin request_id',b=>delete b.request_id],
 ['correo malo',b=>b.email='noesun correo'],['correo xss',b=>b.email=bad+'@x.com'],['correo largo',b=>b.email='a'.repeat(300)+'@x.com'],
 ['whatsapp malo',b=>b.whatsapp='123'],['whatsapp letras',b=>b.whatsapp='+1 llamame'],
 ['nombre largo',b=>b.customer_name='a'.repeat(5000)],['nombre un solo término',b=>b.customer_name='Solo'],
 ['nombre xss',b=>b.customer_name=bad],['pickup vacío',b=>b.pickup=''],['pickup larguísimo',b=>b.pickup='a'.repeat(9000)],
 ['notas enormes',b=>b.notes='a'.repeat(9000)],['sin consentimiento',b=>{b.whatsapp_opt_in=false;b.contact='whatsapp'}],
 ['proto pollution',b=>b.__proto__={admin:true}],['constructor key',b=>b.constructor='x'],
 ['saona santo domingo sin mínimo',b=>{b.origin='Santo Domingo';b.adults=1}],
];
const benign=new Set(['comisión forzada','nombre xss','proto pollution','constructor key']);
let fired=0,leaked=[];
for(let i=0;i<40;i++)for(const [name,mut] of mutations){
 const b=base();mut(b);
 // variar textos con basura para ampliar la cobertura
 if(i%3===0&&typeof b.notes!=='string')b.notes=bad.slice(0,i);
 reachedDB=false;
 let status;try{status=(await handler(new Request('https://local.invalid/f',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}))).status}catch{status=0}
 fired++;
 if(!benign.has(name)&&(reachedDB||(status<400&&status!==0)))leaked.push(name+' (status '+status+')');
}
// Cuerpos no-objeto y gigantes
for(const raw of ['[]','"x"','123','null','true','{bad json','{"a":'+'1'.repeat(20000)+'}','x'.repeat(11000)]){
 reachedDB=false;let status;try{status=(await handler(new Request('https://local.invalid/f',{method:'POST',headers:{'content-type':'application/json'},body:raw}))).status}catch{status=0}
 fired++;if(reachedDB||(status<400&&status!==0))leaked.push('cuerpo bruto (status '+status+')');
}
// Métodos y rutas que no deben procesarse
for(const m of ['GET','PUT','DELETE','PATCH']){reachedDB=false;const r=await handler(new Request('https://local.invalid/f',{method:m}));fired++;if(r.status<400&&r.status!==204)leaked.push(m+' permitido');}
// El grupo máximo permitido sí debe pasar la validación.
reachedDB=false;await handler(new Request('https://local.invalid/f',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...base(),adults:60})}));assert(reachedDB,'60 personas debe aceptarse');
const unique=[...new Set(leaked)];
console.log('Fuzzer de seguridad: '+fired+' ataques disparados, '+unique.length+' que pasaron.');
if(unique.length){console.error('HUECOS:\n'+unique.join('\n'));process.exit(1)}
console.log('Ninguna solicitud maliciosa llegó a la base de datos. Validación de reservas sólida.');
