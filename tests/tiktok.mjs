// Prueba local de la función tiktok con Buffer simulado: publicar, no repetir en duda, llave mala y canal equivocado.
import {stripTypeScriptTypes} from 'node:module';import fs from 'node:fs';import assert from 'node:assert';
const js=stripTypeScriptTypes(fs.readFileSync(new URL('../supabase/functions/tiktok/index.ts',import.meta.url),'utf8'),{mode:'transform'});
let handler;const envs={SUPABASE_URL:'https://x.co',SUPABASE_SERVICE_ROLE_KEY:'k',BUFFER_API_KEY:'b'};
globalThis.Deno={env:{get:k=>envs[k]},serve:h=>handler=h};
await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const T='11111111-1111-4111-8111-111111111111';
async function corre({claim,canales=[{id:'canal_1',service:'tiktok',name:'beditours'}],crear,permiso=true,estado}){
 const vis=[];let fin;
 globalThis.fetch=async(u,o={})=>{u=String(u);const j=(x,s=200)=>new Response(JSON.stringify(x),{status:s});
  if(u.includes('/rpc/')){const p=JSON.parse(o.body).p;if(p.op==='claim')return j(claim);if(p.op==='permiso')return j({ok:permiso});fin=p;return j({ok:true})}
  if(u.includes('/storage/'))return new Response(new Uint8Array(5000));
  if(u.startsWith('https://uploads.buffer.com'))return j({id:'asset_123',status:'ready'},201);
  const q=JSON.parse(o.body).query;vis.push(q);
  if(q.includes('organizations'))return j({data:{account:{organizations:[{id:'org_123'}]}}});
  if(q.includes('channels('))return j({data:{channels:canales}});
  if(q.includes('createPost'))return crear(JSON.parse(o.body).variables.i,j);
  if(q.includes('deletePost'))return j({data:{deletePost:{__typename:'ok'}}});if(q.includes('post(input'))return j({data:{post:estado}});throw Error('?')};
 const r=await handler(new Request('https://x',{method:'POST',body:JSON.stringify({ticket:T})}));assert.equal(r.status,202);return {fin,vis};
}
const pub={ok:true,tipo:'publicar',texto:'Hola',path:T+'.mp4',canal:null};
let r=await corre({claim:pub,crear:(i,j)=>{assert.deepEqual(i.assets,[{video:{id:'asset_123'}}]);assert.equal(i.schedulingType,'automatic');assert.equal(i.mode,'shareNow');assert.equal(i.needsApproval,false);assert(!('saveToDraft' in i));return j({data:{createPost:{post:{id:'post_123'}}}})}});
assert.equal(r.fin.estado,'enviado');assert.equal(r.fin.post,'post_123');
r=await corre({claim:{...pub,tipo:'prueba'},crear:(i,j)=>{assert.equal(i.saveToDraft,true);assert.notEqual(i.mode,'shareNow');return j({data:{createPost:{post:{id:'post_123',status:'draft'}},deletePost:{}}})}});assert.equal(r.fin.estado,'listo');
r=await corre({claim:pub,crear:()=>{throw Error('corte')}});assert.equal(r.fin.estado,'revisar');
r=await corre({claim:pub,crear:(i,j)=>j({data:{createPost:{message:'no'}}})});assert.equal(r.fin.estado,'error');
r=await corre({claim:{...pub,path:T+'.jpg'},crear:(i,j)=>{assert.deepEqual(i.assets,[{image:{id:'asset_123'}}]);return j({data:{createPost:{post:{id:'post_123'}}}})}});assert.equal(r.fin.estado,'enviado');
r=await corre({claim:pub,permiso:false,crear:()=>assert.fail('no debe publicar')});assert.equal(r.fin.estado,'cancelado');
r=await corre({claim:pub,canales:[],crear:()=>assert.fail()});assert.equal(r.fin.resultado.paso,'canal');
r=await corre({claim:{...pub,canal:'otro_canal'},crear:()=>assert.fail()});assert.equal(r.fin.resultado.paso,'canal');
r=await corre({claim:{ok:true,tipo:'revisar',post:'post_123'},estado:{status:'sent',externalLink:'https://www.tiktok.com/@x/video/1'}});assert.equal(r.fin.estado,'publicado');
assert.equal((await handler(new Request('https://x',{method:'POST',body:'{}'}))).status,401);
console.log('TikTok por Buffer OK');
