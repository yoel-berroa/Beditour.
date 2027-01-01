import { qaPhoto, qaVideo } from "./fixtures.ts";
import { makeGraphic,makeStory,renderDesign,tarjetas } from "./creative.ts";
import { makeReel } from "./reel.ts";
import { videoButtonTests } from "./boton.ts";
// BEDITOURS SOCIAL AI 1.0: only database-minted tickets, no secrets in responses/logs.
const env=(k:string)=>Deno.env.get(k)?.trim()||"";
const ROOT="https://graph.facebook.com/v26.0";
const appID="1226931556950864",expectedFB="182920031572904",expectedIG="17841463630698587";
const validID=(s:string)=>/^\d{5,30}$/.test(s);
const providerID=(s:any)=>typeof s==="string"&&/^\d{5,30}(?:_\d{5,30})?$/.test(s)?s:null;
class GraphError extends Error {code:number|null;subcode:number|null;http:number;constructor(http:number,x:any){super("graph_error");this.http=http;this.code=Number.isSafeInteger(x?.code)?x.code:null;this.subcode=Number.isSafeInteger(x?.error_subcode)?x.error_subcode:null}}
const safeErr=(e:unknown)=>e instanceof GraphError?{http:e.http,code:e.code,subcode:e.subcode}:{error:"network_or_timeout"};
const num=(n:any)=>Number.isSafeInteger(n)&&n>=0?n:null;
const id=(n:any)=>typeof n==="string"&&validID(n)?n:null;
const text=(n:any)=>typeof n==="string"?n.slice(0,100):null;
async function rpc(ticket:string,action:string,result:object={}){
 const key=env("SUPABASE_SERVICE_ROLE_KEY");const r=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/beditour_social_worker",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({p_ticket:ticket,p_action:action,p_result:result}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error("database");return r.json();
}
async function graph(path:string,params:Record<string,string>,token:string){
 // Only fixed Graph endpoints and validated numeric IDs; no arbitrary URL input.
 if(!/^\/(?:me|debug_token|\d{5,30}(?:_\d{5,30})?)(?:\/(?:insights|video_insights|content_publishing_limit|media|feed|photos|media_publish|videos))?$/.test(path))throw Error("route");
 const u=new URL(ROOT+path);for(const [k,v] of Object.entries(params))u.searchParams.set(k,v);
 const r=await fetch(u,{headers:{Authorization:"Bearer "+token},redirect:"error",signal:AbortSignal.timeout(9000)});
 let d;try{d=await r.json()}catch{throw new GraphError(r.status,null)}
 if(!r.ok||d?.error)throw new GraphError(r.status,d?.error);return d;
}
async function readProbe(){
 const token=env("META_PAGE_ACCESS_TOKEN"),fb=env("META_PAGE_ID"),ig=env("META_INSTAGRAM_ID");
 const present={META_PAGE_ACCESS_TOKEN:!!token,META_PAGE_ID:!!fb,META_INSTAGRAM_ID:!!ig,META_APP_SECRET:!!env("META_APP_SECRET"),META_APP_ACCESS_TOKEN:!!env("META_APP_ACCESS_TOKEN")};
 let facebook:any={platform:"facebook",status:"not_configured",secrets:present},instagram:any={platform:"instagram",status:"not_configured"},tik:any={platform:"tiktok",status:"assisted",reason:"official_creator_consent_and_audit_required",credentials_configured:!!env("TIKTOK_ACCESS_TOKEN")};
 if(!token||!validID(fb)||!validID(ig)||fb!==expectedFB||ig!==expectedIG){
  facebook.status=instagram.status="configuration_required";facebook.id_match=fb===expectedFB;instagram.id_match=ig===expectedIG;
  return [facebook,instagram,tik];
 }
 let proof:any={status:"not_verified",reason:"app_credential_required"};
 const appToken=env("META_APP_ACCESS_TOKEN")||(env("META_APP_SECRET")?appID+"|"+env("META_APP_SECRET"):"");
 if(appToken)try{
  const d=(await graph("/debug_token",{input_token:token},appToken)).data;
  proof={status:d?.is_valid&&String(d.app_id)===appID?"valid":"invalid",app_matches:String(d?.app_id)===appID,token_type:text(d?.type),expires_at:num(d?.expires_at),data_access_expires_at:num(d?.data_access_expires_at),scopes:Array.isArray(d?.scopes)?d.scopes.filter((s:any)=>typeof s==="string"&&/^[a-z_]+$/.test(s)).slice(0,50):[],granular_targets:Array.isArray(d?.granular_scopes)?d.granular_scopes.filter((g:any)=>typeof g.scope==="string").map((g:any)=>({scope:g.scope,expected_target:Array.isArray(g.target_ids)?g.target_ids.some((t:any)=>String(t)===fb||String(t)===ig):null})).slice(0,50):[]};
 }catch(e){proof={status:"not_verified",...safeErr(e)}}
 facebook.token_debug=proof;
 try{
  const p=await graph("/me",{fields:"id,name"},token);
  if(String(p.id)!==fb)throw Error("page_identity");
  facebook={...facebook,status:"connected",id_match:true,id:fb,name:text(p.name)};
  try{const stats=await graph("/"+fb,{fields:"followers_count,fan_count,instagram_business_account"},token);facebook.followers=num(stats.followers_count);facebook.fans=num(stats.fan_count);facebook.linked_instagram=id(stats.instagram_business_account?.id)===ig;}catch(e){facebook.stats_error=safeErr(e)}
 }catch(e){facebook.status="error";facebook.failure=safeErr(e)}
 try{
  const a=await graph("/"+ig,{fields:"id,username,followers_count,media_count"},token);
  if(String(a.id)!==ig)throw Error("instagram_identity");
  instagram={...instagram,status:"connected",id_match:true,id:ig,username:text(a.username),followers:num(a.followers_count),posts:num(a.media_count)};
  try{const q=await graph("/"+ig+"/content_publishing_limit",{fields:"quota_usage,config"},token);const r=q.data?.[0];instagram.publishing_quota={used:num(r?.quota_usage),total:num(r?.config?.quota_total)};instagram.publishing_permission_probe="read_ok";}catch(e){instagram.publishing_permission_probe="unverified";instagram.quota_error=safeErr(e)}
 }catch(e){instagram.status="error";instagram.failure=safeErr(e)}
 return [facebook,instagram,tik];
}
// Controlled QA only. Facebook unpublished photo is deleted; Instagram containers are never published.
const bucket="beditours-originals";
const serviceHeaders=()=>{const k=env("SUPABASE_SERVICE_ROLE_KEY");return {apikey:k,Authorization:"Bearer "+k}};
// Tres intentos: un corte de un segundo no deja fuera una foto o un video. Subir dos veces lo mismo no duplica (x-upsert).
async function storage(path:string,method:string,body:any,contentType="application/json"){
 for(let i=0;;i++){
  let r:Response|null=null;
  try{r=await fetch(env("SUPABASE_URL")+"/storage/v1"+path,{method,headers:{...serviceHeaders(),"Content-Type":contentType,...(i?{"x-upsert":"true"}:{})},body,signal:AbortSignal.timeout(20000),redirect:"error"})}catch{}
  if(r?.ok)return r.json();
  if(i>=2||r&&r.status<500&&r.status!==429)throw Error("storage_failure");
  await new Promise(x=>setTimeout(x,700*(i+1)));
 }
}
async function uploadFixture(path:string,b64:string,mime:string){
 const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
 await storage("/object/"+bucket+"/"+path,"POST",bytes,mime);
 const sign=await storage("/object/sign/"+bucket+"/"+path,"POST",JSON.stringify({expiresIn:3600}));
 if(typeof sign.signedURL!=="string"||!sign.signedURL.startsWith("/object/sign/"+bucket+"/"))throw Error("sign_failure");
 return env("SUPABASE_URL")+"/storage/v1"+sign.signedURL;
}
async function graphWrite(path:string,params:Record<string,string>,token:string,method="POST"){
 if(!(/^\/\d{5,30}(?:\/(?:photos|photo_stories|video_stories|videos|media|feed|media_publish))?$/.test(path)||method==="DELETE"&&/^\/\d{5,30}_\d{5,30}$/.test(path)))throw Error("route");
 const u=ROOT+path;
 const r=await fetch(u,{method,headers:{Authorization:"Bearer "+token,"Content-Type":"application/x-www-form-urlencoded"},body:method==="DELETE"?undefined:new URLSearchParams(params),redirect:"error",signal:AbortSignal.timeout(path.endsWith("/videos")?45000:12000)});
 let d;try{d=await r.json()}catch{throw new GraphError(r.status,null)}
 if(!r.ok||d?.error)throw new GraphError(r.status,d?.error);return d;
}
// Corrige el texto de un video ya publicado en Facebook (Instagram y TikTok no lo permiten por su sistema). Solo con boleto de la base.
async function corregirPie(x:any){
 const pid=id(x?.id),t=typeof x?.texto==="string"?x.texto.trim():"",token=env("META_PAGE_ACCESS_TOKEN");
 if(!pid||t.length<20||t.length>2000)return [{test:"pie",status:"failed",failure:{error:"datos"}}];
 try{await graphWrite("/"+pid,{description:t},token);const z=await graph("/"+pid,{fields:"description"},token);return [{test:"pie",status:String(z.description||"").trim()===t?"passed":"failed",id:pid,texto:String(z.description||"").slice(0,300)}]}
 catch(e){return [{test:"pie",status:"failed",id:pid,failure:safeErr(e)}]}
}
async function checkContainer(cid:string,token:string,veces=15){
 for(let i=0;i<veces;i++){
   const a=await graph("/"+cid,{fields:"status_code"},token);
   if(a.status_code==="FINISHED")return "finished";
   if(["ERROR","EXPIRED","PUBLISHED"].includes(a.status_code))return "not_ready";
   if(i<veces-1)await new Promise(r=>setTimeout(r,2500));
 }
 return "processing";
}
async function privateTests(connections:any[]){
 const token=env("META_PAGE_ACCESS_TOKEN"),fb=env("META_PAGE_ID"),ig=env("META_INSTAGRAM_ID");
 const results:any[]=[],paths:string[]=[];
 const photo="qa-"+crypto.randomUUID()+".jpg",video="qa-"+crypto.randomUUID()+".mp4";
 let img="",vid="";
 try{paths.push(photo);img=await uploadFixture(photo,qaPhoto,"image/jpeg");results.push({test:"private_storage_photo",status:"passed"});}
 catch(e){results.push({test:"private_storage_photo",status:"failed",failure:safeErr(e)});}
 try{paths.push(video);vid=await uploadFixture(video,qaVideo,"video/mp4");results.push({test:"private_storage_video",status:"passed"});}
 catch(e){results.push({test:"private_storage_video",status:"failed",failure:safeErr(e)});}
 if(img&&connections.some(c=>c.platform==="facebook"&&c.status==="connected")){
  let pid:string|null=null,read=false,clean=false;
  try{const p=await graphWrite("/"+fb+"/photos",{url:img,published:"false",caption:"BEDITOURS QA - NO PUBLICAR"},token);pid=id(p.id);if(!pid)throw Error("invalid_response");read=id((await graph("/"+pid,{fields:"id"},token)).id)===pid;}
  catch(e){results.push({test:"facebook_private_photo_upload",status:"failed",failure:safeErr(e)});}
  finally{if(pid)try{clean=(await graphWrite("/"+pid,{},token,"DELETE")).success===true;}catch(e){results.push({test:"facebook_private_cleanup",status:"failed",failure:safeErr(e)});}}
  if(pid)results.push({test:"facebook_private_photo_upload",status:read&&clean?"passed":"failed",verified:read,cleaned:clean});
 }
 if(vid&&connections.some(c=>c.platform==="facebook"&&c.status==="connected")){
  let pid:string|null=null,read=false,clean=false;
  try{const p=await graphWrite("/"+fb+"/videos",{file_url:vid,published:"false",description:"BEDITOURS QA - NO PUBLICAR"},token);pid=id(p.id);if(!pid)throw Error("invalid_response");read=id((await graph("/"+pid,{fields:"id"},token)).id)===pid;}
  catch(e){results.push({test:"facebook_private_video_upload",status:"failed",failure:safeErr(e)});}
  finally{if(pid)try{clean=(await graphWrite("/"+pid,{},token,"DELETE")).success===true;}catch(e){results.push({test:"facebook_private_video_cleanup",status:"failed",failure:safeErr(e)});}}
  if(pid)results.push({test:"facebook_private_video_upload",status:read&&clean?"passed":"failed",verified:read,cleaned:clean});
 }
 if(connections.some(c=>c.platform==="instagram"&&c.status==="connected")){
  for(const [kind,url] of [["photo",img],["video",vid]]){
   if(!url)continue;
   try{const r=await graphWrite("/"+ig+"/media",kind==="photo"?{image_url:url,caption:"BEDITOURS QA - NO PUBLICAR"}:{video_url:url,media_type:"REELS",caption:"BEDITOURS QA - NO PUBLICAR",share_to_feed:"false"},token);const cid=id(r.id);if(!cid)throw Error("invalid_response");const state=await checkContainer(cid,token);
     results.push({test:"instagram_private_"+kind+"_container",status:state==="finished"?"passed":state==="processing"?"pending":"failed",container_state:state,public:false});
   }catch(e){results.push({test:"instagram_private_"+kind+"_container",status:"failed",failure:safeErr(e)});}
  }
 }
 try{await storage("/object/"+bucket,"DELETE",JSON.stringify({prefixes:paths}));results.push({test:"private_storage_cleanup",status:"passed"});}
 catch(e){results.push({test:"private_storage_cleanup",status:"failed",failure:safeErr(e)});}
 return results;
}
// Prueba con un archivo real de la cola: lo sube a Facebook sin publicar y lo borra; en Instagram solo prepara el contenedor.
async function realTests(path:string){
 const token=env("META_PAGE_ACCESS_TOKEN"),fb=env("META_PAGE_ID"),ig=env("META_INSTAGRAM_ID"),results:any[]=[],video=path.endsWith(".mp4");
 if(fb!==expectedFB||ig!==expectedIG)return [{test:"real_ids",status:"failed"}];
 let url="";
 try{url=await originalURL(path);const r=await fetch(url,{signal:AbortSignal.timeout(30000)});const n=(await r.arrayBuffer()).byteLength;results.push({test:"real_storage",status:r.ok&&n>1000?"passed":"failed",bytes:n})}catch(e){return [{test:"real_storage",status:"failed",failure:safeErr(e)}]}
 let pid:string|null=null,clean=false;
 try{const p=await graphWrite("/"+fb+(video?"/videos":"/photos"),video?{file_url:url,published:"false",description:"BEDITOURS QA - NO PUBLICAR"}:{url,published:"false",caption:"BEDITOURS QA - NO PUBLICAR"},token);pid=id(p.id);if(!pid)throw Error("invalid_response")}catch(e){results.push({test:"real_facebook",status:"failed",failure:safeErr(e)})}
 finally{if(pid)try{clean=(await graphWrite("/"+pid,{},token,"DELETE")).success===true}catch{}}
 if(pid)results.push({test:"real_facebook",status:clean?"passed":"failed",cleaned:clean,public:false});
 try{const a=await graphWrite("/"+ig+"/media",video?{video_url:url,media_type:"REELS",caption:"BEDITOURS QA - NO PUBLICAR",share_to_feed:"false"}:{image_url:url,caption:"BEDITOURS QA - NO PUBLICAR"},token);const cid=id(a.id);if(!cid)throw Error("invalid_response");const state=await checkContainer(cid,token,20);results.push({test:"real_instagram",status:state==="finished"?"passed":state==="processing"?"pending":"failed",container_state:state,public:false})}catch(e){results.push({test:"real_instagram",status:"failed",failure:safeErr(e)})}
 return results;
}
async function carouselTest(topic:string){
 const token=env("META_PAGE_ACCESS_TOKEN"),fb=env("META_PAGE_ID"),ig=env("META_INSTAGRAM_ID"),results:any[]=[];
 if(fb!==expectedFB||ig!==expectedIG)return [{test:"carrusel_ids",status:"failed"}];
 const extras=await carouselExtras(topic,"es");
 results.push({test:"carrusel_lista",status:extras.length?"passed":"failed",fotos:extras.length+1});
 if(!extras.length)return results;
 const urls=[extras[0],...extras];
 const a=await instagramCarousel(urls,"BEDITOURS QA - NO PUBLICAR",ig,token),cid=id(a?.id);
 const state=cid?await checkContainer(cid,token,10).catch(()=>"processing"):"not_ready";
 results.push({test:"carrusel_instagram",status:state==="finished"?"passed":"failed",container_state:state,public:false});
 const ids=await facebookPhotos(urls,fb,token);
 results.push({test:"carrusel_facebook_fotos",status:ids.length===urls.length?"passed":"failed",fotos:ids.length,public:false});
 let pid:string|null=null,failure:any=null,clean=false;
 try{pid=providerID((await graphWrite("/"+fb+"/feed",{message:"BEDITOURS QA - NO PUBLICAR",published:"false",...attached(ids)},token)).id)}catch(e){failure=safeErr(e)}
 finally{if(pid)try{clean=(await graphWrite("/"+pid,{},token,"DELETE")).success===true}catch{}await deletePhotos(ids,token)}
 results.push({test:"carrusel_facebook_album",status:pid&&clean?"passed":"failed",cleaned:clean,public:false,failure});
 return results;
}
// Botón de reserva de Facebook. Prueba privada: publicaciones sin publicar que se leen y se borran.
const reserveButton=(link:string)=>JSON.stringify({type:"BOOK_TRAVEL",value:{link}});
async function buttonTests(connections:any[]){
 const token=env("META_PAGE_ACCESS_TOKEN"),fb=env("META_PAGE_ID"),results:any[]=[],link="https://beditours.com/buggy";
 if(!connections.some(c=>c.platform==="facebook"&&c.status==="connected"))return [{test:"facebook_button",status:"failed"}];
 const run=async(test:string,path:string,params:Record<string,string>,reads:string[])=>{
  let pid:string|null=null,clean=false,seen:any=null,failure:any=null;
  try{const p=await graphWrite("/"+fb+path,params,token);pid=providerID(p.id);if(!pid)throw Error("invalid_response");
   for(const fields of reads)try{seen={...seen,...await graph("/"+pid,{fields},token)}}catch(e){failure={fields,...safeErr(e)}}
  }catch(e){failure=safeErr(e)}
  finally{if(pid)try{clean=(await graphWrite("/"+pid,{},token,"DELETE")).success===true}catch{}}
  results.push({test,status:seen?.call_to_action?.type==="BOOK_TRAVEL"&&clean?"passed":"failed",cleaned:clean,public:false,seen:seen?JSON.stringify(seen).slice(0,1500):null,failure});
 };
 await run("facebook_button_link","/feed",{message:"BEDITOURS QA - NO PUBLICAR",link,published:"false",call_to_action:reserveButton(link)},["id,is_published,call_to_action"]);
 const path="qa-"+crypto.randomUUID()+".mp4";
 try{const url=await uploadFixture(path,qaVideo,"video/mp4");
  results.push(...await videoButtonTests(token,fb,"https://beditours.com/assets/saona/originales/piscina-natural.mp4",url,reserveButton(link)));
 }finally{try{await storage("/object/"+bucket,"DELETE",JSON.stringify({prefixes:[path]}))}catch{}}
 return results;
}
// Creative rendering and insights share the existing hourly job ticket.
async function editorialRPC(ticket:string,action:string,result:object={}){
 const r=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/beditour_social_editorial",{method:"POST",headers:{...serviceHeaders(),"Content-Type":"application/json"},body:JSON.stringify({p_ticket:ticket,p_action:action,p_result:result}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error(/Cuota creativa/.test(await r.text().catch(()=>""))?"quota_full":"editorial_db");return r.json();
}
async function dueQA(ticket:string){
 try{const r=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/beditour_social_qa_due",{method:"POST",headers:{...serviceHeaders(),"Content-Type":"application/json"},body:JSON.stringify({p_ticket:ticket}),signal:AbortSignal.timeout(10000)});
 if(r.ok){const q=await r.json();if(["legacy","graphic","reel"].includes(q))return q}}catch{}
 return null;
}
async function generate(format:string,design:any,photo?:Uint8Array,second?:Uint8Array,track=0){
 if(format==="story")return makeStory(design,photo);
 return format==="reel"?makeReel([await renderDesign(design,true,photo,0),await renderDesign(design,true,second||photo,1)],3,track):await makeGraphic(design,photo);
}
// Tarjetas propias publicadas en la web (assets/social/<tema>-1..3-p.jpg para publicación y -v.jpg para vertical). Rotan según el borrador.
async function sitePhoto(topic:string,key:string,slide:number,vertical=false){
 if(!/^[a-z]{3,20}$/.test(topic))return;
 const n=([...key].reduce((t,c)=>t+c.charCodeAt(0),0)+slide)%3+1;
 try{
  const r=await fetch("https://beditours.com/assets/social/"+topic+"-"+n+(vertical?"-v":"-p")+".jpg",{signal:AbortSignal.timeout(8000),redirect:"error"});
  if(!r.ok||!r.headers.get("content-type")?.startsWith("image/jpeg"))return;
  const b=new Uint8Array(await r.arrayBuffer());if(b.length>900000)return;tarjetas.add(b);return b;
 }catch{return}
}
// Seis historias al día (decisión del propietario, 31/12): cada turno tiene su foto y su idea, compuestas en la web
// (scripts/social/historias.py). Si no está la lista, se usa la tarjeta de siempre.
const HISTORIAS="https://beditours.com/assets/social/historias/";
async function storyCard(topic:string,key:string,language:string){
 const n=Number(key.match(/:historia([1-6])$/)?.[1]);if(!n)return;
 try{
  const r=await fetch(HISTORIAS+"lista.json",{signal:AbortSignal.timeout(8000),redirect:"error"});if(!r.ok)return;
  const c=(await r.json())?.[topic]?.[n-1],text=c?.[language==="en"?"en":"es"];
  if(!/^[a-z]{3,20}-[1-6]\.jpg$/.test(c?.f)||typeof text?.[0]!=="string"||typeof text?.[1]!=="string")return;
  const f=await fetch(HISTORIAS+c.f,{signal:AbortSignal.timeout(8000),redirect:"error"});
  if(!f.ok||!f.headers.get("content-type")?.startsWith("image/jpeg"))return;
  const photo=new Uint8Array(await f.arrayBuffer());if(photo.length>900000)return;
  tarjetas.add(photo);return {photo,title:text[0],tips:[text[1]]};
 }catch{return}
}
// Primera foto del carrusel diario: propia del tema, distinta de las seis historias y de las otras cuatro.
async function coverCard(topic:string){
 if(!/^[a-z]{3,20}$/.test(topic))return;
 try{
  const f=await fetch(HISTORIAS+topic+"-portada.jpg",{signal:AbortSignal.timeout(8000),redirect:"error"});
  if(!f.ok||!f.headers.get("content-type")?.startsWith("image/jpeg"))return;
  const photo=new Uint8Array(await f.arrayBuffer());if(photo.length>900000)return;
  tarjetas.add(photo);return photo;
 }catch{return}
}
async function createNext(ticket:string){
 const j=await editorialRPC(ticket,"take");if(!j)return {status:"idle"};
 let uploaded=false,photoUsed=false,siteUsed=false;
 try{
  const card=j.format==="story"?await storyCard(String(j.topic||""),String(j.key),String(j.design?.language||"")):undefined;
  const design=card?{...j.design,title:card.title,tips:card.tips,label:"Beditours"}:j.design;
  let photo:Uint8Array|undefined;
  if(typeof j.parent_path==="string"&&/^[0-9a-f-]{36}\.jpg$/.test(j.parent_path))try{
   const r=await fetch(env("SUPABASE_URL")+"/storage/v1/object/authenticated/"+bucket+"/"+j.parent_path,{headers:serviceHeaders(),signal:AbortSignal.timeout(10000),redirect:"error"});
   if(r.ok){const b=new Uint8Array(await r.arrayBuffer());if(b.length<=6000000)photo=b}
  }catch{}
  let first=photo,second:Uint8Array|undefined;
  if(card){first=card.photo;photo=undefined}
  else if(j.format==="graphic"&&/:foto$/.test(String(j.key))&&(first=await coverCard(String(j.topic||""))))photo=undefined;
  else if(!photo){first=await sitePhoto(j.topic||"",j.key,0,j.format!=="graphic");if(j.format==="reel")second=await sitePhoto(j.topic||"",j.key,1,true)}
  const track=[...String(j.key)].reduce((t,c)=>t+c.charCodeAt(0),0);
  let bytes:Uint8Array;try{bytes=await generate(j.format,design,first,second,track);photoUsed=!!photo;siteUsed=!photo&&!!first}catch{bytes=await generate(j.format,design,undefined,undefined,track)}
  if(!/^[0-9a-f-]{36}\.(jpg|mp4)$/.test(j.path)||bytes.length>8000000)throw Error("invalid_asset");
  const mime=j.format==="reel"?"video/mp4":"image/jpeg";
  await storage("/object/"+bucket+"/"+j.path,"POST",bytes,mime);uploaded=true;
  const done=await editorialRPC(ticket,"complete",{key:j.key,bytes:bytes.length,photo_used:photoUsed,site_photo:siteUsed});
  if(!done?.ok)throw Error("creative_registration");
  // Lo diario llega al propietario por enviarWhatsApp, el día que toca. Aquí solo lo que pidió a mano desde el bot.
  const sent=String(j.key).startsWith("manual:")&&await sendToOwner(bytes,j.format==="reel",typeof done.caption==="string"?done.caption:"","🎨 Lo que pediste crear. La descripción va abajo, lista para copiar.");
  if(sent)try{await cleanupRPC(ticket,{p_action:"sent",p_path:j.path})}catch{}
  return {status:"ready",format:j.format,origin:done.origin,bytes:done.bytes,sent};
 }catch(e){
  // El motivo llega al propietario por Telegram (bt_social.failure_reason).
  const why=e instanceof Error&&e.message==="quota_full"?"quota_full":"render_or_storage_failed";
  try{const r=await editorialRPC(ticket,"fail",{key:j.key,error:why});if(r?.ok&&uploaded)await storage("/object/"+bucket,"DELETE",JSON.stringify({prefixes:[j.path]}))}catch{}
  return {status:"review",format:j.format};
 }
}
// Resultados de una publicación de Facebook. Cada medida va por separado: Meta retira nombres cada año y uno viejo no debe tumbar las demás.
const FB_POST:[string,string][]=[["views","post_media_view"],["reach","post_total_media_view_unique"],["likes","post_reactions_by_type_total"],["comments","post_activity_by_action_type"]];
const FB_VIDEO:[string,string][]=[["views","fb_reels_total_plays"],["views","blue_reels_play_count"],["views","post_video_views"],["reach","post_total_media_view_unique"],["reach","post_impressions_unique"],["likes","post_video_likes_by_reaction_type"]];
async function facebookMetrics(pid:string,token:string,detalle?:any[]){
 const m:any={},video=!pid.includes("_");
 for(const [k,metric] of video?FB_VIDEO:FB_POST){
  if(m[k]!=null&&!detalle)continue;
  try{const z=await graph("/"+pid+(video?"/video_insights":"/insights"),{metric,...(video?{}:{period:"lifetime"})},token),v=z.data?.[0]?.values?.[0]?.value??z.data?.[0]?.total_value?.value;
   const n=metric==="post_activity_by_action_type"?(v&&typeof v==="object"?num(v.comment)??0:null):v&&typeof v==="object"?Object.values(v).reduce((a:number,b:any)=>a+(num(b)||0),0):num(v);detalle?.push({metric,n,data:(z.data||[]).length});if(m[k]==null&&n!=null)m[k]=n;
  }catch(e){detalle?.push({metric,...safeErr(e)})}
 }
 for(const [k,fields] of [["shares","shares"],["comments","comments.limit(0).summary(true)"],["likes","reactions.limit(0).summary(true)"],["views","views"]]){
  if(m[k]!=null&&!detalle||video&&k==="shares"||!video&&k==="views")continue;
  try{const z=await graph("/"+pid,{fields},token),n=k==="shares"?num(z.shares?.count)??0:k==="views"?num(z.views):num((k==="likes"?z.reactions:z.comments)?.summary?.total_count);detalle?.push({fields,n});if(m[k]==null&&n!=null)m[k]=n}catch(e){detalle?.push({fields,...safeErr(e)})}
 }
 return m;
}
// Cuántos comentarios tiene cada publicación reciente, también las subidas a mano. El permiso actual no deja leer el texto.
async function readComments(errores?:any[]){
 const token=env("META_PAGE_ACCESS_TOKEN"),out:any[]=[];if(!token)return out;
 const corto=(s:any)=>typeof s==="string"?s.replace(/\s+/g," ").trim().slice(0,60):"",fb="comments.limit(0).summary(true)";
 for(const [red,ruta,fields,titulo,fecha] of [["instagram","/"+expectedIG+"/media","comments_count,permalink,caption,timestamp","caption","timestamp"],["facebook","/"+expectedFB+"/photos","link,name,created_time,"+fb,"name","created_time"],["facebook","/"+expectedFB+"/videos","permalink_url,description,created_time,"+fb,"description","created_time"]])
  try{for(const p of (await graph(ruta,{fields,limit:"40",...(ruta.endsWith("/photos")?{type:"uploaded"}:{})},token)).data||[]){
   let enlace=String(p.permalink||p.permalink_url||p.link||"");if(enlace.startsWith("/"))enlace="https://www.facebook.com"+enlace;
   const n=num(p.comments_count??p.comments?.summary?.total_count);
   if(n!=null&&/^https:\/\/www\.(instagram|facebook)\.com\/\S{1,300}$/.test(enlace))out.push({red,enlace,n,titulo:corto(p[titulo]),fecha:p[fecha]});
  }}catch(e){errores?.push({ruta:ruta.split("/").pop(),...safeErr(e)})}
 return out;
}
async function commentsRPC(ticket:string,items:unknown){
 const r=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/beditour_social_comments",{method:"POST",headers:{...serviceHeaders(),"Content-Type":"application/json"},body:JSON.stringify({p_ticket:ticket,p_items:items}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error("comments_db");return r.json();
}
async function commentsNotice(ticket:string){
 try{
  const token=env("META_PAGE_ACCESS_TOKEN"),lista=await commentsRPC(ticket,"lista"),items=await readComments();
  // Las fotos con botón son tarjetas: sus comentarios solo se saben por las estadísticas de cada una.
  if(token&&Array.isArray(lista))await Promise.all(lista.filter((x:any)=>providerID(x.id)).map(async(x:any)=>{try{
   const v=(await graph("/"+x.id+"/insights",{metric:"post_activity_by_action_type",period:"lifetime"},token)).data?.[0]?.values?.[0]?.value;
   if(v&&typeof v==="object")items.push({red:"facebook",enlace:"https://www.facebook.com/"+x.id,n:num(v.comment)??0,titulo:String(x.titulo||"").replace(/\s+/g," "),fecha:x.fecha});
  }catch{}}));
  await commentsRPC(ticket,items);return "ok";
 }catch{return "failed"}
}
async function collectPostInsights(ticket:string){
 const targets=await editorialRPC(ticket,"metric_targets");const token=env("META_PAGE_ACCESS_TOKEN");
 if(!Array.isArray(targets)||!token)return;
 for(const d of targets){
  if(!providerID(d.provider_id))continue;
  const m:any={id:d.id,availability:"unavailable"};
  try{
   if(d.platform==="facebook"){
    Object.assign(m,await facebookMetrics(d.provider_id,token));
   }else if(d.platform==="instagram"){
    for(const metrics of ["reach,views,total_interactions","likes,comments,shares,saved"]){
     try{const z=await graph("/"+d.provider_id+"/insights",{metric:metrics},token);
      for(const v of z.data||[]){const k=({total_interactions:"interactions",saved:"saves",reach:"reach",views:"views",likes:"likes",comments:"comments",shares:"shares"} as any)[v.name];if(k)m[k]=num(v.values?.[0]?.value??v.total_value?.value)}
     }catch{}
    }
    // Segundos que se mira cada video (solo Reels): sirve para comparar los dos comienzos.
    try{const v=(await graph("/"+d.provider_id+"/insights",{metric:"ig_reels_avg_watch_time"},token)).data?.[0],ms=num(v?.values?.[0]?.value??v?.total_value?.value);if(ms!=null)m.segundos=Math.round(ms/100)/10}catch{}
   }
  }catch{}
  if(Object.keys(m).some(k=>!["id","availability"].includes(k)&&m[k]!==null))m.availability="available";
  await editorialRPC(ticket,"metric_save",m);
 }
}
async function creativePrivateTests(connections:any[],format:string,sample=false){
 const results:any[]=[],paths:string[]=[];const token=env("META_PAGE_ACCESS_TOKEN"),fb=env("META_PAGE_ID"),ig=env("META_INSTAGRAM_ID");
 const design={title:"Isla Saona",tips:["Catamarán","Playa","Almuerzo buffet"],label:"Beditours",language:"es"};
 const run=async(kind:string)=>{
  const path="qa-"+crypto.randomUUID()+(kind==="reel"?".mp4":".jpg");let url="";
  try{
   const photo=await sitePhoto("saona","qa",0,kind!=="graphic");
   results.push({test:"creative_site_photo",status:photo?"passed":"failed"});
   const bytes=await generate(kind,design,photo,kind==="reel"?await sitePhoto("saona","qa",1,true):undefined);paths.push(path);
   await storage("/object/"+bucket+"/"+path,"POST",bytes,kind==="reel"?"video/mp4":"image/jpeg");
   const sign=await storage("/object/sign/"+bucket+"/"+path,"POST",JSON.stringify({expiresIn:3600}));
   if(typeof sign.signedURL!=="string"||!sign.signedURL.startsWith("/object/sign/"+bucket+"/"))throw Error("sign_failure");
   url=env("SUPABASE_URL")+"/storage/v1"+sign.signedURL;
   if(sample)results.push({test:"creative_telegram_"+kind,status:await sendToOwner(bytes,kind==="reel","Ejemplo de prueba · Isla Saona\nReserva en Beditours.com o escríbenos por WhatsApp: +1 829 977 2410.\n#IslaSaona #PuntaCana #RepublicaDominicana #Beditours")?"passed":"failed"});
   results.push({test:"creative_storage_"+kind,status:"passed",bytes:bytes.length});
  }catch(e){results.push({test:"creative_storage_"+kind,status:"failed",failure:safeErr(e)});return}
  if(kind==="graphic"&&connections.some(c=>c.platform==="facebook"&&c.status==="connected")){
   let pid:string|null=null,read=false,clean=false;
   try{const p=await graphWrite("/"+fb+"/photos",{url,published:"false",caption:"BEDITOURS QA - NO PUBLICAR"},token);pid=id(p.id);if(!pid)throw Error("invalid_response");read=id((await graph("/"+pid,{fields:"id"},token)).id)===pid}
   catch(e){results.push({test:"creative_facebook_graphic",status:"failed",failure:safeErr(e)})}
   finally{if(pid)try{clean=(await graphWrite("/"+pid,{},token,"DELETE")).success===true}catch{}}
   if(pid)results.push({test:"creative_facebook_graphic",status:read&&clean?"passed":"failed",verified:read,cleaned:clean,public:false});
  }
  if(connections.some(c=>c.platform==="instagram"&&c.status==="connected")){
   try{const r=await graphWrite("/"+ig+"/media",kind==="story"?{image_url:url,media_type:"STORIES"}:kind==="graphic"?{image_url:url,caption:"BEDITOURS QA - NO PUBLICAR"}:{video_url:url,media_type:"REELS",caption:"BEDITOURS QA - NO PUBLICAR",share_to_feed:"false"},token);const cid=id(r.id);if(!cid)throw Error("invalid_response");let state=await checkContainer(cid,token);results.push({test:"creative_instagram_"+kind,status:state==="finished"?"passed":state==="processing"?"pending":"failed",container_state:state,public:false})}
   catch(e){results.push({test:"creative_instagram_"+kind,status:"failed",failure:safeErr(e)})}
  }
 };
 try{await run(format==="reel"||format==="story"?format:"graphic")}finally{if(paths.length)try{await storage("/object/"+bucket,"DELETE",JSON.stringify({prefixes:paths}));results.push({test:"creative_cleanup",status:"passed"})}catch{results.push({test:"creative_cleanup",status:"failed"})}}
 return results;
}
// Separate delivery RPC. The database refuses every public action until explicit admin authorization,
// validates a current run ticket, test results, platform switch, and media rights.
async function deliveryRPC(ticket:string,action:string,result:object={}){
 const key=env("SUPABASE_SERVICE_ROLE_KEY");
 const r=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/beditour_social_delivery",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({p_ticket:ticket,p_action:action,p_result:result}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error("delivery_db");return r.json();
}
async function originalURL(path:string){
 if(!/^[0-9a-f-]{36}\.(jpg|png|webp|mp4|mov)$/.test(path))throw Error("original_path");
 const sign=await storage("/object/sign/"+bucket+"/"+path,"POST",JSON.stringify({expiresIn:86400}));
 if(typeof sign.signedURL!=="string"||!sign.signedURL.startsWith("/object/sign/"+bucket+"/"))throw Error("sign_failure");
 return env("SUPABASE_URL")+"/storage/v1"+sign.signedURL;
}
// Página de la excursión con las etiquetas que permiten saber qué publicación trajo la visita.
const inCaption=/\s*https:\/\/beditours\.com\/\S*$/;
function postLink(d:any){
 const written=String(d.caption||"").match(inCaption)?.[0].trim();if(written)return written;
 if(typeof d.route!=="string"||!/^\/[a-z0-9-]*$/.test(d.route)||!/^[0-9a-f-]{36}$/.test(d.id))return "";
 return "https://beditours.com"+d.route+"?utm_source="+d.platform+"&utm_medium=organic_social&utm_campaign=beditours_social&bt_post="+d.id;
}
const historia=(d:any)=>/^historia([1-6]|extra)$/.test(d.clase||"");
// Carrusel (decisión del propietario, 31/12): la publicación diaria de foto lleva su tarjeta y 4 fotos más de la
// misma excursión, ya compuestas en la web (scripts/social/carrusel.py). Sin lista para ese tema, sale una sola.
const CARRUSEL="https://beditours.com/assets/social/carrusel/";
async function carouselExtras(topic:unknown,language:unknown):Promise<string[]>{
 try{
  const r=await fetch(CARRUSEL+"lista.json",{signal:AbortSignal.timeout(8000),redirect:"error"});if(!r.ok)return [];
  const l=(await r.json())?.[String(topic)]?.[language==="en"?"en":"es"];
  return Array.isArray(l)?l.filter((f:any)=>typeof f==="string"&&/^[a-z]{3,20}-(es|en)-[2-9]\.jpg$/.test(f)).slice(0,4).map((f:string)=>CARRUSEL+f):[];
 }catch{return []}
}
const isCarousel=(d:any)=>d.clase==="foto"&&d.mime==="image/jpeg"&&d.origin==="generated_graphic";
// Contenedor de Instagram: las fotos se preparan sin publicar y el contenedor las junta. null = publicar una sola.
async function instagramCarousel(urls:string[],caption:string,ig:string,token:string):Promise<any>{
 try{
  const children:string[]=[];
  for(const image_url of urls){
   const cid=id((await graphWrite("/"+ig+"/media",{image_url,is_carousel_item:"true"},token)).id);
   if(!cid||await checkContainer(cid,token,4)!=="finished")return null;
   children.push(cid);
  }
  return await graphWrite("/"+ig+"/media",{media_type:"CAROUSEL",children:children.join(","),caption},token);
 }catch{return null}
}
// Fotos de Facebook subidas sin publicar, para juntarlas en una sola publicación. Si una falla, se borran y sale una sola.
async function facebookPhotos(urls:string[],fb:string,token:string):Promise<string[]>{
 const ids:string[]=[];
 try{for(const url of urls){const pid=id((await graphWrite("/"+fb+"/photos",{url,published:"false"},token)).id);if(!pid)throw Error("photo_id");ids.push(pid)}return ids}
 catch{await deletePhotos(ids,token);return []}
}
async function deletePhotos(ids:string[],token:string){for(const pid of ids)try{await graphWrite("/"+pid,{},token,"DELETE")}catch{}}
// Historia de video en Facebook: se sube sin publicar y solo «finish» la hace pública.
async function subirHistoriaVideo(url:string,fb:string,token:string):Promise<string>{
 const a=await graphWrite("/"+fb+"/video_stories",{upload_phase:"start"},token),vid=id(a.video_id);
 const u=new URL(String(a.upload_url||"x:"));if(!vid||u.protocol!=="https:"||u.hostname!=="rupload.facebook.com")throw Error("story_start");
 const r=await fetch(u,{method:"POST",headers:{Authorization:"OAuth "+token,file_url:url},redirect:"error",signal:AbortSignal.timeout(40000)});
 const d=await r.json().catch(()=>null);if(!r.ok||d?.success!==true)throw new GraphError(r.status,d?.error);
 for(let i=0;i<8;i++){const st=await graph("/"+vid,{fields:"status"},token).catch(()=>null);if(st?.status?.uploading_phase?.status==="complete")break;await new Promise(x=>setTimeout(x,2000))}
 return vid;
}
const publicarHistoriaVideo=(vid:string,fb:string,token:string)=>graphWrite("/"+fb+"/video_stories",{video_id:vid,upload_phase:"finish"},token);
// Video especial pedido por el propietario: lo guarda en el almacén y lo deja preparado en Meta SIN publicar. Solo con boleto de la base.
async function prepararEspecial(x:any){
 const token=env("META_PAGE_ACCESS_TOKEN"),fb=env("META_PAGE_ID"),ig=env("META_INSTAGRAM_ID"),out:any[]=[];
 if(fb!==expectedFB||ig!==expectedIG||!/^[a-z0-9-]{3,80}\.mp4$/.test(x?.archivo||"")||!/^[0-9a-f]{64}$/.test(x?.sha256||"")||!UUID.test(x?.media||""))return [{test:"especial",status:"failed",failure:{error:"datos"}}];
 let url="";
 try{
  const r=await fetch("https://github.com/yoel-berroa/Beditour./releases/download/videos-prueba/"+x.archivo,{signal:AbortSignal.timeout(30000)}),b=new Uint8Array(await r.arrayBuffer());
  const h=[...new Uint8Array(await crypto.subtle.digest("SHA-256",b))].map(v=>v.toString(16).padStart(2,"0")).join("");if(!r.ok||h!==x.sha256)throw Error("digest");
  await storage("/object/"+bucket+"/"+x.media+".mp4","POST",b,"video/mp4");url=await originalURL(x.media+".mp4");out.push({test:"especial_archivo",status:"passed",bytes:b.length});
 }catch(e){return [{test:"especial_archivo",status:"failed",failure:safeErr(e)}]}
 try{const c=id((await graphWrite("/"+ig+"/media",{video_url:url,media_type:"STORIES"},token)).id);if(!c)throw Error("container");const st=await checkContainer(c,token,14);out.push({test:"especial_instagram",status:st==="finished"?"passed":st==="processing"?"pending":"failed",id:c})}catch(e){out.push({test:"especial_instagram",status:"failed",failure:safeErr(e)})}
 try{out.push({test:"especial_facebook",status:"passed",id:await subirHistoriaVideo(url,fb,token)})}catch(e){out.push({test:"especial_facebook",status:"failed",failure:safeErr(e)})}
 return out;
}
const attached=(ids:string[])=>Object.fromEntries(ids.map((pid,i)=>["attached_media["+i+"]",JSON.stringify({media_fbid:pid})]));
// Facebook: tarjeta con la foto de la excursión y botón «Reservar». Las fotos subidas por el propietario se publican tal cual.
async function publishFacebook(d:any,url:string,fb:string,token:string){
 if(historia(d)&&d.mime==="video/mp4"){
  // Si ya estaba subido, basta con publicarlo; un rechazo claro (400) no publicó nada y se sube otra vez.
  if(d.container_id)try{return await publicarHistoriaVideo(d.container_id,fb,token)}catch(e){if(!(e instanceof GraphError&&e.http===400))throw e}
  return publicarHistoriaVideo(await subirHistoriaVideo(url,fb,token),fb,token);
 }
 if(historia(d)){
  const foto=id((await graphWrite("/"+fb+"/photos",{url,published:"false"},token)).id);if(!foto)throw Error("story_photo");
  return graphWrite("/"+fb+"/photo_stories",{photo_id:foto},token);
 }
 const link=postLink(d),cta=link?{call_to_action:reserveButton(link)}:{};
 // El carrusel de Facebook no admite el botón «Reservar»: el enlace va en el texto.
 const extras=url&&isCarousel(d)?await carouselExtras(d.topic,d.language):[];
 if(extras.length){
  const ids=await facebookPhotos([url,...extras],fb,token);
  if(ids.length){
   const message=!link||inCaption.test(d.caption)?d.caption:d.caption+"\n\n"+link;
   try{return await graphWrite("/"+fb+"/feed",{message,...attached(ids)},token)}
   catch(e){if(!(e instanceof GraphError&&e.http===400&&e.code===100))throw e;await deletePhotos(ids,token)}
  }
 }
 // Un rechazo claro de Meta (4xx) no publicó nada: se publica como antes, sin botón. Un fallo dudoso no se repite.
 const orPlain=async(first:()=>Promise<any>,plain:()=>Promise<any>)=>{
  if(!link)return plain();
  try{return await first()}catch(e){if(e instanceof GraphError&&e.http===400&&e.code===100)return plain();throw e}
 };
 // Videos: Facebook los convierte en reels y descarta el botón (NO_BUTTON, comprobado 23/12); el enlace va en el texto.
 if(url&&d.mime==="video/mp4")return graphWrite("/"+fb+"/videos",{file_url:url,published:"true",description:d.caption},token);
 const card=()=>graphWrite("/"+fb+"/feed",{message:d.caption.replace(inCaption,""),link,...cta},token);
 if(url){const photo=()=>graphWrite("/"+fb+"/photos",{url,published:"true",caption:d.caption},token);return ["generated_graphic","edited_photo"].includes(d.origin)?orPlain(card,photo):photo()}
 return inCaption.test(d.caption)?orPlain(card,()=>graphWrite("/"+fb+"/feed",{message:d.caption},token)):graphWrite("/"+fb+"/feed",{message:d.caption},token);
}
// En Instagram los enlaces del texto no se pueden tocar: la descripción manda al enlace del perfil, antes de las etiquetas.
function profileCaption(d:any){
 const line=d.language==="en"?"👉 To book, visit our profile and tap the link to our website.":"👉 Para reservar, entra a nuestro perfil y toca el enlace de nuestra página.";
 const c=String(d.caption||"").replace(inCaption,"");if(c.includes(line))return c;
 const at=c.search(/\n+#[^\n]*\s*$/),full=at<0?c+"\n\n"+line:c.slice(0,at)+"\n\n"+line+c.slice(at);
 return full.length<=2200?full:c;
}
async function publishDue(ticket:string){
 const result:any[]=[],token=env("META_PAGE_ACCESS_TOKEN"),fb=env("META_PAGE_ID"),ig=env("META_INSTAGRAM_ID");
 if(!token||fb!==expectedFB||ig!==expectedIG)return result;
 for(let i=0;i<2;i++){
  const d=await deliveryRPC(ticket,"take");
  if(!d)break;
  const save=(state:string,extra:object={})=>deliveryRPC(ticket,"save",{id:d.id,state,...extra});
  const permit=async()=>await deliveryRPC(ticket,"permit",{id:d.id})===true;
  let knownId:string|null=null,seguro=true; // seguro: todavía no se ha pedido publicar nada, se puede repetir
  try{
   if(!await permit()){await save("approved");continue;}
   if(d.platform==="facebook"){
    const url=d.path?await originalURL(d.path):"";
    if(!await permit()){await save("approved");continue;}
    seguro=false;const p=await publishFacebook(d,url,fb,token);
    knownId=providerID(p.post_id||p.id);
   }else if(d.platform==="instagram"){
    if(!d.container_id){
     const url=await originalURL(d.path);
     if(!await permit()){await save("approved");continue;}
     const extras=isCarousel(d)?await carouselExtras(d.topic,d.language):[];
     const a=(extras.length?await instagramCarousel([url,...extras],profileCaption(d),ig,token):null)||await graphWrite("/"+ig+"/media",historia(d)?{...(d.mime==="video/mp4"?{video_url:url}:{image_url:url}),media_type:"STORIES"}:d.mime==="video/mp4"?{video_url:url,media_type:"REELS",caption:profileCaption(d)}:{image_url:url,caption:profileCaption(d)},token);
     const cid=id(a.id);if(!cid)throw Error("container_id");
     await save("processing",{container_id:cid});
     // Casi siempre está listo en segundos: se publica en este turno. Si no, en el siguiente, 10 minutos después.
     const listo=await checkContainer(cid,token,10).catch(()=>"processing");
     if(listo==="processing"||await deliveryRPC(ticket,"resume",{id:d.id})!==true){result.push({platform:d.platform,status:"processing"});continue;}
     d.container_id=cid;
    }
    const a=await graph("/"+d.container_id,{fields:"status_code"},token);
    if(a.status_code==="IN_PROGRESS"){await save("processing",{container_id:d.container_id});result.push({platform:d.platform,status:"processing"});continue;}
    if(a.status_code!=="FINISHED")throw Error("container_not_ready");
    if(!await permit()){await save("approved");continue;}
    seguro=false;const p=await graphWrite("/"+ig+"/media_publish",{creation_id:d.container_id},token);knownId=providerID(p.id);
   }
   if(!knownId)throw Error("provider_id");
   // Las historias de Facebook no se pueden releer por su número: vale la respuesta de Meta.
   if(!(historia(d)&&d.platform==="facebook")){const v=await graph("/"+knownId,{fields:"id"},token);if(providerID(v.id)!==knownId)throw Error("verify");}
   await save("published",{provider_id:knownId});result.push({platform:d.platform,status:"published"});
  }catch(e){
   const motivo="["+(e instanceof GraphError?e.http+"/"+e.code:e instanceof Error&&/^[a-z_]{3,30}$/.test(e.message)?e.message:"sin respuesta")+"]";
   if(seguro&&(d.attempts||6)<6){try{await save("approved",{reset:true,error:"Se repite solo "+motivo})}catch{}result.push({platform:d.platform,status:"retry",failure:safeErr(e)});continue}
   try{await save("review",{provider_id:knownId,error:"Resultado no confirmado; revisar antes de reintentar "+motivo})}catch{}
   result.push({platform:d.platform,status:"review",failure:safeErr(e)});
  }
 }
 return result;
}
function telegramTarget(){
 const raw=env("TELEGRAM_BOT_TOKEN"),token=raw.replace(/[\s\u200B-\u200F\uFEFF]/g,"").replace(/%3A/ig,":").replace(/：/g,":").match(/(?:^|\D)([0-9]{5,15}:[A-Za-z0-9_-]{30,60})(?![\w-])/)?.[1]||"";
 const chat=env("TELEGRAM_CHAT_ID").match(/^(?:(?:TELEGRAM_CHAT_ID|Id)\s*[:=]\s*)?["']?([1-9]\d{4,15})["']?$/i)?.[1]||"";
 return {token,chat};
}
// Descripción en un mensaje aparte: como texto de código y sin protección, Telegram la copia entera con un toque.
const messageID=async(r:Response):Promise<number>=>{try{return Number((await r.json())?.result?.message_id)||0}catch{return 0}};
// Botón que borra del chat la historia y su texto cuando el propietario ya la subió (lo atiende operations.ts).
async function doneButton(photo:number,text:number){
 const {token,chat}=telegramTarget();
 try{await fetch("https://api.telegram.org/bot"+token+"/editMessageReplyMarkup",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:chat,message_id:photo,reply_markup:{inline_keyboard:[[{text:"✅ Ya la publiqué",callback_data:"stdone:"+text}]]}}),signal:AbortSignal.timeout(10000)})}catch{}
}
async function sendCopyable(caption:string,title="📋 DESCRIPCIÓN. Toca el texto y se copia completo:"){
 const {token,chat}=telegramTarget();if(!token||!chat||!caption.trim())return false;
 const esc=(t:string)=>t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
 for(let i=0;i<2;i++)try{
  const r=await fetch("https://api.telegram.org/bot"+token+"/sendMessage",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:chat,parse_mode:"HTML",text:esc(title)+"\n\n<code>"+esc(caption.trim().slice(0,3000))+"</code>",link_preview_options:{is_disabled:true},disable_notification:true,protect_content:false}),signal:AbortSignal.timeout(10000)});
  if(r.ok)return await messageID(r)||true;if(r.status<500&&r.status!==429)return false;
 }catch{return false}
 return false;
}
// Entrega al propietario el archivo descargable para TikTok y los estados de WhatsApp.
async function sendToOwner(bytes:Uint8Array,video:boolean,caption:string,intro="📲 PARA TU ESTADO DE WHATSAPP\n"+(video?"Video":"Imagen")+". La descripción va abajo, lista para copiar.",keys?:object[][],name=video?"beditours-video.mp4":"beditours-foto.jpg",done=false){
 const {token,chat}=telegramTarget();if(!token||!chat)return false;
 const form=new FormData();
 form.set("chat_id",chat);
 form.set("caption",intro.slice(0,1020));
 if(keys)form.set("reply_markup",JSON.stringify({inline_keyboard:keys}));
 // La foto va como documento: Telegram no la recomprime y se descarga con toda la calidad.
 form.set(video?"video":"document",new Blob([bytes as BlobPart],{type:video?"video/mp4":"image/jpeg"}),name);
 let file=0;
 try{const r=await fetch("https://api.telegram.org/bot"+token+(video?"/sendVideo":"/sendDocument"),{method:"POST",body:form,signal:AbortSignal.timeout(45000)});if(!r.ok)return false;if(done)file=await messageID(r)}catch{return false}
 const text=caption.trim()?await sendCopyable(caption):true;
 if(!text)await telegramNote("No se pudo enviar la descripción del último archivo. Está en el menú de redes del bot.");
 if(file)await doneButton(file,typeof text==="number"?text:0);
 return true;
}
// Al propietario solo le llega lo que sube a su estado de WhatsApp: las dos historias a su hora y el video del día por la mañana.
async function enviarWhatsApp(ticket:string){
 try{
  const r=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/beditour_social_whatsapp",{method:"POST",headers:{...serviceHeaders(),"Content-Type":"application/json"},body:JSON.stringify({p_ticket:ticket}),signal:AbortSignal.timeout(10000)});
  const m=r.ok?await r.json():null;if(!m||!/^[0-9a-f-]{36}\.(mp4|jpg)$/.test(m.path))return "idle";
  const f=await fetch(env("SUPABASE_URL")+"/storage/v1/object/authenticated/"+bucket+"/"+m.path,{headers:serviceHeaders(),signal:AbortSignal.timeout(30000),redirect:"error"});if(!f.ok)return "failed";
  const video=m.clase==="video",cine=m.path.endsWith(".mp4"),espera=video&&!m.publicado;
  const ok=await sendToOwner(new Uint8Array(await f.arrayBuffer()),cine,String(m.caption||""),(video?"📲 PARA TU ESTADO DE WHATSAPP\n":"📲 PARA WHATSAPP Y TIKTOK\n")+m.pieza+"\n\n"+(video?"En Instagram, Facebook y TikTok sale solo a esa hora. El texto va abajo, listo para copiar.":"En Instagram y Facebook sale sola. El texto va abajo. Cuando la subas, toca «Ya la publiqué» y se borra de este chat."),espera?[[{text:"🚫 No publicarlo",callback_data:"stexclude:"+m.id}]]:undefined,cine?"beditours-video.mp4":"beditours-estado.jpg",!video);
  if(!ok)return "failed";
  await cleanupRPC(ticket,{p_action:"sent",p_path:m.path});return "sent";
 }catch{return "failed"}
}
// Video animado: lo crea .github/workflows/videos.yml y lo deja en una publicación fija del repositorio.
const VIDEOS="https://github.com/yoel-berroa/Beditour./releases/download/videos-animados/";
async function videoRPC(ticket:string,action:string,data:object={}){
 const r=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/beditour_social_video",{method:"POST",headers:{...serviceHeaders(),"Content-Type":"application/json"},body:JSON.stringify({p_ticket:ticket,p_action:action,p_data:data}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error("video_db");return r.json();
}
async function animatedVideo(ticket:string){
 let path="";
 try{
  const cola=await fetch(VIDEOS+"cola.json",{signal:AbortSignal.timeout(10000)}).then(r=>r.ok?r.json():null).catch(()=>null);
  const buenos=(Array.isArray(cola)?cola.slice(-6):[]).filter((m:any)=>m&&/^[a-z0-9-]{3,90}$/.test(m.id)&&m.archivo===m.id+".mp4"&&/^[0-9a-f]{64}$/.test(m.sha256)&&typeof m.caption==="string"&&m.bytes>1e5&&m.bytes<=19e6);
  let m:any=null,q=await videoRPC(ticket,"check",{id:""});
  if(q?.stale){await telegramNote("⚠️ Hace más de 3 días que no entra un video animado. Pídele a Claude que revise la tarea «Videos animados» de GitHub.");}
  for(const v of buenos)if((await videoRPC(ticket,"check",{id:v.id}))?.new){m=v;break}
  if(!m)return {status:"idle"};
  const r=await fetch(VIDEOS+m.archivo,{signal:AbortSignal.timeout(40000)});if(!r.ok)throw Error("video_download");
  const bytes=new Uint8Array(await r.arrayBuffer());
  const hash=[...new Uint8Array(await crypto.subtle.digest("SHA-256",bytes))].map(b=>b.toString(16).padStart(2,"0")).join("");
  if(bytes.length!==m.bytes||hash!==m.sha256)throw Error("video_digest");
  const key=crypto.randomUUID();path=key+".mp4";
  await storage("/object/"+bucket+"/"+path,"POST",bytes,"video/mp4");
  const d=await videoRPC(ticket,"register",{id:m.id,media:key,bytes:bytes.length,digest:hash,language:m.idioma,tour:m.tour,route:m.ruta,title:m.titulo,caption:m.caption,gancho:m.gancho});
  if(!d?.ok)throw Error("video_register");path="";
  return {status:"ready",format:"animated",bytes:bytes.length};
 }catch{
  if(path)try{await storage("/object/"+bucket,"DELETE",JSON.stringify({prefixes:[path]}))}catch{}
  // Se reintenta en el ciclo siguiente; si dura días, avisa el control de arriba.
  return {status:"idle",format:"animated",error:"video_not_ready"};
 }
}
async function telegramNote(text:string){
 const {token,chat}=telegramTarget();if(!token||!chat)return;
 try{await fetch("https://api.telegram.org/bot"+token+"/sendMessage",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:chat,text}),signal:AbortSignal.timeout(8000)})}catch{}
}
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
// Borra del almacenamiento los archivos ya publicados; la base decide cuáles.
async function cleanupRPC(ticket:string,body:object){
 const r=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/beditour_social_cleanup",{method:"POST",headers:{...serviceHeaders(),"Content-Type":"application/json"},body:JSON.stringify({p_ticket:ticket,...body}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error("cleanup_db");return r.json();
}
async function cleanupPublished(ticket:string){
 const call=(body:object)=>cleanupRPC(ticket,body);
 try{
  const list=await call({p_action:"take"});
  const items=(Array.isArray(list)?list:[]).filter((x:any)=>/^(qa-)?[0-9a-f-]{36}\.(jpg|png|webp|mp4|mov)$/.test(x.path));
  if(!items.length)return 0;
  await storage("/object/"+bucket,"DELETE",JSON.stringify({prefixes:items.map((x:any)=>x.path)}));
  await call({p_action:"done",p_ids:items.map((x:any)=>x.id).filter(Boolean)});
  return items.length;
 }catch{return -1}
}
Deno.serve(async (req:Request)=>{
 if(req.method!=="POST")return new Response(null,{status:405});
 let ticket:string="";
 try{const raw=await req.text();if(raw.length>6000)return new Response(null,{status:413});const input=JSON.parse(raw);ticket=input.ticket;if(!UUID.test(ticket))return new Response(null,{status:403});
  const claim=await rpc(ticket,"claim");if(!claim)return new Response(null,{status:403});
  const solo=input.solo===true; // turno a su hora: publica y no se entretiene en crear
  const qaCycle=input.qa!==true&&input.renderOnly!==true&&!solo?await dueQA(ticket):null;
  const connections=(claim.probe||input.qa===true||qaCycle)?await readProbe():[];
  const tests=input.qa===true?(Array.isArray(input.copy)?await Promise.all(input.copy.slice(0,6).map(async(x:any)=>({test:"copyable_text",status:await sendCopyable(String(x.caption||""),String(x.title||"").slice(0,200)||undefined)?"passed":"failed"}))):input.button===true?await buttonTests(connections):typeof input.carrusel==="string"?await carouselTest(input.carrusel):typeof input.real==="string"?await realTests(input.real):input.pie?await corregirPie(input.pie):input.especial?await prepararEspecial(input.especial):Array.isArray(input.medir)?await Promise.all(input.medir.slice(0,3).filter(providerID).map(async(x:string)=>{const detalle:any[]=[];return {test:"medir",status:"passed",id:x,m:await facebookMetrics(x,env("META_PAGE_ACCESS_TOKEN"),detalle),detalle}})):input.comentarios===true?await (async()=>{const errores:any[]=[],l=await readComments(errores);return [{test:"comentarios",status:errores.length?"failed":"passed",errores,total:l.length,muestra:l.filter((x:any,i:number)=>x.n>0||i%20===0).slice(0,12)}]})():input.creativeQa===true?await creativePrivateTests(connections,input.format,input.sample===true):await privateTests(connections)):qaCycle==="legacy"?await privateTests(connections):qaCycle?await creativePrivateTests(connections,qaCycle):[];
  // Antes de crear, para liberar espacio.
  const purged=input.qa===true||solo?0:await cleanupPublished(ticket);
  let creative:any={status:"idle"};if(input.qa!==true&&!qaCycle&&!solo){try{await editorialRPC(ticket,"research");creative=await animatedVideo(ticket);if(creative.status==="idle")creative=await createNext(ticket);await collectPostInsights(ticket)}catch{creative={status:"review"}}}
  const delivery=input.qa===true||input.renderOnly===true||qaCycle?[]:await publishDue(ticket);
  // Los fallos los avisa bt_social.failure_notice, con la hora y la red.
  const whatsapp=input.qa===true||input.renderOnly===true||qaCycle?"idle":await enviarWhatsApp(ticket);
  const comments=input.qa===true||input.renderOnly===true||qaCycle||solo?"idle":await commentsNotice(ticket);
  const status=connections.some((x:any)=>!["connected","assisted"].includes(x.status))||tests.some((x:any)=>x.status!=="passed")||delivery.some((x:any)=>x.status==="review")||creative.status==="review"?"partial":"ok";
  await rpc(ticket,"finish",{status,connections,planned:claim.planned,mode:claim.mode,tests,delivery,creative,whatsapp,comments,purged,qa_cycle:qaCycle,public_posts:delivery.filter((x:any)=>x.status==="published").length});
  return new Response(null,{status:204});
 }catch{if(UUID.test(ticket))try{await rpc(ticket,"finish",{status:"partial",error:"worker_failed",connections:[],public_posts:0})}catch{};return new Response(null,{status:503})}
});
