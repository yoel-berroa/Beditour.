import {studio} from "./studio.ts";
import {growthPlan,mergeSearchQueries,priorityPages,excursionPages,excursionRegex,diversify,base} from "./optimizer.ts";
import {decideAB,demand,editorial,intelligence,featureDraft} from "./analysis.ts";
import {providers,compareOffer} from "./sources.ts";
// Autonomous hourly controller. Only pg_cron can mint a valid ticket.
// No generative API or writes to public pages, orders, inventory, or payment functions.
const site="https://beditours.com";
const env=(k:string)=>Deno.env.get(k)||"";
const routes=["/excursiones-desde-miches","/",...excursionPages,"/guias","/guia-saona-o-catalina","/guia-excursiones-punta-cana-en-familia","/guia-que-ver-en-santo-domingo","/guia-recogida-punta-cana-bayahibe","/guia-samana-o-santo-domingo"];
const localeCodes=["en","fr","pt","it","de"];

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
const safeQuery=(s:string)=>typeof s==="string"&&s.length>0&&s.length<100&&!/[0-9]{5}|@|https?:/i.test(s);
async function google(date:string,allRoutes:string[],send:(u:string,b:RequestInit,ms?:number)=>Promise<Response>,remaining:()=>number){
 const property=env("GSC_PROPERTY");
 if(!["sc-domain:beditours.com",site+"/"].includes(property)||!env("GSC_CLIENT_ID")||!env("GSC_CLIENT_SECRET"))return null;
 // Secreto de Edge si existe; si no, el token que guarda gsc-connect en Vault.
 const refreshToken=env("GSC_REFRESH_TOKEN")||(await rpc("gsc",{p:{op:"read"}})).token;
 if(!refreshToken)return null;
 const token=await send("https://oauth2.googleapis.com/token",{method:"POST",body:new URLSearchParams({
  client_id:env("GSC_CLIENT_ID"),client_secret:env("GSC_CLIENT_SECRET"),refresh_token:refreshToken,grant_type:"refresh_token"})});
 if(!token.ok)throw Error("oauth");
 const headers={Authorization:"Bearer "+(await token.json()).access_token,"Content-Type":"application/json"};
 const day=(n:number)=>new Date(Date.parse(date)-86400000*n).toISOString().slice(0,10);
 const range={startDate:day(30),endDate:day(3)};
 async function query(dimensions:string[],priority=false){
  const r=await send("https://www.googleapis.com/webmasters/v3/sites/"+encodeURIComponent(property)+"/searchAnalytics/query",
    {method:"POST",headers,body:JSON.stringify({...range,dimensions,rowLimit:priority?250:50,type:"web",dataState:"final",...(priority?{dimensionFilterGroups:[{filters:[{dimension:"page",operator:"includingRegex",expression:excursionRegex}]}]}:{})})});
  if(!r.ok)throw Error("query");
  return (await r.json()).rows||[];
 }
 const totals=(await query([]))[0]||null;
 const queries=(await query(["query","page"])).filter((r:Data)=>safeQuery(r.keys[0])&&allRoutes.some(p=>site+p===r.keys[1])).slice(0,20);
 const countries=(await query(["country"])).filter((r:Data)=>/^[a-z]{3}$/i.test(r.keys?.[0])).slice(0,12).map((r:Data)=>({country:r.keys[0],impressions:r.impressions,clicks:r.clicks}));
 // Read the entire commercial catalogue under the same single additional request.
 let priorityQueries:Data[]=[],priorityQueryState="deferred";
 if(remaining()>routes.length+1)try{
   priorityQueries=diversify(mergeSearchQueries({queries:await query(["query","page"],true)},priorityPages.filter(p=>allRoutes.includes(p))).sort((a,b)=>b.impressions-a.impressions),r=>r.keys[1].slice(site.length),36);
   priorityQueryState="ok";
 }catch{priorityQueryState="error"}
 const index:Data[]=[],priorityIndex:Data[]=[];
 const inspect=async(p:string)=>{
   const r=await send("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect",
    {method:"POST",headers,body:JSON.stringify({siteUrl:property,inspectionUrl:site+p,languageCode:"en-US"})},20000);
   if(!r.ok){await r.body?.cancel();return null}
   const v=(await r.json()).inspectionResult?.indexStatusResult;
   const allowed=["PASS","NEUTRAL","FAIL","PARTIAL","VERDICT_UNSPECIFIED"];
   if(!allowed.includes(v?.verdict))return null;
   return {page:p,verdict:v.verdict,coverage:typeof v.coverageState==="string"?v.coverageState.slice(0,140):null};
 };
 const dayIndex=Math.floor(Date.parse(date)/86400000);
 const first=dayIndex%excursionPages.length;
 const commercialOrder=excursionPages.concat(excursionPages).slice(first,first+excursionPages.length);
 const pending:string[]=[];
 for(const p of [...commercialOrder,...routes.filter(p=>!excursionPages.includes(p))]){
   pending.push(p);
 }
 // La API tarda unos 6 s por URL: grupos de 6 en paralelo; se detiene en el primer grupo con fallos.
 while(pending.length){
   const group=pending.splice(0,Math.min(6,remaining()));if(!group.length)break;
   const rows=await Promise.all(group.map(p=>inspect(p).catch(()=>null)));
   index.push(...rows.filter((x):x is Data=>!!x));
   if(rows.some(x=>!x))break;
 }
 // Optional localized spot checks must never consume the reserve for other sources.
 const localized=localeCodes.flatMap(l=>excursionPages.map(p=>"/"+l+p)).filter(p=>allRoutes.includes(p));
 const offset=(Math.floor(Date.parse(date)/86400000)*2)%Math.max(1,localized.length);
 if(index.length===routes.length)for(const p of localized.concat(localized).slice(offset,offset+2)){
   if(remaining()<=7)break;
   try{const row=await inspect(p);if(row)priorityIndex.push(row)}catch{break}
 }
 return {...range,totals,queries,index,countries,priorityQueries,priorityQueryState,priorityIndex,checked:date,inspectionComplete:index.length===routes.length};
}
export async function cycle(c:Data,fetcher:typeof fetch=fetch){
 const verified=new Set<string>();
 const start=Date.now(),tasks:Data[]=[],changes:Data[]=[],failures:string[]=[],audit:Data[]=[],crawled=new Map<string,string>();
 let calls=0,incomplete=false;
 const prev=c.previous||{},m=c.metrics,win=m.windows.find((w:Data)=>w.n===30);
 const trends=demand(c.comparisons||[]);
 const pressure=c.storageBytes>=350000000;
 const watch:string[]=(c.watch||[]).map((k:string)=>k.slice(5).split(" · ")[0]);
 const trend=win.comparable&&win.prior>=100&&win.visits>=100?Math.max(-8,Math.min(8,Math.round(500*(win.previous_bookings/win.prior-win.bookings/win.visits)))):0;
 const send=(url:string,init:RequestInit={},ms=6500)=>{
  if(calls>=100||Date.now()-start>80000)throw Error("limit");
  calls++;
  return fetcher(url,{...init,redirect:"manual",signal:AbortSignal.timeout(ms)});
 };
 function task(engine:string,code:string,name:string,why:string,impact=3,intent=3,effort=2,risk=1,quality=3,competition=3,confidence="Media"){
  const prior=c.memory?.find((t:Data)=>t.code===code);
  const conversion=win.visits>=100?Math.min(5,Math.round((win.converted||0)/win.visits*100)):1;
  const fatigue=prior?.state==="deferred"?30:prior?.state==="resolved"?18:0;
  const shift=trends.find(x=>name.includes(x.page)&&x.page!=="/"&&x.advice!=="Mantener seguimiento");
  const boost=shift&&((engine==="CRO"&&shift.advice==="Revisar embudo")||engine==="SEO")?7:0;
  const score=Math.max(1,Math.min(100,Math.round(17+boost+impact*8+intent*5+quality*4+conversion*2-effort*3-risk*4-competition*2-fatigue+(engine==="CRO"?trend:0))));
  if(!tasks.some(t=>t.code===code))tasks.push({engine,code,label:name,why,score,confidence,impact,intent,effort,risk,quality,competition,conversion});
 }
 function change(engine:string,action:string,before:any,after:any,hypothesis:string,outcome:string,next:string,confidence="Media",impact:number|null=null){
   changes.push({engine,action,before,after,hypothesis,outcome,next,confidence,impact});
 }
 async function read(path:string,head=false){
   if(!/^\/(?!\/)[a-zA-Z0-9._\/-]*$/.test(path)||path.includes(".."))return;
   for(let i=0;i<2;i++){
    try{
     const r=await send(site+path,{method:head?"HEAD":"GET",headers:{"User-Agent":"Beditours-Health/3.0 (+https://beditours.com/)"}});
     if(r.status===200){
      if(!head){const s=await r.text();if(s.length>(path==="/sitemap.xml"?4000000:path==="/guias"?800000:220000))throw Error("size");crawled.set(path,s)}
      else await r.body?.cancel();
      verified.add(path);
      return;
     }
     await r.body?.cancel();
     if(r.status>=500&&i===0){await pause(400);continue}
     failures.push(path+" · HTTP "+r.status);
     incomplete=true;
     return;
    }catch{if(i===0)await pause(400)}
   }
   incomplete=true;failures.push(path+" · consulta incompleta");
 }
 const batch=async(items:string[],head=false)=>{for(let n=0;n<items.length;n+=4)await Promise.all(items.slice(n,n+4).map(p=>read(p,head)))};
 await batch(["/robots.txt","/sitemap.xml",...routes]);
 // Discover new Spanish guide paths only from linked editorial cards, never arbitrary URLs.
 const extra=uniq(Array.from((crawled.get("/guias")||"").matchAll(/<a\b[^>]*?\shref=["'](\/guia-[a-z0-9-]{1,100})["']/gi),x=>x[1]).filter(p=>!routes.includes(p))).sort();
 const inventory=[...routes,...extra];
 const localizedRoutes=localeCodes.flatMap(lang=>inventory.map(p=>"/"+lang+p));
 const allRoutes=[...inventory,...localizedRoutes];
 const hour=Math.floor(Date.parse(c.slot)/3600000)||0;
 const localeOffset=(hour*3)%localizedRoutes.length;
 const localeSample=localizedRoutes.concat(localizedRoutes).slice(localeOffset,localeOffset+3);
 const startGuide=extra.length?(hour*2)%extra.length:0;
 const guideSample=extra.concat(extra).slice(startGuide,startGuide+Math.min(2,extra.length));
 await batch([...guideSample,...localeSample]);
 if(!crawled.get("/"))throw Error("home");
 const robots=crawled.get("/robots.txt")||"",map=crawled.get("/sitemap.xml")||"";
 const locs=Array.from(map.matchAll(/<loc>([^<]+)<\/loc>/g),x=>x[1]);
 if(!robots.includes("Sitemap: "+site+"/sitemap.xml")||/^Disallow:\s*\/\s*$/mi.test(robots))failures.push("robots.txt · acceso o mapa");
 const mapped=new Set(locs);
 if(locs.length!==allRoutes.length||allRoutes.some(p=>!mapped.has(site+p)))failures.push("sitemap.xml · inventario");
 const assets=new Set<string>(),keys=new Map<string,string>(),inbound=new Map<string,number>(),keywords:Data[]=[];
 const coverage:Data={};const questions:string[]=[];let schemas=0,links=0,unsized=0,entities=0;
 const textset=new Map<string,Set<string>>();
 for(const p of [...routes,...guideSample]){
  const h=crawled.get(p);if(!h)continue;
  const main=h.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]||h;
  const title=label(h.match(/<title>(.*?)<\/title>/is)?.[1]||"");
  const desc=h.match(/<meta name="description" content="([^"]+)"/i)?.[1]||"";
  const h1=Array.from(main.matchAll(/<h1\b[^>]*>(.*?)<\/h1>/gis),x=>label(x[1]));
  const canonical=h.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
  const content=normalize(visible(main));
  if(p.startsWith("/guia-")&&(title.length>78||desc.length<65||desc.length>175))task("SEO","snippet:"+p,"Revisar título y descripción de "+p,"Ajustar la respuesta a la intención. Verificar el CTR y conservar el contenido útil.",2,3,1);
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
   let propia=false; // alguna ficha habla de esta página; la del video explicativo va aparte y no lleva su dirección
   if(!ld.length)throw Error();
   for(const raw of ld){const v=JSON.parse(raw);if(!v["@context"]||!(v["@type"]||v["@graph"]))throw Error();const nodes:Data[]=v["@graph"]||[v];
    if(!Array.isArray(nodes))throw Error();
    const suya=nodes.some(n=>n.url===site+p||n.mainEntityOfPage===site+p);propia||=suya;
    if(!suya&&!nodes.every(n=>n["@type"]==="VideoObject"&&n.name&&n.uploadDate&&(n.embedUrl||n.contentUrl)))throw Error();
    if(suya&&p.startsWith("/guia-")&&!nodes.some(n=>n["@type"]==="Article"&&n.headline&&n.description&&n.mainEntityOfPage===site+p))throw Error();
    schemas++;
    if(raw.includes("/#organization"))entities++}
   if(!propia)throw Error();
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
    if(!allRoutes.includes(target)&&!["/pago","/admin-reservas"].includes(target))assets.add(target);
   }catch{failures.push(p+" · enlace no válido")}
  }
  if(p.startsWith("/guia-")){
    textset.set(p,new Set(content.split(" ").filter(t=>t.length>4)));
    const linksInGuide=new Set(Array.from(main.matchAll(/href="([^"]+)"/g),x=>x[1].split("#")[0]));
    const related=[["saona vip","/saona-vip-4-playas"],["saona","/isla-saona"],["catalina","/isla-catalina"],["samana","/samana"],["santo domingo","/santo-domingo"],["macao","/buggy"],["jet ski","/jet-ski-punta-cana"],["polaris de noche","/polaris-de-noche-punta-cana"],["sacred river de noche","/sacred-river-de-noche-punta-cana"],["polaris","/polaris-punta-cana"],["zip line","/zip-line-punta-cana"],["caballo","/paseo-a-caballo-punta-cana"],["sacred river","/sacred-river-punta-cana"],["catamarán privado","/catamaran-privado-punta-cana"],["adventure park","/bavaro-adventure-park-punta-cana"],["delfines","/delfines-punta-cana"],["lancha privada","/lancha-privada"],["barco privado","/barco-privado"]];
    const match=related.find(([word,path])=>content.includes(word)&&!linksInGuide.has(path)&&crawled.has(path));
    if(match)task("SEO","link:"+p,"Valorar enlace desde "+p+" a "+match[1],"El destino se menciona sin enlace directo. Incluir solo si facilita la decisión.",2,3,1);
  }
  const topic=p==="/"?title.split("|")[0].trim():h1[0]||title;
  const commercial=excursionPages.includes(p);
  const intent=commercial?"Reserva":p==="/guias"||p==="/"?"Exploración":p.includes("recogida")?"Transporte":p.includes("que-ver")?"Información":"Comparación";
  const headline=topic.replace(/^excursi[oó]n (a )?/i,"");
  const origin=/desde |salida /i.test(headline)?"":content.includes("punta cana")?" desde Punta Cana":content.includes("bayahibe")?" desde Bayahíbe":"";
  keywords.push({phrase:commercial?("excursión "+headline+origin):topic,
   page:p,intent,origin:"Hipótesis editorial"});
  audit.push({page:p,title,inbound:0,questions:q.length,images:img.length,canonical:canonical===site+p});
 }
 // Rotate three localized pages per hourly cycle without expanding the request budget.
 for(const p of localeSample){
  const h=crawled.get(p);if(!h)continue;
  const lang=p.split("/")[1],base=p.slice(lang.length+1)||"/";
  const title=label(h.match(/<title>(.*?)<\/title>/is)?.[1]||"");
  const canonical=h.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
  const alternates=Array.from(h.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/gi),x=>[x[1],x[2]]);
  const expected=[["es",site+base],...localeCodes.map(l=>[l,site+"/"+l+base]),["x-default",site+base]];
  if(!title||!h.includes('lang="'+lang+'"')||canonical!==site+p||alternates.length!==expected.length||expected.some(([l,u])=>!alternates.some(([a,b])=>a===l&&b===u))||/name="robots"[^>]+noindex/i.test(h))failures.push(p+" · idioma, canonical, hreflang o robots");
  audit.push({page:p,title,inbound:0,questions:0,images:0,canonical:canonical===site+p,language:lang});
 }
 for(const p of inventory.slice(1))if(!inbound.has(p))failures.push(p+" · sin enlace de entrada");
 for(const [a,x] of textset)for(const [b,y] of textset)if(b>a){
   const overlap=[...x].filter(w=>y.has(w)).length/Math.max(1,new Set([...x,...y]).size);
   if(overlap>0.63)failures.push(a+" · revisar solapamiento con "+b);
 }
 for(const row of audit)row.inbound=inbound.get(row.page)||0;
 const all=[...assets].sort(),pool=all.filter(i=>i.startsWith("/assets/"));
 const urgent=watch.filter(p=>all.includes(p)),interval=pressure?6:urgent.length||prev.issues?.length?1:3;
 const rotate=!prev.rotation||Date.parse(c.slot)-Date.parse(prev.rotation)>=interval*3600000;
 const startIndex=(prev.offset||0)%Math.max(1,pool.length);
 // On the daily GSC cycle, reserve room for all Spanish inspections, the two rotating
 // locale checks, and other providers; only defer routine asset HEADs.
 const gscDue=(c.daily||!prev.gsc||prev.gscError||prev.release!=="2.1")&&!pressure&&!!env("GSC_PROPERTY");
 const limit=gscDue?Math.max(0,Math.min(20-guideSample.length,65-calls-(5+routes.length+2+7))):20-guideSample.length;
 const sample=uniq([...urgent,...all.filter(i=>!i.startsWith("/assets/")),...(rotate?pool.concat(pool).slice(startIndex,startIndex+12):[])]).slice(0,limit);
 await batch(sample,true);
 const advanced=rotate?pool.concat(pool).slice(startIndex,startIndex+12).filter(p=>sample.includes(p)).length:0;
 const offset=(startIndex+advanced)%Math.max(1,pool.length);
 const rotation=rotate?c.slot:prev.rotation;
 if(verified.has("/sitemap.xml"))verified.add("sitemap.xml");
 if(verified.has("/robots.txt"))verified.add("robots.txt");
 const issues=uniq(failures).slice(0,18);
 if(failures.length>18)incomplete=true;
 for(const msg of issues)task("SEO","tech:"+msg,"Revisar "+msg,"Hallazgo del sondeo propio. Confirmar antes de modificar.",5,5,1,1,5,1,"Alta");
 if(unsized)task("SEO","images","Reservar espacio para imágenes",unsized+" etiquetas sin dimensiones explícitas",3,2,1);
 let gsc=prev.gsc||null,gscError=prev.gscError||false;
 const refresh=(c.daily||!prev.gsc||prev.gscError||prev.release!=="2.1")&&!pressure;
 if(refresh)try{gsc=await google(c.date,allRoutes,send,()=>100-calls);gscError=!!gsc&&!gsc.inspectionComplete}catch{gscError=true}
 const external=refresh?await providers(c.date,send,env):prev.external||null;
 const research=intelligence(c.inputs||[],c.date);
 // Recheck the public reference weekly. A differing price is a review signal only.
 let benchmark=prev.benchmark||null;
 const dueMarket=!benchmark?.checked||Date.parse(c.slot)-Date.parse(benchmark.checked)>=7*86400000;
 if(!pressure&&dueMarket&&research.offers.some(x=>x.host==="canoa.tours")&&calls<=61){
  try{
   const next=await compareOffer(send,c.slot);
   const prior=benchmark?.usd??research.offers.find(x=>x.host==="canoa.tours")?.usd;
   benchmark={...next,previous:prior??null};
   if(prior&&prior!==next.usd)change("SEO","Cambio en oferta pública",prior,next.usd,"Validar si se mantiene el mismo recorrido","Precio externo diferente","Comparar inclusiones sin cambiar tarifas");
  }catch{benchmark={checked:c.slot,status:"unverified",usd:null}}
 }
 if(benchmark?.status==="unverified")task("SEO","market:verify","Verificar de nuevo la oferta externa de Samaná","La fuente no permitió confirmar el importe o su política de acceso cambió.",2,3,2);
 const draft=await editorial(c,crawled,issues,send);
 const feature=pressure?null:featureDraft(crawled,issues,m);
 if(feature&&prev.feature?.title!==feature.title)change("AEO","Borrador privado",null,feature.title,"Elegir entre dos rutas diferentes","Contraste de dos fichas públicas","Requiere revisión para una URL nueva");
 if(!feature&&prev.feature)change("AEO","Retirar borrador",prev.feature.title,null,"Proteger el contenido","Cambió la evidencia o el control de calidad","Verificar antes de reutilizar");
 if(draft.quality==="review"||draft.quality==="cooldown")task("AEO","editorial:samana","Revisar la temporada de ballenas en la guía de Samaná",draft.reason,4,4,1,2,5);
 if(draft.quality==="hold")task("AEO","official:samana","Revalidar fuente de Samaná",draft.reason,4,3,1,2,4);
 if("verified" in draft&&!draft.verified&&draft.quality==="hold"&&draft.checked===c.slot)
   change("AEO","Validación pendiente",null,"hold","Contrastar el dato con Turismo","No se pudo validar la vigencia","Bloquear publicación y volver a comprobar");
 const providerErrors=["cf","ga4","bing"].filter(k=>external?.[k]?.status==="error");
 if(providerErrors.length)task("Central","providers","Verificar acceso de lectura",providerErrors.join(", "),4,3,2);
 if(research.offers.length>=2&&research.offers.some(x=>x.pickup==="Separada"))
    task("LSEO","compare:pickup","Comparar la recogida y el embarque antes de reservar","Hay ofertas externas con traslado separado. Detallar las diferencias de recorrido sin equiparar tarifas ni modificar el catálogo.",3,4,2);
 const articleCount=audit.filter(a=>a.page.startsWith("/guia-")&&a.canonical&&!issues.some(i=>i.startsWith(a.page+" · datos estructurados"))).length;
 for(const t of trends)if(t.advice!=="Mantener seguimiento"){
    const sales=t.advice==="Revisar embudo";
    task(sales?"CRO":"SEO","demand:"+t.page,t.advice+" en "+t.page,t.was+" → "+t.now+" sesiones en dos semanas consecutivas. Cambio en la tasa de registro "+t.forms+" puntos porcentuales.",4,4,2);
 }
 if(c.weekly&&trends.length)change("Central","Prioridades por página",prev.trends||[],trends,"Comparar ventanas completas","Prioridades recalculadas","Validar la señal la próxima semana");
 if(draft.quality!==prev.editorial?.quality&&draft.quality!=="missing")change("AEO","Control editorial",prev.editorial?.quality||null,draft.quality,draft.topic,draft.reason,"Revisión de fuente y de calendario");
 if(interval!==prev.interval&&prev.interval)change("Central","Frecuencia de recursos",prev.interval,interval,"Revisar antes los fallos conocidos","Intervalo de rotación en horas","Seguir comprobando las páginas cada hora");
 if(!gsc||gscError)task("SEO","gsc","Revisar la API de Search Console","La propiedad de dominio y el acceso de lectura del servidor se comprueban por separado.",5,4,2,2,5);
 const positions=new Map<string,string>();
 for(const r of gsc?.checked===c.date?mergeSearchQueries(gsc,allRoutes):[]){
   const [query,url]=r.keys;const p=url.slice(site.length);
   const group=(p.match(/^\/(en|fr|pt|it|de)\//)?.[1]||"es")+"|"+query;
   if(positions.has(group)&&positions.get(group)!==p)task("SEO","overlap:"+group,"Revisar la intención de dos páginas",query+" aparece en "+p+" y "+positions.get(group));
   positions.set(group,p);
 }
 const evidence:Data[]=(c.inputs||[]).filter((x:Data)=>x.observed<=c.date&&Date.parse(c.date)-Date.parse(x.observed)<=30*86400000),find=(kind:string)=>evidence.filter(x=>x.kind===kind);
 const competitors=find("organic"),faq=find("question"),reviews=find("review");
 const themes=uniq(reviews.map(r=>r.topic)).map(t=>({topic:t,n:reviews.filter(r=>r.topic===t).length}));
 const gaps=faq.filter(x=>!questions.some(y=>normalize(y)===normalize(x.topic)));
 for(const q of gaps.filter(x=>x.topic!==draft.topic).slice(0,3))task("AEO","answer:"+q.topic,"Evaluar respuesta a «"+q.topic+"»","Necesidad observada en "+new URL(q.url).hostname+". Verificar con el catálogo propio.",3,4,2,1,4);
 if(!find("ai_citation").length)task("GEO","citations","Verificar citas externas antes de contabilizarlas","Una visita con referente de IA no prueba una cita.",2,2,2);
 if(!entities||entities<audit.filter(a=>!a.language).length)task("GEO","identity","Vincular todas las guías a la entidad comercial","Identificador de organización ausente en parte del inventario.",3,3,1);
 for(const place of places)if(!coverage[place])task("LSEO","local:"+place,"Revisar cobertura de "+place,"Añadir valor práctico si existe una ruta real.");
 task("LSEO","profile","Comprobar la elegibilidad de Google Business Profile","Se requiere verificar el perfil y el área de servicio. Sin publicar direcciones.",4,4,3,3,4);
 for(const t of themes.filter(x=>x.n>=2))task("ORM","theme:"+t.topic,"Analizar reseñas sobre "+t.topic,t.n+" referencias independientes registradas",4,4);
 if(!reviews.length)task("ORM","reviews","Definir el enlace oficial de reseñas","Solicitar opiniones neutrales tras la excursión solo cuando exista autorización. No se enviarán mensajes.",3,3,2,2);
 for(const e of find("directory").concat(find("collaboration")).slice(0,2))task("ORM","partner:"+e.topic,"Evaluar "+e.topic,e.note,3,3,2,2);
 for(const v of m.vitals||[])if((v.nlcp>=30&&v.lcp>2500)||(v.ncls>=30&&v.cls>0.1)||(v.ninp>=30&&v.inp>200))
    task("CRO","vitals:"+v.mobile,"Revisar rendimiento "+(v.mobile?"móvil":"de escritorio"),"El percentil 75 de la muestra propia supera una referencia de velocidad, estabilidad o respuesta.",4,4,3);
 for(const v of m.pages||[])if(v.visits>=100&&v.forms/v.visits<0.02&&excursionPages.includes(base(v.page)))
   task("CRO","low:"+v.page,"Revisar abandono en "+v.page,v.visits+" sesiones, "+v.starts+" inicios, "+v.forms+" registros verificados.",5,5,2);
 const langs=(m.languages||[]).filter((l:Data)=>!["es","other"].includes(l.lang)).sort((a:Data,b:Data)=>b.visits-a.visits);
 if(langs[0]?.visits>=50)task("LSEO","lang:"+langs[0].lang,"Preparar adaptación para "+langs[0].lang,"Idioma de navegador con "+langs[0].visits+" sesiones. Comprobar demanda de búsqueda antes de publicar.");
 const ab=m.ab||[],sampleSize=m.pages?.find((x:Data)=>x.page==="/guias")?.visits||0;
 let experiment="wait",decision="Muestra insuficiente";
 if(!c.experiment&&sampleSize>=400&&!pressure&&!issues.length&&!c.stop){
   experiment="start";decision="Asignación aleatoria de dos textos en Guías";
   change("CRO","Activar prueba en Guías",null,"A/B","Un enlace más concreto puede facilitar la exploración.",decision,"Evaluar una vez a los 30 días");
 }else if(c.experiment&&!c.stop){
   decision="Prueba en curso";experiment="running";
   const [a,b]=["A","B"].map(id=>ab.find((r:Data)=>r.arm===id));
   const comparison=decideAB(a,b);
   const guard=!!issues.find(i=>i.startsWith("/guias ·"))||pressure||
     (comparison.z!==null&&comparison.z>=3.5&&b.clicks/b.sample<a.clicks/a.sample*0.7);
   if(guard||Date.now()-Date.parse(c.experiment)>=30*86400000){
    experiment="stop";decision=guard?"Prueba suspendida por protección. Se restaura el enlace original":comparison.decision;
    change("CRO","Cerrar prueba de CTA","A/B",ab,"Comparar clics en el enlace del catálogo.",decision,"Revisar antes de publicar un ganador");
   }
 }else if(c.stop){experiment="done";decision=["done","stop"].includes(prev.experiment)?prev.decision:"Detenida por el administrador"}
 if(experiment==="wait")task("CRO","ab","Esperar tráfico suficiente para probar el enlace de Guías",sampleSize+" de 400 sesiones medidas en 30 días.",2,3,1);
 if(c.weekly)change("Central","Evaluación semanal",prev.summary||null,{visits:win.visits,bookings:win.bookings,trend},
   "Priorizar la reducción del abandono si cae la conversión observada.",win.comparable?"Asociación temporal, sin atribución causal":"Historial en formación","Comparar periodos completos",win.comparable?"Media":"Baja",win.comparable?win.bookings-win.previous_bookings:null);
 if(c.monthly)change("Central","Auditoría mensual",null,m.windows,"Evaluar estabilidad en cinco horizontes.","Ventanas revisadas","Comprobar cobertura y sesgos de consentimiento");
 const snapshot={at:c.slot,questions:uniq(questions).length,covered:Object.keys(coverage).length,competitors:competitors.length,topics:themes,mentions:find("mention").length,
  citations:find("ai_citation").length,aiCompetitors:find("ai_competitor").length,reviews:reviews.length,competitorReviews:find("competitor_review").length,
  directories:find("directory").length,unanswered:gaps.length};
 const updateDaily=c.daily||!prev.daily||prev.release!=="2.1"||JSON.stringify(prev.research)!==JSON.stringify(research)||prev.daily.unanswered!==gaps.length;
 if(updateDaily)change("Central","Revisión diaria",prev.daily?.at||null,snapshot,"Cubrir preguntas y destinos con evidencia.","Se revisaron fuentes disponibles","Validar oportunidades sin duplicar páginas");
 const summary={visits:win.visits,bookings:win.bookings,issues:issues.length,pages:audit.length};
 if(JSON.stringify(prev.issues)!==JSON.stringify(issues))change("SEO","Auditoría de incidencias",prev.issues||[],issues,"Facilitar el rastreo","Cambios observados","Verificar tras despliegues","Alta");
 const error=issues[0]||(gscError?"Search Console incompleto":providerErrors.length?"Revisar fuente externa":null);
 // release is the database protocol consumed by growth_finish.
 const optimization=growthPlan(c.date,c.slot,allRoutes,audit,m,gsc,issues,pressure);
 for(const w of optimization.wins)task("SEO","win:"+w.page+":"+w.query,"Oportunidad de búsqueda en "+w.page,w.query+" · "+w.impressions+" impresiones, "+w.clicks+" clics. Revisar intención, título y contenido.",4,w.intent==="commercial"?5:3,2,1,4,2,"Alta");
 for(const f of optimization.funnels)if(f.bottleneck)task("CRO","funnel:"+f.page,"Revisar "+f.bottleneck+" en "+f.page,f.visits+" sesiones de página con permiso; "+f.loss+" sin avanzar en ese paso. Validar antes de cambiar la experiencia.",5,5,2,1,4,2,"Media");
 const usableGsc=gsc?.checked===c.date?{...gsc,queries:mergeSearchQueries(gsc,allRoutes)}:null;
 const plan=studio(c,crawled,issues,usableGsc,pressure);
 const result={engineVersion:"4.0",optimization,guideInventory:inventory.filter(p=>p.startsWith("/guia-")).length,studio:plan,state:error?"partial":"ok",error,calls,incomplete,issues,verified:[...verified],release:"2.1",articleCount,
  rotation,offset,interval,trends,external,research,benchmark,feature,editorial:draft,pressure,
  tasks:tasks.sort((a,b)=>b.score-a.score).slice(0,45),changes,summary,audit,locs:locs.length,links,assets:sample.length,assetPool:all.length,schemas,unsized,
  coverage,keywords,gsc,gscError,experiment,decision,daily:updateDaily?snapshot:prev.daily,weekly:c.weekly?c.slot:prev.weekly,monthly:c.monthly?c.slot:prev.monthly};
 // Keep headroom for JSONB space separators under the existing 115 KB limit.
 const bytes=()=>new TextEncoder().encode(JSON.stringify(result)).length;
 if(bytes()>91000)plan.archive=[];
 if(bytes()>94000)plan.queue=[];
 if(bytes()>97000){optimization.wins=[];optimization.funnels=diversify(optimization.funnels,f=>f.page,excursionPages.length)}
 return result;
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
  let result:Data,attempts=0;
  try{result=await cycle(c,(url,init)=>{attempts++;return fetch(url,init)})}
  catch{result={state:"error",error:"Ciclo incompleto. Revisar disponibilidad y límites.",calls:attempts}}
  const ok=await rpc("finish",{p_ticket:ticket,p_result:result});
  return new Response(null,{status:ok?204:409});
 }catch{return new Response(null,{status:500})}
}
