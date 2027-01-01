// Comprueba el comprobante de Turnstile. Vive en Cloudflare con la clave secreta (SECRET), que nunca sale de allí.
// Solo lo llama create-reservation cuando el freno está activo. Su dirección está en la base de datos (bt_notify.freno).
export default{async fetch(req,env){
 const reply=ok=>new Response(JSON.stringify({ok}),{headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
 if(req.method!=="POST"||Number(req.headers.get("content-length"))>4000)return reply(false);
 try{
  const{token,ip}=await req.json();
  if(typeof token!=="string"||!token||token.length>2048)return reply(false);
  const body=new URLSearchParams({secret:env.SECRET,response:token});if(typeof ip==="string"&&/^[0-9a-f.:]{3,45}$/i.test(ip))body.set("remoteip",ip);
  const r=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body,signal:AbortSignal.timeout(7000)});
  const d=await r.json();
  if(d["error-codes"]?.includes("invalid-input-secret"))console.error("clave");
  return reply(r.ok&&d.success===true&&d.action==="reserva"&&["beditours.com","www.beditours.com"].includes(d.hostname));
 }catch{return reply(false)}
}};
