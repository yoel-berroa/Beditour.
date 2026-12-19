// The database posts an opaque one-use ticket after commit. Only the worker can resolve it.
const env=(k:string)=>Deno.env.get(k)?.trim()||"";
async function rpc(name:string,body:object){
 const key=env("SUPABASE_SERVICE_ROLE_KEY");
 const res=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/beditour_notice_"+name,{
  method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},
  body:JSON.stringify(body),signal:AbortSignal.timeout(5000)
 });
 if(!res.ok)throw Error("queue");
 return name==="take"?res.json():null;
}
const messages:Record<string,string>={
 requested:"Nueva solicitud de disponibilidad. Revisa los datos y asigna una embarcación en el panel.",
 proposed:"Te proponemos la fecha indicada. Responde a Beditour para acordar el cambio. No se ha realizado ningún cobro.",
 approved:"Disponibilidad aprobada. Paga el anticipo del 40 % para confirmar tu reserva.",
 rejected:"Tu solicitud se ha cerrado sin cobro. Puedes consultarnos por otra fecha.",
 secured:"Reserva confirmada. Hemos verificado el anticipo del 40 %. El saldo restante es del 60 %."
};
async function deliver(url:string,headers:Record<string,string>,body:object,channel:string){
 try{
  const res=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json",...headers},
   body:JSON.stringify(body),signal:AbortSignal.timeout(10000)});
  if(!res.ok)return "failed";
  const result=await res.json();
  return (channel==="email"?result.id:result.messages?.[0]?.id)?"accepted":"unknown";
 }catch{return "unknown"}
}
Deno.serve(async(req:Request)=>{
 const end=(status:number)=>new Response(null,{status});
 if(req.method!=="POST")return end(405);
 try{
  const {ticket}=await req.json();
  if(typeof ticket!=="string"||!/^[a-f0-9-]{36}$/.test(ticket))return end(400);
  const n=await rpc("take",{p_ticket:ticket});
  if(!n||!Object.hasOwn(messages,n.event))return end(404);
  const admin=n.event==="requested";
  const link=admin?"https://beditours.com/admin-reservas":n.link?"https://beditours.com/pago#"+n.link:"https://beditours.com";
  const day=n.date.split("-").reverse().join("/");
  const summary=[n.tour,day,n.reference].join(" · ");
  const message=messages[n.event]+(["approved","secured"].includes(n.event)?" Anticipo de US$"+n.deposit+".":"");
  // No provider is enabled implicitly. Configure verified email and approved WhatsApp template before enabling.
  const mail=env("RESEND_API_KEY")&&env("BEDITOUR_FROM")&&n.email?
   deliver("https://api.resend.com/emails",{Authorization:"Bearer "+env("RESEND_API_KEY"),"Idempotency-Key":ticket},
    {from:env("BEDITOUR_FROM"),to:[n.email],subject:"Beditour · "+summary,text:[summary,message,link].join("\n\n")},"email"):"unconfigured";
  const to=admin?env("BEDITOUR_ADMIN_WHATSAPP"):n.whatsapp;
  const version=env("WHATSAPP_GRAPH_VERSION"),phone=env("WHATSAPP_PHONE_NUMBER_ID");
  const wa=!admin&&!to?"declined":to&&env("WHATSAPP_ACCESS_TOKEN")&&env("WHATSAPP_TEMPLATE")&&/^v\d+\.\d+$/.test(version)&&/^\d+$/.test(phone)?
   deliver("https://graph.facebook.com/"+version+"/"+phone+"/messages",{Authorization:"Bearer "+env("WHATSAPP_ACCESS_TOKEN")},
    {messaging_product:"whatsapp",to:to.replace(/\D/g,""),type:"template",template:{name:env("WHATSAPP_TEMPLATE"),
     language:{code:env("WHATSAPP_LANGUAGE")||"es"},components:[{type:"body",parameters:[summary,message,link].map(text=>({type:"text",text}))}]}},"wa"):"unconfigured";
  const [p_email,p_wa]=await Promise.all([mail,wa]);
  await rpc("finish",{p_ticket:ticket,p_email,p_wa});
  return end(204);
 }catch{return end(500)}
});
