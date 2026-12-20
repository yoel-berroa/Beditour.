/* DEV CORE: data is retrieved only via the existing authenticated admin session. */
(()=>{
 const $=id=>document.getElementById(id);let generation=0,busy=false;
 const el=(tag,value,cls)=>{const x=document.createElement(tag);if(value!=null)x.textContent=String(value);if(cls)x.className=cls;return x};
 const date=v=>v?new Date(v).toLocaleString("es-DO",{timeZone:"America/Santo_Domingo"}):"Sin verificar";
 const fmt=v=>v??"Sin registro";
 function render(s){
  const dest=$("devcore-body");dest.replaceChildren();
  if(!s?.available){dest.append(el("p","La memoria aún no se ha sincronizado."));return}
  const tasks=s.tasks||[],verified=tasks.filter(t=>t.estado==="Verificada").length,eligible=tasks.filter(t=>t.estado!=="Cancelada").length;
  const cards=el("div",null,"capacity-stats");
  for(const [key,val] of [["Tareas verificadas",verified+" / "+eligible],["Pendientes",tasks.filter(t=>!["Verificada","Cancelada"].includes(t.estado)).length],["Módulos documentados",s.modules?.length??0],["Última sincronización",date(s.synced_at)]]){
   const item=el("div",null,"capacity-stat");item.append(el("span",key),el("strong",val));cards.append(item)
  }
  dest.append(cards);
  if(Date.now()-Date.parse(s.synced_at)>7*86400000)dest.append(el("p","La copia tiene más de siete días. Verifica GitHub antes de continuar.","notice error"));
  const fields=[["Estado general",s.state],["Último avance",s.last_completed],["Tarea activa",s.active?.descripcion],["Próxima tarea",s.next?.descripcion],["Siguiente acción",s.next?.siguiente_accion],["Commit sincronizado",s.commit],["Último despliegue",s.deployment],["Actualización de memoria",date(s.updated_at)],["Bloqueos",(s.blockers||[]).join(" · ")||"Ninguno registrado"]];
  const list=el("dl",null,"reservation-details");for(const [k,v] of fields){const div=el("div");div.append(el("dt",k),el("dd",fmt(v)));list.append(div)}dest.append(list);
  const section=(name,rows,fn)=>{const d=el("details");d.append(el("summary",name));if(!rows?.length)d.append(el("p","Sin registros."));for(const row of rows||[]){const a=el("article",null,"reservation");fn(a,row);d.append(a)}dest.append(d)};
  section("Mapa de módulos",s.modules,(a,m)=>a.append(el("strong",m.nombre+" · "+m.estado),el("p",m.proposito),el("p",(m.archivos||[]).join(" · "),"small")));
  section("Tareas",tasks,(a,t)=>a.append(el("strong",t.id+" · "+t.estado),el("p",t.descripcion),el("p",t.siguiente_accion,"small")));
  section("Pruebas",s.tests,(a,t)=>a.append(el("strong",t.id+" · "+t.resultado),el("p",t.detalle),el("p",fmt(t.fecha),"small")));
  section("Errores y limitaciones",s.issues,(a,t)=>a.append(el("strong",t.id+" · "+t.estado),el("p",t.descripcion)));
  section("Historial de cambios",s.history,(a,t)=>a.append(el("strong",t.fecha),el("p",t.resumen)));
  const metrics=el("details");metrics.append(el("summary","Indicadores de eficiencia (sin estimaciones de tokens)"));
  for(const [k,v] of Object.entries(s.metrics||{})){if(v===null||["string","number"].includes(typeof v))metrics.append(el("p",k.replaceAll("_"," ")+": "+fmt(v)))}dest.append(metrics)
 }
 async function refresh(){
  if(!session||busy)return;
  const epoch=generation,token=session;busy=true;$("devcore-status").textContent="Consultando memoria…";
  try{const data=await api("/rest/v1/rpc/beditour_devcore_admin",{method:"POST",token,body:{}});if(generation!==epoch||session!==token)return;render(data);$("devcore-status").textContent="Copia registrada; comprueba el commit si hubo cambios posteriores."}
  catch{if(generation===epoch&&session===token){$("devcore-body").replaceChildren();$("devcore-status").textContent="No se pudo consultar DEV CORE. Verifica tu sesión o inténtalo nuevamente."}}
  finally{if(generation===epoch)busy=false}
 }
 window.openDevcore=()=>{if(location.hash==="#devcore"){$("devcore").open=true;$("devcore").scrollIntoView();refresh()}};
 window.clearDevcore=()=>{generation++;busy=false;$("devcore").open=false;$("devcore-body").replaceChildren();$("devcore-status").textContent=""};
 $("devcore-refresh").addEventListener("click",refresh);
 $("devcore").addEventListener("toggle",()=>{if($("devcore").open)refresh()});
})();
