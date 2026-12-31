// Loaded only by the existing administrator page, using its in-memory session.
(()=>{
 const root=e('growth'),out=e('growth-body'),status=e('growth-info');
 const NA='Sin datos',fmt=v=>v==null?NA:Number(v).toLocaleString('es-DO',{maximumFractionDigits:2});
 const time=v=>v?new Date(v).toLocaleString('es-DO',{timeZone:'America/Santo_Domingo',dateStyle:'medium',timeStyle:'short'}):'Pendiente';
 const pct=(n,d)=>d?fmt(n*100/d)+' %':NA,usd=n=>n==null?NA:'US$'+fmt(n);
 const sources={chatgpt:'ChatGPT',perplexity:'Perplexity',claude:'Claude',gemini:'Gemini',copilot:'Copilot',metaai:'Meta AI',grok:'Grok',deepseek:'DeepSeek',direct:'Directo o desconocido',google:'Google',bing:'Bing',social:'Redes',paid:'Campaña etiquetada',other:'Otros',search:'Otros buscadores'};
 const label={open:'Pendiente',deferred:'Aplazada',resolved:'Resuelta',ok:'Completado',partial:'Con incidencias',queued:'En cola',running:'En curso',error:'Error'};
 const value=v=>v==null?'—':typeof v==='object'?JSON.stringify(v):String(v);
 const btn=(t,fn)=>{const b=mk('button','secondary',t);b.type='button';b.onclick=fn;return b};
 const text=(t,cls='small')=>mk('p',cls,t);
 function table(parent,heads,rows){
  if(!rows?.length){parent.append(text(NA));return}
  const box=mk('div','growth-scroll'),el=mk('table'),head=mk('thead'),tr=mk('tr'),body=mk('tbody');
  for(const h of heads)tr.append(mk('th','',h));head.append(tr);
  for(const row of rows){const r=mk('tr');for(const cell of row){const td=mk('td');if(cell instanceof Node)td.append(cell);else td.textContent=cell??NA;r.append(td)}body.append(r)}
  el.append(head,body);box.append(el);parent.append(box);
 }
 function block(name,open=false){
  const d=mk('details','growth-block');d.open=open;d.append(mk('summary','',name));out.append(d);return d;
 }
 function chart(parent,title,rows,key,tick,unit='',color='#077c70'){
  const box=mk('figure','bt-series'),cap=mk('figcaption','',title),bars=mk('div','bt-bars');
  const valid=(rows||[]).filter(x=>x[key]!=null&&Number.isFinite(Number(x[key])));
  box.append(cap);parent.append(box);
  if(!valid.length){box.append(text('Aún no hay observaciones.'));return}
  const max=Math.max(...valid.map(v=>Number(v[key])),1);
  const read=x=>tick(x)+' · '+fmt(x[key])+unit;
  const value=mk('output','',read(valid.at(-1)));
  for(const x of rows){
   const bar=mk('button');bar.type='button';bar.setAttribute('aria-label',x[key]==null?tick(x)+' · '+NA:read(x));
   bar.title=bar.getAttribute('aria-label');
   const stick=mk('span');
   stick.style.height=x[key]==null?'0':Math.max(2,Number(x[key])/max*100)+'%';
   stick.style.background=x[key]==null?'transparent':typeof color==='function'?color(x):color;
   bar.append(stick);
   bar.onfocus=bar.onpointerenter=bar.onclick=()=>{value.textContent=bar.title};
   bars.append(bar)
  }
  const axis=mk('div','bt-axis');
  axis.append(mk('span','',tick(rows[0])),mk('span','',rows.length>1?tick(rows.at(-1)):'Una lectura'));
  box.append(value,bars,axis)
 }
 function metrics(parent,list){
  const grid=mk('div','growth-grid');
  for(const [k,v] of list){const div=mk('div');div.append(mk('strong','',v),mk('span','',k));grid.append(div)}
  parent.append(grid)
 }
 function sections(d,l,on,g,m,summary,latest){
  const i=d.insights||{},r=i.reports||{},organic=i.organic||{},snapshot=r.cloudflare,external=l.external||{};
  const tag=mk('div','bt-tag','OPERACIÓN  /  HORA DOMINICANA');
  out.append(tag);
  const ops=i.ops||[],good=ops.filter(x=>x.state==='ok');
  metrics(out,[['Ciclos sin incidencias',ops.length?good.length+' / '+ops.length:NA],['Páginas auditadas',fmt(l.audit?.length)],['Guías verificadas',fmt(l.articleCount??l.audit?.filter(a=>a.page.startsWith('/guia-')&&a.canonical).length)],['Pendientes',fmt(d.counts?.open??0)]]);
  const daily=mk('div','bt-charts');
  const hour=x=>new Date(x.slot).toLocaleString('es-DO',{timeZone:'America/Santo_Domingo',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  chart(daily,'Duración de las ejecuciones',ops,'seconds',hour,' s',x=>x.state==='ok'?'#0c796b':'#b24c1c');
  chart(daily,'Consultas web por hora',ops,'calls',hour,'','#28618b');
  out.append(daily,text('Hasta 48 ciclos. Toca una barra para ver la lectura. Última copia interna del día · '+time(i.last_backup)));
  if(i.last_alert)out.append(text('Último error registrado · '+time(i.last_alert.at)+' · '+i.last_alert.error+' · '+(i.last_alert.step||''),'notice error'));
  if(l.pressure)out.append(text('Ahorro de recursos activo. Las consultas opcionales están suspendidas.','notice error'));
  const totals=(m.tours||[]).reduce((a,b)=>[a[0]+Number(b.requests),a[1]+Number(b.confirmed)],[0,0]);
  out.append(mk('div','bt-tag','TRÁFICO Y RESERVAS  /  ÚLTIMOS 30 DÍAS'));
  metrics(out,[['Solicitudes del negocio',fmt(totals[0])],['Confirmadas o completadas',fmt(totals[1])],
   ['Sesiones con permiso',fmt(summary.visits)],['Reservas con atribución',fmt(summary.bookings)]]);
  out.append(mk('h3','','Tráfico de buscadores sin etiqueta de pago'));
  metrics(out,[['Sesiones de búsqueda',fmt(organic.visits)],['Reservas de búsqueda',fmt(organic.bookings)],['Conversión de búsqueda',pct(organic.converted,organic.visits)],['Cobros de búsqueda',usd(organic.usd)]]);
  out.append(text('Atribución por primer referente observado de Google, Bing u otro buscador. Pueden faltar referentes o etiquetas de campaña. Las sesiones no cuentan personas únicas. Sin muestra se omiten tasas y cobros. Los pagos incluyen anticipos registrados.'));
  const t=mk('div','bt-charts'),day=x=>x.day.slice(5).split('-').reverse().join('/');
  chart(t,'Sesiones por día con medición',i.traffic,'sessions',day);
  chart(t,'Reservas atribuidas por día de visita',i.traffic,'booked',day,'','#28618b');
  out.append(t);
  const network=block('Fuentes externas y cobertura',true);
  if(r.sitemap)network.append(text('Google procesó el sitemap y descubrió '+fmt(r.sitemap.discovered)+' páginas. Lectura del '+time(r.sitemap.observed)+'. Indexación y descubrimiento son métricas distintas.'));
  const inspection=i.inspection,verdicts=Object.entries(inspection?.verdicts||{});
  if(verdicts.length){
    const count=k=>verdicts.filter(([,v])=>v===k).length,confirmed=count('PASS');
    const names={PASS:'Indexada',UNKNOWN:'Google no reconoce la URL',DISCOVERED:'Descubierta, sin indexar',CRAWLED:'Rastreada, sin indexar',FAIL:'Error de indexación',NEUTRAL:'Sin confirmación',PARTIAL:'Resultado parcial',VERDICT_UNSPECIFIED:'Sin veredicto'};
    network.append(mk('h3','','Indexación de las páginas inspeccionadas'));
    metrics(network,[['Indexadas',confirmed+' de '+verdicts.length],['Por confirmar',fmt(verdicts.length-confirmed)]]);
    network.append(text('Lectura del '+inspection.day+' · '+(inspection.origin==='api'?'API de Search Console':'Inspección individual en Search Console')+'. Si el mapa se procesó hace poco, el estado de cada página puede tardar en actualizarse.'));
    const detail=mk('details');detail.append(mk('summary','','Ver el diagnóstico de cada página'));
    table(detail,['Página','Resultado de Google'],verdicts.sort((a,b)=>Number(a[1]==='PASS')-Number(b[1]==='PASS')||a[0].localeCompare(b[0])).map(([url,v])=>{
     const anchor=mk('a','',url==='/'?'Portada':url.slice(1).replaceAll('-',' '));
     if(/^\/[a-z0-9-]*$/.test(url)){anchor.href=url;anchor.target='_blank';anchor.rel='noopener noreferrer'}
     return [anchor,names[v]||'Sin confirmación']
    }));
    network.append(detail);
    if(i.coverage?.length>1)chart(network,'URL con indexación confirmada por día de inspección',i.coverage,'indexed',day)
  }

  if(snapshot)network.append(text('Cloudflare · lectura del panel del '+time(snapshot.observed)+' para las 24 horas previas. Incluye tráfico técnico y automatizado. El recuento de visitas de red no identifica clientes.'));
  if(snapshot)metrics(network,[['Solicitudes aprox.',snapshot.requests_k!=null?fmt(snapshot.requests_k*1000):NA],['Transferencia',snapshot.mb!=null?fmt(snapshot.mb)+' MB':NA],['Visitas de red',fmt(snapshot.visits)],['Caché',snapshot.cache_pct!=null?fmt(snapshot.cache_pct)+' %':NA]]);
  const state={ok:'Lectura válida',missing:'Sin credenciales',error:'Falló la lectura',empty:'Sin resultados'};
  const cf=external.cf,ga=external.ga4,bing=external.bing;
  table(network,['Fuente','Estado de la API','Último dato disponible'],[
   ['Google Search Console',l.gscError?'Revisar sincronización':g?'Lectura disponible':'Pendiente de acceso API',g?'Hasta '+g.endDate:r.google?'Panel del '+time(r.google.observed):'Sin informe de rendimiento'],
   ['Cloudflare',state[cf?.status]||'Por comprobar',cf?.status==='ok'?cf.start.slice(0,10)+' UTC · '+fmt(cf.requests)+' peticiones · '+fmt(cf.bytes/1e6)+' MB':'Ver lectura fechada'],
   ['Google Analytics 4',state[ga?.status]||'Por comprobar',ga?.status==='ok'?ga.startDate+' a '+ga.endDate+' · '+fmt(ga.users)+' usuarios activos · '+fmt(ga.sessions)+' sesiones':NA],
   ['Bing Webmaster',state[bing?.status]||'Por comprobar',bing?.status==='ok'?bing.day+' · '+fmt(bing.impressions)+' impresiones · '+fmt(bing.clicks)+' clics':NA],
   ['Google Trends','Sin acceso API confirmado','Sin estimación de demanda']
  ]);
  if(r.google)network.append(text('Search Console · captura independiente. '+(r.google.period_end?'28 días hasta '+r.google.period_end+' · '+fmt(r.google.impressions)+' impresiones · '+fmt(r.google.clicks)+' clics · posición '+fmt(r.google.position_avg)+'. ':'')+'Páginas indexadas · '+fmt(r.google.indexed)));
  if(i.search_history?.length){const charts=mk('div','bt-charts');network.append(charts);
   chart(charts,'Impresiones · ventana de 28 días',i.search_history,'impressions',day);
   chart(charts,'Clics · ventana de 28 días',i.search_history,'clicks',day,'','#28618b')}
  const strategy=block('Mercado, competencia y decisiones editoriales');
  const intel=l.research||{},draft=l.editorial||{},trends=l.trends||[];
  table(strategy,['País de búsqueda','Impresiones','Clics'],g?.countries?.map(x=>[x.country,fmt(x.impressions),fmt(x.clicks)]));
  strategy.append(text('El mes corresponde a la fecha de excursión de reservas confirmadas o completadas. Un mes aislado no determina una temporada.'));
  table(strategy,['Mes','Excursión','Reservas'],i.seasons?.map(x=>[x.travel_month,x.excursion,x.confirmed]));
  strategy.append(text('Dominios observados en 30 días · orgánicos '+fmt(intel.organic)+' · patrocinados '+fmt(intel.sponsored)+' · sin clasificar '+fmt(intel.unknown)+'. No se estiman posiciones a partir de una oferta.'));
  table(strategy,['Operador','Modalidad','Fecha','Adulto','Recogida'],intel.offers?.map(x=>[x.host,x.topic,x.observed,usd(x.usd),x.pickup]));
  if(l.benchmark)strategy.append(text('Contraste automático de Canoa Tours · '+time(l.benchmark.checked)+' · '+(l.benchmark.status==='ok'?usd(l.benchmark.usd)+' por adulto, Cayo Levantado y El Limón. '+(l.benchmark.separate?'Traslado aparte.':'Traslado por confirmar.'):'Sin verificación vigente.')));
  strategy.append(text('Las tarifas externas caducan a los siete días. Las rutas y los traslados pueden ser diferentes.'));
  strategy.append(mk('h3','','Revisión editorial'),text('Última publicación registrada · '+time(i.last_publication)));
  if(draft.topic){
    strategy.append(mk('strong','',draft.topic),text(draft.reason),text('Última verificación de fuente · '+time(draft.checked)+' · Límite semanal hasta '+time(draft.next)));
    if(draft.draft)strategy.append(text('Borrador sin publicar · '+draft.draft))
  }
  if(l.feature){
    const f=l.feature,preview=mk('details');
    preview.append(mk('summary','','Borrador privado · '+f.title),text(f.intro));
    for(const item of f.sections){const a=mk('a','',item.head);a.href=item.link;a.rel='noopener';a.target='_blank';preview.append(a,text(item.body))}
    preview.append(text(f.closing),text('No publicado. Revisar contenido, intención y enlaces antes de publicar.'));
    strategy.append(preview)
  }
  strategy.append(mk('h3','','Aprendizaje por página'),text('Dos periodos completos de siete días con al menos 30 sesiones por periodo. El cambio de registro se expresa en puntos porcentuales.'));
  table(strategy,['Página','Antes','Ahora','Cambio','Registro','Decisión'],trends.map(x=>[x.page,x.was,x.now,fmt(x.change)+' %',fmt(x.forms)+' pp',x.advice]));
  const mapping=[['Mercado','SEO y LSEO',trends.length?'Comparación disponible':'Reuniendo historial'],
   ['Competencia','SEO y ORM',intel.offers?.length?intel.offers.length+' ofertas analizadas':'Sin comparación reciente'],
   ['SEO adaptativo','SEO, GEO y LSEO',l.issues?.length?'Revisar hallazgos':'Ver auditoría técnica'],
   ['Contenido','AEO y GEO',draft.reason||'Pendiente de evaluación'],['Conversión','CRO',l.decision||NA],
   ['Aprendizaje','Central y seis motores',summary.comparable?'Ventanas de 30 días completas':'Historial de 30 días parcial']];
  table(strategy,['Área','Responsable','Resultado'],mapping);
  if(d.config.experiment&&!d.config.stopped)strategy.append(btn('Detener prueba y volver al texto original',()=>{if(confirm('¿Detener la prueba en Guías?'))load({action:'stop_ab'})}))
 }
 function studioPanel(l){
  const st=l.studio,box=block('Plan editorial · Beditours AI '+(l.engineVersion||'3.0'),true);
  if(!st){box.append(text('Esperando el primer ciclo editorial.'));return}
  const route=p=>typeof p==='string'&&/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)?$/.test(p);
  const link=(p,name)=>{if(!route(p))return text('Enlace pendiente');const a=mk('a','',name);a.href=p;a.target='_blank';a.rel='noopener';return a};
  function show(parent,d){
   if(!route(d.page)||!route(d.link))return;
   parent.append(mk('h3','',d.title),mk('p','',d.answer));
   if(/^\/assets\/[a-zA-Z0-9_./-]+\.(webp|png|jpg|jpeg)$/.test(d.image)&&!d.image.includes('..')){
    const card=mk('canvas'),img=new Image();
    card.width=1200;card.height=630;card.style.cssText='width:100%;max-width:600px;height:auto;display:block;border-radius:12px';
    card.setAttribute('role','img');card.setAttribute('aria-label',d.title);
    const save=btn('Descargar portada PNG',()=>{const a=mk('a');a.href=card.toDataURL('image/png');a.download=d.page.slice(1)+'-beditours.png';a.click()});
    save.disabled=true;card.hidden=true;
    img.onload=()=>{
     const g=card.getContext('2d');if(!g)return;
     const scale=Math.max(1200/img.width,630/img.height),w=img.width*scale,h=img.height*scale;
     g.drawImage(img,(1200-w)/2,(630-h)/2,w,h);
     const shade=g.createLinearGradient(0,130,0,630);shade.addColorStop(0,'rgba(0,28,39,0)');shade.addColorStop(1,'rgba(0,28,39,.97)');g.fillStyle=shade;g.fillRect(0,0,1200,630);
     g.fillStyle='#fff';g.font='bold 54px system-ui';
     const lines=[''];for(const word of d.title.split(' ')){const candidate=(lines.at(-1)+' '+word).trim();if(g.measureText(candidate).width>1070)lines.push(word);else lines[lines.length-1]=candidate}
     lines.forEach((v,i)=>g.fillText(v,58,519-67*(lines.length-1-i)));g.font='600 28px system-ui';g.fillStyle='#a7f0df';g.fillText('BEDITOURS.COM',60,584);
     card.hidden=false;save.disabled=false;
    };
    img.onerror=()=>{card.remove();save.replaceWith(text('Foto no disponible. Revisa la ficha antes de usar la portada.'))};
    parent.append(card,save);img.src=d.image;
   }
   parent.append(mk('h3','',d.heading),mk('p','',d.body),mk('p','',d.closing),link(d.page,'Consultar la excursión'),document.createTextNode(' · '),link(d.link,'Consultar la segunda fuente'));
   parent.append(text('Revisión automática · '+d.checks.join(' · ')));
   if(d.reference)parent.append(text('Señal de investigación · '+d.reference.host+' · '+d.reference.date));
   const langs=mk('p','small','Ver ficha por idioma ');
   d.alternatives.forEach((path,i)=>langs.append(link(path,['ES','EN','FR','PT','IT','DE'][i]),document.createTextNode(' ')));parent.append(langs);
   const download=btn('Descargar borrador',()=>{
    const content=[d.title,d.answer,d.heading,d.body,d.closing,location.origin+d.page,location.origin+d.link].join('\n\n');
    const a=mk('a');a.download=d.page.slice(1)+'.txt';a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
   });parent.append(download)
  }
  box.append(text('Borrador privado · '+st.date+' · Publicación de nuevas guías autorizada tras validar fuentes, enlaces e idiomas.'));
  if(st.draft)show(box,st.draft);else box.append(text(st.reason));
  for(const d of st.archive||[]){const older=mk('details');older.append(mk('summary','',d.date+' · '+d.title));older.addEventListener('toggle',()=>{if(older.open&&older.children.length===1)show(older,d)});box.append(older)}
  box.append(mk('h3','','Oportunidades por excursión'),text('La prioridad combina impresiones, preguntas documentadas, dominios observados y visitas con consentimiento, sin una preferencia fija por excursión. Los puntos no representan búsquedas mensuales.'));
  table(box,['Tema','Prioridad','Origen','Consulta','Impresiones','Visitas','Dominios'],st.queue.map(r=>[link(r.page,r.title),fmt(r.score),r.evidence,r.query||NA,fmt(r.impressions),fmt(r.visits),r.domains.join(', ')||NA]));
  box.append(mk('h3','','Preguntas pendientes de contrastar'));
  table(box,['Pregunta','Fuente','Fecha','Fichas relacionadas'],st.leads.map(r=>[r.question,r.host,r.date,r.targets.join(', ')||NA]));
  box.append(mk('h3','','Consultas por idioma de la página'),text('Muestra de Search Console limitada a las consultas disponibles. Una referencia de IA no acredita una recomendación.'));
  table(box,['Idioma','Consultas','Impresiones','Clics'],st.languages.map(r=>[r.lang.toUpperCase(),fmt(r.queries),fmt(r.impressions),fmt(r.clicks)]));
 }
 function growth4Panel(l){
  const a=l.optimization,box=block('SEO comercial · Beditours AI 4.0',true);
  if(!a){box.append(text('Esperando el primer ciclo de optimización comercial.'));return}
  const state={missing:'Sin acceso API',stale:'Lectura anterior; no se usa para sugerir cambios',available:'Lectura del día'};
  const status={indexed:'Indexada por Google',unconfirmed:'Por confirmar',not_checked:'Sin lectura API del día'};
  const tech={issue:'Revisar hallazgo',canonical_ok:'Canónica comprobada',not_checked:'Sin sondeo en este ciclo'};
  box.append(text(a.priorityReason+' · '+time(a.checked)),text('Search Console: '+(state[a.search?.state]||NA)+' · Ventana hasta '+(a.search?.periodEnd||NA)+'. Consultas del catálogo: '+(a.search?.priorityQueryState==='ok'?'lectura válida':a.search?.priorityQueryState==='error'?'falló la lectura':NA)+'. '+a.next));
  metrics(box,[['Sesiones medidas (30 días)',fmt(a.sales?.visits)],['Sesiones con reserva confirmada',fmt(a.sales?.converted)],['Conversión medida',a.sales?.rate==null?NA:fmt(a.sales.rate)+' %'],['Reservas confirmadas atribuidas',fmt(a.sales?.bookings)]]);
  box.append(text(a.sales?.source||'La falta de muestra no equivale a falta de visitantes.'));
  const link=p=>{if(typeof p!=='string'||!/^\/(?:[a-z]{2}\/)?[a-z0-9-]+$/.test(p))return NA;const e=mk('a','',p);e.href=p;e.rel='noopener noreferrer';e.target='_blank';return e};
  table(box,['Ficha de excursión','Índice de Google','Prueba técnica','Próxima acción'],a.checks?.map(x=>[link(x.page),(status[x.status]||NA)+(x.checked?' · '+x.checked:''),tech[x.technical]||NA,x.next]));
  box.append(mk('h3','','Oportunidades con evidencia'),text('No se estima volumen de búsqueda: se emplean impresiones reales de la muestra disponible. No se editan fichas automáticamente.'));
  table(box,['Consulta','Página','Impresiones','Clics','CTR','Posición','Acción'],a.wins?.map(x=>[x.query,link(x.page),fmt(x.impressions),fmt(x.clicks),x.ctr==null?NA:fmt(x.ctr)+' %',fmt(x.position),x.action]));
  box.append(mk('h3','','Embudo por ficha'),text('No sumar sesiones entre fichas: una persona puede consultar varias. El registro no equivale a reserva confirmada; muestra mínima de 100 sesiones de página para sugerir un cambio.'));
  table(box,['Ficha','Sesiones','Inicios','Intentos','Registros','Punto a revisar'],a.funnels?.map(x=>[link(x.page),fmt(x.visits),fmt(x.starts),fmt(x.submits),fmt(x.forms),x.adequate?(x.bottleneck||'Sin señal suficiente de abandono'):'Muestra insuficiente']));
  box.append(mk('h3','','Rendimiento por dispositivo'),text('Percentiles observados con consentimiento, no métricas oficiales de CrUX. Se señala un problema solo con al menos 30 muestras.'));
  table(box,['Dispositivo','Métrica','Lectura','Muestras','Referencia'],a.vitals?.flatMap(x=>x.values.map(v=>[x.device,v.name,fmt(v.value),fmt(v.samples),fmt(v.threshold)])));
 }
 function render(d){
  const openSections=Array.from(out.querySelectorAll('details.growth-block')).map(s=>s.open);

  out.replaceChildren();
  const last=d.runs[0]||{},l=d.latest||{},m=d.metrics,summary=m.windows.find(x=>x.n===30),daily=l.daily||{},items=d.tasks||[],q=d.counts||{},evidence=d.evidence||[],g=l.gsc;
  const on=d.config.enabled,ai=(m.sources||[]).filter(s=>['chatgpt','perplexity','claude','gemini','copilot','metaai','grok','deepseek'].includes(s.channel)).reduce((n,r)=>n+r.visits,0);
  const due=new Date(d.insights?.measured_at||Date.now());due.setUTCMinutes(60,0,0);
  const completed=(d.runs||[]).find(r=>['ok','partial'].includes(r.state));
  const latest=completed?.finished;
  const stale=on&&(!latest||Date.parse(d.insights?.measured_at||new Date().toISOString())-Date.parse(latest)>75*60000);
  const state=!on?'En pausa':d.scheduler?.active===false?'Cron inactivo':stale?'Falta un ciclo reciente':label[last.state]||'Esperando ejecución';
  out.append(text(state+' · Último intento '+time(last.started)+' · Próximo ciclo '+(on&&d.scheduler?.active!==false?time(due):'en pausa')+' · Hora dominicana',last.error||stale||d.scheduler?.active===false?'notice error':'notice'));
  if(last.error)out.append(text(last.error,'notice error'));
  if(stale||last.error||d.scheduler?.active===false){
    const alert=mk('div','notice error',stale?'Alerta · Verifica el último ciclo y Cron.':'Alerta · Revisa el historial de ejecución.');
    alert.setAttribute('role','alert');out.append(alert)
  }
  growth4Panel(l);
  studioPanel(l);
  sections(d,l,on,g,m,summary,latest);
  out.append(text('Inicio de la medición · '+time(m.started)+' · Conversión medida de todas las fuentes · '+pct(summary.converted,summary.visits)+' · Sesiones desde IA · '+(summary.visits?fmt(ai):NA)));
  const engine=block('Estado de los seis motores',true);
  const nextDay=new Date(due);nextDay.setUTCHours(4,0,0,0);if(nextDay.getTime()<=Date.now())nextDay.setUTCDate(nextDay.getUTCDate()+1);
  const entries=[
   ['SEO',l.issues?.length?'Revisar incidencias':g?'Seguimiento conectado':'Auditoría sin acceso API de Google',fmt(l.locs)+' URL en mapa · '+fmt(l.links)+' enlaces',latest],
   ['AEO','Preguntas y respuestas',fmt(daily.questions)+' preguntas en el sitio · '+fmt(daily.unanswered)+' por contrastar',daily.at],
   ['GEO','Entidad y referencias','Citas externas verificadas · '+(daily.citations||NA),daily.at],
   ['LSEO','Cobertura local sin perfil conectado',fmt(daily.covered)+' zonas mencionadas',daily.at],
   ['CRO',l.decision||'Esperando datos','Inicio de prueba con 400 sesiones en Guías en 30 días',latest],
   ['ORM',daily.reviews?'Reseñas registradas':'Sin reseñas verificadas','Menciones · '+(daily.mentions||NA)+' · Reseñas · '+(daily.reviews||NA),daily.at]];
  table(engine,['Motor','Estado y alcance','Señal','Última revisión','Próxima prevista'],entries.map(([n,s,v,t])=>[n,!on?'Pausado':stale?'Sin ciclo reciente':!t?'Pendiente':s,v,time(t),on?time(['SEO','CRO'].includes(n)?due:nextDay):'—']));
  engine.append(text('Revisión semanal '+time(l.weekly)+' · Auditoría mensual '+time(l.monthly)+'. La comprobación de páginas no demuestra indexación.'));
  const work=block('Prioridades · '+(q.open||0)+' pendientes · '+(q.resolved||0)+' resueltas · '+(q.deferred||0)+' aplazadas');
  work.append(text('Las prioridades son estimaciones de 1 a 100. Se ponderan impacto, intención, evidencia, conversión, competencia, esfuerzo y riesgo. Marcar una tarea como resuelta solo actualiza su seguimiento.'));
  table(work,['Motor','Prioridad','Tarea y evidencia','Estado','Gestión'],items.map(t=>{
    const actions=mk('div','growth-buttons');
    for(const a of t.state==='open'?['resolved','deferred']:['open'])actions.append(btn(a==='resolved'?'Resolver':a==='deferred'?'Aplazar':'Reabrir',()=>load({action:a,code:t.code})));
    return [t.engine,fmt(t.priority),t.label+' · '+t.why+' · Confianza '+t.confidence,label[t.state],actions]
  }));
  const search=block('Visibilidad, consultas y rastreo');
  search.append(text(g?'Search Console del '+g.startDate+' al '+g.endDate+(l.gscError?' · No se pudo actualizar la última lectura':''):'API de Search Console pendiente de autorización. Las palabras propuestas proceden del contenido de la web.'));
  const record=d.insights?.inspection,lastVerdicts=Object.values(record?.verdicts||{});
  const fallback=lastVerdicts.length?lastVerdicts.filter(v=>v==='PASS').length+' de '+lastVerdicts.length+' · '+record.day:NA;
  table(search,['Indexación confirmada','Impresiones','Clics','CTR','Posición media'],[[g?.index?.length?g.index.filter(x=>x.verdict==='PASS').length+' de '+g.index.length:fallback,fmt(g?.totals?.impressions),fmt(g?.totals?.clicks),pct(g?.totals?.clicks,g?.totals?.impressions),fmt(g?.totals?.position)]]);
  if(g?.index?.length)table(search,['URL inspeccionada','Veredicto de Google'],g.index.map(x=>[x.page,x.verdict]));
  search.append(mk('h3','','Consultas posicionadas'));
  table(search,['Consulta','Página','Impresiones','Clics','Posición'],g?.queries?.map(x=>[...x.keys,fmt(x.impressions),fmt(x.clicks),fmt(x.position)]));
  search.append(mk('h3','','Hipótesis de búsqueda sin volumen ni posición atribuidos'));
  table(search,['Frase propuesta','Intención','Página'],l.keywords?.map(x=>[x.phrase,x.intent,x.page]));
  search.append(text('Recursos revisados en la rotación · '+fmt(l.assets)+' de '+fmt(l.assetPool)+'. Imágenes sin dimensiones · '+fmt(l.unsized)+'. Bloques JSON-LD leídos · '+fmt(l.schemas)+'.'));
  for(const issue of l.issues||[])search.append(text(issue,'notice error'));
  const sales=block('Embudo, excursiones y fuentes · 30 días');
  sales.append(text('Todas las solicitudes y reservas del negocio, incluidas las anteriores al inicio de la medición. Solo se atribuyen las vinculadas a una sesión medida.'));
  table(sales,['Excursión','Registradas','Confirmadas o completadas','Atribuidas','Cobro atribuido'],m.tours?.map(x=>[x.excursion,x.requests,x.confirmed,x.attributed,usd(x.received)]));
  sales.append(text('Embudo por página. Una sesión se cuenta una vez por etapa alcanzada. Un registro de embarcación puede quedar pendiente.'));
  table(sales,['Página','Sesiones','Inicios','Intentos','Registros','Sin terminar tras iniciar','WhatsApp'],m.pages?.map(x=>[x.page,x.visits,x.starts,x.submits,x.forms,x.starts-x.forms,x.contacts]));
  table(sales,['Fuente inicial','Sesiones','Confirmadas','Cobros'],m.sources?.map(x=>[sources[x.channel]||x.channel,x.visits,x.bookings,usd(x.received)]));
  sales.append(text('El referente puede faltar o perderse durante la navegación. Una referencia de IA no demuestra una cita. Idioma según navegador.'));
  table(sales,['Idioma','Sesiones','Reservas'],m.languages?.map(x=>[x.lang,x.visits,x.bookings]));
  const data=block('Rendimiento móvil, pruebas y aprendizaje');
  data.append(text('Percentil 75 de la muestra propia. LCP y CLS son lecturas del navegador. La peor interacción observada aproxima INP. Estas métricas no sustituyen el informe de Google.'));
  table(data,['Dispositivo','LCP ms (n)','CLS (n)','Interacción ms (n)'],m.vitals?.map(x=>[x.mobile?'Móvil':'Escritorio',...[['lcp','nlcp'],['cls','ncls'],['inp','ninp']].map(([k,n])=>fmt(x[k])+' ('+x[n]+')')]));
  data.append(text(l.decision||'Sin prueba en curso'));
  table(data,['Variante','Sesiones','Clics en catálogo'],m.ab?.map(x=>[x.arm,x.sample,x.clicks]));
  data.append(text('Cada ventana se compara con el periodo previo de igual duración cuando ambos están completos. Los cambios observados no demuestran causalidad.'));
  table(data,['Días','Sesiones','Registros','Confirmadas','Conversión','Sesiones previas','Confirmadas previas'],m.windows.map(w=>[w.n,w.visits,w.forms,w.bookings,pct(w.converted,w.visits),w.comparable?w.prior:'Historial parcial',w.comparable?w.previous_bookings:'—']));
  const proof=block('Destinos, competidores y reputación');
  table(proof,['Destino','Páginas que lo mencionan'],Object.entries(l.coverage||{}));
  proof.append(text('Competidores observados · '+fmt(daily.competitors)+' · Reseñas de competidores · '+(daily.competitorReviews||NA)+' · Competidores citados por IA · '+(daily.aiCompetitors||NA)));
  const kinds={official:'Fuente oficial',sponsored:'Anuncio identificado',unclassified:'Sin clasificar',offer:'Oferta pública',organic:'Resultado orgánico',question:'Pregunta',directory:'Directorio',review:'Reseña',competitor_review:'Reseña externa',ai_citation:'Cita en IA',ai_competitor:'Competidor en IA',mention:'Mención',collaboration:'Colaboración'};
  table(proof,['Fecha','Tipo','Fuente','Observación'],evidence.map(x=>{const a=mk('a','',x.topic);a.href=x.url;a.target='_blank';a.rel='noopener noreferrer';return [x.observed,kinds[x.kind],a,x.note]}));
  const log=block('Ejecuciones, errores e historial');
  table(log,['Inicio','Fin','Estado','Intentos','Consultas web','Error'],d.runs.map(r=>[time(r.started),time(r.finished),label[r.state],r.attempt,r.calls,r.error||'—']));
  for(const r of d.history||[]){
    const item=mk('details');item.append(mk('summary','',time(r.at)+' · '+r.engine+' · '+r.action));
    for(const [k,v] of [['Antes',r.before_state],['Después',r.after_state],['Hipótesis',r.hypothesis],['Resultado',r.outcome],['Impacto',r.impact],['Confianza',r.confidence],['Error',r.error],['Siguiente paso',r.next_step]])if(v!=null)item.append(text(k+' · '+value(v)));
    log.append(item)
  }
  const usage=block('Recursos y control del ciclo');
  usage.append(text('Cron · '+(d.scheduler?.active?'Activo':d.scheduler?'Inactivo':'Sin verificar')+' · Rotación de recursos cada '+fmt(l.interval||1)+' h · Versión '+(l.engineVersion||l.release||'inicial')));
  table(usage,['Recurso','Consumo observado'],[['Base de datos del proyecto',fmt(d.usage.bytes/1e6)+' MB de 500 MB'],['Señales de hoy',fmt(d.usage.signals)+' de 3.500'],['Ciclos de los últimos 30 días',fmt(d.usage.hourly)],['Envíos al coordinador en 30 días',fmt(d.usage.dispatch)],['Consultas externas del motor en 30 días',fmt(d.usage.fetches)],['Presupuesto adicional','US$0'],['Facturación consolidada','Sin conexión de facturación']]);
  usage.append(btn(on?'Pausar motor y medición':'Reactivar motor y medición',()=>{if(confirm(on?'¿Pausar los ciclos y la recepción de métricas? Las reservas seguirán funcionando.':'¿Reactivar la medición y el ciclo horario?'))load({action:on?'pause':'resume'})}));
  out.querySelectorAll('details.growth-block').forEach((section,index)=>{if(index<openSections.length)section.open=openSections[index]});
  usage.append(text('La investigación editorial programada en ChatGPT se administra por separado.'));
 }
 let busy=false;
 setInterval(()=>{if(session&&root.open&&!document.hidden&&!busy&&!out.contains(document.activeElement)&&!out.querySelector('details details[open]'))load()},120000);
 async function load(cmd={action:'read'}){
  if(!session||busy)return;
  busy=true;const token=session;
  status.textContent='Consultando Supabase…';
  try{
   const d=await api('/rest/v1/rpc/beditour_growth',{token,method:'POST',body:{cmd}});
   if(token!==session)return;
   render({...d,runs:d.runs||[]});status.textContent='Actualizado '+time(Date.now());
  }catch(err){if(token===session){if(err.status===401)showLogin('Sesión vencida.');else status.textContent='No se pudo actualizar el panel. Reintenta en unos segundos.'}}
  finally{busy=false}
 }
 root.ontoggle=()=>{if(root.open)load()};
 e('growth-refresh').onclick=()=>load();
 window.openGrowth=()=>{if(['#crecimiento','#growth'].includes(location.hash)){root.open=true;root.scrollIntoView()}};
 window.clearGrowth=()=>{out.replaceChildren();root.open=false;status.textContent=''};
 addEventListener('hashchange',()=>{if(session)window.openGrowth()});
})();
