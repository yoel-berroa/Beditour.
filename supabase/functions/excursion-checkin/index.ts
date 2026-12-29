// Páginas /confirmar (cliente: check-in y selfie) y /foto (guía: foto del grupo). Las fotos van a una carpeta privada y al Telegram del propietario.
import {photoNote} from "../../../.github/beditours-notifications/verificacion.ts";
const token=()=>env("TELEGRAM_BOT_TOKEN").replace(/[\s\u200B-\u200F\uFEFF]/g,"").replace(/%3A/ig,":").replace(/：/g,":").match(/(?:^|\D)([0-9]{5,15}:[A-Za-z0-9_-]{30,60})(?![\w-])/)?.[1]||"";
const chat=()=>env("TELEGRAM_CHAT_ID").match(/^(?:(?:TELEGRAM_CHAT_ID|Id)\s*[:=]\s*)?["']?([1-9]\d{4,15})["']?$/i)?.[1]||"";
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i,limit=4_000_000;
const service=()=>{const key=env("SUPABASE_SERVICE_ROLE_KEY");return {apikey:key,Authorization:"Bearer "+key}};
async function trip(p:object){
 const r=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/beditour_trip_photo",{method:"POST",headers:{...service(),"Content-Type":"application/json"},body:JSON.stringify({p}),signal:AbortSignal.timeout(8000)});
 if(!r.ok)throw Error("rpc");return r.json();
}
async function photo(req:Request,json:(b:unknown,s?:number)=>Response){
 const link=req.headers.get("x-link")||"",guide=req.headers.get("x-guide")||"";
 if(!uuid.test(link||guide)||(link&&guide))return json({ok:false},400);
 if(Number(req.headers.get("content-length"))>limit)return json({ok:false},413);
 const who=guide?{guide,who:(req.headers.get("x-who")||"").split(",").filter(r=>/^BED-[A-F0-9]{12}$/.test(r)).slice(0,300)}:{link};
 const b=new Uint8Array(await req.arrayBuffer());
 if(b.length>limit)return json({ok:false},413);
 if(b.length<5000||b[0]!==0xff||b[1]!==0xd8||b[2]!==0xff)return json({ok:false},400);
 const first=await trip({op:"check",...who});if(!first)return json({ok:false},404);
 const path="/storage/v1/object/beditours-pruebas/"+first.id+".jpg";
 const up=await fetch(env("SUPABASE_URL")+path,{method:"POST",headers:{...service(),"Content-Type":"image/jpeg"},body:b,signal:AbortSignal.timeout(20000)});
 if(!up.ok)throw Error("storage");
 const sha=[...new Uint8Array(await crypto.subtle.digest("SHA-256",b))].map(x=>x.toString(16).padStart(2,"0")).join("");
 let statement="";try{statement=decodeURIComponent(req.headers.get("x-statement")||"").slice(0,600)}catch{}
 let saved:any=null;
 try{saved=await trip({op:"save",id:first.id,...who,bytes:b.length,sha,statement,ip:(req.headers.get("x-forwarded-for")||"").split(",")[0].trim()||null,agent:req.headers.get("user-agent")||null})}
 finally{if(!saved)await fetch(env("SUPABASE_URL")+path,{method:"DELETE",headers:service()}).catch(()=>{})}
 if(!saved)return json({ok:false},404);
 // El aviso no decide si la foto quedó guardada: si Telegram falla, sigue en la prueba y en el resumen.
 try{const m=photoNote(saved),f=new FormData();f.set("chat_id",chat());f.set("photo",new Blob([b],{type:"image/jpeg"}),"foto.jpg");f.set("caption",m.caption);f.set("reply_markup",JSON.stringify(m.reply_markup));
  if(token()&&chat())await fetch("https://api.telegram.org/bot"+token()+"/sendPhoto",{method:"POST",body:f,signal:AbortSignal.timeout(20000)})}catch{}
 return json({ok:true,saved:true});
}
const env=(k:string)=>Deno.env.get(k)?.trim()||"";
const site="https://beditours.com";
Deno.serve(async(req:Request)=>{
 const headers={"Access-Control-Allow-Origin":site,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info, x-link, x-guide, x-who, x-statement","Access-Control-Allow-Methods":"POST, OPTIONS","Cache-Control":"no-store","Vary":"Origin","Content-Type":"application/json; charset=utf-8"};
 const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
 const origin=req.headers.get("origin");
 if(origin&&origin!==site)return json({ok:false},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return json({ok:false},405);
 if(req.headers.get("content-type")==="image/jpeg")try{return await photo(req,json)}catch{return json({ok:false},503)}
 let b:any;
 try{const raw=await req.text();if(raw.length>1500)return json({ok:false},413);b=JSON.parse(raw)}catch{return json({ok:false},400)}
 if(b?.action==="guide"){if(!uuid.test(String(b.guide)))return json({ok:false},400);try{const d=await trip({op:"guide",guide:b.guide});return d?json({ok:true,...d}):json({ok:false},404)}catch{return json({ok:false},503)}}
 if(!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(String(b?.link))||!["read","confirm"].includes(b.action))return json({ok:false},400);
 const p:Record<string,unknown>={link:b.link,action:b.action};
 if(b.action==="confirm"){
  const n=(v:unknown,max:number)=>typeof v==="number"&&Number.isFinite(v)&&Math.abs(v)<=max;
  if(n(b.lat,90)&&n(b.lng,180))Object.assign(p,{lat:b.lat,lng:b.lng,accuracy:n(b.accuracy,1e7)?Math.round(b.accuracy):null});
  Object.assign(p,{ip:(req.headers.get("x-forwarded-for")||"").split(",")[0].trim()||null,agent:req.headers.get("user-agent")||null,lang:String(b.lang||"").slice(0,5),statement:String(b.statement||"").slice(0,300)});
 }
 try{
  const key=env("SUPABASE_SERVICE_ROLE_KEY");
  const r=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/beditour_checkin",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({p}),signal:AbortSignal.timeout(8000)});
  if(!r.ok)throw Error("rpc");
  const data=await r.json();
  return data?json({ok:true,...data}):json({ok:false},404);
 }catch{return json({ok:false},503)}
});
