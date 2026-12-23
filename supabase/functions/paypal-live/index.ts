// PayPal Orders v2. A private reservation link never grants a change to the price or passenger list.
const base="https://api-m.paypal.com";
const site="https://beditours.com";
const app=Deno.env.get("PAYPAL_LIVE_CLIENT_ID")?.trim();
const secret=Deno.env.get("PAYPAL_LIVE_CLIENT_SECRET")?.trim();
const dbKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const dbRoot=Deno.env.get("SUPABASE_URL")!+"/rest/v1/beditour_reservations";
const idOK=(s:any)=>typeof s==="string"&&/^[A-Z0-9]{8,40}$/.test(s);
const uuid=(s:any)=>typeof s==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(s);
const cols="customer_name,dolphin,availability,reference,excursion,excursion_date,total_usd,reservation_status,payment_status,paypal_order_id,paypal_attempt,paypal_state,paypal_received_usd,paypal_checkout_method";
// Saldo del 60 % de una privada: mismo cobro, con su propio registro y enlace. El importe lo fija la base.
const balanceRoot=dbRoot.replace(/beditour_reservations$/,"beditour_balances");
const balanceCols="amount,method,paypal_order_id,paypal_attempt,paypal_state,paypal_received_usd,paypal_checkout_method,booking:beditour_reservations!inner(customer_name,reference,excursion,excursion_date,total_usd,reservation_status,availability,payment_status)";
const today=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Santo_Domingo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
// Compara nombre y apellido sin acentos, orden ni segundos nombres; admite iniciales y una letra distinta. null: falta un nombre.
const words=(s:any)=>[...new Set(String(s||"").toLowerCase().replaceAll("ß","ss").replaceAll("ø","o").replaceAll("ł","l").replaceAll("æ","ae").normalize("NFD").replace(/\p{M}/gu,"").split(/[^\p{L}]+/u).filter(w=>w&&!["de","del","la","las","los","da","dos","do","das","di","van","von","der","mr","mrs","ms","sr","sra"].includes(w)))];
function near(a:string,b:string){
 if(a===b)return true;
 if(a.length===1||b.length===1)return a[0]===b[0];
 if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1)return false;
 let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;
 return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i);
}
export function sameName(booked:any,payer:any):boolean|null{
 const a=words(booked),b=words(payer);if(!a.length||!b.length)return null;
 const left=[...b].sort((x,y)=>y.length-x.length);let hits=0,full=0;
 for(const w of [...a].sort((x,y)=>y.length-x.length)){
  let i=left.indexOf(w);if(i<0)i=left.findIndex(v=>near(w,v));
  if(i>=0){hits++;if(w.length>1&&left[i].length>1)full++;left.splice(i,1)}
 }
 return full>0&&hits>=Math.min(2,a.length,b.length);
}
const payerName=(o:any)=>{
 const n=o.payment_source?.card?.name||[o.payment_source?.paypal?.name,o.payer?.name].map((v:any)=>[v?.given_name,v?.surname].filter(Boolean).join(" ")).find(Boolean);
 return typeof n==="string"&&n.trim()?n.trim().slice(0,200):null;
};
// Resultado de 3D Secure, si PayPal lo informa.
const bankCheck=(o:any)=>{const a=o.payment_source?.card?.authentication_result;return a?{shift:a.liability_shift||null,status:a.three_d_secure?.authentication_status||null}:null};
let authCache:any=null;
let availableAfter=0;
async function credential(){
 if(!app||!secret){console.warn("PayPal Live: missing configuration");return null}
 if(app===secret||app.length<30||secret.length<30){console.warn("PayPal Live: invalid configuration");return null}
 if(Date.now()<availableAfter)return null;
 if(authCache&&authCache.expires>Date.now())return authCache.token;
 const r=await fetch(base+"/v1/oauth2/token",{method:"POST",headers:{Authorization:"Basic "+btoa(app+":"+secret),"Content-Type":"application/x-www-form-urlencoded"},body:"grant_type=client_credentials",signal:AbortSignal.timeout(7000)});
 if(!r.ok){console.warn("PayPal Live: authentication HTTP",r.status);availableAfter=Date.now()+45000;return null}
 const a=await r.json();
 if(!a.access_token||!a.scope?.includes("payments")){console.warn("PayPal Live: payment scope unavailable");return null}
 console.info("PayPal Live: authenticated");
 authCache={token:a.access_token,expires:Date.now()+Math.min(1800,Math.max(0,a.expires_in-100))*1000};
 return authCache.token;
}
async function paypal(path:string,body?:unknown,requestId?:string){
 const token=await credential();if(!token)throw Error("Unavailable");
 const headers:Record<string,string>={Authorization:"Bearer "+token,"Content-Type":"application/json",Prefer:"return=representation"};
 if(requestId)headers["PayPal-Request-Id"]=requestId;
 const r=await fetch(base+"/v2/checkout/orders"+path,{method:body?"POST":"GET",headers,body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(12000)});
 if(r.status===401)authCache=null;
 const d=await r.json().catch(()=>null);
 if(!r.ok||!d)throw Error("PayPal "+r.status);
 return d;
}
function approval(order:any){
 const link=order.links?.find((l:any)=>["payer-action","approve"].includes(l.rel))?.href;
 if(!link)return null;
 const u=new URL(link);
 return u.protocol==="https:"&&["www.paypal.com","paypal.com"].includes(u.hostname)&&!u.port&&!u.username&&!u.password&&u.searchParams.get("token")===order.id?u.href:null;
}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin");
 const headers={"Access-Control-Allow-Origin":site,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Cache-Control":"no-store","Vary":"Origin","Content-Type":"application/json; charset=utf-8"};
 const reply=(o:object,status=200)=>new Response(JSON.stringify(o),{status,headers});
 const fail=(message:string,status=400)=>reply({ok:false,message},status);
 if(origin&&origin!==site)return fail("Origen no permitido.",403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return fail("Método no permitido.",405);
 try{
  const raw=await req.text();if(raw.length>1500)return fail("Datos incorrectos.");
  const b=JSON.parse(raw),act=b?.action;
  if(act==="config"){const enabled=!!(await credential());return reply({ok:true,enabled,client_id:enabled?app:null});}
  if(!uuid(b?.link)||!["status","create","create_card","capture","balance"].includes(act))return fail("Enlace de pago incorrecto.");
  let balance=false;
  const db=async(filters:Record<string,string>={},patch?:object)=>{
   const q=new URLSearchParams(balance?{link:"eq."+b.link,select:balanceCols,...filters}:{paypal_link:"eq."+b.link,payment_method:"eq.online",select:cols,...filters});
   const r=await fetch((balance?balanceRoot:dbRoot)+"?"+q,{method:patch?"PATCH":"GET",headers:{apikey:dbKey,Authorization:"Bearer "+dbKey,"Content-Type":"application/json",Prefer:"return=representation"},body:patch?JSON.stringify(patch):undefined,signal:AbortSignal.timeout(7500)});
   if(!r.ok)throw Error("Storage");
   const rows=await r.json();
   if(!balance||!rows[0])return rows[0];
   const {booking,...own}=rows[0];return {...booking,...own};
  };
  let row=await db();
  if(!row&&act!=="balance"){balance=true;row=await db()}
  if(!row)return fail("Enlace no válido. Solicita el enlace de tu reserva a Beditour.",404);
  const privateTour=!balance&&["Barco privado","Lancha privada"].includes(row.excursion);
  const dolphin=row.excursion==="Delfines en Punta Cana";
  const amount=balance?row.amount:privateTour?row.total_usd*2/5:row.total_usd;
  if(!Number.isSafeInteger(amount)||amount<=0)return fail("Consulta el importe con Beditour.",409);
  const allowed=async()=>{
   const r=await fetch(dbRoot.replace(/beditour_reservations$/,"rpc/beditour_payable"),{method:"POST",headers:{apikey:dbKey,Authorization:"Bearer "+dbKey,"Content-Type":"application/json"},body:JSON.stringify({p_link:b.link}),signal:AbortSignal.timeout(6000)});
   if(!r.ok)throw Error("calendar");
   return await r.json()===true;
  };
  const inWindow=row.paypal_state!=="paid"&&await allowed();
  const ready=()=>inWindow&&(balance?row.availability==="secured"&&row.reservation_status==="confirmed":privateTour?(row.availability==="approved"&&row.reservation_status==="pending"):(row.reservation_status==="confirmed"||(dolphin&&row.dolphin?.state==="requested"&&row.reservation_status==="pending")))&&row.payment_status==="pending"&&row.excursion_date>=today()&&!row.paypal_received_usd;
  const checkout=()=>ready()&&![ "pending","capturing","review","paid"].includes(row.paypal_state);
  const choice=async(method:string|null=null)=>{
   const r=await fetch(dbRoot.replace(/beditour_reservations$/,"rpc/beditour_balance"),{method:"POST",headers:{apikey:dbKey,Authorization:"Bearer "+dbKey,"Content-Type":"application/json"},body:JSON.stringify({p_link:b.link,p_method:method}),signal:AbortSignal.timeout(6000)});
   if(!r.ok)throw Error("balance");
   return await r.json();
  };
  // La elección del 60 % nunca impide mostrar el recibo del anticipo.
  const rest=async()=>privateTour&&row.availability==="secured"?await choice().catch(()=>null):null;
  const result=async(extra:object={})=>reply({ok:true,balance_payment:balance,balance:await rest(),reference:row.reference,excursion:row.excursion,date:row.excursion_date,total:row.total_usd,deposit:privateTour,availability:row.availability,turn:row.dolphin?.state||null,amount,received:row.paypal_received_usd||0,reservation:row.reservation_status,payment:row.payment_status,state:row.paypal_state,checkout_method:row.paypal_state?(row.paypal_checkout_method||"paypal"):null,can_pay:checkout()&&!!app&&!!secret,...extra});
  const change=async(patch:object,charge=false)=>{
   const filters:Record<string,string>={paypal_state:row.paypal_state?"eq."+row.paypal_state:"is.null",paypal_attempt:row.paypal_attempt?"eq."+row.paypal_attempt:"is.null"};
   if(charge)Object.assign(filters,balance?{cash_at:"is.null",amount:"eq."+amount}:{...(privateTour?{availability:"eq.approved"}:{}),reservation_status:privateTour?"eq.pending":dolphin?"in.(pending,confirmed)":"eq.confirmed",payment_status:"eq.pending",excursion_date:"gte."+today(),total_usd:"eq."+row.total_usd});
   const updated=await db(filters,patch);if(!updated){row=await db();return false}
   row=updated;return true;
  };
  const matches=(money:any)=>money?.currency_code==="USD"&&typeof money.value==="string"&&/^\d+(\.\d{1,2})?$/.test(money.value)&&Number(money.value)===amount;
  const verify=(o:any)=>o.id===row.paypal_order_id&&o.intent==="CAPTURE"&&o.purchase_units?.length===1&&o.purchase_units[0].reference_id===row.reference&&o.purchase_units[0].custom_id===row.reference&&matches(o.purchase_units[0].amount);
  const payerRpc=async(p:object)=>{
   const r=await fetch(dbRoot.replace(/beditour_reservations$/,"rpc/beditour_payer"),{method:"POST",headers:{apikey:dbKey,Authorization:"Bearer "+dbKey,"Content-Type":"application/json"},body:JSON.stringify({p:{link:b.link,...p}}),signal:AbortSignal.timeout(6000)});
   if(!r.ok)throw Error("payer");
   return await r.json();
  };
  const payerAllowed=async(o:any,paid=false)=>{const payer=payerName(o);return (await payerRpc({op:"check",order:o.id,payer,same:sameName(row.customer_name,payer),paid,auth:bankCheck(o)})).allow===true};
  // Sin cobrar: el cliente puede pagar con otra tarjeta o esperar a que se acepte al pagador.
  const held=()=>result({name_hold:true});
  async function reconcile(o:any){
   if(!verify(o))throw Error("Order mismatch");
   const captures=o.purchase_units[0].payments?.captures||[];
   if(!captures.length){
    if(o.status==="COMPLETED")await change({paypal_state:"review"});
    return;
   }
   const cap=captures[0];
   if(captures.length!==1||!matches(cap.amount)||!idOK(cap.id)){await change({paypal_state:"review"});return}
   if(cap.status==="COMPLETED"&&o.status==="COMPLETED"){
    const fee=cap.seller_receivable_breakdown?.paypal_fee;
    const withFee=dolphin&&fee?.currency_code==="USD"&&/^[0-9]{1,8}([.][0-9]{1,2})?$/.test(fee.value);
    await change({...(withFee?{dolphin_fee:Number(fee.value)}:{}),...(privateTour?{availability:"secured",reservation_status:"confirmed"}:{}),paypal_state:"paid",paypal_capture_id:cap.id,paypal_received_usd:amount,paypal_received_at:new Date().toISOString(),...(balance?{}:{payment_status:privateTour?"pending":"paid"})});
    if(balance)row=await db();
   }else if(cap.status==="PENDING"||cap.status==="COMPLETED"){
    if(row.paypal_state!=="pending")await change({paypal_state:"pending"});
   }else await change({paypal_state:"review"});
  }
  if(act==="balance"){
   if(!privateTour||!["cash","card","paypal"].includes(b.method))return fail("Elige cómo pagarás el resto.");
   const saved=await choice(b.method);
   if(!saved||saved.error)return fail("Ya no se puede cambiar la forma de pago. Escríbenos por WhatsApp.",409);
   return reply({ok:true,balance:saved});
  }
  if(row.paypal_state==="paid"||row.paypal_state==="review"||row.payment_status==="paid")return result();
  if(act==="status"){
   if(["created","capturing","pending"].includes(row.paypal_state)&&idOK(row.paypal_order_id)){
    const current=await paypal("/"+row.paypal_order_id);
    if(!verify(current))throw Error("Mismatch");
    await reconcile(current);
    if(current.status==="APPROVED"&&checkout())return await payerAllowed(current)?result({approved:current.id}):held();
    if(current.status==="VOIDED"&&row.paypal_state==="created")return result({checkout_method:null});
   }
   return result();
  }
  if(!ready()&&act==="capture"&&["capturing","pending"].includes(row.paypal_state)&&b.order===row.paypal_order_id&&idOK(b.order)){await reconcile(await paypal("/"+b.order));return result()}
  if(!ready())return fail("No se puede pagar esta reserva. Verifica la disponibilidad y el horario con Beditour.",409);
  if(!await credential())return fail("PayPal aún no está disponible. Contacta con Beditour.",503);
  if(act==="create"||act==="create_card"){
   const method=act==="create_card"?"card":"paypal";
   if(!checkout())return result();
   if(b.accept!==true||typeof b.statement!=="string"||b.statement.length<40)return fail("Actualiza la página y marca la casilla de aceptación para pagar.",409);
   await payerRpc({op:"accept",version:"pago-2026-12-23",statement:b.statement.slice(0,500),method,ip:(req.headers.get("x-forwarded-for")||"").split(",")[0].trim()||null,agent:req.headers.get("user-agent")||null});
   if(row.paypal_state==="created"){
    const existing=await paypal("/"+row.paypal_order_id);
    if(!verify(existing))throw Error("Mismatch");
    if(existing.purchase_units[0].payments?.captures?.length){await reconcile(existing);return result()}
    // Una orden detenida nunca se cobró; al pagar otra vez se abandona y se abre una nueva.
    const stopped=existing.status==="APPROVED"&&!await payerAllowed(existing);
    if(existing.status==="APPROVED"&&!stopped)return result({approved:existing.id});
    if(["CREATED","PAYER_ACTION_REQUIRED","SAVED"].includes(existing.status)){
     if((row.paypal_checkout_method||"paypal")!==method)return fail("Ya hay una orden en curso. Continúa con el método de pago anterior.",409);
     if(method==="card")return result({order:existing.id});
     if(approval(existing))return result({url:approval(existing),order:existing.id});
    }
    if(!stopped&&existing.status!=="VOIDED")return fail("La orden requiere revisión. Contacta con Beditour.",409);
    if(!await change({paypal_state:"creating",paypal_order_id:null,paypal_attempt:crypto.randomUUID(),paypal_checkout_method:method},true))return result();
   }
   if(!row.paypal_state&&!await change({paypal_state:"creating",paypal_attempt:crypto.randomUUID(),paypal_checkout_method:method},true))return result();
   if(row.paypal_state!=="creating")return result();
   if((row.paypal_checkout_method||"paypal")!==method)return fail("Ya hay una orden en curso. Continúa con el método de pago anterior.",409);
   const order=await paypal("",{intent:"CAPTURE",purchase_units:[{reference_id:row.reference,custom_id:row.reference,invoice_id:row.reference+"-"+row.paypal_attempt,
     description:(balance?"Saldo del 60% · ":privateTour?"Anticipo del 40% · ":"")+row.excursion+" · "+row.excursion_date,
     amount:{currency_code:"USD",value:amount.toFixed(2)}}],
     ...(method==="card"?{application_context:{brand_name:"Beditour",shipping_preference:"NO_SHIPPING",user_action:"PAY_NOW"}}:{payment_source:{paypal:{experience_context:{brand_name:"Beditour",shipping_preference:"NO_SHIPPING",user_action:"PAY_NOW",return_url:site+"/pago?paypal=regreso",cancel_url:site+"/pago?paypal=cancelado"}}}})},"o-"+row.paypal_attempt);
   const url=approval(order);
   if(!idOK(order.id)||(method==="paypal"&&!url))throw Error("No approval link");
   if(!await change({paypal_state:"created",paypal_order_id:order.id},true)&&row.paypal_order_id!==order.id)return result();
   return checkout()?result(method==="card"?{order:order.id}:{url,order:order.id}):result();
  }
  if(!idOK(b.order)||b.order!==row.paypal_order_id)return fail("La orden no coincide con la reserva.",409);
  const path="/"+row.paypal_order_id;
  const approved=await paypal(path);
  if(!verify(approved))return fail("La orden no coincide con el importe de la reserva.",409);
  if(approved.purchase_units[0].payments?.captures?.length||approved.status==="COMPLETED"){await reconcile(approved);return result()}
  if(row.paypal_state==="pending")return result();
  if(approved.status!=="APPROVED")return fail("PayPal todavía no ha aprobado la operación.",409);
  if(!await allowed())return fail("El plazo ha terminado. Consulta con Beditour.",409);
  if(row.paypal_state==="created"){
   if(!await payerAllowed(approved))return held();
   if(!await change({paypal_state:"capturing"},true))return result();
  }else if(row.paypal_state!=="capturing")return result();
  // One provider request identifier per order, including recovery after a lost response.
  try{await paypal(path+"/capture",{},"p-"+row.paypal_attempt)}catch{ /* Read the order before reporting any payment. */ }
  const checked=await paypal(path);
  await reconcile(checked);
  // El cobro ya terminó: un fallo aquí no debe ocultar el recibo.
  if(row.paypal_state==="paid")await payerAllowed(checked,true).catch(()=>console.warn("PayPal Live: payer check"));
  return result();
 }catch{return fail("No pudimos verificar la operación. Actualiza el estado antes de volver a intentar el pago.",503)}
});
