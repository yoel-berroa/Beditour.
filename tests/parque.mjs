// Bávaro Adventure Park: servidor, base y página dicen el mismo precio, y no se aceptan combos prohibidos.
import assert from 'node:assert/strict';import fs from 'node:fs';import {stripTypeScriptTypes} from 'node:module';
const src=fs.readFileSync('supabase/functions/create-reservation/index.ts','utf8').split('\nDeno.serve')[0];
const {quote,park}=new Function(stripTypeScriptTypes(src)+'\nreturn {quote,park};')();
const sql=fs.readFileSync(fs.readdirSync('supabase/migrations').filter(f=>f.endsWith('adventure_park.sql')).map(f=>'supabase/migrations/'+f)[0],'utf8');
const db={};for(const m of sql.matchAll(/\('(\w+)','([^']+)',(\d+),(\d+)(?:,(\d+))?(?:,(\d+))?\)/g)){const priv=/^m[rp]$/.test(m[1]);db[m[1]]=priv?[m[2],+m[3],0,+m[6]]:[m[2],+m[3],+m[4],+m[5]]}
assert.equal(Object.keys(db).length,23);assert.deepEqual(Object.fromEntries(Object.entries(park)),db,'servidor y base');
assert(!Object.keys(park).some(k=>/b.*p|p.*b/.test(k)),'buggy y Polaris nunca juntos');
const d=new Date(Date.now()+40*864e5).toISOString().slice(0,10);
const q=o=>quote({tour:'adventure-park',excursion_date:d,origin:'Punta Cana',payment_method:'card',park_code:'z',park_shift:1,park_solo:0,group_size:2,customer_name:'Prueba Interna',whatsapp:'+18095550100',email:'qa@example.invalid',pickup:'Hotel Test',notes:'',policy_accepted:true,...o});
assert.equal(q({}).extra_usd,198);assert.equal(q({park_code:'bz',group_size:3,park_solo:1}).extra_usd,3*139+30);
assert.equal(q({origin:'Bayahibe',group_size:11}).extra_usd,11*99+200);assert.equal(q({origin:'Miches'}).extra_usd,198+180);
assert.equal(q({park_code:'mp',group_size:16,payment_method:'request'}).extra_usd,2064);assert.equal(q({payment_method:'cash'}).extra_usd,198);assert.equal(q({park_code:'mr',group_size:15}).extra_usd,1335);assert.equal(q({park_code:'pn',park_shift:4,group_size:1,park_solo:1}).extra_usd,229);
for(const bad of [{park_code:'bp'},{park_code:'bzm'},{park_code:'toString'},{park_shift:4},{park_code:'pn',park_shift:1},{park_code:'zsm',park_shift:2},{park_code:'bzcs',park_shift:3},{origin:'Bayahibe',park_shift:2},{origin:'Miches',park_code:'pn',park_shift:4},{origin:'Santo Domingo'},{park_code:'b',group_size:1},{park_code:'b',group_size:3,park_solo:2},{park_solo:1},{park_code:'mr',group_size:14},{park_code:'mr',group_size:71},{payment_method:'request'},{group_size:0},{group_size:1.5}])assert.equal(q(bad),null,JSON.stringify(bad));
const {parkName}=await import('../.github/beditours-notifications/parque.ts');
for(const l of ['en','fr','pt','it','de'])for(const [n] of Object.values(park)){const t=parkName('Adventure Park · '+n,l);assert(!/caballo|noche/.test(t)&&(l==='it'||!/ con /.test(t)),l+' '+t)}
console.log('Parque: 23 paquetes, precios iguales en servidor y base, combos prohibidos rechazados OK');
