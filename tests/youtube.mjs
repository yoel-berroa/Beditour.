// YouTube: enlace de un solo uso, canal correcto, subida por trozos y fallos. Todo simulado, sin red.
import assert from 'node:assert/strict';
const N='11111111-1111-4111-8111-111111111111',ENV={SUPABASE_URL:'https://x.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'srv',GSC_CLIENT_ID:'cid',GSC_CLIENT_SECRET:'secreto'};
globalThis.Deno={env:{get:k=>ENV[k]},serve(){}};
const {handle}=await import('../supabase/functions/youtube/index.ts');
const J=(o,s=200,h={})=>new Response(JSON.stringify(o),{status:s,headers:h});
const total=20*1024*1024;let S,rp,video,recibido;
function base(){rp=[];recibido=0;S={canal:'UCXrUPFYFp3kJAtxVwoKec1A',vale:true,final:200,cap:200,rango:206};
 video={archivo:'https://github.com/yoel-berroa/Beditour./releases/download/youtube/a.mp4',titulo:'Título',descripcion:'D',idioma:'es',subtitulos:'1\n00:00:00,000 --> 00:00:01,000\nHola',portada:null,visibilidad:'private'}}
globalThis.fetch=async(u,o={})=>{u=String(u);const h=o.headers||{};
 if(u.includes('/rpc/')){const p=JSON.parse(o.body).p;rp.push(p);return J(p.op==='claim'?(S.vale?{ok:true,video,token:'rt'}:{ok:false}):{ok:S.vale})}
 if(u.includes('oauth2'))return S.permiso?J({error:'invalid_grant'},400):J({access_token:'at',refresh_token:'rt-largo-de-prueba-123'});
 if(u.includes('/channels'))return J({items:[{id:S.canal}]});
 if(u.includes('/object/sign/')&&o.method==='POST'){assert.equal(h.Authorization,'Bearer srv');return J(S.firma?{}:{signedURL:'/object/sign/'+video.archivo+'?token=t'},S.firma||200)}
 if(u.startsWith('https://github.com')||u.startsWith('https://x.supabase.co/storage/v1/object/sign/')){const [,a,b]=/bytes=(\d+)-(\d+)/.exec(h.Range);return new Response(new Uint8Array(b-a+1),{status:S.rango,headers:{'content-range':`bytes ${a}-${b}/${total}`}})}
 if(u.includes('/videos?')&&o.method==='PUT'){S.cambio=JSON.parse(o.body);return J({status:{privacyStatus:S.queda||S.cambio.status.privacyStatus}},S.put||200)}
 if(u.includes('/videos?')){S.meta=JSON.parse(o.body);return new Response('',{status:200,headers:{location:'https://www.googleapis.com/sesion'}})}
 if(u.endsWith('/sesion')){const [,a,b]=/bytes (\d+)-(\d+)/.exec(h['Content-Range']);assert.equal(+a,recibido);recibido=+b+1;if(recibido<total)return new Response(null,{status:308,headers:{range:'bytes=0-'+b}});return S.final===200?J({id:'abcdefghijk'},201):J({},S.final)}
 if(u.includes('/captions')){S.capt=o.body;return J({},S.cap)}
 throw Error('ruta '+u)};
const get=q=>handle(new Request('https://x/functions/v1/youtube?'+q)),post=b=>handle(new Request('https://x/',{method:'POST',body:JSON.stringify(b)}));
base();let r=await get('start=malo');assert.equal(r.status,400);
r=await get('start='+N);assert.equal(r.status,302);const l=r.headers.get('location');assert(l.includes('youtube.force-ssl')&&!l.includes('secreto'));
S.vale=false;assert.equal((await get('start='+N)).status,410);
base();r=await get('state='+N+'&code=c');assert.equal(r.status,200);assert.equal(rp.at(-1).op,'save');assert(!(await r.text()).includes('rt-largo'));
base();S.canal='otro';r=await get('state='+N+'&code=c');assert.equal(r.status,403);assert(!rp.some(p=>p.op==='save'));
base();assert.equal((await get('state='+N+'&error=access_denied')).status,400);
base();assert.equal((await post({ticket:'x'})).status,401);assert.equal(rp.length,0);
base();await post({ticket:N});let f=rp.at(-1);assert.equal(f.estado,'subido');assert.equal(f.youtube_id,'abcdefghijk');assert.equal(recibido,total);assert.equal(S.meta.status.privacyStatus,'private');assert.equal(S.meta.status.selfDeclaredMadeForKids,false);assert(S.capt.includes('Hola'));
base();S.cap=403;await post({ticket:N});assert.equal(rp.at(-1).estado,'subido');assert(rp.at(-1).resultado.subtitulos.startsWith('error 403'));
base();S.final=500;await post({ticket:N});assert.equal(rp.at(-1).estado,'revisar');
base();S.permiso=true;await post({ticket:N});assert.deepEqual([rp.at(-1).estado,rp.at(-1).resultado.motivo],['error','invalid_grant']);
base();S.rango=404;await post({ticket:N});assert.equal(rp.at(-1).estado,'error');
base();S.vale=false;await post({ticket:N});assert.equal(rp.length,1);
// Ya está en el canal: cambia quién lo ve y nunca sube otra copia.
base();Object.assign(video,{youtube_id:'abcdefghijk',visibilidad:'public'});await post({ticket:N});f=rp.at(-1);assert.deepEqual([f.estado,f.resultado.visibilidad,recibido,S.meta],['subido','public',0,undefined]);assert.equal(S.cambio.id,'abcdefghijk');
base();S.queda='private';Object.assign(video,{youtube_id:'abcdefghijk',visibilidad:'public'});await post({ticket:N});assert.deepEqual([rp.at(-1).estado,recibido],['error',0]);
// Short del día: sale del almacén privado con enlace temporal; sin enlace, no llega a YouTube.
const corto='beditours-originals/22222222-2222-4222-8222-222222222222.mp4';
base();Object.assign(video,{archivo:corto,visibilidad:'public',subtitulos:null});await post({ticket:N});f=rp.at(-1);assert.deepEqual([f.estado,recibido,S.meta.status.privacyStatus],['subido',total,'public']);assert(!JSON.stringify(rp).includes('token=t'));
base();S.firma=400;Object.assign(video,{archivo:corto});await post({ticket:N});assert.deepEqual([rp.at(-1).estado,rp.at(-1).resultado.paso,S.meta],['error','archivo',undefined]);
base();video.archivo='otro-cubo/x.mp4';await post({ticket:N});assert.equal(rp.at(-1).estado,'error');
console.log('YouTube OK');
