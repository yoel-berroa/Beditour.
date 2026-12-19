// Loaded only by the existing administrator page, using its in-memory session.
(()=>{
 const root=e('growth'),out=e('growth-body'),status=e('growth-info');
 const NA='Sin datos',fmt=v=>v==null?NA:Number(v).toLocaleString('es-DO',{maximumFractionDigits:2});
 const time=v=>v?new Date(v).toLocaleString('es-DO',{timeZone:'America/Santo_Domingo',dateStyle:'medium',timeStyle:'short'}):'Pendiente';
 const pct=(n,d)=>d?fmt(n*100/d)+' %':NA,usd=n=>n==null?NA:'US$'+fmt(n);
 const sources={chatgpt:'ChatGPT',perplexity:'Perplexity',claude:'Claude',gemini:'Gemini',copilot:'Copilot',direct:'Directo o desconocido',google:'Google',bing:'Bing',social:'Redes',paid:'Campaña etiquetada',other:'Otros',search:'Otros buscadores'};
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
 function render(d){
  out.replaceChildren();
  const last=d.runs[0]||{},l=d.latest||{},m=d.metrics,summary=m.windows.find(x=>x.n===30),daily=l.daily||{},items=d.tasks||[],q=d.counts||{},evidence=d.evidence||[],g=l.gsc;
  const on=d.config.enabled,ai=(m.sources||[]).filter(s=>['chatgpt','perplexity','claude','gemini','copilot'].includes(s.channel)).reduce((n,r)=>n+r.visits,0);
  const due=new Date();due.setUTCMinutes(60,0,0);
  const completed=(d.runs||[]).find(r=>['ok','partial'].includes(r.state));
  const latest=completed?.finished;
  const stale=on&&(!latest||Date.now()-Date.parse(latest)>75*60000);
  const state=!on?'En pausa':stale?'Falta un ciclo reciente':label[last.state]||'Esperando ejecución';
  out.append(text(state+' · Último intento '+time(last.started)+' · Próximo ciclo '+(on?time(due):'en pausa')+' · Hora dominicana',last.error||stale?'notice error':'notice'));
  if(last.error)out.append(text(last.error,'notice error'));
  const grid=mk('div','growth-grid');
  for(const [k,v] of [['Sesiones medidas',fmt(summary.visits)],['Reservas atribuidas',fmt(summary.bookings)],['Conversión medida',pct(summary.converted,summary.visits)],['Cobros atribuidos',summary.bookings?usd(summary.received):NA],['Sesiones desde IA',summary.visits?fmt(ai):NA],['Páginas auditadas',l.audit?.length??NA]]){
    const div=mk('div');div.append(mk('strong','',v),mk('span','',k));grid.append(div)
  }
  out.append(grid,text('Últimos 30 días desde el inicio de medición el '+time(m.started)+'. Solo sesiones con permiso. Usuarios únicos no disponibles. Los cobros incluyen anticipos registrados y pagos completos, sin estimar saldos futuros.'));
  const engine=block('Estado de los seis motores',true);
  const nextDay=new Date(due);nextDay.setUTCHours(4,0,0,0);if(nextDay.getTime()<=Date.now())nextDay.setUTCDate(nextDay.getUTCDate()+1);
  const entries=[
   ['SEO',l.issues?.length?'Revisar incidencias':g?'Seguimiento conectado':'Auditoría sin Search Console',fmt(l.locs)+' URL en mapa · '+fmt(l.links)+' enlaces',latest],
   ['AEO','Preguntas y respuestas',fmt(daily.questions)+' preguntas en el sitio · '+fmt(daily.unanswered)+' por contrastar',daily.at],
   ['GEO','Entidad y referencias','Citas externas verificadas · '+(daily.citations||NA),daily.at],
   ['LSEO','Cobertura local sin perfil conectado',fmt(daily.covered)+' zonas mencionadas',daily.at],
   ['CRO',l.decision||'Esperando datos','Inicio de prueba con 400 sesiones en Guías en 30 días',latest],
   ['ORM','Evidencia disponible','Menciones · '+(daily.mentions||NA)+' · Reseñas · '+(daily.reviews||NA),daily.at]];
  table(engine,['Motor','Estado y alcance','Señal','Última revisión','Próxima prevista'],entries.map(([n,s,v,t])=>[n,!on?'Pausado':!t?'Pendiente':s,v,time(t),on?time(['SEO','CRO'].includes(n)?due:nextDay):'—']));
  engine.append(text('Revisión semanal '+time(l.weekly)+' · Auditoría mensual '+time(l.monthly)+'. La comprobación de páginas no demuestra indexación.'));
  const work=block('Prioridades · '+(q.open||0)+' pendientes · '+(q.resolved||0)+' resueltas · '+(q.deferred||0)+' aplazadas');
  work.append(text('Las prioridades son estimaciones de 1 a 100. Se ponderan impacto, intención, evidencia, conversión, competencia, esfuerzo y riesgo. Marcar una tarea como resuelta solo actualiza su seguimiento.'));
  table(work,['Motor','Prioridad','Tarea y evidencia','Estado','Gestión'],items.map(t=>{
    const actions=mk('div','growth-buttons');
    for(const a of t.state==='open'?['resolved','deferred']:['open'])actions.append(btn(a==='resolved'?'Resolver':a==='deferred'?'Aplazar':'Reabrir',()=>load({action:a,code:t.code})));
    return [t.engine,fmt(t.priority),t.label+' · '+t.why+' · Confianza '+t.confidence,label[t.state],actions]
  }));
  const search=block('Visibilidad, consultas y rastreo');
  search.append(text(g?'Search Console del '+g.startDate+' al '+g.endDate+(l.gscError?' · No se pudo actualizar la última lectura':''):'Search Console pendiente de autorización. Las palabras propuestas proceden del contenido de la web.'));
  table(search,['Indexación confirmada','Impresiones','Clics','CTR','Posición media'],[[g?.index?.length?g.index.filter(x=>x.verdict==='PASS').length+' de '+g.index.length:NA,fmt(g?.totals?.impressions),fmt(g?.totals?.clicks),pct(g?.totals?.clicks,g?.totals?.impressions),fmt(g?.totals?.position)]]);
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
  const kinds={organic:'Resultado orgánico',question:'Pregunta',directory:'Directorio',review:'Reseña',competitor_review:'Reseña externa',ai_citation:'Cita en IA',ai_competitor:'Competidor en IA',mention:'Mención',collaboration:'Colaboración'};
  table(proof,['Fecha','Tipo','Fuente','Observación'],evidence.map(x=>{const a=mk('a','',x.topic);a.href=x.url;a.target='_blank';a.rel='noopener noreferrer';return [x.observed,kinds[x.kind],a,x.note]}));
  const log=block('Ejecuciones, errores e historial');
  table(log,['Inicio','Fin','Estado','Intentos','Consultas web','Error'],d.runs.map(r=>[time(r.started),time(r.finished),label[r.state],r.attempt,r.calls,r.error||'—']));
  for(const r of d.history||[]){
    const item=mk('details');item.append(mk('summary','',time(r.at)+' · '+r.engine+' · '+r.action));
    for(const [k,v] of [['Antes',r.before_state],['Después',r.after_state],['Hipótesis',r.hypothesis],['Resultado',r.outcome],['Impacto',r.impact],['Confianza',r.confidence],['Error',r.error],['Siguiente paso',r.next_step]])if(v!=null)item.append(text(k+' · '+value(v)));
    log.append(item)
  }
  const usage=block('Recursos y control del ciclo');
  table(usage,['Recurso','Consumo observado'],[['Base de datos del proyecto',fmt(d.usage.bytes/1e6)+' MB de 500 MB'],['Señales de hoy',fmt(d.usage.signals)+' de 3.500'],['Ciclos de los últimos 30 días',fmt(d.usage.hourly)],['Envíos al coordinador en 30 días',fmt(d.usage.dispatch)],['Consultas externas del motor en 30 días',fmt(d.usage.fetches)],['Presupuesto adicional','US$0'],['Facturación real y tráfico total de Cloudflare','Sin conexión de facturación']]);
  usage.append(btn(on?'Pausar motor y medición':'Reactivar motor y medición',()=>{if(confirm(on?'¿Pausar los ciclos y la recepción de métricas? Las reservas seguirán funcionando.':'¿Reactivar la medición y el ciclo horario?'))load({action:on?'pause':'resume'})}));
  usage.append(text('La investigación editorial programada en ChatGPT se administra por separado.'));
 }
 let busy=false;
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
 window.openGrowth=()=>{if(location.hash==='#crecimiento'){root.open=true;root.scrollIntoView()}};
 window.clearGrowth=()=>{out.replaceChildren();root.open=false;status.textContent=''};
 addEventListener('hashchange',()=>{if(session)window.openGrowth()});
})();
