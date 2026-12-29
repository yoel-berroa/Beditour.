// TikTok de Beditours a través de Buffer (TikTok no aprueba programas que suben a cuentas propias).
// Solo POST con un boleto de un solo uso emitido por la base de datos. Nunca muestra ni registra la llave.
const env=(k:string)=>(Deno.env.get(k)||"").trim();
const API="https://api.buffer.com",SUBIR="https://uploads.buffer.com/uploads",MAX=100*1024*1024;
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,ident=/^[\w-]{6,64}$/;
const espera=(ms:number)=>AbortSignal.timeout(ms),pausa=(ms:number)=>new Promise(r=>setTimeout(r,ms));
const say=(t:string,status=200)=>new Response(t,{status,headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store"}});
const limpio=(x:unknown)=>String(x??"").replace(/[A-Za-z0-9_\-.]{32,}/g,"…").slice(0,300);
class Fallo extends Error{constructor(public paso:string,public http=0,public motivo=""){super(paso)}}
async function rpc(p:object){
 const key=env("SUPABASE_SERVICE_ROLE_KEY");
 const r=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/beditour_tiktok",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({p}),signal:espera(8000)});
 if(!r.ok)throw Error("db");return r.json();
}
const auth=()=>({Authorization:"Bearer "+env("BUFFER_API_KEY")});
async function gql(query:string,variables:object={},paso="buffer"){
 let r:Response;try{r=await fetch(API,{method:"POST",headers:{...auth(),"Content-Type":"application/json"},body:JSON.stringify({query,variables}),signal:espera(25000)})}catch{throw new Fallo(paso)}
 const j=await r.json().catch(()=>null);
 if(!r.ok||!j?.data||j.errors)throw new Fallo(paso,r.status,limpio(j?.errors?.[0]?.message));
 return j.data;
}
async function canal(){
 if(!env("BUFFER_API_KEY"))throw new Fallo("llave");
 const orgs=(await gql("query{account{organizations{id name}}}",{},"cuenta")).account?.organizations||[],hay:any[]=[];
 for(const o of orgs)for(const c of (await gql("query($i:ChannelsInput!){channels(input:$i){id name displayName service isQueuePaused}}",{i:{organizationId:o.id}},"canales")).channels||[])hay.push({...c,org:o.id});
 const t=hay.filter(c=>c.service==="tiktok");
 return {todos:hay.map(c=>({red:c.service,nombre:c.displayName||c.name})),tiktok:t};
}
async function archivo(bytes:Uint8Array,org:string,ext:string){
 const b64=(s:string)=>btoa(s);
 let r:Response;try{r=await fetch(SUBIR,{method:"POST",headers:{...auth(),"Tus-Resumable":"1.0.0","Content-Type":"application/offset+octet-stream","Upload-Length":String(bytes.length),"Upload-Metadata":`filename ${b64("beditours."+ext)},organizationId ${b64(org)}`},body:bytes as BodyInit,signal:espera(90000)})}catch{throw new Fallo("subida")}
 const a=await r.json().catch(()=>null);
 if(!r.ok||!ident.test(a?.id||""))throw new Fallo("subida",r.status,limpio(a?.message||a?.error?.message||a?.error));
 let estado=a.status;
 for(let i=0,ms=5000;estado==="processing"&&i<5;i++,ms=Math.min(ms*2,30000)){
  await pausa(ms);const d=await gql("query($i:AssetsInput!){assets(input:$i){edges{node{id status}}}}",{i:{organizationId:org,ids:[a.id]}},"archivo");
  estado=(d.assets?.edges||[]).find((e:any)=>e.node?.id===a.id)?.node.status||estado;
 }
 if(estado!=="ready")throw new Fallo("archivo",0,limpio(estado));
 return a.id as string;
}
const leer=async(id:string)=>(await gql("query($i:PostInput!){post(input:$i){id status externalLink error{message}}}",{i:{id}},"estado")).post;
async function trabajar(ticket:string){
 let c:any;try{c=await rpc({op:"claim",ticket})}catch{return}
 if(c.ok!==true)return;
 const fin=(estado:string,resultado:object,mas:object={})=>rpc({op:"finish",ticket,estado,resultado,...mas});
 let creando=false,post="";
 try{
  if(c.tipo==="consulta"){
   // Solo lectura: canales conectados y nombres de los campos de Buffer.
   const t="name inputFields{name type{name kind ofType{name kind ofType{name}}}} enumValues{name} fields{name}";
   const x=await canal(),s=await gql(`query{a:__type(name:"CreatePostInput"){${t}} b:__type(name:"ShareMode"){${t}} c:__type(name:"PostInput"){${t}} d:__type(name:"Post"){${t}} e:__type(name:"PostStatus"){${t}} f:__type(name:"TikTokPostMetadataInput"){${t}} g:__type(name:"ChannelsInput"){${t}} h:__type(name:"AssetsInput"){${t}} i:__type(name:"Channel"){${t}}}`,{},"esquema").catch(e=>({error:e.motivo}));
   const T="fields{name type{name kind ofType{name kind ofType{name kind ofType{name}}}}}",dentro=(y:any):string=>y?.ofType?dentro(y.ofType):y?.name||"";
   const po=await gql(`query{__type(name:"Post"){${T}}}`,{},"esquema").catch(()=>null),mt=dentro((po?.__type?.fields||[]).find((f:any)=>f.name==="metrics")?.type);
   const medidas=/^\w+$/.test(mt)?await gql(`query{__type(name:"${mt}"){name kind possibleTypes{name} enumValues{name} ${T}}}`,{},"esquema").catch(e=>({error:e.motivo})):null;
   return void await fin("listo",{canales:x.todos,esquema:s,medidas});
  }
  if(c.tipo==="revisar"){
   const p=await leer(c.post);post=c.post;
   return void await fin(p?.status==="sent"?"publicado":p?.status==="error"?"error":"enviado",{paso:"tiktok",motivo:limpio(p?.error?.message)},{enlace:p?.externalLink});
  }
  if(c.tipo==="medir"){
   const l=(await gql("query($i:PostInput!){post(input:$i){metrics{name type value}}}",{i:{id:c.post}},"medidas")).post?.metrics||[],m:any={};
   for(const y of l){const t=(y.type+" "+y.name).toLowerCase(),k=/view|play/.test(t)?"views":/like|reaction/.test(t)?"likes":/comment/.test(t)?"comments":/share|repost/.test(t)?"shares":"";if(k&&m[k]==null&&y.value>=0)m[k]=Math.round(y.value)}
   return void await fin("medido",m);
  }
  const x=await canal();if(x.tiktok.length!==1)throw new Fallo("canal",0,String(x.tiktok.length));
  const k=x.tiktok[0];if(c.canal&&c.canal!==k.id)throw new Fallo("canal",0,"otra cuenta");
  const muestra=c.tipo==="prueba"&&!c.path;if(muestra)c.path="00000000-0000-4000-8000-000000000000.jpg"; // prueba sin archivo: tarjeta pública de la web
  const ext=/^[0-9a-f-]{36}\.(mp4|mov|jpg|png|webp)$/.exec(c.path||"")?.[1];if(!ext)throw new Fallo("original");const video=ext==="mp4"||ext==="mov";
  const sk=env("SUPABASE_SERVICE_ROLE_KEY"),f=muestra?await fetch("https://beditours.com/assets/social/saona-1-p.jpg",{signal:espera(15000)}):await fetch(env("SUPABASE_URL")+"/storage/v1/object/authenticated/beditours-originals/"+c.path,{headers:{apikey:sk,Authorization:"Bearer "+sk},signal:espera(40000)});
  if(!f.ok)throw new Fallo("original",f.status);
  const bytes=new Uint8Array(await f.arrayBuffer());if(bytes.length<1000||bytes.length>MAX)throw new Fallo("original");
  const id=await archivo(bytes,k.org,ext);
  // Última comprobación: pudo pausarse o excluirse mientras subía.
  if((await rpc({op:"permiso",ticket})).ok!==true)return void await fin("cancelado",{paso:"permiso"});
  creando=true;
  // Contenido propio de la marca: TikTok pide declararlo. La prueba queda en borrador y se borra.
  const prueba=c.tipo==="prueba",i={text:c.texto,channelId:k.id,schedulingType:"automatic",mode:prueba?"addToQueue":"shareNow",needsApproval:false,assets:[video?{video:{id}}:{image:{id}}],metadata:{tiktok:{isBrandOrganic:true}},...(prueba?{saveToDraft:true}:{})};
  const r=(await gql("mutation($i:CreatePostInput!){createPost(input:$i){__typename ... on PostActionSuccess{post{id status}} ... on MutationError{message}}}",{i},"publicar")).createPost;
  if(!r?.post?.id){creando=false;throw new Fallo("publicar",0,limpio(r?.message||r?.__typename))}
  if(prueba){const d=await gql("mutation($i:DeletePostInput!){deletePost(input:$i){__typename}}",{i:{id:r.post.id}},"borrar").catch(e=>({error:e.motivo}));return void await fin("listo",{estado:r.post.status,borrado:d})}
  post=r.post.id;await fin("enviado",{paso:"buffer"},{post,canal:k.id});
 }catch(e){
  const f=e instanceof Fallo?e:new Fallo("red");
  // Si Buffer no contestó al publicar, puede que sí lo haya recibido: no se repite solo.
  await fin(c.tipo==="revisar"?"enviado":creando&&!post&&(f.http===0||f.http>=500)?"revisar":post?"enviado":"error",{paso:f.paso,http:f.http,motivo:f.motivo},post?{post}:{}).catch(()=>{});
 }
}
export async function handle(req:Request){
 if(req.method!=="POST")return say("Método no permitido.",405);
 const b=await req.json().catch(()=>null);if(!uuid.test(b?.ticket||""))return say("No autorizado.",401);
 const w=trabajar(b.ticket),rt=(globalThis as any).EdgeRuntime;
 if(rt?.waitUntil)rt.waitUntil(w);else await w;
 return say("Recibido.",202);
}
Deno.serve(handle);
