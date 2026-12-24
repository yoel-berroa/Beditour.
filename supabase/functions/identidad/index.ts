// Página /verificar: la foto del cliente pasa directa al Telegram privado del titular. No se guarda en el servidor ni en registros.
import {payerInfo,reasons,decide} from "../../../.github/beditours-notifications/titular.ts";
const env=(k:string)=>Deno.env.get(k)?.trim()||"";
const site="https://beditours.com",limit=6_000_000;
const token=env("TELEGRAM_BOT_TOKEN").replace(/[\s\u200B-\u200F\uFEFF]/g,"").replace(/%3A/ig,":").replace(/：/g,":").match(/(?:^|\D)([0-9]{5,15}:[A-Za-z0-9_-]{30,60})(?![\w-])/)?.[1]||"";
const chat=env("TELEGRAM_CHAT_ID").match(/^(?:(?:TELEGRAM_CHAT_ID|Id)\s*[:=]\s*)?["']?([1-9]\d{4,15})["']?$/i)?.[1]||"";
async function rpc(p:object){
 const key=env("SUPABASE_SERVICE_ROLE_KEY");
 const r=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/beditour_identity",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({p}),signal:AbortSignal.timeout(8000)});
 if(!r.ok)throw Error("rpc");
 return r.json();
}
Deno.serve(async(req:Request)=>{
 const headers={"Access-Control-Allow-Origin":site,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info, x-token, x-statement, x-document","Access-Control-Allow-Methods":"POST, OPTIONS","Cache-Control":"no-store","Vary":"Origin","Content-Type":"application/json; charset=utf-8"};
 const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
 const origin=req.headers.get("origin");
 if(origin&&origin!==site)return json({ok:false},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return json({ok:false},405);
 const id=req.headers.get("x-token")||"";
 if(!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id))return json({ok:false},400);
 try{
  const view=async()=>{const {id:_,...d}=await rpc({op:"read",token:id});return json({ok:true,now:Date.now(),...d})};
  const picture=req.headers.get("content-type")==="image/jpeg",first=await rpc({op:"read",token:id});
  if(!first)return json({ok:false},404);
  const kinds:Record<string,string>={passport:"Pasaporte",id:"Cédula o documento de identidad",license:"Licencia de conducir"},sent_as=req.headers.get("x-document")||"",kind=Object.hasOwn(kinds,sent_as)?sent_as:"";
  let statement="";try{statement=decodeURIComponent(req.headers.get("x-statement")||"").replace(/[\u0000-\u001f\u007f]+/g," ").trim().slice(0,500)}catch{}
  // Sin declaración es solo una consulta. Con foto obligatoria, la declaración sola no basta.
  if(!statement&&!picture)return await view();
  if(statement.length<30||picture!==first.photo)return json({ok:false},400);
  if(Number(req.headers.get("content-length"))>limit)return json({ok:false},413);
  const photo=picture?new Uint8Array(await req.arrayBuffer()):null;
  if(photo&&photo.length>limit)return json({ok:false},413);
  if(photo&&(photo.length<5000||photo[0]!==0xff||photo[1]!==0xd8||photo[2]!==0xff))return json({ok:false},400);
  if(!token||!chat)throw Error("config");
  const x=await rpc({op:"claim",token:id});
  if(!x)return json({ok:false},404);
  if(x.error)return await view();
  const f=new FormData();
  f.set("chat_id",chat);if(photo)f.set("photo",new Blob([photo],{type:"image/jpeg"}),"documento.jpg");f.set("protect_content","true");
  f.set(photo?"caption":"text",((photo?x.friend?"🪪 EL DUEÑO DE LA TARJETA MANDÓ SU FOTO Y AUTORIZÓ EL PAGO":"🪪 FOTO DE IDENTIDAD":"✍️ CONFIRMÓ QUE EL DUEÑO DE LA TARJETA ESTÁ DE ACUERDO")+(photo?"\nDocumento: "+(kinds[kind]||"no lo indicó"):"")+"\n\n"+payerInfo(x)+"\n\n"+reasons(x)+"\n\n"+(photo?"Comprueba que la cara y el nombre del documento coinciden con quien paga. La foto se borra al decidir.":"Es solo su palabra, sin foto. Si dudas, escríbele antes de aprobar.")).slice(0,1000));
  f.set("reply_markup",JSON.stringify({inline_keyboard:[decide(x.id)]}));
  const r=await fetch("https://api.telegram.org/bot"+token+"/"+(photo?"sendPhoto":"sendMessage"),{method:"POST",body:f,signal:AbortSignal.timeout(20000)});
  const sent=await r.json().catch(()=>null),message=sent?.result?.message_id;
  if(!r.ok||!message)throw Error("telegram");
  const {old}=await rpc({op:"sent",token:id,message,photo:!!photo,document:photo?kind:null,statement,ip:(req.headers.get("x-forwarded-for")||"").split(",")[0].trim()||null,agent:req.headers.get("user-agent")||null});
  if(old)await fetch("https://api.telegram.org/bot"+token+"/deleteMessage",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:chat,message_id:old}),signal:AbortSignal.timeout(6000)}).catch(()=>{});
  return await view();
 }catch{return json({ok:false},503)}
});
