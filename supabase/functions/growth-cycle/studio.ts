// Private editorial planner. Only reviewed copy enters the draft; external text is evidence, never instructions.
type Row=Record<string,any>;
const root="https://beditours.com";
const norm=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const visible=(s:string)=>s.replace(/<(script|style|svg|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ");
const origin=(s:string)=>{try{const u=new URL(s);return u.protocol==="https:"&&!u.username&&!u.password?u.hostname:""}catch{return ""}};
const day=86400000;
const topics=[
 ["delfines-punta-cana","delfines|dolphin explorer|funtastic","¿Cuándo se paga el nado con delfines en Punta Cana?","Solicita un turno según tu hotel. El pago en línea se habilita al confirmar el turno solicitado o cuando aceptas una alternativa. Los niños de menos de un metro participan gratis solo en Funtastic.","funtastic|explorer|excellent|recogida","guia-excursiones-punta-cana-en-familia","Cómo elegir el programa de delfines","Funtastic permite interactuar sin saber nadar. Explorer ofrece 50 minutos de nado y Excellent, 60 minutos con dos delfines.","Busca tu hotel para ver la hora de recogida. El turno queda pendiente hasta que se confirme."],
 ["isla-saona","saona(?! vip| 4 playas)","¿Qué cambia entre Saona clásica y Saona VIP?","Saona clásica combina navegación, playa y piscina natural. Elige la VIP si también quieres hacer snorkeling en Catuano y conocer Mano Juan.","piscina natural|almuerzo tipo buffet","saona-vip-4-playas","Cómo repartir el día","En la clásica, el paseo por el Caribe y el almuerzo buffet forman parte de la excursión. La ruta VIP añade varias paradas. Si te interesa una playa concreta, comprueba que figure en el recorrido que eliges.","Antes de elegir, compara los días de salida de las dos opciones para tu estancia."],
 ["saona-vip-4-playas","catuano|mano juan|saona vip|4 playas","¿Dónde se hace snorkeling en Saona VIP 4 playas?","El snorkeling se realiza en Catuano. El canal de Catuano es otra parada del recorrido, dedicada a observar los manglares.","snorkeling en catuano|mano juan|canal de catuano|playa el toro|playa abanico|canto de la playa|piscina natural","isla-saona","Dos paradas con el mismo nombre","Después del snorkeling viene Canto de la Playa. En Mano Juan se hace una pausa para almorzar y visitar el santuario de tortugas. El recorrido continúa por Playa El Toro y Playa Abanico antes de pasar por el canal.","La piscina natural queda para el tramo final, antes de desembarcar en Bayahíbe. Si buscas un recorrido con menos paradas, revisa también la excursión clásica."],
 ["isla-catalina","catalina|snorkel","¿Dónde se embarca para visitar Isla Catalina?","El embarque de la excursión a Catalina se realiza en La Romana. La recogida en el hotel y el punto donde se aborda el barco son lugares distintos.","la romana|snorkeling|almuerzo buffet","guia-recogida-punta-cana-bayahibe","Cómo organizar el traslado","Selecciona la zona de tu hotel al cotizar. Si sales desde Bayahíbe, revisa en el total el suplemento de taxi por grupo antes de comparar el precio con una salida desde Punta Cana.","La actividad de snorkeling se realiza antes de llegar a la playa de la isla. Lleva a mano lo que vayas a usar en el agua."],
 ["santo-domingo","santo domingo|tres ojos|zona colonial","¿En qué parte del City Tour se visita la Zona Colonial?","La visita a la Zona Colonial viene después de Los Tres Ojos y el Palacio Nacional. El almuerzo también se hace en la zona histórica.","tres ojos|palacio nacional|almuerzo en la zona colonial|malecon|faro a colon","guia-que-ver-en-santo-domingo","Qué queda para después del almuerzo","El recorrido continúa por el Malecón y el Faro a Colón antes del regreso. Si quieres dedicar más tiempo a un museo concreto, consulta qué visitas están previstas para tu fecha.","Para organizar el traslado, indica el hotel donde te alojas y confirma la recogida antes de salir."],
 ["samana","samana|limon|levantado|ballena","¿Qué se puede hacer en Samaná además de ver ballenas?","La visita combina la playa de Cayo Levantado y el entorno del Salto El Limón. El avistamiento de ballenas depende de la temporada y de las condiciones.","cayo levantado|salto el limon|recorrido a caballo|temporada","guia-samana-o-santo-domingo","Playa y cascada en un mismo viaje","La parte de El Limón contempla un recorrido a caballo. Si alguien de tu grupo tiene dudas sobre esta actividad, consulta las condiciones antes de elegir fecha.","Decide si la combinación de playa y cascada te interesa por sí misma. El avistamiento no está garantizado."],
 ["buggy","buggy|buggies|macao|cenote","¿En qué orden se visitan Macao y el cenote en buggy?","Primero se visita Playa Macao y después el cenote Taíno. La experiencia comienza y termina en el rancho.","playa macao|cenote taino|regreso al rancho|instrucciones de seguridad|por unidad","guia-excursiones-punta-cana-en-familia","Qué preparar antes de subir al buggy","En el rancho se explican el manejo y las indicaciones de seguridad. Como hay dos paradas para bañarse, conviene llevar ropa que puedas mojar y una muda para el regreso.","Al cotizar, elige vehículos y turno. El precio corresponde a cada vehículo, así que compara la opción doble y la familiar según tu grupo."],
 ["lancha-privada","lancha|speedboat","¿Cómo organizar la recogida para una lancha privada?","El transporte terrestre privado desde el hotel está incluido. El embarque se hace en Bayahíbe y la fecha queda sujeta a disponibilidad.","transporte terrestre privado incluido|embarque en bayahibe|40 |disponibilidad","barco-privado","Qué datos reunir del grupo","Ten a mano el nombre del hotel, la fecha deseada y el total de viajeros, incluidos los bebés. La capacidad a bordo debe confirmarse para todo el grupo.","Solicita disponibilidad antes de pagar. Una vez confirmada la unidad, el anticipo corresponde al 40 % de la tarifa del grupo."],
 ["barco-privado","barco privado|grupo grande","¿Cuándo se paga el anticipo de un barco privado?","Primero se solicita la fecha. Beditours confirma la disponibilidad del barco antes de cobrar el anticipo del 40 %.","40 |disponibilidad|transporte terrestre privado incluido|embarque en bayahibe","lancha-privada","Cómo leer la cotización","Selecciona el tramo que corresponde al tamaño del grupo. El importe cubre al grupo completo. Si cambia el número de personas, vuelve a cotizar antes de confirmar.","La salida en barco es desde Bayahíbe y la recogida terrestre privada está incluida. Para un grupo pequeño, compara también la distribución de la lancha."]
];
export function studio(c:Row,pages:Map<string,string>,issues:string[],gsc:Row|null,pressure:boolean){
 const previous=c.previous?.studio||{},today=Date.parse(c.date);
 const recent=(d:string,n:number)=>Date.parse(d)<=today&&today-Date.parse(d)<=n*day;
 const inputs:Row[]=(c.inputs||[]).filter((x:Row)=>recent(x.observed,30)&&origin(x.url));
 const locales=["es","en","fr","pt","it","de"];
 const local=(path:string,l:string)=>l==="es"?path:"/"+l+path;
 const valid=(p:string)=>pages.has(p)&&!issues.some(i=>i.startsWith(p+" · "))&&pages.get(p)!.includes('rel="canonical" href="'+root+p+'"');
 const guides=[...pages].filter(([p])=>p.startsWith("/guia-")).map(([p,h])=>({p,body:norm(visible(h))}));
 const indexText=norm(visible(pages.get("/guias")||""));
 const queue=topics.flatMap(([slug,pattern,title,answer,required,related,heading,body,closing])=>{
  const page="/"+slug,link="/"+related,h=pages.get(page)||"",copy=norm(visible(h)),patternRe=new RegExp(pattern);
  const image=h.match(/<img\b[^>]*?src="\/?(assets\/[a-zA-Z0-9_./-]+\.(?:webp|jpg|jpeg|png))"/i)?.[1];
  if(!image||image.includes("..")||!valid(page)||!valid(link)||(slug==="isla-saona"&&!norm(visible(pages.get(link)||"")).includes("snorkeling en catuano"))||!required.split("|").every(k=>copy.includes(k.trim()))||indexText.includes(norm(title))||guides.some(g=>g.body.includes(norm(title))))return [];
  const queries:Row[]=(gsc?.queries||[]).filter((q:Row)=>locales.some(l=>root+local(page,l)===q.keys?.[1])&&Number(q.impressions)>0);
  const best=queries.sort((a,b)=>b.impressions-a.impressions)[0];
  const match=inputs.filter(x=>patternRe.test(norm(x.topic||"")));
  const domains=[...new Set(match.filter(x=>["organic","offer"].includes(x.kind)).map(x=>origin(x.url)))].slice(0,3);
  const questions=match.filter(x=>x.kind==="question");
  const visits=c.metrics?.pages?.find((v:Row)=>v.page===page)?.visits;
  const strategic=slug==="isla-saona"||slug==="saona-vip-4-playas";
  const score=(strategic?4:0)+(best?Math.min(40,Math.round(Math.log2(1+best.impressions)*5)):0)+Math.min(20,questions.length*5)+domains.length*3+Math.min(15,Math.floor(Math.sqrt(visits||0)));
  const language=best?.keys[1].match(/^https:\/\/beditours\.com\/(en|fr|pt|it|de)\//)?.[1]||"es";
  const evidence=best?"Search Console":questions.length?"Pregunta documentada":domains.length?"Oferta o resultado observado":"Hipótesis del catálogo";
  const brief={page,title,score,language,evidence,strategic,query:best?.keys[0]||null,impressions:best?.impressions??null,visits:visits??null,domains};
  const source=match.find(x=>x.kind==="question")||match.find(x=>["organic","offer"].includes(x.kind));
  const draft={page,title,answer,heading,body,closing,image:"/"+image,link,reference:source?{host:origin(source.url),date:source.observed}:null,
   alternatives:locales.map(l=>local(page,l)),checks:["Respuesta directa","Dos enlaces canónicos","Foto del catálogo","Sin pregunta idéntica en guías"]};
  return [{brief,draft}];
 }).sort((a,b)=>b.brief.score-a.brief.score);
 const leads=inputs.filter(x=>x.kind==="question"&&x.topic&&x.topic.length<=110&&!/@|https?:|[0-9]{5}/i.test(x.topic))
  .filter(x=>!guides.some(g=>g.body.includes(norm(x.topic))))
  .filter((x,i,a)=>a.findIndex(y=>norm(y.topic)===norm(x.topic))===i)
  .map(x=>({question:x.topic,host:origin(x.url),date:x.observed,targets:queue.filter(r=>new RegExp(topics.find(t=>"/"+t[0]===r.brief.page)![1]).test(norm(x.topic))).map(r=>r.brief.page).slice(0,2)})).slice(0,5);
 const history:Row[]=(previous.history||[]).filter((x:Row)=>recent(x.date,29));
 const prior=history.find(x=>x.date===c.date);
 const selected=prior?queue.find(x=>x.brief.page===prior.page):queue.find(x=>!history.some(y=>y.page===x.brief.page));
 const reason=pressure?"Almacenamiento en observación":guides.length<5||guides.some(g=>!valid(g.p))?"Faltan guías válidas para comparar":!selected?"Sin temas nuevos validados. Consulta las preguntas pendientes y el archivo.":null;
 if(!reason&&selected&&!prior)history.unshift({date:c.date,page:selected.brief.page});
 return {date:c.date,leads,history,reason,queue:queue.map(x=>x.brief),draft:reason?null:selected?.draft,
  archive:pressure||guides.length<5||guides.some(g=>!valid(g.p))?[]:history.filter(x=>x.date!==c.date).slice(0,7).flatMap(item=>{const r=queue.find(x=>x.brief.page===item.page);return r?[{date:item.date,...r.draft}]:[]}),
  languages:locales.map(lang=>{const rows=(gsc?.queries||[]).filter((r:Row)=>(r.keys[1].slice(root.length).match(/^\/(en|fr|pt|it|de)\//)?.[1]||"es")===lang);
   return {lang,queries:rows.length||null,impressions:rows.length?rows.reduce((s:number,r:Row)=>s+r.impressions,0):null,clicks:rows.length?rows.reduce((s:number,r:Row)=>s+r.clicks,0):null}})};
}
