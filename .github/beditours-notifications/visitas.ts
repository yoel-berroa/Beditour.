// Informe en vivo de Cloudflare Web Analytics (sin cookies). Solo lectura y solo agregados.
// Necesita el secreto CF_ANALYTICS_TOKEN con permiso «Account Analytics: Read».
const account="10b6ab118b213f0f54db53d9f1ef49df",siteTag="f8a3c9244d1849899cf4f86480bbc1bb";
export const periods={now:"Últimos 30 minutos",1:"Hoy",y:"Ayer",7:"Últimos 7 días",30:"Últimos 30 días"};
export class MissingToken extends Error{}

function ranges(period,now){
 const day=86400000;
 if(period==="now")return [[now-1800000,now]];
 // Medianoche de República Dominicana (UTC-4 todo el año).
 const today=Math.floor((now-14400000)/day)*day+14400000;
 if(period==="y")return [[today-day,today-1]];
 const from=today-(Number(period)-1)*day,out=[];
 // Tramos cortos para que Cloudflare no muestree y las cifras no salgan redondeadas.
 for(let a=from;a<now;a+=6*day)out.push([a,Math.min(a+6*day,now)-1]);
 return out;
}

// A veces Cloudflare contesta vacío sin dar error, aunque haya visitas: se vuelve a preguntar antes de darlo por bueno.
export async function read(token,period,now=Date.now(),pause=1500){
 let rows=[];
 for(let i=0;i<(period==="now"?1:3);i++){
  if(i)await new Promise(r=>setTimeout(r,pause*i));
  rows=await once(token,period,now);
  if(rows.some(x=>x.count))break;
 }
 return rows;
}
async function once(token,period,now){
 if(!token)throw new MissingToken();
 const iso=t=>new Date(t).toISOString();
 const parts=ranges(period,now).map(([a,b],i)=>`r${i}:rumPageloadEventsAdaptiveGroups(limit:5000,filter:{siteTag:"${siteTag}",datetime_geq:"${iso(a)}",datetime_leq:"${iso(b)}",bot:0,userAgentBrowser_neq:"ChromeHeadless",requestPath_neq:"/admin-reservas"}){count avg{sampleInterval} sum{visits} dimensions{refererHost requestPath countryName deviceType}}`);
 const r=await fetch("https://api.cloudflare.com/client/v4/graphql",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},
  body:JSON.stringify({query:`query{viewer{accounts(filter:{accountTag:"${account}"}){${parts.join(" ")}}}}`}),signal:AbortSignal.timeout(9000)});
 const body=await r.json().catch(()=>null);
 const found=body?.data?.viewer?.accounts?.[0];
 if(!r.ok||body?.errors?.length||!found)throw Error("cloudflare_"+r.status);
 return Object.values(found).flat();
}

function source(host){
 const h=String(host||"").toLowerCase();
 if(!h)return "Directo (escriben la dirección o sin referencia)";
 if(/^(www\.)?google\.[a-z.]{2,6}$/.test(h)||h==="com.google.android.googlequicksearchbox")return "Google (orgánico)";
 if(/(^|\.)bing\.com$/.test(h))return "Bing (orgánico)";
 if(/(^|\.)(duckduckgo\.com|ecosia\.org)$|^([a-z]+\.)?search\.yahoo\.com$/.test(h))return "Otros buscadores (orgánico)";
 if(/(^|\.)facebook\.com$/.test(h))return "Facebook";
 if(/(^|\.)instagram\.com$/.test(h))return "Instagram";
 if(/(^|\.)tiktok\.com$/.test(h))return "TikTok";
 if(/(^|\.)(whatsapp\.com|wa\.me|wl\.co)$/.test(h))return "WhatsApp";
 if(/(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com|copilot\.com|meta\.ai|grok\.com|grok\.x\.ai|deepseek\.com)$/.test(h))return "Inteligencia artificial (detalle abajo)";
 return "Otras webs";
}

