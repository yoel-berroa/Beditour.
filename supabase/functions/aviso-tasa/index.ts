// Envía al propietario, por Telegram, el aviso de la tasa del dólar guardado en bt_notify.rate_notices.
// Solo recibe un id: el texto sale de la base de datos, cada aviso se envía una vez y siempre al chat del propietario.
const env=(k:string)=>Deno.env.get(k)?.trim()||"";
// Misma limpieza que .github/beditours-notifications/dispatcher.ts.
const token=env("TELEGRAM_BOT_TOKEN").replace(/[\s\u200B-\u200F\uFEFF]/g,"").replace(/%3A/ig,":").replace(/：/g,":").match(/(?:^|\D)([0-9]{5,15}:[A-Za-z0-9_-]{30,60})(?![\w-])/)?.[1]||"";
const chat=env("TELEGRAM_CHAT_ID").match(/^(?:(?:TELEGRAM_CHAT_ID|Id)\s*[:=]\s*)?["']?([1-9]\d{4,15})["']?$/i)?.[1]||"";
async function rate(p:unknown){
 const key=env("SUPABASE_SERVICE_ROLE_KEY");
 const r=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/bt_notify_rate",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({p}),signal:AbortSignal.timeout(6500)});
 if(!r.ok)throw Error("rpc_"+r.status);
 return await r.json();
}
Deno.serve(async(req:Request)=>{
 const json=(b:unknown,s=200)=>new Response(JSON.stringify(b),{status:s,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}});
 if(req.method!=="POST")return json({ok:false},405);
 const id=String((await req.json().catch(()=>({})))?.id||"");
 if(!/^[0-9a-f-]{36}$/.test(id))return json({ok:false},400);
 if(!token||!chat)return json({ok:false,error:"config",token:!!token,chat:!!chat},500);
 try{
  const n=await rate({op:"claim",id});
  if(!n?.text)return json({ok:false,error:"nada pendiente"},404);
  const r=await fetch("https://api.telegram.org/bot"+token+"/sendMessage",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:chat,text:String(n.text).slice(0,4000),link_preview_options:{is_disabled:true}}),signal:AbortSignal.timeout(9000)});
  if(!r.ok)return json({ok:false,error:"telegram_"+r.status},502);
  await rate({op:"sent",id});
  return json({ok:true});
 }catch{return json({ok:false,error:"fallo"},500);}
});
