// Auditoría de seguridad SUAVE contra los propios endpoints. Solo lecturas y escrituras que deben
// ser rechazadas: no crea reservas, no cobra y no genera carga. Pensada para correr sola cada semana.
// Si algo falla y notify=true, avisa al propietario por Telegram. Llamada solo con clave de servicio.
const env=(k:string)=>Deno.env.get(k)?.trim()||"";
const url=env("SUPABASE_URL"), anon=env("SUPABASE_ANON_KEY"), site="https://beditours.com";
const service=env("SUPABASE_SERVICE_ROLE_KEY"),repo="yoel-berroa/Beditour.";
const sleep=(ms:number)=>new Promise(r=>setTimeout(r,ms));
const future=new Date(Date.now()+30*864e5).toISOString().slice(0,10);
const headers={apikey:anon,Authorization:"Bearer "+anon,"Content-Type":"application/json"};
async function call(path:string,body:unknown){
 try{const r=await fetch(url+path,{method:"POST",headers,body:JSON.stringify(body),signal:AbortSignal.timeout(8000)});
  return {status:r.status,data:await r.json().catch(()=>null)};}catch{return {status:0,data:null};}
}
async function read(table:string){
 try{const r=await fetch(url+"/rest/v1/"+table+"?select=*&limit=1",{headers,signal:AbortSignal.timeout(8000)});
  const d=await r.json().catch(()=>null);return {status:r.status,rows:Array.isArray(d)?d.length:(d?-1:0)};}catch{return {status:0,rows:0};}
}
async function status(u:string,o:RequestInit={}){try{const r=await fetch(u,{...o,signal:AbortSignal.timeout(8000)});await r.body?.cancel();return r.status;}catch{return 0;}}
const base=()=>({tour:"isla-saona",origin:"Punta Cana",adults:1,children:0,infants:0,excursion_date:future,
 customer_name:"Auditoria Seguridad",whatsapp:"+18090000000",email:"audit@example.com",pickup:"Hotel",
 payment_method:"cash",whatsapp_opt_in:true,contact:"whatsapp",request_id:crypto.randomUUID()});