const names={"":"Inicio",samana:"Samaná","isla-saona":"Isla Saona","isla-catalina":"Isla Catalina","santo-domingo":"Santo Domingo","saona-vip-4-playas":"Saona Vip 4 playas","delfines-funtastic-punta-cana":"Delfines · Funtastic","delfines-explorer-punta-cana":"Delfines · Explorer","delfines-royal-excellence-punta-cana":"Delfines · Royal Excellence","delfines-punta-cana":"Delfines",buggy:"Buggy","jet-ski-punta-cana":"Jet ski","buggy-vip-punta-cana":"Buggy VIP","polaris-punta-cana":"Polaris","zip-line-punta-cana":"Zip line","paseo-a-caballo-punta-cana":"Paseo a caballo","sacred-river-punta-cana":"Sacred River","polaris-de-noche-punta-cana":"Polaris de noche","sacred-river-de-noche-punta-cana":"Sacred River de noche","catamaran-privado-punta-cana":"Catamarán privado","bavaro-adventure-park-punta-cana":"Adventure Park","isla-saona-desde-santo-domingo":"Saona desde Santo Domingo","isla-saona-desde-bayahibe":"Saona desde Bayahíbe","isla-catalina-desde-bayahibe":"Catalina desde Bayahíbe","isla-catalina-desde-santo-domingo":"Catalina desde Santo Domingo","saona-vip-desde-bayahibe":"Saona VIP desde Bayahíbe","saona-vip-desde-santo-domingo":"Saona VIP desde Santo Domingo","santo-domingo-desde-bayahibe":"Santo Domingo desde Bayahíbe","samana-desde-bayahibe":"Samaná desde Bayahíbe","barco-privado":"Barco privado","lancha-privada":"Lancha privada",guias:"Guías",pago:"Pago","guia-preguntas-frecuentes":"Preguntas frecuentes"};
function page(path){
 const m=String(path||"/").split(/[?#]/)[0].match(/^\/(?:(en|fr|pt|it|de)(?:\/|$))?(.*?)(?:\.html)?\/?$/);
 const slug=m?.[2]==="index"?"":m?.[2]||"";
 return (names[slug]??slug.slice(0,60))+(m?.[1]?" ("+m[1].toUpperCase()+")":"");
}
function country(code){
 try{return new Intl.DisplayNames(["es"],{type:"region"}).of(code)||code}catch{return code||"Desconocido"}
}

export function report(rows,period,now=Date.now(),own=0){
 const n=v=>v.toLocaleString("es-DO");
 const total=(list,key)=>list.reduce((a,x)=>a+(key==="views"?x.count:x.sum.visits),0);
 const rank=(list,name,limit,key="visits")=>{
  const m=new Map();
  for(const x of list){const k=name(x.dimensions),v=key==="views"?x.count:x.sum.visits;if(v)m.set(k,(m.get(k)||0)+v)}
  return [...m].sort((a,b)=>b[1]-a[1]).slice(0,limit).map(([k,v])=>"• "+k+" · "+n(v));
 };
 const stamp=new Intl.DateTimeFormat("es-DO",{timeZone:"America/Santo_Domingo",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(now);
 const out=["📊 beditours.com · "+periods[period]+(period==="y"?" ("+new Intl.DateTimeFormat("es-DO",{timeZone:"America/Santo_Domingo",day:"2-digit",month:"2-digit"}).format(now-86400000)+", día completo)":""),"Consultado "+stamp+" (RD)"];
 const views=total(rows,"views");
 if(!views)return out.concat("",own>0?"⚠️ Cloudflare no está dando sus datos en este momento. Sí hubo visitas: abajo está el contador propio de la web. Pulsa Actualizar en unos minutos para ver países y páginas.":"Sin visitas registradas en este periodo.").join("\n");
 const organic=rows.filter(x=>source(x.dimensions.refererHost).includes("(orgánico)"));
 out.push("","👥 Visitas: "+n(total(rows))+" · Páginas vistas: "+n(views),"🔎 Visitas orgánicas (buscadores): "+n(total(organic)));
 const add=(title,lines)=>{if(lines.length)out.push("",title,...lines)};
 add("Origen",rank(rows,d=>source(d.refererHost),8));
 add("Países",rank(rows,d=>country(d.countryName),8));
 add("Páginas por donde entran",rank(rows,d=>page(d.requestPath),8));
 add("Páginas más vistas",rank(rows,d=>page(d.requestPath),8,"views"));
 add("Orgánicas · a qué páginas entran",rank(organic,d=>page(d.requestPath),6));
 add("Orgánicas · países",rank(organic,d=>country(d.countryName),5));
 add("Dispositivos",rank(rows,d=>({mobile:"Móvil",desktop:"Computadora",tablet:"Tableta"})[d.deviceType]||"Otro",3));
 if(rows.some(x=>x.avg?.sampleInterval>1.5))out.push("","Cifras aproximadas: Cloudflare está muestreando este periodo.");
 out.push("","Fuente: Cloudflare Web Analytics, con unos minutos de retraso. Las visitas tuyas y de pruebas también pueden contar.");
 return out.join("\n");
}
