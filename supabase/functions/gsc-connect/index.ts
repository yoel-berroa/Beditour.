// Conecta Search Console con un toque: enlace de un solo uso -> permiso en Google -> token cifrado en Vault.
// Pública (sin JWT) porque la abre el navegador; la autoriza el código del enlace. Nunca muestra ni registra claves.
const env=(k:string)=>(Deno.env.get(k)||"").trim();
const say=(text:string,status=200)=>new Response(text,{status,headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store","Referrer-Policy":"no-referrer"}});
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
async function rpc(p:object){
 const key=env("SUPABASE_SERVICE_ROLE_KEY");
 const r=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/beditour_growth_gsc",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({p}),signal:AbortSignal.timeout(8000)});
 if(!r.ok)throw Error("db");
 return r.json();
}
export async function handle(req:Request){
 if(req.method!=="GET")return say("Método no permitido.",405);
 const q=new URL(req.url).searchParams,start=q.get("start"),state=q.get("state")||"",nonce=start||state;
 const redirect=env("SUPABASE_URL")+"/functions/v1/gsc-connect";
 if(!uuid.test(nonce))return say("Enlace no válido.",400);
 try{
  if((await rpc({op:"check",nonce})).ok!==true)return say("Este enlace ya se usó o venció. Pide uno nuevo.",410);
  if(start)return new Response(null,{status:302,headers:{"Cache-Control":"no-store","Referrer-Policy":"no-referrer",Location:"https://accounts.google.com/o/oauth2/v2/auth?"+new URLSearchParams({
   client_id:env("GSC_CLIENT_ID"),redirect_uri:redirect,response_type:"code",scope:"https://www.googleapis.com/auth/webmasters.readonly",access_type:"offline",prompt:"consent select_account",state:nonce})}});
  if(q.get("error")||!q.get("code"))return say("No se dio el permiso. Abre el enlace otra vez para reintentar.",400);
  const t=await fetch("https://oauth2.googleapis.com/token",{method:"POST",body:new URLSearchParams({code:q.get("code")!,client_id:env("GSC_CLIENT_ID"),client_secret:env("GSC_CLIENT_SECRET"),redirect_uri:redirect,grant_type:"authorization_code"}),signal:AbortSignal.timeout(8000)});
  const j=await t.json().catch(()=>({}));
  if(!t.ok||!j.access_token)return say("Google no aceptó la conexión ("+(/^[a-z_]{1,40}$/.test(j.error)?j.error:"error")+"). Manda este mensaje a Claude.",502);
  if(!j.refresh_token)return say("Google no entregó el acceso permanente. Abre el enlace otra vez.",502);
  const s=await fetch("https://www.googleapis.com/webmasters/v3/sites",{headers:{Authorization:"Bearer "+j.access_token},signal:AbortSignal.timeout(8000)});
  if(!s.ok)return say("Google no dejó leer Search Console (código "+s.status+"). Manda este mensaje a Claude.",502);
  const sites=(await s.json()).siteEntry||[];
  if(!sites.some((x:any)=>x.siteUrl===env("GSC_PROPERTY")&&x.permissionLevel!=="siteUnverifiedUser"))return say("Esa cuenta no administra beditours.com en Search Console. Abre el enlace otra vez y elige la otra cuenta.",403);
  if((await rpc({op:"save",nonce,token:j.refresh_token})).ok!==true)return say("Este enlace ya se usó. Pide uno nuevo.",410);
  return say("✅ Listo. Search Console quedó conectado con Beditours. Ya puedes cerrar esta página y escribir \"listo\" en el chat.");
 }catch{return say("No se pudo completar. Abre el enlace otra vez en un minuto.",502)}
}
Deno.serve(handle);
