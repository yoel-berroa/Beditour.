"use strict";
(()=>{
 const $=id=>document.getElementById(id);
 const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined&&text!==null)e.textContent=String(text);if(cls)e.className=cls;return e};
 const num=v=>v==null||!Number.isFinite(Number(v))?"No disponible":Number(v).toLocaleString("es-DO",{maximumFractionDigits:2});
 const cash=v=>v==null?"No disponible":new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:2}).format(Number(v));
 const date=v=>v?new Date(v).toLocaleString("es-DO",{timeZone:"America/Santo_Domingo"}):"Sin lectura";
 const human=(v,map={})=>v==null?"No disponible":map[v]||String(v);
 const state=v=>human(v,{ok:"Correcto",partial:"Parcial",error:"Error",succeeded:"Correcto",failed:"Falló",queued:"En cola",running:"En ejecución",connected:"Conectado",assisted:"Asistido",missing:"Pendiente de conexión",evaluation:"Manual / evaluación",semi:"Supervisado",autonomous:"Autónomo"});
 const bool=v=>v==null?"No disponible":v?"Sí":"No";
 const pct=(n,d)=>d>0?num(100*n/d)+" %":"No disponible";
 const mb=v=>v==null?"No disponible":num(v/1000000)+" MB";
 const arr=v=>Array.isArray(v)?v:[];
 const source=(p,t)=>p.append(node("p",t,"cc-source"));
 const alert=(p,t,ok=false)=>{const e=node("p",t,"cc-alert"+(ok?" cc-ok":""));e.setAttribute("role","status");p.append(e)};
 const section=(p,title)=>{const n=node("section",null,"cc-section");n.append(node("h3",title));p.append(n);return n};
 const comparison=(value,previous,format,complete)=>previous==null?null:("Anterior: "+format(previous)+(complete&&previous>0?" · "+(value>=previous?"+":"")+num(100*(value-previous)/previous)+" %":""));
 function tiles(p,items){const g=node("div",null,"cc-grid");for(const [label,value,detail,fmt=num] of items){const tile=node("div",null,"cc-tile"+(value==null?" cc-na":""));tile.append(node("span",label),node("strong",fmt(value)));if(detail)tile.append(node("small",detail));g.append(tile)}p.append(g)}
 function table(p,headers,rows,empty="Sin registros para este periodo."){
  if(!rows.length){source(p,empty);return}
  const wrap=node("div",null,"cc-table-wrap"),t=node("table",null,"cc-table"),head=node("thead"),r=node("tr");
  for(const h of headers){const th=node("th",h);th.scope="col";r.append(th)}head.append(r);t.append(head);const body=node("tbody");
  for(const row of rows){const tr=node("tr");for(const c of row)tr.append(node("td",c==null?"No disponible":c));body.append(tr)}t.append(body);wrap.append(t);p.append(wrap)
 }
 function chart(p,series){
  const n=node("div",null,"cc-chart"),buttons=node("div",null,"cc-chart-controls"),scroll=node("div",null,"cc-chart-scroll"),axis=node("div",null,"cc-axis"),details=node("details",null,"cc-details");
  n.append(node("h4","Evolución por fecha"),buttons,scroll,axis,details);p.append(n);
  const choices=[["reservations","Reservas",num],["booked_value","Valor reservado",cash],["received","Cobros registrados",cash],["sessions","Sesiones",num]];
  const change=(key,fmt)=>{
   for(const b of buttons.children)b.setAttribute("aria-pressed",String(b.dataset.key===key));
   scroll.replaceChildren();axis.replaceChildren();details.replaceChildren();details.append(node("summary","Ver valores del gráfico"));
   if(!series.length){source(scroll,"Sin datos.");return}
   const g=node("div",null,"cc-bars");g.style.minWidth=Math.max(260,series.length*20)+"px";
   const max=Math.max(1,...series.map(v=>Math.max(0,Number(v[key])||0)));
   for(const r of series){const b=node("div",null,"cc-bar"),val=Number(r[key])||0,rect=node("div",null,"cc-rect");rect.style.height=Math.max(1,Math.round(100*val/max))+"%";b.title=r.date+" · "+fmt(val);rect.setAttribute("aria-label",b.title);if(series.length<=14)b.append(node("span",fmt(val),"cc-bar-value"));b.append(rect);g.append(b)}
   scroll.append(g);axis.append(node("span",series[0].date),node("span",series.at(-1).date));table(details,["Fecha",choices.find(x=>x[0]===key)[1]],series.map(r=>[r.date,fmt(r[key])]));
  };
  for(const [key,label,fmt] of choices){const b=node("button",label);b.type="button";b.dataset.key=key;b.addEventListener("click",()=>change(key,fmt));buttons.append(b)}change("reservations",num)
 }
 const pageName=p=>({"/":"Inicio","/guias":"Guías","/isla-saona":"Isla Saona","/saona-vip-4-playas":"Saona VIP 4 playas","/isla-catalina":"Isla Catalina","/santo-domingo":"Santo Domingo","/samana":"Samaná","/buggy":"Buggy","/jet-ski-punta-cana":"Jet ski","/buggy-vip-punta-cana":"Buggy VIP","/polaris-punta-cana":"Polaris","/zip-line-punta-cana":"Zip line","/paseo-a-caballo-punta-cana":"Paseo a caballo","/sacred-river-punta-cana":"Sacred River","/polaris-de-noche-punta-cana":"Polaris de noche","/sacred-river-de-noche-punta-cana":"Sacred River de noche","/catamaran-privado-punta-cana":"Catamarán privado","/bavaro-adventure-park-punta-cana":"Adventure Park","/delfines-funtastic-punta-cana":"Delfines · Funtastic","/delfines-explorer-punta-cana":"Delfines · Explorer","/delfines-royal-excellence-punta-cana":"Delfines · Royal Excellence","/delfines-punta-cana":"Delfines","/barco-privado":"Barco privado","/lancha-privada":"Lancha privada","/isla-saona-desde-santo-domingo":"Saona desde Santo Domingo","/isla-saona-desde-bayahibe":"Saona desde Bayahíbe","/isla-catalina-desde-bayahibe":"Catalina desde Bayahíbe","/isla-catalina-desde-santo-domingo":"Catalina desde Santo Domingo","/saona-vip-desde-bayahibe":"Saona VIP desde Bayahíbe","/saona-vip-desde-santo-domingo":"Saona VIP desde Santo Domingo","/santo-domingo-desde-bayahibe":"Santo Domingo desde Bayahíbe","/samana-desde-bayahibe":"Samaná desde Bayahíbe"})[p]||String(p).replace(/^\/guia-/,"Guía: ").replaceAll("-"," ");
 function visitsSection(root,v,sales,from){
  const covered=Boolean(from&&v.started&&from>=v.started);
  const n=section(root,"Visitas a la web"),t=v.total||{};
  if(!v.started){source(n,"El recuento anónimo acaba de activarse. Las primeras visitas aparecerán aquí.");return}
  source(n,"Todas las visitas, sin que tengan que pulsar nada. Recuento anónimo desde el "+v.started+". Una visita es una llegada a la web; la misma persona puede sumar varias. No incluye robots, tus dispositivos excluidos ni a quien pide no ser medido.");
  tiles(n,[["Visitas hoy",v.today],["Visitas ayer",v.yesterday],["Visitas únicas",t.people,"Dispositivos distintos por día, desde el 26/12"],["Visitas del periodo",t.visits,v.previous>0?"Periodo anterior: "+num(v.previous):null],["Páginas vistas",t.views],["Abrieron el formulario",t.starts,"Veces, por página"],["Enviaron el formulario",t.submits,"Intentos de reserva"],["Tocaron WhatsApp",t.contacts],["Reservas por cada 100 visitas",covered&&t.visits>0&&sales.reservations!=null?100*sales.reservations/t.visits:null,covered?"Aproximado":"Elige un periodo que empiece el "+v.started+" o después"],["Desde el celular",t.visits>0?100*v.mobile/t.visits:null,null,x=>x==null?"No disponible":num(x)+" %"]]);
  table(n,["Día","Visitas","Páginas vistas"],arr(v.days).map(r=>[r.day,num(r.visits),num(r.views)]));
  table(n,["Página","Vistas","Llegan aquí primero","Abren formulario","Envían","WhatsApp"],arr(v.pages).map(r=>[pageName(r.page),num(r.views),num(r.visits),num(r.starts),num(r.submits),num(r.contacts)]));
  table(n,["De dónde llegan","Visitas"],arr(v.channels).map(r=>[human(r.channel,{direct:"Directo o enlace sin origen",google:"Google",bing:"Bing",search:"Otros buscadores",social:"Redes sociales",chatgpt:"ChatGPT",perplexity:"Perplexity",claude:"Claude",gemini:"Gemini",copilot:"Copilot",metaai:"Meta AI",grok:"Grok",deepseek:"DeepSeek",other:"Otras webs",paid:"Anuncios"}),num(r.visits)]));
  table(n,["Idioma","Visitas"],arr(v.langs).map(r=>[human(r.lang,{es:"Español",en:"Inglés",fr:"Francés",pt:"Portugués",it:"Italiano",de:"Alemán",other:"Otro"}),num(r.visits)]));
 }
 function render(d){
  const root=$("cc-content");root.replaceChildren(); const period=d.period||{},c=d.commercial||{},a=c.current||{},b=c.prior||{},w=d.web||{},x=w.current||{},y=w.prior||{},s=d.seo||{},soc=d.social||{},ai=d.ai||{},infra=d.infrastructure||{},v=d.visits||{};
  $("cc-period").textContent=(period.from||"")+" a "+(period.to||"")+" · hora RD";
  source(root,"Periodo anterior comparable por duración: "+period.previous_from+" a "+period.previous_to+(period.today_partial?". Hoy aún está en curso; no se muestra variación porcentual.":"."));
  const comp=(k,fmt=num)=>comparison(a[k],b[k],fmt,!period.today_partial);
  const fees=c.processing_fees;
  tiles(root,[["Reservas registradas",a.reservations,comp("reservations")],["Confirmadas",a.confirmed,comp("confirmed")],["Completadas",a.completed,comp("completed")],["Valor reservado",a.booked_value,comp("booked_value",cash),cash],["Cobros registrados",a.recorded_received,comp("recorded_received",cash),cash],["Saldo de reservas y solicitudes",a.outstanding,"Excluye canceladas",cash],["Visitas a la web",v.total?.visits,"Hoy: "+num(v.today)+" · Ayer: "+num(v.yesterday)],["Páginas vistas",v.total?.views,"Recuento anónimo"]]);
  if(a.cancelled_received>0)alert(root,"Conciliación: hay cobros registrados en reservas canceladas. Verifica reembolsos antes de interpretar ingresos.");
  if(infra.cron?.some(j=>!j.active||j.last_status==="failed"))alert(root,"Alerta: hay automatizaciones inactivas o fallidas.");
  if(!period.own_full)alert(root,"La medición propia no cubre todo el periodo. Los ceros significan registros medidos, no ausencia de tráfico.");
  visitsSection(root,v,a,period.from);
  chart(root,arr(d.series));
  const sales=section(root,"Comercial y pagos");source(sales,"Fuente: registro de reservas, por fecha de creación. Incluye solicitudes y posibles pruebas históricas sin etiqueta. Valor reservado no equivale a ingresos percibidos. Cobros registrados no descuentan reembolsos o costes no registrados.");
  tiles(sales,[["Solicitudes pendientes",a.pending],["Canceladas",a.cancelled],["Clientes por correo distinto",a.clients,"Indicador aproximado; no personas únicas"],["Pasajeros no cancelados",a.passengers],["Valor de solicitudes",a.request_value,null,cash],["Capturas PayPal en el periodo",c.paypal_captured_period,"Por fecha real de captura guardada",cash],["Completamente pagadas",a.paid_full],["Con pago pendiente",a.payment_pending],["Comisiones PayPal",fees,"No se registran actualmente",cash],["Ingresos netos",c.net_income,"Necesita costes, comisiones y devoluciones",cash],["Países de clientes",c.customer_countries,"No se deducen del prefijo telefónico"]]);
  table(sales,["Excursión","Registradas","Confirmadas o completadas","Canceladas","Valor reservado"],arr(c.tours).map(r=>[r.excursion,num(r.reservations),num(r.confirmed),num(r.cancelled),cash(r.booked_value)]));
  table(sales,["Método","Checkout","Reservas","Cobros registrados"],arr(c.methods).map(r=>[human(r.payment_method,{online:"Online",cash:"Efectivo",pickup:"Recogida"}),r.checkout,num(r.reservations),cash(r.received)]));
  const traffic=section(root,"Detalle de sesiones con permiso");
  tiles(traffic,[["Sesiones registradas",x.sessions,period.own_prior_full?comparison(x.sessions,y.sessions,num,!period.today_partial&&period.own_full):"Anterior no comparable"],["Inicio de formulario",x.starts],["Intentos de envío",x.submits],["Registros de reserva",x.registered],["Iniciaron sin registrar",x.abandoned,"Sesiones; no necesariamente abandonos definitivos"],["Clics de contacto",x.contacts,"Sesiones con contacto"],["Visitantes únicos",w.unique_visitors,"No medidos como personas únicas"],["Visitantes activos ahora",w.active_visitors,"Requiere fuente compatible"],["Países visitantes",w.countries,"Fuente analítica no conectada"]]);
  source(traffic,"Sesiones propias con consentimiento, no son visitas de Cloudflare ni usuarios únicos. Inicio: "+date(period.own_started)+". Retención: "+period.own_retention_days+" días; los datos anteriores pueden haber sido eliminados.");
  table(traffic,["Página","Sesiones","Inician","Registran","Contacto"],arr(w.pages).map(r=>[r.page,num(r.sessions),num(r.starts),num(r.registered),num(r.contacts)]));
  table(traffic,["Fuente inicial","Sesiones","Sesiones convertidas"],arr(w.sources).map(r=>[r.channel,num(r.sessions),num(r.converted)]));
  table(traffic,["Dispositivo","Sesiones"],arr(w.devices).map(r=>[r.device,num(r.sessions)]));
  const ext=w.external||{};table(traffic,["Fuente externa","Estado última consulta","Periodo de la fuente","Datos observados"],[["Cloudflare API",state(ext.cf?.status),ext.cf?.start&&ext.cf?.end?ext.cf.start+" a "+ext.cf.end:"Sin conexión vigente",ext.cf?.status==="ok"?num(ext.cf.visits)+" visitas · "+num(ext.cf.requests)+" solicitudes":"No disponible"],["Google Analytics 4",state(ext.ga4?.status),ext.ga4?.startDate&&ext.ga4?.endDate?ext.ga4.startDate+" a "+ext.ga4.endDate:"Sin lectura",ext.ga4?.status==="ok"?num(ext.ga4.users)+" usuarios activos del periodo · "+num(ext.ga4.sessions)+" sesiones":"No disponible"],["Bing",state(ext.bing?.status),ext.bing?.day||"Consulta independiente",ext.bing?.status==="ok"?num(ext.bing.impressions)+" impresiones · "+num(ext.bing.clicks)+" clics":"No disponible"]]);
  table(traffic,["Lectura histórica","Fecha","Visitas","Registrada"],arr(w.recorded_readings).filter(r=>r.source==="cloudflare").map(r=>[r.source,r.day+(r.period_end?" a "+r.period_end:" · rango no documentado"),num(r.visits),date(r.observed)]),"Sin lecturas registradas de Cloudflare. No se estiman totales diarios, semanales o anuales.");
  const seo=section(root,"SEO y visibilidad");const g=s.google||{},tot=g.totals||{},i=s.index||{};
  tiles(seo,[["URLs inspeccionadas",i.inspected,i.checked_at?date(i.checked_at):"Sin comprobación"],["Indexadas confirmadas",i.indexed,"Solo URLs inspeccionadas"],["Sin confirmación de indexación",i.pending,"No equivale a desindexación permanente"],["URLs del sitemap",s.sitemap_urls],["Artículos auditados",s.articles],["Incidencias última auditoría",s.issues],["Oportunidades SEO abiertas",s.opportunities],["Competidores observados",s.competitors,"Última investigación"],["Impresiones Google",tot.impressions,g.startDate?g.startDate+" a "+g.endDate:"Search Console API pendiente"],["Clics orgánicos",tot.clicks],["CTR",tot.ctr==null?null:tot.ctr*100,null,v=>v==null?"No disponible":num(v)+" %"],["Posición media",tot.position]]);
  source(seo,"Search Console, indexación y auditorías reflejan la última evidencia, no necesariamente el filtro comercial. "+(g.startDate?"Rango Google: "+g.startDate+" a "+g.endDate+".":"Sin lectura API actual. La comprobación manual sigue visible."));
  table(seo,["Fecha de inspección","URLs","Indexadas"],arr(s.index_history).map(r=>[r.day,num(r.inspected),num(r.indexed)]));
  table(seo,["Consulta","Página","Impresiones","Clics","Posición"],arr(g.queries).map(r=>[r.keys?.[0],r.keys?.[1],num(r.impressions),num(r.clicks),num(r.position)]),"Sin consultas reales de Search Console conectadas.");
  table(seo,["Artículo","Sesiones","Registros"],arr(w.pages).filter(r=>String(r.page).startsWith("/guia-")).map(r=>[r.page,num(r.sessions),num(r.registered)]),"Sin sesiones medidas de artículos en el periodo.");
  const social=section(root,"Redes sociales y contenido");const sc=soc.config||{};
  alert(social,"Modo: "+state(sc.mode)+" · Pausa: "+bool(sc.paused)+" · Autorización pública: "+bool(sc.authorized)+". TikTok permanece asistido.",sc.authorized===true&&!sc.paused);
  tiles(social,[["Contenido generado disponible",soc.created,"Creado en el periodo"],["Publicaciones registradas",soc.published],["Pendientes / revisión",soc.pending,"Estado actual"],["Aprobadas sin publicar",soc.scheduled,"Estado actual"],["Sesiones desde publicaciones",soc.post_sessions,"Atribución medida"],["Reservas confirmadas por post",soc.attributed_bookings],["Sesiones desde redes",soc.social_sessions],["Investigaciones editoriales",soc.research_snapshots],["Biblioteca",soc.library_bytes,"Capacidad interna: 200 MB",mb]]);
  table(social,["Plataforma","Conexión","Seguidores","Seguidores antes del periodo","Publicaciones (periodo)","Alcance","Impresiones","Interacciones","Vistas","Medición"],arr(soc.platforms).map(r=>[r.platform,state(r.status),num(r.followers),r.previous_followers==null?"No disponible":num(r.previous_followers)+" · "+date(r.previous_at),num(r.published_period),num(r.reach),num(r.impressions),num(r.interactions),num(r.views),date(r.metric_at||r.observed)]));
  source(social,"Las métricas por plataforma son la última lectura disponible (no sumas del periodo); no se transforman valores faltantes en cero. El crecimiento exige dos lecturas comparables.");
  const intelligence=section(root,"Inteligencia artificial y aprendizaje");const due=(job,minute,enabled)=>{const entry=arr(infra.cron).find(r=>r.jobname===job);if(!entry?.active||!enabled)return "En pausa o no verificado";const next=new Date(d.measured_at);if(!Number.isFinite(next.getTime()))return "Sin lectura";const now=next.getTime();next.setUTCMinutes(minute,0,0);if(next.getTime()<=now)next.setUTCHours(next.getUTCHours()+1);return date(next)};alert(intelligence,"Motor crecimiento: "+bool(ai.enabled)+" · Último ciclo "+state(ai.last_run?.state)+" · "+date(ai.last_run?.finished)+" · Social "+state(soc.last_run?.state)+" · "+date(soc.last_run?.finished),ai.enabled&&ai.last_run?.state==="ok");
  tiles(intelligence,[["Ciclos de crecimiento",ai.runs],["Próximo crecimiento previsto",due("beditours-growth",0,ai.enabled),null,v=>v],["Próximo social previsto",due("beditours-social",17,!sc.paused),null,v=>v],["Motores coordinados",ai.enabled?6:0,"Configuración, no prueba individual de ejecución"],["Ciclos con error / parcial",ai.errors],["Consultas web",ai.calls],["Tareas abiertas",ai.tasks_open],["Resueltas en periodo",ai.tasks_resolved],["Aplazadas",ai.tasks_deferred],["Entradas de aprendizaje",ai.decisions]]);
  source(intelligence,"Última decisión: "+(ai.decision||"Sin registro")+". Los seis motores comparten el coordinador de crecimiento; el próximo turno depende de su Cron y estado.");
  table(intelligence,["Motor","Abiertas","Resueltas acumuladas"],arr(ai.engine_tasks).map(r=>[r.engine,num(r.open),num(r.resolved)]));
  table(intelligence,["Fecha","Motor","Acción","Confianza","Incidencia"],arr(ai.recent_history).map(r=>[date(r.at),r.engine,r.action,r.confidence||"—",r.has_error?"Sí":"No"]));
  const system=section(root,"Infraestructura, avisos y recursos");const q=infra.notification_config||{};
  tiles(system,[["Base de datos",infra.database_bytes,"Medición SQL actual",mb],["Biblioteca multimedia",infra.storage_library_bytes,"Registro de biblioteca; no todo Storage",mb],["Edge Functions activas",infra.edge_active,"Último inventario DEV CORE"],["Señales de hoy",infra.signal_today,"Máximo interno: 3.500"],["Correo día (intentos)",q.daily,"Límite interno: 100/día UTC"],["Correo mes (intentos)",q.monthly,"Límite interno: 3.000/mes UTC"],["Alertas de seguridad",infra.security_alerts,"Revisión externa de asesores"],["Páginas revisadas",infra.site_audit_pages,"Última auditoría: "+date(infra.site_check_at)]]);
  if(q.daily>=80||q.monthly>=2400)alert(system,"Aviso: el gasto de cuota interna de correo se acerca al límite. Revisa antes de aumentar envíos.");
  if(infra.database_bytes>=350000000||infra.storage_library_bytes>=160000000)alert(system,"Aviso: la capacidad observada se acerca al umbral preventivo.");
  source(system,"Supabase responde a la consulta actual. GitHub: último SHA sincronizado "+(infra.commit||"Sin registro")+" · "+date(infra.commit_observed)+". La auditoría web no equivale a disponibilidad continua. No hay lectura en vivo de facturación, cuotas del proveedor o uptime.");
  table(system,["Cron","Horario UTC","Activo","Último resultado","Último inicio","Fallos periodo"],arr(infra.cron).map(r=>[r.jobname,r.schedule,bool(r.active),state(r.last_status),date(r.last_start),num(r.failed)]));
  table(system,["Canal","Jobs","Aceptados","Entrega confirmada","Pendientes","Fallo/revisión"],arr(infra.notification).map(r=>[r.channel,num(r.jobs),num(r.accepted),num(r.delivered),num(r.pending),num(r.failed_review)]));
  source(system,"Aceptado no equivale a entregado ni leído. El webhook de Telegram y notificaciones reutiliza el flujo existente.");
 }
 let epoch=0,timer=null;
 function rdToday(){return new Intl.DateTimeFormat("en-CA",{timeZone:"America/Santo_Domingo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date())}
 async function refresh(){
  if(!session)return;const token=session,id=++epoch;const p_days=Number($("cc-days").value),p_end=$("cc-end").value||null;
  $("cc-refresh").disabled=true;$("cc-status").textContent="Consultando…";
  try{const d=await api("/rest/v1/rpc/beditour_control_admin",{method:"POST",token,body:{p_days,p_end}});if(epoch!==id||session!==token)return;render(d);$("cc-status").textContent="Actualizado "+date(d.measured_at)}
  catch{if(epoch===id&&session===token){$("cc-content").replaceChildren();$("cc-status").textContent="No se pudo consultar. Verifica tu sesión y vuelve a intentar."}}
  finally{if(epoch===id)$("cc-refresh").disabled=false}
 }
 window.openControl=()=>{$("cc-end").max=rdToday();if(!$("cc-end").value)$("cc-end").value=rdToday();if(location.hash==="#control")$("control").scrollIntoView();refresh()};
 window.clearControl=()=>{epoch++;$("cc-content").replaceChildren();$("cc-period").textContent="";$("cc-status").textContent="";$("cc-refresh").disabled=false;$("cc-auto").checked=false;if(timer)clearInterval(timer);timer=null};
 $("cc-refresh").addEventListener("click",refresh);
 $("cc-days").addEventListener("change",refresh);
 $("cc-end").addEventListener("change",refresh);
 $("cc-auto").addEventListener("change",()=>{if(timer)clearInterval(timer);timer=$("cc-auto").checked?setInterval(()=>{if(session&&!document.hidden&&!$("cc-refresh").disabled)refresh()},120000):null});
 for(const link of document.querySelectorAll("[data-cc-target]"))link.addEventListener("click",()=>{const el=$(link.dataset.ccTarget);if(el?.tagName==="DETAILS")el.open=true});
})();
