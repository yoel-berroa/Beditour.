import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
class Element{
 constructor(tag='div'){this.tag=tag;this.children=[];this.handlers={};this.textContent='';this.open=false}
 append(...xs){this.children.push(...xs)}
 replaceChildren(){this.children=[]}
 addEventListener(k,fn){this.handlers[k]=fn}
 scrollIntoView(){}
}
const nodes=Object.fromEntries(['devcore','devcore-body','devcore-status','devcore-refresh'].map(id=>[id,new Element()]));
const calls=[];let resolve;
const ctx={window:{},document:{getElementById:id=>nodes[id],createElement:tag=>new Element(tag)},location:{hash:'#devcore'},session:null,api:async(...args)=>{calls.push(args);return new Promise(r=>resolve=r)},Date,console};
vm.runInNewContext(readFileSync(new URL('../devcore.js',import.meta.url),'utf8'),ctx);
ctx.window.openDevcore();assert.equal(calls.length,0);
ctx.session='admin-test';ctx.window.openDevcore();assert.equal(calls.length,1);assert.equal(calls[0][0],'/rest/v1/rpc/beditour_devcore_admin');
ctx.session=null;ctx.window.clearDevcore();resolve({available:true,tasks:[]});await new Promise(r=>setImmediate(r));assert.equal(nodes['devcore-body'].children.length,0);
ctx.session='next-admin';ctx.window.openDevcore();resolve({available:true,tasks:[{id:'DC-1',estado:'Verificada',descripcion:'Tarea'}],modules:[],tests:[],metrics:{tokens_reales:null},synced_at:new Date().toISOString(),updated_at:new Date().toISOString()});await new Promise(r=>setImmediate(r));assert.ok(nodes['devcore-body'].children.length>0);
assert.ok(readFileSync(new URL('../admin-reservas.html',import.meta.url),'utf8').includes('window.clearDevcore?.()'));
console.log('DEV CORE UI: no consulta sin sesión, RPC admin, respuesta tardía tras logout descartada, datos renderizados');
