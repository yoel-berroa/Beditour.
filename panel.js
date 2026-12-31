/* Panel por secciones: solo muestra u oculta lo que ya existe; no cambia datos ni permisos. */
(()=>{
const dash=document.getElementById('dashboard'),title=dash.querySelector('.dashboard-title h1'),nav=document.getElementById('tabs');
const names={reservas:'Reservas',fechas:'Fechas y cupos',resumen:'Resumen',marketing:'Marketing',ajustes:'Ajustes'};
const hashes={control:'resumen',rules:'fechas',growth:'marketing',crecimiento:'marketing',social:'marketing',delivery:'ajustes',access:'ajustes',copias:'ajustes',devcore:'ajustes','reservation-list':'reservas'};
function show(tab){
 dash.dataset.ver=tab;title.textContent=names[tab];
 for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-current',b.dataset.go===tab?'page':'false');
}
function fromHash(){const h=location.hash.slice(1);return names[h]?h:hashes[h]}
nav.addEventListener('click',evt=>{
 const b=evt.target.closest('button[data-go]');if(!b)return;
 history.replaceState(null,'',location.pathname+location.search+'#'+b.dataset.go);show(b.dataset.go);scrollTo(0,0);
});
/* Se carga antes que los demás módulos: la sección ya está visible cuando ellos se desplazan hasta ella. */
addEventListener('hashchange',()=>{const t=fromHash();if(t)show(t)});
document.getElementById('logout').addEventListener('click',()=>show('reservas'));
show(fromHash()||'reservas');
})();
