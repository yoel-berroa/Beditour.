// Autonomous hourly controller. Only pg_cron can mint a valid ticket.
// No generative API or writes to public pages, orders, inventory, or payment functions.
const site="https://beditours.com";
const env=(k:string)=>Deno.env.get(k)||"";
const routes=["/","/isla-saona","/isla-catalina","/santo-domingo","/samana","/buggy","/lancha-privada","/barco-privado","/guias","/guia-saona-o-catalina","/guia-excursiones-punta-cana-en-familia","/guia-que-ver-en-santo-domingo","/guia-recogida-punta-cana-bayahibe","/guia-samana-o-santo-domingo"];
const places=["Punta Cana","Bávaro","Bayahíbe","La Romana","Santo Domingo","Samaná","Isla Saona","Isla Catalina","Macao"];
const normalize=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g," ").trim();
const visible=(s:string)=>s.replace(/<(script|style|svg|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi," ").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
const label=(s:string)=>visible(s).slice(0,125);
const uniq=(l:string[])=>[...new Set(l)];
const pause=(n:number)=>new Promise(r=>setTimeout(r,n));
async function rpc(fn:string,body:object){
 const key=env("SUPABASE_SERVICE_ROLE_KEY");
 const r=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/beditour_growth_"+fn,{method:"POST",
  headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},
  body:JSON.stringify(body),signal:AbortSignal.timeout(9000)});
 if(!r.ok)throw Error("database-"+fn);
 return r.json();
}
type Data=Record<string,any>;
const safeQuery=(s:string)=>s.length<100&&!/[0-9]{5}|@|https?:/i.test(s);
async function google(date:string,send:(u:string,b:RequestInit)=>Promise<Response>){
 const property=env("GSC_PROPERTY");
 if(!["sc-domain:beditours.com",site+"/"].includes(property)||!env("GSC_REFRESH_TOKEN")||!env("GSC_CLIENT_ID")||!env("GSC_CLIENT_SECRET"))return null;
 const token=await send("https://oauth2.googleapis.com/token",{method:"POST",body:new URLSearchParams({
  client_id:env("GSC_CLIENT_ID"),client_secret:env("GSC_CLIENT_SECRET"),refresh_token:env("GSC_REFRESH_TOKEN"),grant_type:"refresh_token"})});
 if(!token.ok)throw Error("oauth");
 const headers={Authorization:"Bearer "+(await token.json()).access_token,"Content-Type":"application/json"};
 const day=(n:number)=>new Date(Date.parse(date)-86400000*n).toISOString().slice(0,10);
 const range={startDate:day(30),endDate:day(3)};
 async function query(dimensions:string[]){
  const r=await send("https://www.googleapis.com/webmasters/v3/sites/"+encodeURIComponent(property)+"/searchAnalytics/query",
    {method:"POST",headers,body:JSON.stringify({...range,dimensions,rowLimit:50,type:"web",dataState:"final"})});
  if(!r.ok)throw Error("query");
  return (await r.json()).rows||[];
 }
 const totals=(await query([]))[0]||null;
 const queries=(await query(["query","page"])).filter((r:Data)=>safeQuery(r.keys[0])&&routes.some(p=>site+p===r.keys[1])).slice(0,20);
 const index:Data[]=[];
 for(const p of routes){
   const r=await send("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect",
    {method:"POST",headers,body:JSON.stringify({siteUrl:property,inspectionUrl:site+p})});
   if(!r.ok)break;
   const v=(await r.json()).inspectionResult?.indexStatusResult;
   if(v?.verdict)index.push({page:p,verdict:v.verdict});
 }
 return {...range,totals,queries,index,checked:date};
}
export async function cycle(c:Data,fetcher:typeof fetch=fetch){
 const start=Date.now(),tasks:Data[]=[],changes:Data[]=[],failures:string[]=[],audit:Data[]=[],crawled=new Map<string,string>();
 let calls=0,incomplete=false;
 const prev=c.previous||{},m=c.metrics,win=m.windows.find((w:Data)=>w.n===30);
 const trend=win.comparable&&win.prior>=100&&win.visits>=100?Math.max(-8,Math.min(8,Math.round(500*(win.previous_bookings/win.prior-win.bookings/win.visits)))):0;
 const send=(url:string,init:RequestInit={})=>{
  if(calls>=65||Date.now()-start>80000)throw Error("limit");
  calls++;
  return fetcher(url,{...init,redirect:"manual",signal:AbortSignal.timeout(6500)});
 };
 function task(engine:string,code:string,name:string,why:string,impact=3,intent=3,effort=2,risk=1,quality=3,competition=3,confidence="Media"){
  const prior=c.memory?.find((t:Data)=>t.code===code);
  const conversion=win.visits>=100?Math.min(5,Math.round(win.converted/win.visits*100)):1;
  const fatigue=prior?.state==="deferred"?30:prior?.state==="resolved"?18:0;
  const score=Math.max(1,Math.min(100,Math.round(17+impact*8+intent*5+quality*4+conversion*2-effort*3-risk*4-competition*2-fatigue+(engine==="CRO"?trend:0))));
  if(!tasks.some(t=>t.code===code))tasks.push({engine,code,label:name,why,score,confidence,impact,intent,effort,risk,quality,competition,conversion});
 }
 function change(engine:string,action:string,before:any,after:any,hypothesis:string,outcome:string,next:string,confidence="Media",impact:number|null=null){
   changes.push({engine,action,before,after,hypothesis,outcome,next,confidence,impact});
 }
 async function read(path:string,head=false){
   if(!/^\/(?!\/)[a-zA-Z0-9._\/-]*$/.test(path)||path.includes(".."))return;
   for(let i=0;i<2;i++){
    try{
     const r=await send(site+path,{method:head?"HEAD":"GET",headers:{"User-Agent":"Beditours-Health/2.0 (+https://beditours.com/)"}});
     if(r.status===200){
      if(!head){const s=await r.text();if(s.length>220000)throw Error("size");crawled.set(path,s)}
      return;
     }
     await r.body?.cancel();
     if(r.status>=500&&i===0){await pause(400);continue}
     failures.push(path+" · HTTP "+r.status);
     if(!head)incomplete=true;
     return;
    }catch{if(i===0)await pause(400)}
   }
   incomplete=true;failures.push(path+" · consulta incompleta");
 }
 const batch=async(items:string[],head=false)=>{for(let n=0;n<items.length;n+=4)await Promise.all(items.slice(n,n+4).map(p=>read(p,head)))};
 await batch(["/robots.txt","/sitemap.xml",...routes]);
 if(!crawled.get("/"))throw Error("home");
 const robots=crawled.get("/robots.txt")||"",map=crawled.get("/sitemap.xml")||"";
 const locs=Array.from(map.matchAll(/<loc>([^<]+)<\/loc>/g),x=>x[1]);
 if(!robots.includes("Sitemap: "+site+"/sitemap.xml")||/^Disallow:\s*\/\s*$/mi.test(robots))failures.push("robots.txt · acceso o mapa");
 if(locs.length!==routes.length||routes.some(p=>!locs.includes(site+p)))failures.push("sitemap.xml · inventario");
 const assets=new Set<string>(),keys=new Map<string,string>(),inbound=new Map<string,number>(),keywords:Data[]=[];
 const coverage:Data={};const questions:string[]=[];let schemas=0,links=0,unsized=0,entities=0;
 const textset=new Map<string,Set<string>>();
 for(const p of routes){
  const h=crawled.get(p);if(!h)continue;
  const main=h.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]||h;
  const title=label(h.match(/<title>(.*?)<\/title>/is)?.[1]||"");
  const desc=h.match(/<meta name="description" content="([^"]+)"/i)?.[1]||"";
  const h1=Array.from(main.matchAll(/<h1\b[^>]*>(.*?)<\/h1>/gis),x=>label(x[1]));
  const canonical=h.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
  const content=normalize(visible(main));
  for(const place of places)if(content.includes(normalize(place)))coverage[place]=(coverage[place]||0)+1;
  for(const [kind,value] of [["título",title],["descripción",desc],["H1",h1[0]||""]]){
    const id=kind+"|"+normalize(value);
    if(!value||keys.has(id))failures.push(p+" · "+kind+(value?" duplicado con "+keys.get(id):" ausente"));
    keys.set(id,p);
  }
  if(h1.length!==1||canonical!==site+p||/name="robots"[^>]+noindex/i.test(h))failures.push(p+" · canonical, robots o H1");
  const q=Array.from(main.matchAll(/¿[^<>?]{5,115}\?/g),x=>x[0]);questions.push(...q);
  const ld=Array.from(h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi),x=>x[1]);
  try{
   if(!ld.length)throw Error();
   for(const raw of ld){const v=JSON.parse(raw);if(!v["@context"]||!(v["@type"]||v["@graph"]))throw Error();schemas++;
    if(raw.includes("/#organization"))entities++}
  }catch{failures.push(p+" · datos estructurados")}
  const img=Array.from(main.matchAll(/<img\b[^>]*>/gi),x=>x[0]);
  unsized+=img.filter(i=>!i.includes('width="')||!i.includes('height="')).length;
  for(const a of h.matchAll(/<(a|img|script|link)\b[^>]*?\s(?:src|href)="([^"]+)"/gi)){
   try{
    const u=new URL(a[2],site+p);if(u.origin!==site)continue;
    const target=u.pathname;if(a[1]==="a"){
     if(target!==p)inbound.set(target,1+(inbound.get(target)||0));links++;
     if(u.hash&&/^#[\w-]+$/.test(u.hash)&&crawled.has(target)&&!crawled.get(target)?.includes('id="'+u.hash.slice(1)+'"'))failures.push(p+" · ancla "+target+u.hash);
    }
    if(!routes.includes(target)&&!["/pago","/admin-reservas"].includes(target))assets.add(target);
   }catch{failures.push(p+" · enlace no válido")}
  }
  if(p.startsWith("/guia-"))textset.set(p,new Set(content.split(" ").filter(t=>t.length>4)));
  const topic=p==="/"?title.split("|")[0].trim():h1[0]||title;
  const commercial=routes.indexOf(p)>0&&routes.indexOf(p)<8;
  keywords.push({phrase:commercial?("excursión "+topic+" "+(content.includes("punta cana")?"desde Punta Cana":"desde Bayahíbe")):topic,
   page:p,intent:commercial?"Reserva":p==="/guias"?"Exploración":"Comparación",origin:"Hipótesis editorial"});
  audit.push({page:p,title,questions:q.length,images:img.length,canonical:canonical===site+p});
 }
 for(const p of routes.slice(1))if(!inbound.has(p))failures.push(p+" · sin enlace de entrada");
 for(const [a,x] of textset)for(const [b,y] of textset)if(b>a){
   const overlap=[...x].filter(w=>y.has(w)).length/Math.max(1,new Set([...x,...y]).size);
   if(overlap>0.63)failures.push(a+" · revisar solapamiento con "+b);
 }
 const all=[...assets].sort(),offset=(new Date(c.slot).getTime()/3600000*12)%Math.max(1,all.length);
 const sample=uniq([...all.filter(i=>!i.startsWith("/assets/")),...all.concat(all).slice(offset,offset+12)]).slice(0,20);
 await batch(sample,true);
 const issues=uniq(failures).slice(0,18);
 for(const msg of issues)task("SEO","tech:"+msg,"Revisar "+msg,"Hallazgo del sondeo propio. Confirmar antes de modificar.",5,5,1,1,5,1,"Alta");
 if(unsized)task("SEO","images","Reservar espacio para imágenes",unsized+" etiquetas sin dimensiones explícitas",3,2,1);
 let gsc=prev.gsc||null,gscError=false;
 if(c.daily)try{gsc=await google(c.date,send)}catch{gscError=true}
 if(!gsc||gscError)task("SEO","gsc","Conectar Search Console en modo lectura","La etiqueta de verificación por sí sola no da acceso a consultas, posiciones ni indexación.",5,4,2,2,5);
 const positions=new Map<string,string>();
 for(const r of gsc?.queries||[]){
   const [query,url]=r.keys;const p=url.slice(site.length);
   if(positions.has(query)&&positions.get(query)!==p)task("SEO","overlap:"+query,"Revisar la intención de dos páginas",query+" aparece en "+p+" y "+positions.get(query));
   positions.set(query,p);
   if(r.impressions>=40&&r.position>3&&r.position<=18&&r.ctr<0.04)task("SEO","query:"+query,"Mejorar la respuesta y el título en "+p,query+" · "+r.impressions+" impresiones. Posición accesible como indicio, competencia desconocida.",4,4,2,1,4,2);
 }
 const evidence:Data[]=c.inputs||[],find=(kind:string)=>evidence.filter(x=>x.kind===kind);
 const competitors=find("organic"),faq=find("question"),reviews=find("review");
 const themes=uniq(reviews.map(r=>r.topic)).map(t=>({topic:t,n:reviews.filter(r=>r.topic===t).length}));
 const gaps=faq.filter(x=>!questions.some(y=>normalize(y)===normalize(x.topic)));
 for(const q of gaps.slice(0,3))task("AEO","answer:"+q.topic,"Evaluar respuesta a «"+q.topic+"»","Necesidad observada en "+new URL(q.url).hostname+". Verificar con el catálogo propio.",3,4,2,1,4);
 if(!find("ai_citation").length)task("GEO","citations","Verificar citas externas antes de contabilizarlas","Una visita con referente de IA no prueba una cita.",2,2,2);
 if(!entities||entities<audit.length)task("GEO","identity","Vincular todas las guías a la entidad comercial","Identificador de organización ausente en parte del inventario.",3,3,1);
 for(const place of places)if(!coverage[place])task("LSEO","local:"+place,"Revisar cobertura de "+place,"Añadir valor práctico si existe una ruta real.");
 task("LSEO","profile","Comprobar la elegibilidad de Google Business Profile","Se requiere verificar el perfil y el área de servicio. Sin publicar direcciones.",4,4,3,3,4);
 for(const t of themes.filter(x=>x.n>=2))task("ORM","theme:"+t.topic,"Analizar reseñas sobre "+t.topic,t.n+" referencias independientes registradas",4,4);
 if(!reviews.length)task("ORM","reviews","Definir el enlace oficial de reseñas","Solicitar opiniones neutrales tras la excursión solo cuando exista autorización. No se enviarán mensajes.",3,3,2,2);
 for(const e of find("directory").concat(find("collaboration")).slice(0,2))task("ORM","partner:"+e.topic,"Evaluar "+e.topic,e.note,3,3,2,2);
 for(const v of m.vitals||[])if((v.nlcp>=30&&v.lcp>2500)||(v.ncls>=30&&v.cls>0.1)||(v.ninp>=30&&v.inp>200))
    task("CRO","vitals:"+v.mobile,"Revisar rendimiento "+(v.mobile?"móvil":"de escritorio"),"El percentil 75 de la muestra propia supera una referencia de velocidad, estabilidad o respuesta.",4,4,3);
 for(const v of m.pages||[])if(v.visits>=100&&v.forms/v.visits<0.02&&routes.slice(1,8).includes(v.page))
   task("CRO","low:"+v.page,"Revisar abandono en "+v.page,v.visits+" sesiones, "+v.starts+" inicios, "+v.forms+" registros verificados.",5,5,2);
 const langs=(m.languages||[]).filter((l:Data)=>!["es","other"].includes(l.lang)).sort((a:Data,b:Data)=>b.visits-a.visits);
 if(langs[0]?.visits>=50)task("LSEO","lang:"+langs[0].lang,"Preparar adaptación para "+langs[0].lang,"Idioma de navegador con "+langs[0].visits+" sesiones. Comprobar demanda de búsqueda antes de publicar.");
 const ab=m.ab||[],sampleSize=m.pages?.find((x:Data)=>x.page==="/guias")?.visits||0;
 let experiment="wait",decision="Muestra insuficiente";
 if(!c.experiment&&sampleSize>=400){
   experiment="start";decision="Asignación aleatoria de dos textos en Guías";
   change("CRO","Activar prueba en Guías",null,"A/B","Un enlace más concreto puede facilitar la exploración.",decision,"Evaluar una vez a los 30 días");
 }else if(c.experiment&&!c.stop){
   decision="Prueba en curso";experiment="running";
   if(Date.now()-Date.parse(c.experiment)>=30*86400000){
    const [a,b]=["A","B"].map(id=>ab.find((r:Data)=>r.arm===id));
    experiment="stop";decision="Sin conclusión por tamaño muestral";
    if([a,b].every(x=>x?.sample>=400&&x.clicks>=10&&x.sample-x.clicks>=10)){
      const p=(a.clicks+b.clicks)/(a.sample+b.sample),z=(a.clicks/a.sample-b.clicks/b.sample)/Math.sqrt(p*(1-p)*(1/a.sample+1/b.sample));
      decision=Math.abs(z)>2.576?"Revisar variante "+(z>0?"A":"B")+" con mayor tasa de clics":"Diferencia no concluyente";
    }
    change("CRO","Cerrar prueba de CTA","A/B",ab,"Comparar clics en el enlace del catálogo.",decision,"Revisar antes de publicar un ganador");
   }
 }else if(c.stop){experiment="done";decision=prev.decision||"Finalizada"}
 if(experiment==="wait")task("CRO","ab","Esperar tráfico suficiente para probar el enlace de Guías",sampleSize+" de 400 sesiones medidas en 30 días.",2,3,1);
 if(c.weekly)change("Central","Evaluación semanal",prev.summary||null,{visits:win.visits,bookings:win.bookings,trend},
   "Priorizar la reducción del abandono si cae la conversión observada.",win.comparable?"Asociación temporal, sin atribución causal":"Historial en formación","Comparar periodos completos",win.comparable?"Media":"Baja",win.comparable?win.bookings-win.previous_bookings:null);
 if(c.monthly)change("Central","Auditoría mensual",null,m.windows,"Evaluar estabilidad en cinco horizontes.","Ventanas revisadas","Comprobar cobertura y sesgos de consentimiento");
 const snapshot={at:c.slot,questions:uniq(questions).length,covered:Object.keys(coverage).length,competitors:competitors.length,topics:themes,mentions:find("mention").length,
  citations:find("ai_citation").length,aiCompetitors:find("ai_competitor").length,reviews:reviews.length,competitorReviews:find("competitor_review").length,
  directories:find("directory").length,unanswered:gaps.length};
 if(c.daily)change("Central","Revisión diaria",prev.daily?.at||null,snapshot,"Cubrir preguntas y destinos con evidencia.","Se revisaron fuentes disponibles","Validar oportunidades sin duplicar páginas");
 const summary={visits:win.visits,bookings:win.bookings,issues:issues.length,pages:audit.length};
 if(JSON.stringify(prev.issues)!==JSON.stringify(issues))change("SEO","Auditoría de incidencias",prev.issues||[],issues,"Facilitar el rastreo","Cambios observados","Verificar tras despliegues","Alta");
 return {state:issues.length||gscError?"partial":"ok",error:issues[0]||(gscError?"Search Console no respondió":null),calls,incomplete,issues,
  tasks:tasks.sort((a,b)=>b.score-a.score).slice(0,45),changes,summary,audit,locs:locs.length,links,assets:sample.length,assetPool:all.length,schemas,unsized,
  coverage,keywords,gsc,gscError,experiment,decision,daily:c.daily?snapshot:prev.daily,weekly:c.weekly?c.slot:prev.weekly,monthly:c.monthly?c.slot:prev.monthly};
}
export async function serve(req:Request){
 if(req.method!=="POST")return new Response(null,{status:405});
 let ticket="";
 try{
  const raw=await req.text();if(raw.length>120)return new Response(null,{status:400});
  ticket=JSON.parse(raw)?.ticket;
  if(typeof ticket!=="string"||!/^[a-f0-9-]{36}$/.test(ticket))return new Response(null,{status:400});
  const c=await rpc("claim",{p_ticket:ticket});
  if(!c)return new Response(null,{status:403});
  let result:Data;
  try{result=await cycle(c)}
  catch{result={state:"error",error:"Ciclo incompleto. Revisar disponibilidad y límites.",calls:65}}
  const ok=await rpc("finish",{p_ticket:ticket,p_result:result});
  return new Response(null,{status:ok?204:409});
 }catch{return new Response(null,{status:500})}
}
