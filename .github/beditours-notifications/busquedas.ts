// Qué se busca mucho: Keyword Research de Bing Webmaster Tools (gratis). Solo lectura y solo frases agregadas.
// Necesita el secreto BING_WEBMASTER_KEY. La clave viaja únicamente a ssl.bing.com y nunca se registra.
const base="https://ssl.bing.com/webmaster/api.svc/json/GetRelatedKeywords?";
const es=["excursiones punta cana","isla saona","isla catalina","samana republica dominicana","ballenas samana","santo domingo que ver","buggy punta cana","delfines punta cana","barco privado punta cana","bayahibe"];
const en=["punta cana excursions","things to do in punta cana","saona island","catalina island dominican republic","samana whale watching","santo domingo tour","punta cana buggy","punta cana dolphins","private boat punta cana","bayahibe"];
// [país, idioma, frases]. Mercados principales primero: si se agota el tiempo, lo último es lo prescindible.
export const markets:[string,string,string[]][]=[["us","en-US",en],["es","es-ES",es],["mx","es-MX",es.slice(0,7)],["ca","en-CA",en.slice(0,6)],
 ["fr","fr-FR",["excursion punta cana","ile saona","que faire a punta cana"]],["de","de-DE",["punta cana ausfluge","isla saona","samana wale"]],
 ["it","it-IT",["escursioni punta cana","isola saona","cosa vedere punta cana"]],["br","pt-BR",["passeios punta cana","ilha saona","o que fazer em punta cana"]]];
const plain=(s:string)=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const topics:[string,RegExp][]=[["saona",/\bsaona\b/],["catalina",/\b(isla|island|ile|isola|ilha|insel) catalina\b|\bcatalina (island )?(dominican|republica|punta|snorkel)/],["samana",/\bsamana\b|\blevantado\b|\blimon\b|ballenas|\bwhales?\b|\bwale\b|baleines|balene|baleias/],["santo-domingo",/\bsanto domingo\b|saint domingue|tres ojos|zona colonial/],
 ["buggy",/buggy|\batv\b|\bmacao\b|\bquad\b/],["delfines",/delfin|dolphin|dauphin|delphin|golfinho/],["privadas",/privad|private|\bprive|yate|yacht|catamaran/],["punta-cana",/\bpunta cana\b|\bbavaro\b|\bcap cana\b/],["bayahibe",/\bbayahibe\b/]];
const place=/punta cana|bavaro|cap cana|saona|catalina|samana|levantado|santo domingo|saint domingue|bayahibe|macao|dominican|republica dominicana|republique dominicaine|dominikanisch|repubblica dominicana/;
const noise=/hotel|resort|all inclusive|todo incluido|tout compris|vuelo|\bflights?\b|\bvols?\b|\bflug|\bvolo\b|airbnb|airport|aeropuerto|aeroport|flughafen|\bvilla\b|real estate|ecuador|costa rica|california|avalon|\bjobs?\b|empleo/;
export function classify(q:string){
 const s=plain(q);
 if(!s||q.length>90||/[0-9]{5}|@|https?:/i.test(q)||!place.test(s)||noise.test(s))return null;
 return topics.find(([,r])=>r.test(s))?.[0]||"punta-cana";
}
export async function collect(key:string,now=Date.now(),fetcher:typeof fetch=fetch){
 if(!key)return {missing:true,rows:[]};
 const day=(n:number)=>new Date(now-n*86400000).toISOString().slice(0,10);
 const jobs=markets.flatMap(([country,language,list])=>list.map(q=>({country,language,q}))),found=new Map<string,any>();
 let ok=0,failed=0,code:string|null=null;const start=Date.now();
 const one=async({country,language,q}:any)=>{
  try{
   const r=await fetcher(base+new URLSearchParams({q,country,language,startDate:day(93),endDate:day(3),apikey:key}),{signal:AbortSignal.timeout(9000),redirect:"error"});
   const body=await r.json().catch(()=>null);
   if(!r.ok||!Array.isArray(body?.d)){failed++;code=/^\d{1,3}$/.test(String(body?.ErrorCode))?"bing_"+body.ErrorCode:"http_"+r.status;return}
   ok++;
   for(const x of body.d){
    const topic=typeof x?.Query==="string"?classify(x.Query):null,n=Number(x?.Impressions),broad=Number(x?.BroadImpressions);
    if(!topic||!Number.isFinite(n)||n<=0)continue;
    const query=x.Query.trim().toLowerCase(),id=country+"|"+query;
    if((found.get(id)?.impressions||0)<n)found.set(id,{query,country,lang:language.slice(0,2),topic,impressions:Math.round(n),broad:Number.isFinite(broad)?Math.round(broad):null});
   }
  }catch(e){failed++;code=(e as Error).name.slice(0,30)}
 };
 // De tres en tres y con tope de tiempo; con la clave rechazada no se insiste.
 while(jobs.length&&Date.now()-start<45000){await Promise.all(jobs.splice(0,3).map(one));if(!ok&&failed>=3)break}
 return {ok,failed,code,rows:[...found.values()].sort((a,b)=>b.impressions-a.impressions).slice(0,600)};
}
