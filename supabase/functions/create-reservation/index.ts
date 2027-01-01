const siteOrigins=["https://beditours.com","https://beditour.yoelberroa59.workers.dev"];
const table="/rest/v1/beditour_reservations";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const dateReg=/^\d{4}-\d{2}-\d{2}$/;
const dateRD=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Santo_Domingo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const text=(x:unknown)=>typeof x==="string"?x.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b-\u200f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g,"").trim():"";
function dateValid(s:string){if(!dateReg.test(s))return false;const d=new Date(s+"T00:00:00Z");return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===s&&s>=dateRD()}
function validInt(v:unknown){return Number.isInteger(v)&&Number(v)>=0&&Number(v)<=1000}
async function keyedHash(value:string,secret:string){const enc=new TextEncoder();const key=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);const result=await crypto.subtle.sign("HMAC",key,enc.encode(value));return Array.from(new Uint8Array(result),b=>b.toString(16).padStart(2,"0")).join("")}
const catalog = {
 "delfines-punta-cana":"Delfines en Punta Cana",
 "isla-saona": "Isla Saona", "saona-vip-4-playas": "Saona Vip 4 playas", "isla-catalina": "Isla Catalina", "santo-domingo": "Santo Domingo",
 "samana": "Samaná", "buggy": "Buggy", "jet-ski-punta-cana": "Jet ski en Cañitas", "barco-privado": "Barco privado", "lancha-privada": "Lancha privada", "adventure-park": "Bávaro Adventure Park"
};
// Bávaro Adventure Park: [nombre, US$ por persona, suplemento por ir solo, turnos (4 = noche)]. La base lo vuelve a comprobar.
const river="Sacred River y Jungle River";
const park:Record<string,[string,number,number,number]>={
 b:["Buggy VIP",99,30,3],p:["Polaris VIP",149,50,3],z:["Zip Line",99,0,3],c:["Paseo a caballo",99,0,3],s:[river,99,0,3],
 bz:["Buggy VIP + Zip Line",139,30,3],bc:["Buggy VIP + Paseo a caballo",139,30,3],bs:["Buggy VIP + "+river,139,30,3],
 zc:["Zip Line + Paseo a caballo",139,0,3],zs:["Zip Line + "+river,139,0,3],cs:["Paseo a caballo + "+river,139,0,3],
 pz:["Polaris VIP + Zip Line",169,50,3],pc:["Polaris VIP + Paseo a caballo",169,50,3],ps:["Polaris VIP + "+river,169,50,3],
 bzcs:["Full Access con buggy",169,30,2],pzcs:["Full Access con Polaris",199,50,2],
 zsm:["Zip Line + "+river+" + Catamarán",179,0,1],bm:["Buggy VIP + Catamarán",149,30,1],pm:["Polaris VIP + Catamarán",179,50,1],
 mr:["Catamarán privado",89,0,1],mp:["Catamarán privado premium",129,0,1],
 pn:["Polaris de noche",179,50,4],sn:["Sacred River de noche",179,0,4]};
