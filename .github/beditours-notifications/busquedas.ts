// Qué se busca mucho: Keyword Research de Bing Webmaster Tools (gratis). Solo lectura y solo frases agregadas.
// Necesita el secreto BING_WEBMASTER_KEY. La clave viaja únicamente a ssl.bing.com y nunca se registra.
const base="https://ssl.bing.com/webmaster/api.svc/json/GetRelatedKeywords?";
const es=["excursiones punta cana","que hacer en punta cana","isla saona","excursion isla saona","isla catalina republica dominicana","samana republica dominicana","cayo levantado","ballenas samana","que ver en santo domingo","zona colonial santo domingo","buggy punta cana","delfines punta cana","barco privado punta cana","playa macao","bayahibe","jet ski punta cana","tirolesa punta cana","paseo a caballo punta cana","polaris punta cana","bavaro adventure park"];
const en=["punta cana excursions","things to do in punta cana","punta cana tours","saona island","saona island tour","catalina island dominican republic","samana dominican republic","dominican republic whale watching","santo domingo tour","zona colonial santo domingo","punta cana buggy","punta cana dolphins","private boat punta cana","snorkeling punta cana","macao beach","bayahibe","jet ski punta cana","zip line punta cana","horseback riding punta cana","polaris punta cana","bavaro adventure park","catamaran punta cana"];
// [país, idioma, frases]. Mercados principales primero: si se agota el tiempo, lo último es lo prescindible.
export const markets:[string,string,string[]][]=[["us","en-US",en],["es","es-ES",es],["mx","es-MX",es.slice(0,7)],["ca","en-CA",en.slice(0,6)],
 ["fr","fr-FR",["excursion punta cana","ile saona","que faire a punta cana"]],["de","de-DE",["punta cana ausfluge","isla saona","samana wale"]],
 ["it","it-IT",["escursioni punta cana","isola saona","cosa vedere punta cana"]],["br","pt-BR",["passeios punta cana","ilha saona","o que fazer em punta cana"]]];
const plain=(s:string)=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const topics:[string,RegExp][]=[["saona",/\bsaona\b/],["catalina",/catalina/],["samana",/\bsamana\b|\blevantado\b|\blimon\b|ballenas|\bwhales?\b|\bwale\b|baleines|balene|baleias/],["santo-domingo",/\bsanto domingo\b|saint domingue|tres ojos|zona colonial|colonial zone/],
 ["jet-ski",/\bjet ?skis?\b|jetski|moto (acuatica|de agua)|wave ?runner|scooter des mers|moto d acqua|moto aquatica/],["adventure-park",/adventure park|zip ?line|tirolesa|tyrolienne|sacred river|jungle river|polaris|horse|caballo|\bcheval\b|cavalo|cavallo|reiten/],["buggy",/buggy|\batv\b|\bmacao\b|\bquad\b/],["delfines",/delfin|dolphin|dauphin|delphin|golfinho/],["privadas",/privad|private|\bprive|yate|yacht|catamaran/],["punta-cana",/\bpunta cana\b|\bbavaro\b|\bcap cana\b/],["bayahibe",/\bbayahibe\b/]];
