// Copia semanal: cifra los datos con la clave pública del propietario y se la envía por correo. Solo atiende boletos de un solo uso de la base.
const env=(k:string)=>Deno.env.get(k)?.trim()||"";
const b64=(b:Uint8Array)=>{let s="";for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)};
async function rpc(p:object){const key=env("SUPABASE_SERVICE_ROLE_KEY");const r=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/beditour_backup_worker",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({p}),signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error("rpc_"+r.status);return r.json();}
export async function cifrar(texto:string,publica:string){
 const gz=new Uint8Array(await new Response(new Blob([texto]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer());
 const rsa=await crypto.subtle.importKey("spki",Uint8Array.from(atob(publica),c=>c.charCodeAt(0)),{name:"RSA-OAEP",hash:"SHA-256"},false,["encrypt"]);
 const aes=await crypto.subtle.generateKey({name:"AES-GCM",length:256},true,["encrypt"]),iv=crypto.getRandomValues(new Uint8Array(12));
 const llave=await crypto.subtle.encrypt({name:"RSA-OAEP"},rsa,await crypto.subtle.exportKey("raw",aes));
 const datos=await crypto.subtle.encrypt({name:"AES-GCM",iv},aes,gz);
 return JSON.stringify({beditours:1,llave:b64(new Uint8Array(llave)),iv:b64(iv),datos:b64(new Uint8Array(datos))});
}
Deno.serve(async(req:Request)=>{
 const end=(status:number)=>new Response(null,{status});
 if(req.method!=="POST")return end(405);
 try{
  const ticket=String((await req.json().catch(()=>({})))?.ticket||"");
  if(!/^[0-9a-f-]{36}$/.test(ticket))return end(401);
  const c=await rpc({op:"claim",ticket});
  if(!c?.ok||!c.public_key||!c.email)return end(401);
  const dia=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Santo_Domingo"}).format(new Date());
  const archivo=await cifrar(JSON.stringify({creada:new Date().toISOString(),datos:c.datos}),c.public_key);
  const r=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+env("RESEND_API_KEY"),"Content-Type":"application/json","Idempotency-Key":ticket},signal:AbortSignal.timeout(20000),
   body:JSON.stringify({from:"Beditours <reservas@beditours.com>",to:[c.email],subject:"Beditours · Copia de seguridad "+dia,
    text:"Esta es la copia de seguridad de tus reservas y datos. Está cifrada: solo se abre en tu panel, con tu archivo de clave. No tienes que hacer nada; guarda este correo.",
    attachments:[{filename:"copia-beditours-"+dia+".json",content:b64(new TextEncoder().encode(archivo))}]})});
  if(!r.ok)return end(502);
  await rpc({op:"done",ticket});
  return end(200);
 }catch(e){console.error("copia",String((e as Error)?.message).slice(0,60));return end(500)}
});
