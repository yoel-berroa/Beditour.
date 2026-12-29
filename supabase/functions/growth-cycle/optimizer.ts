// AI 4.0: bounded decision support using only verified aggregate evidence.
// No writes to the site, people, bookings, prices or third-party accounts.
type Row=Record<string,any>;
const root="https://beditours.com";
const langs=["en","fr","pt","it","de"];
// La lista sale sola de las páginas con reserva (scripts/seo/excursiones.py). En producción se lee la del repositorio, para que una excursión nueva entre sin volver a desplegar; esta copia, que renueva build.py, es el respaldo.
const respaldo=["/barco-privado","/bavaro-adventure-park-punta-cana","/buggy","/buggy-vip-punta-cana","/catamaran-privado-punta-cana","/delfines-explorer-punta-cana","/delfines-funtastic-punta-cana","/delfines-punta-cana","/delfines-royal-excellence-punta-cana","/isla-catalina","/isla-catalina-desde-bayahibe","/isla-catalina-desde-santo-domingo","/isla-saona","/isla-saona-desde-bayahibe","/isla-saona-desde-santo-domingo","/jet-ski-punta-cana","/lancha-privada","/paseo-a-caballo-punta-cana","/polaris-de-noche-punta-cana","/polaris-punta-cana","/sacred-river-de-noche-punta-cana","/sacred-river-punta-cana","/samana","/samana-desde-bayahibe","/santo-domingo","/santo-domingo-desde-bayahibe","/saona-vip-4-playas","/saona-vip-desde-bayahibe","/saona-vip-desde-santo-domingo","/zip-line-punta-cana"];
async function vigentes(){
 try{
  if(!(globalThis as any).Deno?.env?.get("SUPABASE_URL")?.includes("hgiiutdstgqdorvdoyww"))return respaldo;
  const r=await fetch("https://raw.githubusercontent.com/yoel-berroa/Beditour./main/scripts/seo/excursiones.json",{signal:AbortSignal.timeout(4000)}),l=r.ok?await r.json():[];
  const p=[...new Set((Array.isArray(l)?l:[]).map((x:any)=>x?.page).filter((x:any)=>typeof x==="string"&&/^\/[a-z0-9]+(-[a-z0-9]+)*$/.test(x)&&x.length<=90))] as string[];
  return p.length>=20&&p.length<=80?p:respaldo;
 }catch{return respaldo}
}
export const excursionPages:string[]=await vigentes();
export const priorityPages=excursionPages.flatMap(p=>[p,...langs.map(l=>"/"+l+p)]);
export const excursionRegex="^https://beditours[.]com/(en/|fr/|pt/|it/|de/)?("+excursionPages.map(p=>p.slice(1)).join("|")+")$";
export const base=(p:string)=>p.replace(/^\/(en|fr|pt|it|de)(?=\/)/,"");
const num=(x:unknown):number|null=>typeof x==="number"&&Number.isFinite(x)&&x>=0?x:null;
const count=(x:unknown):number|null=>typeof x==="number"&&Number.isSafeInteger(x)&&x>=0?x:null;
const pct=(n:number,d:number)=>d?Math.round(1000*n/d)/10:null;
const safeQuery=(s:unknown)=>typeof s==="string"&&s.length>0&&s.length<100&&!/[0-9]{5}|@|https?:/i.test(s);
const clean=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const commercial=/(excursion|tour|reserve|reservar|reserva|book|booking|price|precio|preco|prix|preis|buchen|prenot|prezzo|ausflug|passeio|desde|from|all inclusive|todo incluido|tout compris|ab punta cana|da punta cana)/i;
// Take at least one valid observed row per excursion before filling with the remaining best rows.
export function diversify<T>(rows:T[],path:(row:T)=>string,limit:number):T[]{
 const first:T[]=[],rest:T[]=[],seen=new Set<string>();
 for(const r of rows){const group=base(path(r));if(excursionPages.includes(group)&&!seen.has(group)){first.push(r);seen.add(group)}else rest.push(r)}
 return first.concat(rest).slice(0,limit);
}
export function mergeSearchQueries(gsc:Row|null,inventory:string[]){
 const allowed=new Set(inventory.map(p=>root+p)),rows=new Map<string,Row>();
 for(const r of [...(gsc?.queries||[]),...(gsc?.priorityQueries||[])]){
  if(!Array.isArray(r?.keys)||r.keys.length!==2||!safeQuery(r.keys[0])||!allowed.has(r.keys[1]))continue;
  const clicks=count(r.clicks),impressions=count(r.impressions),position=num(r.position);
  if(impressions===null||clicks===null||clicks>impressions)continue;
  const key=JSON.stringify(r.keys);
  // Reports can overlap; the same query/page pair must never be counted twice.
  if(!rows.has(key))rows.set(key,{keys:r.keys.slice(0,2),clicks,impressions,position,ctr:impressions?clicks/impressions:null});
 }
 return [...rows.values()];
}
export function growthPlan(date:string,slot:string,inventory:string[],audit:Row[],metrics:Row,gsc:Row|null,issues:string[],pressure:boolean){
 const known=new Set(inventory),fresh=!!gsc&&gsc.checked===date;
 const search=fresh?"available":gsc?"stale":"missing";
 const queries=fresh?mergeSearchQueries(gsc,inventory):[];
 const priority=priorityPages.filter(p=>known.has(p));
 const verdicts=new Map<string,Row>();
 if(fresh)for(const row of [...(gsc?.index||[]),...(gsc?.priorityIndex||[])])
  if(known.has(row.page)&&typeof row.verdict==="string")verdicts.set(row.page,row);
 const checks=priority.map(page=>{
  const row=verdicts.get(page),technical=audit.find(x=>x.page===page);
  const technicalProblem=issues.some(i=>i.startsWith(page+" · "));
  const status=row?.verdict==="PASS"?"indexed":row?"unconfirmed":"not_checked";
  return {page,status,verdict:row?.verdict??null,coverage:row?.coverage??null,checked:row?gsc?.checked:null,
   technical:technicalProblem?"issue":technical?.canonical?"canonical_ok":"not_checked",
   next:technicalProblem?"Revisar incidencia técnica antes de una solicitud":status==="indexed"?"Medir búsquedas y conversiones":status==="unconfirmed"?"Revisar diagnóstico; no reenviar por rutina":"Inspección autorizada pendiente"};
 });
 const rankedWins=queries.filter(r=>r.impressions>=40&&r.position!==null&&r.position>=3&&r.position<=20&&r.ctr!==null&&r.ctr<0.04)
  .map(r=>{const page=r.keys[1].slice(root.length);const intent=commercial.test(clean(r.keys[0]))?"commercial":"other";
   return {page,query:r.keys[0],impressions:r.impressions,clicks:r.clicks,position:r.position,ctr:pct(r.clicks,r.impressions),intent,
    score:Math.min(100,Math.round(15+Math.log2(1+r.impressions)*5+(intent==="commercial"?15:0))),
    action:"Revisar título, descripción y respuesta a la consulta; contrastar intención antes de editar"};})
  .sort((a,b)=>b.score-a.score||b.impressions-a.impressions);
 const wins=diversify(rankedWins,r=>r.page,excursionPages.length+3);
 const funnels=(metrics.pages||[]).filter((r:Row)=>known.has(r.page)&&excursionPages.includes(base(r.page)))
 .flatMap((r:Row)=>{
  const v=count(r.visits),a=count(r.starts),b=count(r.submits),c=count(r.forms);
  if(v===null||a===null||b===null||c===null||!(v>=a&&a>=b&&b>=c))return [];
  const rates={start:pct(a,v),submit:pct(b,a),registered:pct(c,b)};
  const steps=[{name:"Inicio de reserva",n:v,drop:v-a,rate:rates.start},
   {name:"Formulario",n:a,drop:a-b,rate:rates.submit},{name:"Registro verificado",n:b,drop:b-c,rate:rates.registered}];
  const eligible=steps.filter(x=>x.n>=30&&x.drop>=10&&x.rate!==null&&x.rate<65).sort((x,y)=>y.drop-x.drop);
  return [{page:r.page,visits:v,starts:a,submits:b,forms:c,rates,adequate:v>=100,bottleneck:v>=100&&eligible.length?eligible[0].name:null,
   loss:v>=100&&eligible.length?eligible[0].drop:null}];
 }).sort((a:Row,b:Row)=>(b.loss??-1)-(a.loss??-1)||b.visits-a.visits);
 const vitals=(metrics.vitals||[]).map((v:Row)=>{
  const checks=[["LCP","lcp","nlcp",2500],["CLS","cls","ncls",0.1],["Interacción","inp","ninp",200]] as const;
  const values=checks.map(([name,k,n,threshold])=>({name,value:num(v[k]),samples:count(v[n]),threshold}));
  return {device:v.mobile===true?"Móvil":v.mobile===false?"Escritorio":"Desconocido",values,
   problems:values.filter(x=>x.samples!==null&&x.samples>=30&&x.value!==null&&x.value>x.threshold).map(x=>x.name)};
 });
 const win=(metrics.windows||[]).find((w:Row)=>w.n===30);
 const visits=count(win?.visits),converted=count(win?.converted),bookings=count(win?.bookings);
 const sales={visits,converted:converted!==null&&visits!==null&&converted<=visits?converted:null,bookings,
  rate:visits!==null&&converted!==null&&converted<=visits?pct(converted,visits):null,
  source:"Sesiones con consentimiento; confirmadas/completadas atribuidas; todas las fuentes"};
 const status=pressure?"pressure":issues.length?"technical_review":search==="available"?"data_ready":"awaiting_search";
 return {version:"4.0",checked:slot,status,search:{state:search,checked:gsc?.checked??null,periodEnd:gsc?.endDate??null,priorityQueryState:gsc?.priorityQueryState??"missing",sample:queries.length},
  checks,wins:pressure?[]:wins,funnels,vitals,sales,priorityReason:"Todo el catálogo: evidencia de búsqueda, embudo y cobertura; sin preferencia fija por destino",
  next:pressure?"Conservar el límite de recursos":issues.length?"Resolver problemas técnicos comprobados":search!=="available"?"Completar acceso de lectura de Search Console y seguir evidencia manual":"Priorizar acciones por consulta y embudo; comprobar efecto después"};
}