const place=/punta cana|bavaro|cap cana|saona|catalina|samana|levantado|santo domingo|saint domingue|bayahibe|macao|adventure park|dominican|republica dominicana|republique dominicaine|dominikanisch|repubblica dominicana/;
const noise=/hotel|resort|\binn\b|suites|all inclusive|todo incluido|tout (compris|inclus)|vuelo|\bflights?\b|\bvols?\b|\bflug|\bvolo\b|airbnb|airport|aeropuerto|aeroport|flughafen|\bvilla\b|real estate|\bjobs?\b|empleo/;
// Cadenas y nombres de hoteles; otras Catalinas y otros Santo Domingo.
const brands=/secrets?\b|dreams|royalton|\briu\b|majestic|hyatt|iberostar|melia|paradisus|barcelo|bahia principe|palladium|breathless|excellence|hard ?rock|moon palace|occidental|sunscape|lopesan|finest|live aqua|club med|zemi|impressive|\bw punta|ocean el faro|serenade|nickelodeon|\bzel\b|zoetry|sirenis|coco bongo|catalonia|wyndham|princess|marriott|whala|vista sol|viva v|\btrs\b|\bvik\b|alma de|eurostars|bakour|el beso|palma real|caribe deluxe|palace/;
const elsewhere=/lima|peru|mexico|cristobal|calzada|silos|tsachilas|\bprado\b|ecuador|chile|costa rica|california|avalon|long beach|express|flyer|conservancy|ferry|\bsanta catalina\b|savio/;
// Lo que un viajero busca para decidir una salida. Sin esto, «punta cana» o «santo domingo» a secas no dan tema.
const intent=/excursi|escursion|ausflug|passeio|\btours?\b|things to do|what to do|que hacer|que ver|que visitar|que faire|que voir|o que fazer|cosa (fare|vedere)|sehenswurdigkeiten|\bvisit|activit|actividad|snorkel|div(e|ing)\b|buceo|\bboats?\b|barco|catamaran|yacht|yate|party|beach|playa|plage|strand|praia|spiaggia|cenote|hoyo azul|buggy|\batv\b|\bquad\b|zip ?line|tirolesa|tyrolienne|sacred river|jungle river|polaris|horse|caballo|\bcheval\b|cavalo|cavallo|reiten|safari|jet ?ski|wave ?runner|moto (acuatica|de agua)|scooter des mers|moto d acqua|moto aquatica|adventure park|dolphin|delfin|whale|ballena|zona colonial|colonial zone|tres ojos|itinerar|one day|day trip|from punta cana|desde punta cana|best time|mejor epoca|\bsafe\b|seguro|weather|clima|with kids|con ninos|\bprices?\b|precio|\bcost\b|cuanto|how (far|long|much|to)|como llegar/;
export function classify(q:string){
 const s=plain(q);
 if(!s||q.length>90||/[0-9]{5}|@|https?:/i.test(q)||!place.test(s)||noise.test(s)||brands.test(s)||elsewhere.test(s))return null;
 // En Estados Unidos «Catalina Island» es la de California: se exige contexto dominicano.
 if(/catalina/.test(s)&&!/\b(isla|ile|isola|ilha|insel) catalina\b|dominican|republica|punta cana|bayahibe/.test(s))return null;
 const topic=topics.find(([,r])=>r.test(s))?.[0]||"punta-cana";
 return ["saona","samana","catalina","bayahibe"].includes(topic)||intent.test(s)?topic:null;
}
// Excursiones publicadas, sacadas solas de la web (scripts/seo/excursiones.json): una nueva se busca desde el lunes siguiente.
export type Excursion={page:string,frase:string};
export async function excursions(fetcher:typeof fetch=fetch):Promise<Excursion[]>{
 try{
  const r=await fetcher("https://raw.githubusercontent.com/yoel-berroa/Beditour./main/scripts/seo/excursiones.json",{signal:AbortSignal.timeout(5000)}),l=r.ok?await r.json():[];
  return (Array.isArray(l)?l:[]).filter((x:any)=>/^\/[a-z0-9-]{3,90}$/.test(x?.page)&&/^[a-z0-9 ]{4,90}$/.test(x?.frase)).slice(0,80);
 }catch{return []}
}
const common=/^(punta|cana|bavaro|bayahibe|santo|domingo|excursion|desde|privad[oa]|vip|de|la|el|en|a|noche)$/;
// Actividad nueva que aún no tiene tema propio: se reconoce por las palabras de su página.
const own=(q:string,list:Excursion[])=>{const w=plain(q).split(" ");if(!classify(q+" tour"))return null;return list.find(x=>{const k=x.frase.split(" ").filter(z=>!common.test(z));return k.length>0&&k.every(z=>w.includes(z))})?.page.slice(1,31)||null};
export async function collect(key:string,now=Date.now(),fetcher:typeof fetch=fetch,list:Excursion[]=[]){
 if(!key)return {missing:true,rows:[]};
 const day=(n:number)=>new Date(now-n*86400000).toISOString().slice(0,10);
 const jobs=markets.flatMap(([country,language,seeds])=>seeds.map(q=>({country,language,q}))),found=new Map<string,any>();
 const have=new Set([...es,...en].map(plain));for(const x of list)if(!have.has(plain(x.frase)))jobs.push({country:"es",language:"es-ES",q:x.frase});
 let ok=0,failed=0,code:string|null=null;const start=Date.now();
 const one=async({country,language,q}:any)=>{
  try{
   const r=await fetcher(base+new URLSearchParams({q,country,language,startDate:day(93),endDate:day(3),apikey:key}),{signal:AbortSignal.timeout(9000),redirect:"error"});
   const body=await r.json().catch(()=>null);
   if(!r.ok||!Array.isArray(body?.d)){failed++;code=/^\d{1,3}$/.test(String(body?.ErrorCode))?"bing_"+body.ErrorCode:"http_"+r.status;return}
   ok++;
   for(const x of body.d){
    const topic=typeof x?.Query==="string"?classify(x.Query)||own(x.Query,list):null,n=Number(x?.Impressions),broad=Number(x?.BroadImpressions);
    if(!topic||!Number.isFinite(n)||n<=0)continue;
    const query=x.Query.trim().toLowerCase(),id=country+"|"+query;
    if((found.get(id)?.impressions||0)<n)found.set(id,{query,country,lang:language.slice(0,2),topic,impressions:Math.round(n),broad:Number.isFinite(broad)?Math.round(broad):null});
   }
  }catch(e){failed++;code=(e as Error).name.slice(0,30)}
 };
 // De cinco en cinco y con tope de tiempo; con la clave rechazada no se insiste.
 while(jobs.length&&Date.now()-start<45000){await Promise.all(jobs.splice(0,5).map(one));if(!ok&&failed>=3)break}
 return {ok,failed,code,rows:[...found.values()].sort((a,b)=>b.impressions-a.impressions).slice(0,600)};
}
