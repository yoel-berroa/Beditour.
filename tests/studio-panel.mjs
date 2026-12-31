import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {priorityPages} from '../supabase/functions/growth-cycle/optimizer.ts';
import {cycle} from '../supabase/functions/growth-cycle/controller.ts';
globalThis.Deno={env:{get:()=>undefined}};
const metrics={windows:[{n:30,visits:0,bookings:0,converted:0,forms:0,received:0}],pages:[]};
const local=async url=>{const p=new URL(url).pathname;try{return new Response(p.startsWith('/assets/')?'':readFileSync(p.slice(1)+(p.endsWith('/')?'index.html':p.includes('.')?'':'.html'),'utf8'))}catch{return new Response(null,{status:404})}};
const latest=await cycle({date:'2026-12-20',slot:'2026-12-20T10:00:00Z',metrics},local);
let draws=0,requests=0;
class Node{
 constructor(tag='div',cls='',v=''){this.tag=tag;this.textContent=v;this.children=[];this.style={};this.dataset={};this.className=cls}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(){this.children=[]}
 querySelectorAll(){return []}
 addEventListener(){}
 setAttribute(){}
 scrollIntoView(){}
 getContext(){return {createLinearGradient:()=>({addColorStop(){}}),drawImage(){draws++},measureText:v=>({width:v.length*25}),fillText(){},fillRect(){}}}
}
const ids={},e=id=>ids[id]??=new Node();
const ctx={Node,window:{},session:null,location:{hash:'#growth'},addEventListener(){},setInterval(){},e,mk:(...a)=>new Node(...a),document:{createTextNode:t=>new Node('span','',t)},Image:class{set src(v){this.width=800;this.height=600;this.onload()}},api:async()=>{requests++;return {config:{enabled:true},runs:[],metrics,latest,usage:{bytes:0}}}};
vm.runInNewContext(readFileSync('crecimiento.js','utf8').replace('catch(err){if(token===session)','catch(err){throw err;if(token===session)'),ctx);
await e('growth-refresh').onclick();assert.equal(requests,0);
ctx.session='fixture';await e('growth-refresh').onclick();assert.equal(requests,1);
const flatten=n=>[n,...n.children.flatMap(flatten)];
const nodes=flatten(e('growth-body')),labels=nodes.map(n=>n.textContent).join(' ');
assert.match(labels,/Plan editorial/);assert.match(labels,/SEO comercial · Beditours AI 4.0/);assert.match(labels,/Sin lectura API del día/);assert.match(labels,/Embudo por ficha/);assert.equal(latest.optimization.checks.length,priorityPages.length);assert.ok(labels.includes(latest.studio.draft.title));assert.equal(draws,1);
// Cada ficha revisada tiene su enlace, y la del borrador del día también; no depende de qué excursión toque hoy.
const hrefs=new Set(nodes.filter(n=>n.tag==='a').map(n=>n.href));
assert.deepEqual(priorityPages.filter(p=>!hrefs.has(p)),[]);assert.ok(hrefs.has(latest.studio.draft.page));
assert.ok(nodes.some(n=>n.textContent==='Descargar portada PNG'&&!n.disabled));
ctx.window.clearGrowth();assert.equal(e('growth-body').children.length,0);
console.log('PASS panel privado, sesión, portada simulada, idiomas y cierre');
