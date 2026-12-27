const siteOrigins=["https://beditours.com","https://beditour.yoelberroa59.workers.dev"];
const PAYPAL="https://api-m.sandbox.paypal.com"; // Sandbox only: no live checkout or credentials.
const TABLE="/rest/v1/beditour_paypal_sandbox_orders";
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PROOF=/^[a-f0-9]{64}$/;
const PPID=/^[A-Z0-9]{8,40}$/i;
const text=(x:unknown)=>typeof x==="string"?x.trim():"";
const hex=(bytes:ArrayBuffer)=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("");
const sha=async(v:string)=>hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v)));
async function hmac(v:string,key:string){const enc=new TextEncoder();const k=await crypto.subtle.importKey("raw",enc.encode(key),{name:"HMAC",hash:"SHA-256"},false,["sign"]);return hex(await crypto.subtle.sign("HMAC",k,enc.encode(v)))}
const equal=(a:string,b:string)=>{if(a.length!==b.length)return false;let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0};
const today=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Santo_Domingo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
function validDate(s:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<today())return false;const d=new Date(s+"T00:00:00Z");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s}
const count=(v:unknown)=>Number.isInteger(v)&&Number(v)>=0&&Number(v)<=1000;
function checkoutUrl(v:unknown):string|null{try{const u=new URL(String(v));if(u.protocol==="https:"&&["www.sandbox.paypal.com","sandbox.paypal.com"].includes(u.hostname)&&!u.username&&!u.password&&!u.port)return u.toString()}catch{}return null}
const amountMatches=(v:any,n:number)=>v?.currency_code==="USD"&&typeof v.value==="string"&&/^\d+(\.\d{1,2})?$/.test(v.value)&&Math.round(Number(v.value)*100)===n*100;
const receipt=(r:any)=>({ok:true,mode:"sandbox",reference:r.reference,status:r.status,total_usd:r.total_usd,currency:"USD",capture_id:r.paypal_capture_id||null});
class Failure extends Error{status:number;constructor(msg:string,status=400){super(msg);this.status=status}}
Deno.serve(async(req:Request)=>{
 const reqOrigin=req.headers.get("origin");
 if(reqOrigin && !siteOrigins.includes(reqOrigin)) return new Response(JSON.stringify({ok:false,message:"Origen no autorizado."}),{status:403,headers:{"Content-Type":"application/json; charset=utf-8","Vary":"Origin","Cache-Control":"no-store"}});
 const ORIGIN=reqOrigin || siteOrigins[0];
 const cors={"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Vary":"Origin","Cache-Control":"no-store"};
 const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json; charset=utf-8"}});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
 if(req.method!=="POST")return json({ok:false,message:"Método no permitido."},405);
 try{
  const raw=await req.text();if(raw.length>6000)throw new Failure("Solicitud demasiado larga.",413);
  let b:any;try{b=JSON.parse(raw)}catch{throw new Failure("Solicitud inválida.")}
  const request_id=text(b?.request_id),proof=text(b?.proof),action=text(b?.action);
  // Public SDK identifier only; never return the client secret or access token.
  if(action==="config"){
   const clientId=Deno.env.get("PAYPAL_SANDBOX_CLIENT_ID");
   if(!clientId)throw new Failure("El entorno de pruebas no está configurado.",503);
   return json({ok:true,mode:"sandbox",client_id:clientId});
  }
  if(!UUID.test(request_id)||!PROOF.test(proof)||!["create","capture","cancel"].includes(action))throw new Failure("Solicitud de prueba inválida.");
  const proof_hash=await sha(proof);
  const url=Deno.env.get("SUPABASE_URL"),client=Deno.env.get("PAYPAL_SANDBOX_CLIENT_ID"),secret=Deno.env.get("PAYPAL_SANDBOX_CLIENT_SECRET");
  let modern="";try{modern=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}").default||""}catch{}
  const key=modern||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!key||!client||!secret)throw new Failure("El entorno de pruebas no está configurado.",503);
  const dbHeaders:Record<string,string>={apikey:key,"Content-Type":"application/json"};
  if(!modern)dbHeaders.Authorization="Bearer "+key;
  const path=(params:Record<string,string>)=>TABLE+"?"+new URLSearchParams(params);
  const db=async(p:string,method="GET",body?:unknown,representation=false)=>fetch(url+p,{method,headers:{...dbHeaders,...(representation?{Prefer:"return=representation"}:{})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(12000)});
  const getRows=async(params:Record<string,string>)=>{const res=await db(path(params));if(!res.ok)throw new Failure("No se pudo consultar la prueba.",503);return await res.json()};
  const get=async()=> (await getRows({request_id:"eq."+request_id,limit:"1"}))[0];
  const update=async(fields:Record<string,unknown>,filters:Record<string,string>={})=>{const res=await db(path({request_id:"eq."+request_id,...filters}),"PATCH",{...fields,updated_at:new Date().toISOString()},true);if(!res.ok)throw new Failure("No se pudo registrar el estado de prueba.",503);return (await res.json())[0]};
  let oauth="";
  async function token(){
   if(oauth)return oauth;
   const r=await fetch(PAYPAL+"/v1/oauth2/token",{method:"POST",headers:{Authorization:"Basic "+btoa(client+":"+secret),"Content-Type":"application/x-www-form-urlencoded",Accept:"application/json"},body:"grant_type=client_credentials",signal:AbortSignal.timeout(15000)});
   if(!r.ok)throw new Failure("No se pudo conectar con PayPal Sandbox.",502);
   const a=await r.json();if(typeof a.access_token!=="string"||!a.access_token)throw new Failure("No se pudo conectar con PayPal Sandbox.",502);
   oauth=a.access_token;return oauth;
  }
  async function pp(path:string,method="GET",body?:unknown,requestId?:string){
   const headers:Record<string,string>={Authorization:"Bearer "+await token(),Accept:"application/json","Content-Type":"application/json",Prefer:"return=representation"};
   if(requestId)headers["PayPal-Request-Id"]=requestId;
   const res=await fetch(PAYPAL+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(18000)});
   return {ok:res.ok,status:res.status,data:await res.json().catch(()=>null)};
  }
  let row=await get();
  if(row&&!equal(row.proof_hash,proof_hash))throw new Failure("Prueba no encontrada.",404);
  if(action==="create"){
   const date=text(b.excursion_date),origin=text(b.origin),adults=b.adults,children=b.children,infants=b.infants;
   const checkout=b.checkout===undefined?"paypal":text(b.checkout);
   if(!["paypal","card"].includes(checkout))throw new Failure("Método de prueba inválido.");
   const card=checkout==="card";
   if(!validDate(date)||!["Punta Cana","Bayahibe","Santo Domingo"].includes(origin)||![adults,children,infants].every(count)||adults+children<1||adults+children+infants>1000||(origin==="Santo Domingo"&&adults+children<6))throw new Failure("Revisa la fecha, el lugar de salida y los pasajeros.");
   if(row&&(row.excursion_date!==date||row.origin!==origin||row.adults!==adults||row.children!==children||row.infants!==infants))throw new Failure("Esta prueba corresponde a otra cotización. Inicia una nueva.",409);
   if(row?.status==="paid")return json(receipt(row));
   if(row&&["cancelled","failed"].includes(row.status))throw new Failure("Inicia una nueva prueba de pago.",409);
   if(row&&Date.now()>Date.parse(row.expires_at))throw new Failure("Esta prueba venció. Inicia una nueva.",409);
   if(b.tour&&b.tour!=="isla-saona")throw new Failure("Esta prueba solo admite Isla Saona.",400);
   const policy=await db("/rest/v1/rpc/beditour_window","POST",{p_tour:"Isla Saona",p_date:date});
   if(!policy.ok||(await policy.json()).reason)throw new Failure("Fecha cerrada.",409);
   if(row?.paypal_order_id&&(card||checkoutUrl(row.approval_url)))return json({...receipt(row),approval_url:row.approval_url,order_id:row.paypal_order_id});
   if(!row){
    const capacity=await db("/rest/v1/rpc/beditour_saona_capacity_status","POST",{p_date:date});
    if(!capacity.ok)throw new Failure("No se pudo consultar la disponibilidad.",503);
    const availability=await capacity.json();
    if(!availability.configured||!availability.sales_open||availability.available<adults+children+infants)throw new Failure("No hay plazas disponibles para esa fecha.",409);
    const ip=(req.headers.get("cf-connecting-ip")||req.headers.get("x-forwarded-for")?.split(",")[0]||"sandbox").trim().slice(0,128);
    const rate_key=await hmac(ip,secret);
    const recent=await getRows({select:"request_id",rate_key:"eq."+rate_key,created_at:"gte."+new Date(Date.now()-15*60*1000).toISOString(),limit:"10"});
    if(recent.length>=10)throw new Failure("Demasiadas pruebas. Espera unos minutos.",429);
    const inserted=await db(TABLE,"POST",{request_id,proof_hash,rate_key,excursion_date:date,origin,adults,children,infants},true);
    if(inserted.ok)row=(await inserted.json())[0];
    else if(inserted.status===409){row=await get();if(!row||!equal(row.proof_hash,proof_hash)||row.excursion_date!==date||row.origin!==origin||row.adults!==adults||row.children!==children||row.infants!==infants)throw new Failure("Conflicto de prueba.",409)}
    else throw new Failure("No se pudo iniciar la prueba.",503);
   }
   const total=Number(row.total_usd);
   if(!Number.isInteger(total)||total<=0)throw new Failure("Importe inválido.",503);
   const base={intent:"CAPTURE",purchase_units:[{reference_id:row.reference,description:"PRUEBA SANDBOX - Isla Saona (sin reserva real)",amount:{currency_code:"USD",value:total.toFixed(2)}}]};
   // The guest card SDK supplies payment data via PayPal's hosted form. Do not preselect PayPal wallet.
   const orderBody=card?{...base,application_context:{shipping_preference:"NO_SHIPPING",brand_name:"Beditours - PRUEBA",user_action:"PAY_NOW"}}:{...base,payment_source:{paypal:{experience_context:{brand_name:"Beditours - PRUEBA",shipping_preference:"NO_SHIPPING",user_action:"PAY_NOW",return_url:ORIGIN+"/isla-saona?paypal_sandbox=return",cancel_url:ORIGIN+"/isla-saona?paypal_sandbox=cancel"}}}};
   const created=await pp("/v2/checkout/orders","POST",orderBody,request_id);
   if(!created.ok){
    const retry=await get();if(retry?.paypal_order_id&&(card||checkoutUrl(retry.approval_url)))return json({...receipt(retry),approval_url:retry.approval_url,order_id:retry.paypal_order_id});
    throw new Failure("PayPal Sandbox no pudo iniciar la orden. Reintenta.",502);
   }
   const order=created.data,link=order?.links?.find((l:any)=>["payer-action","approve"].includes(l.rel)&&checkoutUrl(l.href));
   if(!PPID.test(text(order?.id))||!["CREATED","PAYER_ACTION_REQUIRED","APPROVED"].includes(order.status)||(!card&&!link))throw new Failure("PayPal no devolvió una aprobación válida.",502);
   const approved=link?checkoutUrl(link.href):null;
   if(!card&&!approved)throw new Failure("Enlace de prueba inválido.",502);
   const saved=await update({paypal_order_id:order.id,approval_url:approved,status:"created"},{status:"eq.creating"});
   const final=saved||await get();
   if(final?.paypal_order_id!==order.id||(!card&&!final.approval_url))throw new Failure("No se pudo guardar la orden.",503);
   return json({...receipt(final),approval_url:final.approval_url,order_id:final.paypal_order_id},201);
  }
  if(!row)throw new Failure("Prueba no encontrada.",404);
  if(action==="cancel"){
   if(row.status==="paid")return json(receipt(row));
   const stopped=await update({status:"cancelled"},{status:"in.(creating,created)"});
   return json(receipt(stopped||await get()));
  }
  const oid=text(b.order_id);
  if(!PPID.test(oid)||oid!==row.paypal_order_id)throw new Failure("La orden no corresponde a esta prueba.",409);
  if(row.status==="paid")return json(receipt(row));
  if(["cancelled","failed"].includes(row.status))throw new Failure("Esta prueba está cerrada. Inicia otra.",409);
  if(!["capturing","pending"].includes(row.status)&&Date.now()>Date.parse(row.expires_at))throw new Failure("La prueba venció. Inicia otra.",409);
  const orderPath="/v2/checkout/orders/"+encodeURIComponent(oid);
  const verifyOrder=(o:any)=>!!o&&o.id===oid&&o.intent==="CAPTURE"&&Array.isArray(o.purchase_units)&&o.purchase_units.length===1&&o.purchase_units[0].reference_id===row.reference&&amountMatches(o.purchase_units[0].amount,Number(row.total_usd));
  let lookup=await pp(orderPath);
  if(!lookup.ok||!verifyOrder(lookup.data))throw new Failure("No se pudo verificar la orden y su importe.",502);
  let o=lookup.data;
  if(o.status==="APPROVED"){
   const started=await update({status:"capturing"},{status:"in.(created,capturing,pending)"});
   if(!started){row=await get();if(row?.status==="paid")return json(receipt(row));throw new Failure("Esta prueba ya no está disponible.",409)}
   const captured=await pp(orderPath+"/capture","POST",{},row.capture_request_id);
   if(!captured.ok||!verifyOrder(captured.data)){lookup=await pp(orderPath);if(!lookup.ok||!verifyOrder(lookup.data))throw new Failure("Pago sin verificar. Reintenta la comprobación.",502);o=lookup.data}
   else o=captured.data;
  }
  if(!verifyOrder(o))throw new Failure("No se pudo verificar el importe del pago.",502);
  if(!["APPROVED","COMPLETED"].includes(o.status))throw new Failure("El pago todavía no ha sido aprobado en PayPal Sandbox.",409);
  const captures=o.purchase_units[0].payments?.captures;
  if(!Array.isArray(captures)||captures.length!==1||!PPID.test(text(captures[0].id))||!amountMatches(captures[0].amount,Number(row.total_usd)))throw new Failure("El pago todavía no está verificado. Reintenta.",409);
  const cap=captures[0],paid=o.status==="COMPLETED"&&cap.status==="COMPLETED";
  const next=paid?"paid":cap.status==="PENDING"?"pending":(["DECLINED","FAILED","REFUNDED","PARTIALLY_REFUNDED"].includes(cap.status)?"failed":"pending");
  const saved=await update({status:next,paypal_capture_id:cap.id,capture_status:cap.status},{status:"in.(created,capturing,pending)"});
  const final=saved||await get();
  if(!final)throw new Failure("No se pudo verificar la prueba.",503);
  return json(receipt(final));
 }catch(err){
  if(err instanceof Failure)return json({ok:false,mode:"sandbox",message:err.message},err.status);
  console.error("PayPal Sandbox test failed",err instanceof Error?err.name:"unknown");
  return json({ok:false,mode:"sandbox",message:"No se pudo completar la prueba. Inténtalo nuevamente."},502);
 }
});
