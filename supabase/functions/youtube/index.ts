// YouTube de Beditours. GET: el propietario da el permiso con un enlace de un solo uso y el token queda cifrado en Vault.
// POST: sube un video de la cola con un boleto de un solo uso emitido por la base de datos.
// Pública (sin JWT) porque la abre el navegador; la autorizan el enlace o el boleto. Nunca muestra ni registra claves.
const env=(k:string)=>(Deno.env.get(k)||"").trim();
const CANAL="UCXrUPFYFp3kJAtxVwoKec1A",API="https://www.googleapis.com/",TROZO=8*1024*1024,MAX=1024*1024*1024;
const cab={"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store","Referrer-Policy":"no-referrer"};
const say=(text:string,status=200)=>new Response(text,{status,headers:cab});
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const espera=(ms:number)=>AbortSignal.timeout(ms);
class Fallo extends Error{constructor(public paso:string,public http=0,public motivo=""){super(paso)}}
async function rpc(p:object){
 const key=env("SUPABASE_SERVICE_ROLE_KEY");
 const r=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/beditour_youtube",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({p}),signal:espera(8000)});
 if(!r.ok)throw Error("db");
 return r.json();
}
const pedirToken=(q:Record<string,string>)=>fetch("https://oauth2.googleapis.com/token",{method:"POST",body:new URLSearchParams({client_id:env("GSC_CLIENT_ID"),client_secret:env("GSC_CLIENT_SECRET"),...q}),signal:espera(8000)});
async function motivo(r:Response){const j=await r.json().catch(()=>({}));const m=j?.error?.errors?.[0]?.reason||j?.error;return typeof m==="string"&&/^[A-Za-z_]{1,60}$/.test(m)?m:""}

async function conectar(req:Request){
 const q=new URL(req.url).searchParams,start=q.get("start"),state=q.get("state")||"",nonce=start||state,redirect=env("SUPABASE_URL")+"/functions/v1/youtube";
 if(!uuid.test(nonce))return say("Enlace no válido.",400);
 try{
  if((await rpc({op:"check",nonce})).ok!==true)return say("Este enlace ya se usó o venció. Pide uno nuevo.",410);
  if(start)return new Response(null,{status:302,headers:{"Cache-Control":"no-store","Referrer-Policy":"no-referrer",Location:"https://accounts.google.com/o/oauth2/v2/auth?"+new URLSearchParams({
   client_id:env("GSC_CLIENT_ID"),redirect_uri:redirect,response_type:"code",scope:"https://www.googleapis.com/auth/youtube.force-ssl",access_type:"offline",prompt:"consent select_account",state:nonce})}});
  if(q.get("error")||!q.get("code"))return say("No se dio el permiso. Abre el enlace otra vez para reintentar.",400);
  const t=await pedirToken({code:q.get("code")!,redirect_uri:redirect,grant_type:"authorization_code"}),j=await t.json().catch(()=>({}));
  if(!t.ok||!j.access_token)return say("Google no aceptó la conexión ("+(/^[a-z_]{1,40}$/.test(j.error)?j.error:"error")+"). Manda este mensaje a Claude.",502);
  if(!j.refresh_token)return say("Google no entregó el acceso permanente. Abre el enlace otra vez.",502);
  const c=await fetch(API+"youtube/v3/channels?part=id&mine=true",{headers:{Authorization:"Bearer "+j.access_token},signal:espera(8000)});
  if(!c.ok)return say("Google no dejó ver el canal (código "+c.status+"). Manda este mensaje a Claude.",502);
  if(!((await c.json()).items||[]).some((x:any)=>x.id===CANAL))return say("Esa cuenta no es la del canal de Beditours. Abre el enlace otra vez y elige el canal Beditours.",403);
  if((await rpc({op:"save",nonce,token:j.refresh_token})).ok!==true)return say("Este enlace ya se usó. Pide uno nuevo.",410);
  return say("✅ Listo. El canal de YouTube quedó conectado con Beditours. Ya puedes cerrar esta página.");
 }catch{return say("No se pudo completar. Abre el enlace otra vez en un minuto.",502)}
}

