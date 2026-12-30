const catalog = {
 "isla-saona": "Isla Saona", "saona-vip-4-playas": "Saona Vip 4 playas", "isla-catalina": "Isla Catalina", "santo-domingo": "Santo Domingo",
 "samana": "Samaná", "buggy": "Buggy", "jet-ski-punta-cana": "Jet ski en Cañitas", "barco-privado": "Barco privado", "lancha-privada": "Lancha privada",
 "adventure-park": "Bávaro Adventure Park", "adventure-park-noche": "Adventure Park · Polaris de noche"
};
// La web de pruebas entra solo aquí (consulta de fechas, no crea reservas): sin esto su calendario no deja elegir día.
const siteOrigins=["https://beditours.com","https://beditour.yoelberroa59.workers.dev","https://beditours-pruebas.yoelberroa59.workers.dev"];
Deno.serve(async(req:Request)=>{
 const reqOrigin=req.headers.get("origin");
 if(reqOrigin && !siteOrigins.includes(reqOrigin)) return new Response(JSON.stringify({ok:false,message:"Origen no autorizado."}),{status:403,headers:{"Content-Type":"application/json; charset=utf-8","Vary":"Origin","Cache-Control":"no-store"}});
 const origin=reqOrigin || siteOrigins[0];
 const cors={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Vary":"Origin","Cache-Control":"no-store"};
 const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json; charset=utf-8"}});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
 if(req.method!=="POST")return json({ok:false},405);
 try{
  const raw=await req.text();if(raw.length>2000)return json({ok:false},413);
  const body=JSON.parse(raw),date=typeof body.date==="string"?body.date:"";
  const today=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Santo_Domingo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const parsed=new Date(date+"T00:00:00Z");
  if(!body.calendar&&!body.track&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==date||date<today))return json({ok:false,message:"Selecciona una fecha válida."},400);
  const url=Deno.env.get("SUPABASE_URL");
  let modern="";try{modern=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}").default||""}catch{}
  const key=modern||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!key)throw new Error("config");
  const headers:Record<string,string>={apikey:key,"Content-Type":"application/json"};
  if(!modern)headers.Authorization="Bearer "+key;
  async function rpc(name:string,args:unknown){
   const r=await fetch(url+"/rest/v1/rpc/"+name,{method:"POST",headers,body:JSON.stringify(args),signal:AbortSignal.timeout(8000)});
   if(!r.ok)throw Error("rpc");
   return r.json();
  }
  const valid=(v:unknown)=>typeof v==="string"&&/^[0-9a-f-]{36}$/i.test(v);
  if(body.track){
    if(!valid(body.track))return json({ok:false},400);
    const state=await rpc("beditour_track",{p_token:body.track});
    return state?json({ok:true,...state}):json({ok:false},404);
  }
  const slug=body.tour??"isla-saona";
  if(typeof slug!=="string"||!Object.hasOwn(catalog,slug)||(body.invite&&!valid(body.invite)))return json({ok:false},400);
  const window=await rpc("beditour_window",{p_tour:catalog[slug as keyof typeof catalog],p_date:body.calendar?null:date,p_token:body.invite||null});
  if(body.calendar)return json({ok:true,...window});
  if(window.reason||slug!=="isla-saona")return json({ok:true,configured:true,sales_open:!window.reason,available:0,reason:window.reason});
  const res=await fetch(url+"/rest/v1/rpc/beditour_saona_capacity_status",{method:"POST",headers,body:JSON.stringify({p_date:date}),signal:AbortSignal.timeout(10000)});
  if(!res.ok)throw new Error("rpc");
  const state=await res.json();
  return json({ok:true,configured:state.configured===true,sales_open:state.sales_open===true,available:state.sales_open===true?Math.max(0,Number(state.available)||0):0});
 }catch{return json({ok:false,message:"No se pudo consultar disponibilidad. Inténtalo nuevamente."},500)}
});
