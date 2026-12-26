// El panel no debe leer columnas sin permiso ni cerrar la sesión cuando falta uno.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync,readdirSync} from 'node:fs';
const root=new URL('../',import.meta.url),html=readFileSync(new URL('admin-reservas.html',root),'utf8');
const cols=html.match(/const cols="([^"]+)"/)[1].split(',');
// Permisos anteriores a las migraciones guardadas en el repositorio (comprobados en la base el 26-dic-2026).
const granted=new Set('id,reference,excursion,excursion_date,origin,adults,children,infants,adult_rate_usd,child_rate_usd,total_usd,customer_name,whatsapp,email,pickup,notes,payment_method,reservation_status,payment_status,created_at,updated_at,group_size,hotel_zone,buggy_shift,buggy_double,buggy_family,extra_usd,whatsapp_opt_in_at,email_notice,whatsapp_notice,passenger_count,paypal_link,paypal_state,paypal_order_id,paypal_capture_id,paypal_received_usd,paypal_received_at'.split(','));
const dir=new URL('supabase/migrations/',root);
for(const f of readdirSync(dir))for(const m of readFileSync(new URL(f,dir),'utf8').matchAll(/grant\s+select\s*\(([^)]+)\)\s*on\s+public\.beditour_reservations\s+to\s+authenticated/gi))m[1].split(',').forEach(c=>granted.add(c.trim()));
const missing=cols.filter(c=>!granted.has(c));
assert.deepEqual(missing,[],'El panel lee columnas sin permiso; falta una migración con grant select: '+missing);
assert.doesNotMatch(html,/err\.status===403\)/,'Un 403 no debe cerrar la sesión: usa sessionLost(err)');

const start=html.indexOf('async function sessionLost'),code=html.slice(start,html.indexOf('function showLogin',start));
const fail=(status,code)=>Object.assign(new Error('x'),{status,code});
let denied=[],admin=true,adminError=null;
const ctx={session:'t',cols:cols.join(','),URLSearchParams,Object,Promise,api:async path=>{
 if(path.includes('beditour_admin_access')){if(adminError)throw adminError;return admin}
 const sel=new URL('https://x'+path).searchParams.get('select').split(',');
 if(sel.some(c=>denied.includes(c)))throw fail(403,'42501');
 return [Object.fromEntries(sel.map(c=>[c,'ok']))];
}};
vm.runInNewContext(code+';globalThis.t={sessionLost,readReservations,hidden:()=>hiddenCols}',ctx);
const {t}=ctx,plain=v=>JSON.parse(JSON.stringify(v)),read=()=>t.readReservations(new URLSearchParams({limit:'51'}),'t');
assert.equal((await read())[0].jetski_shift,'ok');assert.equal(t.hidden().length,0);
denied=['jetski_shift','room'];
const row=(await read())[0];
assert.equal(row.jetski_shift,null);assert.equal(row.customer_name,'ok');assert.deepEqual(plain(t.hidden()).sort(),['jetski_shift','room']);
denied=[];await read();assert.equal(t.hidden().length,0);
denied=[...cols];await assert.rejects(read);
assert.equal(await t.sessionLost(fail(403)),false);
admin=false;assert.equal(await t.sessionLost(fail(403)),true);
assert.equal(await t.sessionLost(fail(401)),true);
adminError=fail(500);assert.equal(await t.sessionLost(fail(403)),false);
assert.equal(await t.sessionLost(fail(500)),false);
console.log('Panel: permisos de columnas completos, lectura parcial y sesión conservada OK');