async function audit(){
 const P:{id:string;ok:boolean;detail:string;sev?:string}[]=[];
 const add=(id:string,ok:boolean,detail:string,sev="alta")=>{P.push({id,ok,detail,sev});};
 // 1-3 · Manipular la reserva: debe rechazarse (y no crear nada).
 for(const [id,extra] of [["Precio manipulado",{total_usd:1}],["Pago marcado como pagado",{payment_status:"paid"}],["Campo trampa relleno",{website:"bot"}]] as [string,object][]){
  const r=await call("/functions/v1/create-reservation",{...base(),...extra});
  add(id,r.status>=400&&!r.data?.ok,"respondió "+r.status+(r.data?.reference?" ⚠️ creó "+r.data.reference:""));await sleep(400);
 }
 // 4-5 · Leer datos de clientes sin ser administrador: debe venir vacío o denegado.
 const res=await read("beditour_reservations");add("Datos de reservas protegidos",res.rows<=0,"filas visibles: "+res.rows+" (status "+res.status+")");await sleep(300);
 const bal=await read("beditour_balances");add("Saldos protegidos",bal.rows<=0,"filas visibles: "+bal.rows+" (status "+bal.status+")");await sleep(300);
 const box=await read("beditour_paypal_sandbox_orders");add("Pagos de prueba protegidos",box.rows<=0,"filas visibles: "+box.rows+" (status "+box.status+")");await sleep(300);
 // 6-8 · Funciones de administrador llamadas sin sesión: deben denegarse.
 for(const [id,fn,body] of [["Datos del chofer protegidos","bt_notify_driver",{p:{ref:"BED-000000000000"}}],["Panel de control protegido","beditour_control_admin",{p_days:7}],["Gestión de avisos protegida","bt_notify_manage",{p:{op:"stats"}}],
  ["Lista de recogidas protegida","bt_notify_driver_list",{}],["Cambios de reservas protegidos","beditour_manage",{cmd:{}}],["Redes sociales protegidas","beditour_social_admin",{p_cmd:{}}],["Publicación protegida","beditour_social_release",{p_cmd:{}}],
  ["Revisión interna protegida","beditour_security_state",{}]] as [string,string,object][]){
  const r=await call("/rest/v1/rpc/"+fn,body);add(id,r.status>=400&&r.status<500,r.status?"respondió "+r.status:"no respondió");await sleep(300);
 }
 // 9-10 · Cabeceras y fuga de secretos en el panel.
 try{const r=await fetch(site+"/admin-reservas",{signal:AbortSignal.timeout(8000)});const h=r.headers;
  add("Panel sin enmarcado (clickjacking)",(h.get("x-frame-options")||"").toUpperCase()==="DENY"||/frame-ancestors 'none'/.test(h.get("content-security-policy")||""),"X-Frame-Options: "+(h.get("x-frame-options")||"—"));
  const body=await r.text();add("Panel sin clave de servicio",!/service_role/.test(body)&&!/"role":"service_role"/.test(body),body.length+" bytes revisados");
 }catch{add("Panel accesible",false,"no se pudo leer /admin-reservas");}
 // El bot solo obedece a Telegram, y esta auditoría solo al servidor.
 const bot=await status(url+"/functions/v1/beditours-operations",{method:"POST",headers,body:"{}"});add("Bot cerrado a extraños",bot===403,"respondió "+bot);
 const self=await status(url+"/functions/v1/security-audit",{method:"POST",headers,body:"{}"});add("Auditoría cerrada a extraños",self===401,"respondió "+self);
 // La web no debe servir los archivos internos del repositorio.
 for(const f of ["/.devcore/INDICE.md","/AGENTS.md","/scripts/indice.py","/supabase/README.md"]){const s=await status(site+f);add("Archivo interno fuera de la web: "+f,s===404||s===403,"respondió "+s);await sleep(200);}
 // Permisos reales de la base de datos frente a los aprobados.
 try{const r=await fetch(url+"/rest/v1/rpc/beditour_security_state",{method:"POST",headers:{apikey:service,Authorization:"Bearer "+service,"Content-Type":"application/json"},body:"{}",signal:AbortSignal.timeout(9000)});
  const d=await r.json();add("Permisos de la base de datos",r.ok&&Array.isArray(d)&&d.length===0,Array.isArray(d)?d.slice(0,6).join("; "):"no se pudo leer");
 }catch{add("Permisos de la base de datos",false,"no se pudo leer");}
 // Búsqueda de llaves en GitHub (.github/workflows/seguridad.yml).
 try{const r=await fetch("https://github.com/"+repo+"/actions/workflows/seguridad.yml/badge.svg?branch=main",{signal:AbortSignal.timeout(9000)});const t=await r.text();
  add("Sin llaves a la vista en GitHub",r.ok&&/passing/i.test(t),/failing/i.test(t)?"la revisión encontró algo: mira Actions, «Seguridad»":"revisión sin resultado");
 }catch{add("Sin llaves a la vista en GitHub",false,"no se pudo leer el resultado");}
 const fail=P.filter(p=>!p.ok);
 return {ok:fail.length===0,total:P.length,passed:P.length-fail.length,failed:fail.length,probes:P,at:new Date().toISOString()};
}
async function notify(r:Awaited<ReturnType<typeof audit>>){
 const token=env("TELEGRAM_BOT_TOKEN").match(/[0-9]{5,15}:[A-Za-z0-9_-]{30,60}/)?.[0],chat=env("TELEGRAM_CHAT_ID").match(/[1-9]\d{4,15}/)?.[0];
 if(!token||!chat)return;
 const text="🔒 AUDITORÍA DE SEGURIDAD\n\n"+(r.ok?"✅ Todo en orden: "+r.passed+"/"+r.total+" pruebas pasaron.":
  "⚠️ "+r.failed+" de "+r.total+" PRUEBAS FALLARON. Revísalo:\n"+r.probes.filter(p=>!p.ok).map(p=>"❌ "+p.id+" — "+p.detail).join("\n"))+"\n\nPruebas suaves, sin afectar la web.";
 await fetch("https://api.telegram.org/bot"+token+"/sendMessage",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:chat,text:text.slice(0,4000),protect_content:true}),signal:AbortSignal.timeout(8000)}).catch(()=>{});
}
Deno.serve(async(req:Request)=>{
 const json=(b:unknown,s=200)=>new Response(JSON.stringify(b),{status:s,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}});
 if(req.method!=="POST")return json({ok:false},405);
 // Solo la llama el servidor: la llave pública de la web no basta.
 if(!service||req.headers.get("authorization")!=="Bearer "+service)return json({ok:false},401);
 let opts:any={};try{opts=await req.json();}catch{}
 const r=await audit();
 if(opts?.notify&&(!r.ok||opts?.always))await notify(r);
 return json(r);
});
