(() => {
  'use strict';
  const root = document.querySelector('[data-salidas]');
  if (!root) return;
  const slug=root.dataset.salidas;
  const field=root.querySelector('input[type=date]');
  const trigger=root.querySelector('button');
  const notice=root.querySelector('[data-aviso]');
  const now=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santo_Domingo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const iso=d=>d.toISOString().slice(0,10);
  const at=s=>new Date(s+'T00:00:00Z');
  function reason(s){
    if(!s)return '';
    if(s<field.min)return 'Elige una fecha de hoy en adelante.';
    const md=s.slice(5);
    if(md==='12-25'||md==='01-01')return 'No hay salidas el '+(md==='12-25'?'25 de diciembre':'1 de enero')+'. Elige otra fecha.';
    const day=at(s).getUTCDay();
    if(slug==='isla-catalina'&&(day===0||day===6))return 'Isla Catalina sale de lunes a viernes. Elige otro día.';
    if(slug==='samana'&&day===0)return 'Samaná no tiene salidas los domingos. Elige otro día.';
    return '';
  }
  function validate(){
    field.min=now();
    const problem=reason(field.value);
    field.setCustomValidity(problem);
    if(problem)field.setAttribute('aria-invalid','true');else field.removeAttribute('aria-invalid');
    if(notice)notice.textContent=problem;
    return problem;
  }
  field.addEventListener('input',validate);
  field.addEventListener('change',validate);
  field.form.addEventListener('reset',()=>queueMicrotask(validate));
  field.form.addEventListener('submit',event=>{
    if(validate()){event.preventDefault();event.stopImmediatePropagation();field.reportValidity()}
  },true);
  window.addEventListener('pageshow',validate);
  validate();
  if(!window.HTMLDialogElement||!HTMLDialogElement.prototype.showModal)return;
  const dlg=document.createElement('dialog');
  dlg.className='salidas-modal';
  dlg.setAttribute('aria-labelledby','salidas-title');
  dlg.innerHTML='<div class="sal-head"><h2 id="salidas-title">Fecha de la excursión</h2><button type="button" aria-label="Cerrar calendario">×</button></div><p class="sal-copy"></p><div class="sal-month"><button type="button" aria-label="Mes anterior">‹</button><strong aria-live="polite"></strong><button type="button" aria-label="Mes siguiente">›</button></div><div class="sal-labels" aria-hidden="true"><span>Lu</span><span>Ma</span><span>Mi</span><span>Ju</span><span>Vi</span><span>Sá</span><span>Do</span></div><div class="sal-days"></div><p class="sal-note">Los días tachados no tienen salida. Los cupos se comprueban por separado.</p>';
  document.body.append(dlg);
  dlg.querySelector('.sal-copy').textContent=root.querySelector('.sal-help').textContent;
  const label=dlg.querySelector('strong'),grid=dlg.querySelector('.sal-days');
  const [close,prev,next]=dlg.querySelectorAll('button');
  const monthFmt=new Intl.DateTimeFormat('es-DO',{month:'long',year:'numeric',timeZone:'UTC'});
  const longFmt=new Intl.DateTimeFormat('es-DO',{dateStyle:'full',timeZone:'UTC'});
  let month;
  function render(){
    const first=iso(month).slice(0,7);
    label.textContent=monthFmt.format(month);
    prev.disabled=first<=field.min.slice(0,7);
    next.disabled=first==='9999-12';
    grid.replaceChildren();
    for(let d=new Date(month);iso(d).slice(0,7)===first;d.setUTCDate(d.getUTCDate()+1)){
      const value=iso(d),problem=reason(value),button=document.createElement('button');
      button.type='button';button.textContent=d.getUTCDate();button.dataset.day=value;
      if(d.getUTCDate()===1)button.style.gridColumnStart=String((d.getUTCDay()+6)%7+1);
      button.setAttribute('aria-label',longFmt.format(d)+(problem?' · '+problem:''));
      button.disabled=!!problem;
      if(value<field.min)button.className='past';
      if(value===field.min)button.setAttribute('aria-current','date');
      button.setAttribute('aria-pressed',String(value===field.value&&!problem));
      button.onclick=()=>{
        field.min=now();if(reason(value)){render();return}
        field.value=value;
        dlg.close();
        field.dispatchEvent(new Event('input',{bubbles:true}));
        field.dispatchEvent(new Event('change',{bubbles:true}));
      };
      grid.append(button);
    }
  }
  close.onclick=()=>dlg.close();
  prev.onclick=()=>{month.setUTCMonth(month.getUTCMonth()-1);render()};
  next.onclick=()=>{month.setUTCMonth(month.getUTCMonth()+1);render()};
  dlg.addEventListener('click',e=>{if(e.target===dlg){const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close()}});
  function open(e){
    e.preventDefault();if(field.disabled||dlg.open)return;
    field.min=now();
    month=at((field.value>=field.min?field.value:field.min).slice(0,7)+'-01');
    render();dlg.showModal();
    (grid.querySelector('[aria-pressed=true]')||grid.querySelector(':enabled')||next).focus({preventScroll:true});
  }
  trigger.onclick=open;
  trigger.hidden=false;root.classList.add('sal-ready');
  field.addEventListener('click',open);
  field.addEventListener('keydown',e=>{if(e.key==='F4'||(e.altKey&&e.key==='ArrowDown'))open(e)});
})();