const parkTrip:Record<string,number>={"Punta Cana":0,Bayahibe:100,Miches:180};
// Respuesta opcional a «¿Cómo nos encontraste?»: un valor desconocido se ignora y nunca impide reservar.
const foundVia=["facebook","instagram","tiktok","friend","google","maps","chatgpt","claude","perplexity","gemini","copilot","grok","metaai","other"];
function found(b:any){
 const via=text(b.found_via);
 if(!foundVia.includes(via))return {};
 const note=via==="other"?text(b.found_note).replace(/[\u0000-\u001f\u007f]+/g," ").trim().slice(0,120):"";
 return {found_via:via,found_note:note||null};
}
// Habitación opcional, para la recogida.
const roomOf=(b:any)=>text(b.room).replace(/[^\p{L}\p{N} .\-\/#]+/gu," ").replace(/\s+/g," ").trim().slice(0,20)||null;
const towns="puerto plata|sosua|cabarete|luperon|punta rucia|las terrenas|las galeras|samana|sanchez ramirez|nagua|rio san juan|santiago|la vega|jarabacoa|constanza|bonao|moca|monte cristi|montecristi|dajabon|el seibo|hato mayor|sabana de la mar|higuey|barahona|pedernales|azua|bani|ocoa|san cristobal|haina|palenque|najayo|juan dolio|guayacanes|boca chica|san pedro|monte plata|bayaguana|cotui|san francisco de macoris|san juan de la maguana|neiba|jimani|miches";
const inTown=new RegExp("\\b("+towns+")\\b"),inCapital=new RegExp("santo domingo|zona colonial|distrito nacional|piantini|naco|gazcue|malecon|bella vista|\\b(calle|c|av|ave|avenida|esquina|esq|ensanche|ens|sector|urbanizacion|urb|residencial|res|plaza|autopista|torre)( \\w+)? ("+towns+")\\b");
const outCity=(v:string)=>{const q=v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();return inTown.test(q)&&!inCapital.test(q)};
function quote(b:any){
 const slug = b.tour === undefined ? "isla-saona" : text(b.tour);
 if(!Object.hasOwn(catalog,slug))return null;
 const excursion=catalog[slug as keyof typeof catalog], origin=text(b.origin);
 const fields:any={excursion,origin,adults:0,children:0,infants:0,adult_rate_usd:0,child_rate_usd:0,extra_usd:0,group_size:null,buggy_double:null,buggy_family:null,buggy_shift:null,hotel_zone:null};
 if(slug==="delfines-punta-cana"){
   const q=b.qty;
   if(b.quote_version!=="dolphin-2026-12-21-v3"||!Number.isSafeInteger(b.expected_total)||b.expected_total<1||b.expected_total>215000)return null;
   if(!["Punta Cana","Bayahibe"].includes(origin)||!Array.isArray(q)||q.length!==5||!q.every(validInt)||q.reduce((a:number,n:number)=>a+n,0)>1000||
      !q.slice(0,4).some(Boolean)||!(origin==="Bayahibe"?b.slot==="B":["1","3","5"].includes(b.slot))||!["paypal","card","cash"].includes(b.payment_method)||b.invite||
      ["dolphin","pickup_time","meeting","group_size","cost","dolphin_fee","rev","requested","final","offer","state","transport_supplement","unit_rates"].some(k=>Object.hasOwn(b,k)))return null;
   // PostgreSQL validates the exact hotel-slot pair, reads its route and computes the quote independently.
   return {...fields,dolphin:{qty:q,requested:b.slot,method:b.payment_method,quote_version:b.quote_version,expected_total:b.expected_total}};
 }
 if(slug==="buggy"){
   const units:Record<string,number>={buggy_double:75,buggy_family:120,buggy_kayo:85,buggy_kayo_family:160,buggy_atv:55};
   const {buggy_shift:s,group_size:g}=b;
   const n=Object.fromEntries(Object.keys(units).map(k=>[k,b[k]??0]));
   const counts=Object.values(n);
   if(origin!=="Punta Cana"||![...counts,g].every(validInt)||counts.some(v=>v>100)||!counts.some(Boolean)||![1,2,3].includes(s)||g<1)return null;
   return {...fields,...n,buggy_shift:s,group_size:g,extra_usd:Object.entries(units).reduce((t,[k,rate])=>t+rate*n[k],0)};
 }
 // Jet ski: hasta 5 unidades por turno. Single lleva 1 persona y doble 2. La base comprueba el cupo.
 if(slug==="jet-ski-punta-cana"){
   const {jetski_shift:s,jetski_single:one,jetski_double:two}=b;
   if(origin!=="Punta Cana"||![1,2].includes(s)||!validInt(one)||!validInt(two)||one+two<1||one+two>5)return null;
   return {...fields,jetski_shift:s,jetski_single:one,jetski_double:two,group_size:one+2*two,extra_usd:one*190+two*220};
 }
 if(slug==="adventure-park"){
   const {park_code:c,park_shift:s,park_solo:o,group_size:g}=b;
   if(typeof c!=="string"||!Object.hasOwn(park,c)||!Object.hasOwn(parkTrip,origin)||!validInt(g)||!validInt(o)||g<(/^m/.test(c)?15:1)||g>(/^m/.test(c)?70:50)||o>g||(!/^m/.test(c)&&!["paypal","card","cash"].includes(b.payment_method)))return null;
   const [name,usd,solo,shifts]=park[c],far=origin!=="Punta Cana";
   if(!Number.isInteger(s)||(shifts===4?s!==4||far:s<1||s>(far?1:shifts))||(solo?g-o===1:o!==0))return null;
   return {...fields,excursion:"Adventure Park · "+name,park_code:c,park_shift:s,park_solo:o,group_size:g,extra_usd:g*usd+o*solo+Math.ceil(g/10)*parkTrip[origin]};
 }
 if(slug==="lancha-privada"||slug==="barco-privado"){
   const g=b.group_size, launch=slug==="lancha-privada", zone=text(b.hotel_zone);
   if(origin!=="Bayahibe"||!validInt(g)||g<(launch?2:1)||g>(launch?16:60)||zone.length>120)return null;
   const rate=launch?[1050,1995,2995,3995][Math.ceil(g/4)-1]:[2565,3675,4785,5895,6995,7995][Math.ceil(g/10)-1];
   return {...fields,group_size:g,extra_usd:rate,hotel_zone:zone||null};
 }
 const {adults:a,children:c,infants:i}=b;
 const saona=slug==="isla-saona", catalina=slug==="isla-catalina", sd=origin==="Santo Domingo", sam=slug==="samana", vip=slug==="saona-vip-4-playas", sdPickup=sd&&b.transport!=="own";
 if(![a,c,i].every(validInt)||a+c<1||a+c+i>(saona?1000:999)||!["Punta Cana","Bayahibe","Santo Domingo"].includes(origin))return null;
 if((sd&&(!(saona||catalina||vip)||(b.transport!=="own"&&a+c<6)))||(sam&&sd))return null;
 // Samaná: versión con ballenas del 15/1 al 30/3 según la fecha de la actividad.
 const md=text(b.excursion_date).slice(5), whales=md>="01-15"&&md<="03-30";
 return {...fields,adults:a,children:c,infants:i,adult_rate_usd:vip?(sdPickup?145:105):sam?(whales?125:105):sdPickup?95:65,child_rate_usd:vip?70:sam?(whales?70:65):sdPickup?65:45,extra_usd:origin==="Bayahibe"&&b.transport!=="own"?Math.ceil((a+c)/10)*(sam?160:(saona||vip)?30:40):0};
}
// El comprobante lo revisa el programa de Cloudflare que guarda la clave secreta (scripts/humano/worker.js). Sin respuesta clara, no vale.
const isHuman=async(url:string,token:string,ip:string)=>{try{const r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token,ip}),signal:AbortSignal.timeout(9000)});return r.ok&&(await r.json())?.ok===true}catch{return false}};
const result=(r:any)=>({ok:true,tracking:r.tracking_key||null,availability:r.availability,paypal_link:r.availability&&r.availability!=="approved"?null:r.paypal_link||null,reference:r.reference,total_usd:r.total_usd,passenger_count:r.passenger_count,reservation_status:r.reservation_status,payment_status:r.payment_status,email_notice:r.email_notice,whatsapp_notice:r.whatsapp_notice});
Deno.serve(async(req:Request)=>{
 const reqOrigin=req.headers.get("origin");
 if(reqOrigin && !siteOrigins.includes(reqOrigin)) return new Response(JSON.stringify({ok:false,message:"Origen no autorizado."}),{status:403,headers:{"Content-Type":"application/json; charset=utf-8","Vary":"Origin","Cache-Control":"no-store"}});
 const origin=reqOrigin || siteOrigins[0];
 const cors={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Vary":"Origin","Cache-Control":"no-store"};
 const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json; charset=utf-8"}});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
 if(req.method!=="POST")return json({ok:false,message:"Método no permitido."},405);
 try{
   const raw=await req.text();
   if(raw.length>10000)return json({ok:false,message:"Solicitud demasiado larga."},413);
   let b;try{b=JSON.parse(raw)}catch{return json({ok:false,message:"Solicitud inválida."},400)}
   if(!b||typeof b!=="object"||Array.isArray(b)||text(b.website))return json({ok:false,message:"No se pudo registrar la solicitud."},400);
   if(b.tour==="delfines-punta-cana"&&b.action){
     if(!["track","accept","decline"].includes(b.action)||!uuid.test(text(b.track))||
       (b.action!=="track"&&(!Number.isSafeInteger(b.rev)||!["1","2","3","5","B"].includes(b.slot))))return json({ok:false},400);
     const secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
     const r=await fetch(Deno.env.get("SUPABASE_URL")+"/rest/v1/rpc/bt_notify_dolphin",{
      method:"POST",headers:{apikey:secret,Authorization:"Bearer "+secret,"Content-Type":"application/json"},
      body:JSON.stringify({p:{op:b.action,track:b.track,rev:b.rev,slot:b.slot}}),signal:AbortSignal.timeout(6500)});
     if(!r.ok)return json({ok:false},409);
     return json(await r.json());
   }
   // Prueba de la casilla sin reservar (página con #probar-freno): solo dice si el comprobante vale.
   if(b.human_check===true){
     const secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
     if(typeof b.human!=="string"||!b.human||b.human.length>2048)return json({ok:false},400);
     const r=await fetch(Deno.env.get("SUPABASE_URL")+"/rest/v1/rpc/beditour_brake",{method:"POST",headers:{apikey:secret,Authorization:"Bearer "+secret,"Content-Type":"application/json"},body:'{"p":{"op":"url"}}',signal:AbortSignal.timeout(5000)});
     const url=r.ok?(await r.json())?.url:null;
     return json({ok:!!url&&await isHuman(url,b.human,"")});
   }
   const request_id=text(b.request_id), excursion_date=text(b.excursion_date), price=quote(b);
   if(!uuid.test(request_id)||!dateValid(excursion_date)||!price)return json({ok:false,message:"Revisa la excursión, la fecha, la salida y el tamaño del grupo."},400);
   const customer_name=text(b.customer_name).replace(/\s+/g," "),pickup=text(b.pickup),notes=text(b.notes)||null;
   const email=text(b.email).toLowerCase(),whatsapp=text(b.whatsapp).replace(/[\s().-]/g,"");
   const dolphin=b.tour==="delfines-punta-cana";
   const catamaran=["mr","mp"].includes(price.park_code);
   const boat=catamaran||["Lancha privada","Barco privado"].includes(price.excursion);
   // Privadas: sin aceptar la política de cancelación no se registra la solicitud.
   if(boat&&b.policy_accepted!==true)return json({ok:false,message:"Acepta la política de cancelación para continuar. Si no ves la casilla, recarga la página."},400);
   const jet=price.excursion==="Jet ski en Cañitas";
   if(jet&&b.policy_accepted!==true)return json({ok:false,message:"Acepta las condiciones de edad, peso y seguridad para continuar."},400);
   const isPayPal=!boat&&["paypal","card"].includes(b.payment_method);
   if(["availability","vessel","late","paypal_state","paypal_link","paypal_received_usd","total_usd","extra_usd","tracking_key","policy_accepted_at","policy_version"].some(k=>Object.hasOwn(b,k)))
     return json({ok:false,message:"No se pueden indicar tarifas, unidades ni estados."},400);
   const late_token=b.invite||null;
   if(late_token&&!uuid.test(late_token))return json({ok:false,message:"Invitación inválida."},400);
   const payment_method=boat?"online":isPayPal?"online":b.payment_method==="pickup"?"cash":text(b.payment_method);
   if((!boat&&!isPayPal&&payment_method!=="cash")||Object.hasOwn(b,"payment_status")||Object.hasOwn(b,"reservation_status"))return json({ok:false,message:"Elige un método de pago disponible. El estado del pago lo registra Beditours."},400);
   if(customer_name.length>100||customer_name.split(" ").filter(x=>/\p{L}/u.test(x)).length<2)return json({ok:false,message:"Escribe tu nombre completo con apellido."},400);
   if(!/^\+[1-9][0-9]{6,14}$/.test(whatsapp)||email.length>254||!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)||pickup.length<2||pickup.length>200|| (notes&&notes.length>500))return json({ok:false,message:"Revisa el correo, el WhatsApp con código de país y el hotel o dirección."},400);
   const consent=b.whatsapp_opt_in===true;
   // Siempre queda claro por dónde contactar: WhatsApp con permiso o, si no lo usa, correo.
   if(!consent&&b.contact!=="email")return json({ok:false,message:"Elige cómo te contactamos: por WhatsApp o por correo."},400);
   if(isPayPal&&(!Deno.env.get("PAYPAL_LIVE_CLIENT_ID")?.trim()||!Deno.env.get("PAYPAL_LIVE_CLIENT_SECRET")?.trim()))return json({ok:false,message:"PayPal no está disponible en este momento. Elige otro método de pago."},503);
   const key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),root=Deno.env.get("SUPABASE_URL");
   if(!key||!root)throw new Error("Config");
   const headers={apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"};
   const db=async(params:Record<string,string>,method="GET",body?:unknown)=>{
     const r=await fetch(root+table+"?"+new URLSearchParams(params),{method,headers:{...headers,Prefer:method==="PATCH"?"return=minimal":"return=representation"},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(6500)});
     const data=await r.json().catch(()=>null);
     if(!r.ok)throw {status:r.status,code:data?.code,issue:data?.message};
     return data;
   };
   // Revisión diaria: con este encabezado la reserva nunca se guarda; la base la inserta y la deshace en el acto.
   const trial=req.headers.get("x-beditours-prueba");
   const tryOut=async(row:unknown)=>{
     const r=await fetch(root+"/rest/v1/rpc/bt_notify_booking_try",{method:"POST",headers,body:JSON.stringify({p_ticket:uuid.test(trial!)?trial:null,p_row:row}),signal:AbortSignal.timeout(6500)});
     const d=await r.json().catch(()=>null);
     if(!r.ok||!d?.row)throw {status:409,code:d?.code,issue:d?.message};
     return [d.row];
   };
   // Quien va por su cuenta: al rancho (buggy), al muelle (Saona y Catalina) o al punto que se le confirma por WhatsApp.
   const ownRanch=price.excursion==="Buggy"&&b.transport==="own",ownPier=!boat&&!ownRanch&&b.transport==="own";
   const pickupFinal=ownRanch?"Rancho de los buggies · https://maps.google.com/?q=18.735775,-68.547382":ownPier?(/^(Isla Saona|Saona Vip 4 playas|Isla Catalina)$/.test(price.excursion)?(price.excursion==="Isla Catalina"?"Muelle de La Romana":"Muelle de Bayahíbe")+" · punto exacto y hora por confirmar":price.excursion==="Santo Domingo"?"Por su cuenta · Parque Nacional Los Tres Ojos, 10:20 a. m.":price.excursion.startsWith("Adventure Park")?"Bávaro Adventure Park (llegada "+({1:"8:30 AM",2:"11:30 AM",3:"1:30 PM",4:"5:30 PM"} as any)[price.park_shift]+") · https://maps.google.com/?q=18.608065,-68.386690":"Por su cuenta · punto y hora de encuentro por confirmar"):pickup;
   // El formulario ya no pide hotel a quien va por su cuenta; una página vieja en caché todavía puede mandarlo.
   const notesFinal=ownPier&&pickup!=="Muelle (por su cuenta)"?((notes?notes+" · ":"")+"Hotel indicado por el cliente: "+pickup):notes;
   // Se hospeda en otro lugar y quiere recogida: se guarda sin cobrar hasta que el titular fije el traslado.
   // Salida de Santo Domingo: recogida confirmada solo en la ciudad; otra provincia va «por coordinar» (misma lista que hotel-autocomplete.js).
   if(price.origin==="Santo Domingo"&&b.transport!=="own"&&outCity(pickup))return json({ok:false,message:"Ese lugar queda fuera de Santo Domingo. Recarga la página para dejar la recogida por coordinar, o escríbenos por WhatsApp."},400);
   const coordinate=b.coordinate===true&&b.transport==="pickup"&&price.origin==="Punta Cana"&&!boat&&!dolphin&&!jet;
   const info={...(coordinate?{transfer_state:"pending"}:{}),...price,late_token,excursion_date,customer_name,email,whatsapp,pickup:pickupFinal,notes:notesFinal,payment_method};
   const replay=async()=>{
     const [saved]=await db({request_id:"eq."+request_id,select:"*",limit:"1"});
     if(!saved)return null;
     if(dolphin&&(!saved.dolphin||saved.dolphin.method!==b.payment_method||saved.dolphin.requested!==b.slot||
       JSON.stringify(saved.dolphin.qty)!==JSON.stringify(b.qty)||saved.total_usd!==b.expected_total))return json({ok:false},409);
     const same=Object.entries(info).every(([k,v])=>(dolphin&&["dolphin","group_size","hotel_zone","extra_usd"].includes(k))||saved[k]===v||(k==="payment_method"&&v==="cash"&&saved[k]==="pickup"))&&!!saved.whatsapp_opt_in_at===consent;
     return same?json(dolphin?{...result(saved),paypal_link:null}:result(saved)):json({ok:false,message:"Este código ya se usó para otra reserva."},409);
   };
   const previous=await replay();if(previous)return previous;
   const pre=await fetch(root+"/rest/v1/rpc/beditour_window",{method:"POST",headers,body:JSON.stringify({p_tour:price.excursion,p_date:excursion_date,p_token:late_token}),signal:AbortSignal.timeout(6000)});
   if(!pre.ok)throw Error("calendar");
   const rule=await pre.json();
   const closed=()=>json({ok:false,code:"NO_AVAILABILITY",message:"Fecha cerrada. Elige otra fecha o consulta por WhatsApp para última hora."},409);
   if(rule.reason||(late_token&&rule.special!==excursion_date))return closed();
   const ip=(req.headers.get("cf-connecting-ip")||req.headers.get("x-forwarded-for")?.split(",")[0]||"phone:"+whatsapp).trim().slice(0,128);
   const rate_key=await keyedHash(ip,key);
   const since=new Date(Date.now()-15*60*1000).toISOString();
   const limits:[string,string,number][]=[["whatsapp",whatsapp,5],["email",email,5],["rate_key",rate_key,20]];
   const exceeded=await Promise.all(limits.map(async([k,v,limit])=>(await db({select:"id",[k]:"eq."+v,created_at:"gte."+since,limit:String(limit)})).length>=limit));
   if(trial===null&&exceeded.some(Boolean))return json({ok:false,message:"Hay varias solicitudes recientes. Espera unos minutos o contacta con Beditours."},429);
   // Freno: si entran demasiadas reservas de golpe, hay que comprobar que es una persona (Turnstile). La base cuenta y decide; si no responde, la reserva sigue.
   if(trial===null){
     const brake=async(human:boolean)=>{const r=await fetch(root+"/rest/v1/rpc/beditour_brake",{method:"POST",headers,body:JSON.stringify({p:{request_id,human}}),signal:AbortSignal.timeout(5000)}).catch(()=>null);return r?.ok?await r.json().catch(()=>null):null};
     let gate=await brake(false);
     if(gate?.need===true&&typeof b.human==="string"&&b.human.length>0&&b.human.length<=2048&&await isHuman(gate.url,b.human,ip))gate=await brake(true);
     if(gate?.need===true)return json({ok:false,code:"HUMAN",message:"Están entrando muchas reservas a la vez. Recarga la página y vuelve a intentarlo, o escríbenos por WhatsApp."},428);
   }
   const row={...info,...found(b),room:roomOf(b),transport:["own","pickup"].includes(b.transport)?b.transport:null,...(boat?{policy_accepted_at:new Date().toISOString(),policy_version:"privadas-2026-12-22"}:jet?{policy_accepted_at:new Date().toISOString(),policy_version:"jetski-2026-12-24"}:{}),request_id,rate_key,...(isPayPal&&!dolphin&&!jet&&!coordinate?{paypal_link:crypto.randomUUID()}:{}),reservation_status:boat||dolphin||jet?"pending":"confirmed",payment_status:"pending",
    whatsapp_opt_in_at:consent?new Date().toISOString():null,email_notice:"unconfigured",whatsapp_notice:consent?"unconfigured":"declined"};
   let saved;
   try{[saved]=trial!==null?await tryOut(row):await db({select:"tracking_key,availability,paypal_link,reference,total_usd,passenger_count,reservation_status,payment_status,email_notice,whatsapp_notice"},"POST",row)}
   catch(e:any){
     if(dolphin&&(["P0002","23514"].includes(e?.code)||e?.issue==="INVALID_DOLPHIN_REQUEST"))return json({ok:false,message:"Revisa el hotel, el turno y las cantidades."},400);
     if(e?.code==="23505"){const prev=await replay();if(prev)return prev}
     if(["BEDITOUR_CLOSED","BEDITOUR_INVALID_INVITATION"].includes(e?.issue))return closed();
     if(e?.issue==="BEDITOUR_NO_AVAILABILITY")return json({ok:false,code:"NO_AVAILABILITY",message:"No quedan plazas suficientes. Cambia la fecha o el tamaño del grupo."},409);
     throw e;
   }
   if(!saved?.reference)throw new Error("Missing reservation");

   return json(result(saved),201);
 }catch(e:any){console.error("Reservation error",Number(e?.status)||500);return json({ok:false,message:"No pudimos verificar la reserva. Reintenta sin cambiar los datos."},500)}
});