// El Short del día está en el almacén privado: se lee con un enlace temporal que no se guarda ni se muestra.
async function origen(a:string){
 if(a.startsWith("https://"))return a;
 if(!/^beditours-originals\/[0-9a-f-]{36}\.mp4$/.test(a))throw new Fallo("archivo");
 const key=env("SUPABASE_SERVICE_ROLE_KEY"),base=env("SUPABASE_URL")+"/storage/v1";
 const r=await fetch(base+"/object/sign/"+a,{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:'{"expiresIn":3600}',signal:espera(8000)});
 const s=(await r.json().catch(()=>({})))?.signedURL;
 if(!r.ok||typeof s!=="string"||!s.startsWith("/object/sign/"+a))throw new Fallo("archivo",r.status);
 return base+s;
}
// El video se copia por trozos (de GitHub a YouTube) para no cargarlo entero en memoria.
async function subir(v:any,auth:{Authorization:string}){
 const archivo=await origen(v.archivo),cabeza=await fetch(archivo,{headers:{Range:"bytes=0-0"},signal:espera(15000)});await cabeza.body?.cancel();
 const total=Number((cabeza.headers.get("content-range")||"").split("/")[1]);
 if(cabeza.status!==206||!Number.isSafeInteger(total)||total<1000||total>MAX)throw new Fallo("archivo",cabeza.status);
 const ini=await fetch(API+"upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",{method:"POST",headers:{...auth,"Content-Type":"application/json; charset=UTF-8","X-Upload-Content-Length":String(total),"X-Upload-Content-Type":"video/mp4"},
  body:JSON.stringify({snippet:{title:v.titulo,description:v.descripcion,categoryId:"19",defaultLanguage:v.idioma,defaultAudioLanguage:v.idioma},status:{privacyStatus:v.visibilidad,selfDeclaredMadeForKids:false}}),signal:espera(15000)});
 if(!ini.ok)throw new Fallo("inicio",ini.status,await motivo(ini));
 await ini.body?.cancel();
 const sesion=ini.headers.get("location")||"";if(new URL(sesion).hostname.endsWith(".googleapis.com")!==true)throw new Fallo("sesion");
 for(let a=0;a<total;){
  const b=Math.min(a+TROZO,total)-1,g=await fetch(archivo,{headers:{Range:`bytes=${a}-${b}`},signal:espera(30000)});
  if(g.status!==206)throw new Fallo("archivo",g.status);
  const datos=await g.arrayBuffer();if(datos.byteLength!==b-a+1)throw new Fallo("trozo");
  const ultimo=b===total-1;let r:Response;
  try{r=await fetch(sesion,{method:"PUT",headers:{...auth,"Content-Type":"video/mp4","Content-Range":`bytes ${a}-${b}/${total}`},body:datos,signal:espera(60000)})}
  catch{throw new Fallo(ultimo?"final":"envio")}
  if(r.status===308){const hasta=/bytes=0-(\d+)/.exec(r.headers.get("range")||"");await r.body?.cancel();const n=hasta?Number(hasta[1])+1:0;if(n<=a)throw new Fallo("envio",308);a=n;continue}
  if(!r.ok)throw new Fallo(ultimo&&r.status>=500?"final":"envio",r.status,await motivo(r));
  const id=(await r.json().catch(()=>({}))).id;if(!/^[\w-]{11}$/.test(id||""))throw new Fallo("final");
  return id as string;
 }
 throw new Fallo("final");
}
async function subtitulos(v:any,id:string,auth:{Authorization:string}){
 if(!v.subtitulos)return "sin";
 const l="bt"+crypto.randomUUID(),cuerpo=`--${l}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({snippet:{videoId:id,language:v.idioma,name:""}})}\r\n--${l}\r\nContent-Type: application/octet-stream\r\n\r\n${v.subtitulos}\r\n--${l}--`;
 const r=await fetch(API+"upload/youtube/v3/captions?uploadType=multipart&part=snippet",{method:"POST",headers:{...auth,"Content-Type":"multipart/related; boundary="+l},body:cuerpo,signal:espera(20000)});
 return r.ok?"ok":"error "+r.status+" "+await motivo(r);
}
async function portada(v:any,id:string,auth:{Authorization:string}){
 if(!v.portada)return "sin";
 const i=await fetch(v.portada,{signal:espera(15000)});if(!i.ok)return "archivo "+i.status;
 const r=await fetch(API+"upload/youtube/v3/thumbnails/set?uploadType=media&videoId="+id,{method:"POST",headers:{...auth,"Content-Type":"image/jpeg"},body:await i.arrayBuffer(),signal:espera(20000)});
 return r.ok?"ok":"error "+r.status+" "+await motivo(r);
}
// Un video que ya está en el canal nunca se vuelve a subir: solo se le cambia quién puede verlo.
async function visibilidad(v:any,auth:{Authorization:string}){
 const r=await fetch(API+"youtube/v3/videos?part=status",{method:"PUT",headers:{...auth,"Content-Type":"application/json; charset=UTF-8"},body:JSON.stringify({id:v.youtube_id,status:{privacyStatus:v.visibilidad,selfDeclaredMadeForKids:false,embeddable:true}}),signal:espera(15000)});
 if(!r.ok)throw new Fallo("visibilidad",r.status,await motivo(r));
 const ve=(await r.json().catch(()=>({})))?.status?.privacyStatus;if(ve!==v.visibilidad)throw new Fallo("visibilidad",200,/^[a-z]{1,20}$/.test(ve||"")?ve:"");
 return ve as string;
}
export async function publicar(ticket:string){
 let c:any;try{c=await rpc({op:"claim",ticket})}catch{return}
 if(c.ok!==true)return;
 const fin=(estado:string,resultado:object,youtube_id?:string)=>rpc({op:"finish",ticket,estado,resultado,youtube_id});
 let id="";
 try{
  const t=await pedirToken({refresh_token:c.token||"",grant_type:"refresh_token"}),j=await t.json().catch(()=>({}));
  if(!t.ok||!j.access_token)throw new Fallo("permiso",t.status,/^[a-z_]{1,40}$/.test(j.error)?j.error:"");
  const auth={Authorization:"Bearer "+j.access_token};
  if(c.video.youtube_id){await fin("subido",{visibilidad:await visibilidad(c.video,auth)});return}
  id=await subir(c.video,auth);
  const extra=async(f:()=>Promise<string>)=>{try{return await f()}catch{return "sin respuesta"}};
  await fin("subido",{subtitulos:await extra(()=>subtitulos(c.video,id,auth)),portada:await extra(()=>portada(c.video,id,auth))},id);
 }catch(e){
  const f=e instanceof Fallo?e:new Fallo("red");
  await fin(id||f.paso==="final"?"revisar":"error",{paso:f.paso,http:f.http,motivo:f.motivo},id||undefined).catch(()=>{});
 }
}
export async function handle(req:Request){
 if(req.method==="GET")return conectar(req);
 if(req.method!=="POST")return say("Método no permitido.",405);
 const b=await req.json().catch(()=>null);
 if(!uuid.test(b?.ticket||""))return say("No autorizado.",401);
 const w=publicar(b.ticket),rt=(globalThis as any).EdgeRuntime;
 if(rt?.waitUntil)rt.waitUntil(w);else await w;
 return say("Recibido.",202);
}
Deno.serve(handle);
