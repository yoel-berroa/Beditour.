import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import assert from 'node:assert/strict';
const source=readFileSync(new URL('../supabase/functions/create-reservation/index.ts',import.meta.url),'utf8').split('\nconst result=')[0];
const quote=new Function(stripTypeScriptTypes(source)+'\nreturn quote;')();
const base={tour:'saona-vip-4-playas',origin:'Bayahibe',adults:1,children:1,infants:1};
for(const origin of ['Bayahibe','Punta Cana']){
 const q=quote({...base,origin});
 assert.equal(q.excursion,'Saona Vip 4 playas');
 assert.equal(q.adult_rate_usd,105);assert.equal(q.child_rate_usd,70);assert.equal(q.extra_usd,origin==='Bayahibe'?30:0);
}
assert.equal(quote({...base,origin:'Santo Domingo'}),null);
assert.equal(quote({...base,adults:999}),null);
assert.equal(quote({...base,adults:0,children:0}),null);
const normal=quote({...base,tour:'isla-catalina'});
assert.equal(normal.adult_rate_usd,65);assert.equal(normal.child_rate_usd,45);assert.equal(normal.extra_usd,40);
assert.equal(quote({...base,transport:'own'}).extra_usd,0);assert.equal(quote({...base,adults:10}).extra_usd,60);
console.log('Tarifas VIP válidas; origen, capacidad y grupo inválido rechazados; Catalina sin cambios.');
