// Competencia: quién sale en las búsquedas de los turistas, qué huecos hay y qué se mejoró. Texto para el titular; sin red ni datos de clientes.
const kinds:Record<string,string>={plataforma:"plataforma de reservas",agencia:"agencia",hotel:"hotel",blog:"blog o guía",parque:"parque",otro:"otra web"};
const levels:Record<string,string>={alta:"🔴",media:"🟡",baja:"⚪"};
const verdicts:Record<string,string>={funciono:"📈 Funcionó",igual:"➖ Sin cambio",empeoro:"📉 Empeoró","sin-datos":"❔ Sin datos suficientes"};
const phases:Record<string,string>={1:"Huecos: búsquedas concretas",2:"Subiendo: huecos y alguna búsqueda grande",3:"De frente: también las búsquedas grandes"};
const clean=(s:unknown,n=300)=>String(s??"").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g," ").trim().slice(0,n);
const list=(x:any)=>Array.isArray(x)?x:[];
const day=(s:unknown)=>clean(s,10).split("-").reverse().join("/");
export function rivalReport(d:any){
 if(!d?.day)return "🔎 Competencia\n\nTodavía no hay ningún análisis guardado. Se hace solo cada martes por la tarde.";
 const out=["🔎 Competencia · "+day(d.day),""];
 if(d.summary)out.push(clean(d.summary,900),"");
 const ph=d.phase;
 if(phases[ph?.phase])out.push("🧭 Etapa "+ph.phase+" de 3 · "+phases[ph.phase],...(ph.need_clicks?["   Para la siguiente: "+Number(ph.first_page)+" de "+ph.need_first_page+" frases en la primera página de Google y "+Number(ph.clicks)+" de "+ph.need_clicks+" clics en 28 días."]:[]),"");
 const n=Number(d.queries)||0,own=Number(d.own)||0;
 out.push("Búsquedas revisadas: "+n+" · Beditours aparece en "+own);
 const top=list(d.rivals).slice(0,6);
 if(top.length)out.push("","Quién sale más",...top.map((x:any)=>"• "+clean(x.domain,60)+" ("+(kinds[x.kind]||kinds.otro)+") — en "+x.queries+" de "+n));
 const fresh=list(d.fresh).slice(0,5);
 if(fresh.length)out.push("","Nuevos desde el análisis anterior: "+fresh.map((x:any)=>clean(x,60)).join(", "));
 const gaps=list(d.gaps).slice(0,6);
 if(gaps.length)out.push("","Dónde nos metemos",...gaps.map((x:any)=>(levels[x.level]||"•")+" «"+clean(x.query,90)+"»: "+clean(x.action,220)));
 const done=list(d.done).slice(0,5);
 if(done.length)out.push("","Ya hecho",...done.map((x:any)=>"✅ "+clean(x.action,160)+(x.page?"\n   https://beditours.com"+clean(x.page,120):"")));
 const learned=list(d.learned).slice(0,4),waiting=Number(d.waiting)||0;
 if(learned.length||waiting)out.push("","Lo que vamos aprendiendo",...learned.map((x:any)=>(verdicts[x.verdict]||"•")+": "+clean(x.lesson||x.action,220)),...(waiting?["⏳ "+waiting+(waiting===1?" cambio en prueba":" cambios en prueba")+": se miden solos a los 31 días o más."]:[]));
 const offer=list(d.offers).slice(0,3);
 if(offer.length)out.push("","Ideas que decides tú",...offer.map((x:any)=>"💡 "+clean(x.action,220)));
 out.push("","El orden sale de un buscador web general, no es la posición exacta en Google. Se repite cada martes.");
 return out.join("\n").slice(0,3900);
}
