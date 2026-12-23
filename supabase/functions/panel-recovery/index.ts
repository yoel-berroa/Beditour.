// Recuperar la contraseña del panel sin depender de las URL de Supabase Auth. Solo escribe al correo administrador.
const env=(k:string)=>Deno.env.get(k)?.trim()||"";
const site="https://beditours.com";
Deno.serve(async(req:Request)=>{
 const headers={"Access-Control-Allow-Origin":site,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Cache-Control":"no-store","Vary":"Origin","Content-Type":"application/json"};
 const reply=(status:number)=>new Response(JSON.stringify({ok:status===200}),{status,headers});
 const origin=req.headers.get("origin");
 if(origin&&origin!==site)return reply(403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply(405);
 try{
  const raw=await req.text();if(raw.length>500)return reply(400);
  const email=String(JSON.parse(raw)?.email||"").trim().toLowerCase();
  if(!/^[^\s@<>,;]{1,64}@[^\s@<>,;]{1,190}$/.test(email))return reply(400);
  const key=env("SUPABASE_SERVICE_ROLE_KEY"),root=env("SUPABASE_URL"),auth={apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"};
  const allowed=await fetch(root+"/rest/v1/rpc/beditour_recovery",{method:"POST",headers:auth,body:JSON.stringify({p_email:email}),signal:AbortSignal.timeout(6000)});
  if(!allowed.ok)throw Error("db");
  // La respuesta es la misma exista o no la cuenta.
  if(await allowed.json()!==true)return reply(200);
  const made=await fetch(root+"/auth/v1/admin/generate_link",{method:"POST",headers:auth,body:JSON.stringify({type:"recovery",email}),signal:AbortSignal.timeout(8000)});
  const token=(await made.json().catch(()=>null))?.hashed_token;
  if(!made.ok||!/^[A-Za-z0-9_-]{20,200}$/.test(token||""))throw Error("link");
  const url=site+"/admin-reservas#recuperar="+token;
  const text="Pediste cambiar la contraseña de tu panel de Beditours. Abre este enlace para elegir una nueva. Sirve una sola vez y vence en una hora.";
  const warn="Si no lo pediste tú, no hagas nada: tu contraseña sigue igual. No reenvíes este correo a nadie.";
  const sent=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+env("RESEND_API_KEY"),"Content-Type":"application/json"},signal:AbortSignal.timeout(9000),
   body:JSON.stringify({from:"Beditours <reservas@beditours.com>",to:[email],subject:"Beditours · Cambia la contraseña de tu panel",text:[text,url,warn].join("\n\n"),
    html:'<div style="font:16px/1.5 Arial,sans-serif;color:#143c42;max-width:560px;margin:auto"><h2>Beditours</h2><p>'+text+'</p><p><a href="'+url+'" style="display:inline-block;background:#087567;color:white;border-radius:10px;padding:14px 20px;text-decoration:none">Elegir contraseña nueva</a></p><p>'+warn+"</p></div>"})});
  if(!sent.ok)throw Error("mail");
  return reply(200);
 }catch{return reply(503)}
});
