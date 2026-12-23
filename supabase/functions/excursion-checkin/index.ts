// Página /confirmar: el cliente consulta su enlace privado y confirma que está en la excursión.
const env=(k:string)=>Deno.env.get(k)?.trim()||"";
const site="https://beditours.com";
Deno.serve(async(req:Request)=>{
 const headers={"Access-Control-Allow-Origin":site,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Cache-Control":"no-store","Vary":"Origin","Content-Type":"application/json; charset=utf-8"};
 const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
 const origin=req.headers.get("origin");
 if(origin&&origin!==site)return json({ok:false},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return json({ok:false},405);
 let b:any;
 try{const raw=await req.text();if(raw.length>1500)return json({ok:false},413);b=JSON.parse(raw)}catch{return json({ok:false},400)}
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
