// Copia automática de DEV CORE: lectura de GitHub, cambios sin nota y publicación, sin red.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const A='a'.repeat(40),B='b'.repeat(40),C='c'.repeat(40),D=n=>fs.readFileSync(new URL('../.devcore/'+n,import.meta.url),'utf8');
const env={SUPABASE_SERVICE_ROLE_KEY:'QA',SUPABASE_URL:'https://p.invalid'};let handler,head=B,current=null,published,fail=false;const log=[];
globalThis.Deno={env:{get:k=>env[k]},serve:f=>handler=f};
const state={...JSON.parse(D('PROJECT_STATE.json')),baseline_commit:A};
const entry=(s,t,d)=>`<entry><id>tag:github.com,2008:Grit::Commit/${s}</id><title>\n ${t}\n</title><updated>${d}</updated></entry>`;
let atom=entry(B,'Memoria &amp; cambio','2026-12-24T12:00:00Z')+entry(A,'Base','2026-12-24T11:00:00Z');
globalThis.fetch=async(u,o={})=>{u=String(u);log.push(u);
 if(fail)return new Response('',{status:503});
 if(u.includes('info/refs'))return new Response('0000'+C+' refs/heads/otra\n003f'+head+' refs/heads/main\n0000');
 if(u.endsWith('main.atom'))return new Response(atom);
 if(u.includes('raw.githubusercontent.com')){assert(u.includes('/'+head+'/.devcore/'));const n=u.split('/').pop();return new Response(n==='PROJECT_STATE.json'?JSON.stringify(state):D(n))}
 if(u.endsWith('devcore_bot'))return Response.json({commit:current});
 if(u.endsWith('devcore_publish')){published=JSON.parse(o.body).p_snapshot;return Response.json({synced:true})}
 throw Error(u)};
await import('../supabase/functions/devcore-sync/index.ts');
const call=async(method='POST')=>{const r=await handler(new Request('https://p.invalid/x',{method}));return [r.status,await r.json()]};
assert.equal((await call('GET'))[0],405);assert.equal(log.length,0);
assert.deepEqual(await call(),[200,{synced:true,changed:true,commit:B}]);
assert.equal(published.commit,B);assert(!published.last_completed.includes('sin nota'));assert.equal(published.history.length,15);assert(JSON.stringify(published).length<125000);assert.equal(published.next?.id??null,state.tarea_siguiente??null);
current=B;published=null;assert.equal((await call())[1].changed,false);assert.equal(published,null);
head=C;atom=entry(C,'Cambio de otra herramienta','2026-12-24T13:00:00Z')+atom;await call();
assert.equal(published.last_completed,'Guardado en GitHub, sin nota en la memoria: Cambio de otra herramienta');assert.equal(published.updated_at,'2026-12-24T13:00:00Z');
fail=true;assert.deepEqual(await call(),[502,{synced:false}]);
console.log('DEV CORE automática: main, sin cambios, cambio sin nota y fallo de GitHub OK');
