(() => {
  'use strict';
  const root = document.querySelector('[data-salidas]');
  if (!root) return;
  const slug=root.dataset.salidas;
  const field=root.querySelector('input[type=date]');
  const trigger=root.querySelector('button');
  const notice=root.querySelector('[data-aviso]');
  const key='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhnaWl1dGRzdGdxZG9ydmRveXd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NjgyOTksImV4cCI6MjExMzE0NDI5OX0.-J0Ci45Z8U0Q6fyJoRl8EfWAQ3srT_QG5S38OkfE9GY';
  const endpoint='https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/saona-availability';
  const invite=new URLSearchParams(location.hash.slice(1)).get('ultima');
  let policy,anchor,stamp,retries=0,loading=false,refreshDialog=()=>{},initial=true;
  const zone='America/Santo_Domingo';
  const iso=d=>d.toISOString().slice(0,10);
  const at=s=>new Date(s+'T00:00:00Z');
  // Server sends Dominican wall time. Use a monotonic clock, independent of the visitor's time zone.
  const clock=()=>new Date(anchor+performance.now()-stamp);
  const now=()=>policy?iso(clock()):new Intl.DateTimeFormat('en-CA',{timeZone:zone}).format(new Date());
  const waiver=()=>policy?.special&&Date.parse(policy.expires)>clock().getTime()+4*3600000;
  window.bookingInvite=()=>waiver()&&field.value===policy.special?invite:null;
  const deadline=document.createElement('small'),wa=document.createElement('a');
  deadline.className='sal-help';deadline.textContent="Buchungsschluss wird geprüft…";
  wa.textContent="Kurzfristige Verfügbarkeit per WhatsApp prüfen";
  wa.target='_blank';wa.rel='noopener noreferrer';wa.style.cssText='display:block;color:#075c57;font-size:14px;margin-top:6px;text-decoration:underline';
  root.append(deadline,wa);
  // Excursiones con turnos: cada turno cierra a su hora del mismo día. Si no, el cierre es la noche anterior.
  const turns=()=>{
    if(!policy?.shifts||window.btDayBefore?.())return null;
    const list=Object.entries(policy.shifts).filter(([n])=>Number(n)<=(window.btMaxShift?.()||9));
    return list.length?list:null;
  };
  const radios=()=>Array.from(document.querySelectorAll('input[name="turno"]'));
  function paintTurns(){
    const list=turns(),time=policy?clock().toISOString().slice(11,16):'';
    for(const r of radios()){
      const label=r.closest('label'),limit=list?.find(([n])=>n===r.value)?.[1];
      const shut=!!limit&&field.value===now()&&time>=limit&&!(waiver()&&field.value===policy.special);
      if(!shut&&!label.classList.contains('sal-turno-cerrado'))continue;
      let tag=label.querySelector('.sal-cerrado');
      if(!tag){tag=document.createElement('small');tag.className='sal-cerrado';tag.textContent="Für heute geschlossen";label.append(tag)}
      tag.hidden=!shut;label.classList.toggle('sal-turno-cerrado',shut);
      r.disabled=shut||label.hidden;
      if(shut&&r.checked){r.checked=false;r.dispatchEvent(new Event('change',{bubbles:true}))}
    }
  }
  const hour=t=>{const [h,m]=t.split(':').map(Number);return (h%12||12)+':'+String(m).padStart(2,'0')+(h>=12?" Uhr nachmittags":" Uhr vormittags")};
  function tellDeadline(){
    if(!policy)return;
    deadline.classList.remove('sal-mal');
    const list=turns();
    deadline.textContent=(list?"Sie können am selben Tag buchen. Buchungsschluss je Termin: "+list.map(([,t])=>hour(t)).join(' · '):"Buchungsschluss am Vortag um "+hour(policy.cutoff))+" (dominikanische Zeit)."+
      (invite?(waiver()?" Kurzfristige Einladung für "+policy.special.split('-').reverse().join('/')+'.':" Die Einladung ist nicht verfügbar."):'');
  }
  function reason(s){
    if(!s)return '';
    if(!policy)return "Kalender wird geladen. In wenigen Sekunden erneut versuchen.";
    if(s<now())return "Datum liegt in der Vergangenheit. Anderes Datum wählen.";
    if(policy.blocked.includes(s))return "Datum gesperrt. Anderes Datum wählen.";
    const md=s.slice(5);
    if(md==='12-25'||md==='01-01')return "Keine Abfahrt an diesem Datum. Anderes Datum wählen.";
    const day=at(s).getUTCDay();
    if(slug==='isla-catalina'&&(day===0||day===6))return "Catalina fährt Montag bis Freitag. Anderen Tag wählen.";
    if(slug==='adventure-park-noche'&&(day===0||day===1))return "Das Nachterlebnis findet Dienstag bis Samstag statt. Wählen Sie einen anderen Tag.";
    if(slug==='samana'&&day===0)return "Samaná fährt sonntags nicht. Anderen Tag wählen.";
    if(waiver()&&s===policy.special)return '';
    const list=turns(),limit=list?Date.parse(s+'T'+list.map(([,t])=>t).sort().pop()+':00Z'):Date.parse(s+'T'+policy.cutoff+':00Z')-86400000;
    if(clock().getTime()>=limit)return "Buchungsschluss für dieses Datum. Anderen Termin wählen oder WhatsApp fragen.";
    return '';
  }
  async function refresh(){
    if(loading||document.hidden)return;
    loading=true;
    try{
      const response=await fetch(endpoint,{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},
        body:JSON.stringify({calendar:true,tour:slug,invite}),cache:'no-store',signal:AbortSignal.timeout(18000)});
      const result=await response.json();
      if(!response.ok||!result.ok||!result.clock||!result.cutoff||!Array.isArray(result.blocked))throw Error();
      anchor=Date.parse(result.clock+'Z');stamp=performance.now();policy=result;retries=0;
      if(initial&&waiver())field.value=policy.special;
      initial=false;
      tellDeadline();
    }catch{
      policy=null;
      deadline.classList.add('sal-mal');
      deadline.textContent="Buchungsschluss nicht abrufbar. Kalender erneut öffnen oder WhatsApp fragen.";
      if(retries++<2)setTimeout(()=>{if(!policy)refresh()},3000);
    }
    finally{
      loading=false;
      const previous=field.validationMessage;
      validate();refreshDialog();
      if(field.value&&(previous!==field.validationMessage||!field.dataset.checked)){
        field.dataset.checked='1';field.dispatchEvent(new Event('change',{bubbles:true}));
      }
    }
  }
  function validate(){
    field.min=now();
    wa.href='https://wa.me/18299772410?text='+encodeURIComponent("Hallo, Beditours. Gibt es kurzfristig noch Plätze für "+document.querySelector('main h1').textContent.trim()+(field.value?" am "+field.value.split('-').reverse().join('/'):'')+'?');
    const problem=reason(field.value);
    field.setCustomValidity(problem);
    if(problem)field.setAttribute('aria-invalid','true');else field.removeAttribute('aria-invalid');
    if(notice)notice.textContent=problem;
    tellDeadline();paintTurns();
    return problem;
  }
  // Adventure Park: el paquete o el hotel pueden cambiar los turnos disponibles.
  window.btCheckDay=validate;
  // La tira de días de la reserva (diseno.js) usa la misma regla que el calendario.
  window.btDayProblem=s=>policy?reason(s):null;
  field.addEventListener('input',validate);
  field.addEventListener('change',validate);
  const form=field.form||document.getElementById('bt-form');
  form.addEventListener('reset',()=>queueMicrotask(validate));
  form.addEventListener('submit',event=>{
    if(validate()){event.preventDefault();event.stopImmediatePropagation();field.reportValidity()}
  },true);
  window.addEventListener('pageshow',refresh);
  document.addEventListener('visibilitychange',refresh);
  setInterval(()=>{if(!document.hidden&&(field.value||document.querySelector('.salidas-modal[open]')))refresh()},60000);
  setInterval(()=>{
    if(document.hidden||!policy)return;
    if(field.value===now())paintTurns();
    if(field.value&&reason(field.value)!==(field.validity.customError?field.validationMessage:'')){
      validate();field.dispatchEvent(new Event('change',{bubbles:true}));
    }
    if(clock().getUTCSeconds()===0)refreshDialog();
  },1000);
  refresh();
  validate();
  if(!window.HTMLDialogElement||!HTMLDialogElement.prototype.showModal)return;
  const dlg=document.createElement('dialog');
  dlg.className='salidas-modal';
  dlg.setAttribute('aria-labelledby','salidas-title');
  dlg.innerHTML="<div class=\"sal-head\"><h2 id=\"salidas-title\">Ausflugsdatum</h2><button type=\"button\" aria-label=\"Kalender schließen\">×</button></div><p class=\"sal-copy\"></p><div class=\"sal-month\"><button type=\"button\" aria-label=\"Vorheriger Monat\">‹</button><strong aria-live=\"polite\"></strong><button type=\"button\" aria-label=\"Nächster Monat\">›</button></div><div class=\"sal-labels\" aria-hidden=\"true\"><span>Mo</span><span>Di</span><span>Mi</span><span>Do</span><span>Fr</span><span>Sa</span><span>So</span></div><div class=\"sal-days\"></div><p class=\"sal-note\">Durchgestrichene Tage sind geschlossen. Plätze werden separat geprüft.</p>";
  document.body.append(dlg);
  dlg.querySelector('.sal-copy').textContent=root.querySelector('.sal-help').textContent;
  const label=dlg.querySelector('strong'),grid=dlg.querySelector('.sal-days');
  const [close,prev,next]=dlg.querySelectorAll('button');
  const monthFmt=new Intl.DateTimeFormat("de",{month:'long',year:'numeric',timeZone:'UTC'});
  const longFmt=new Intl.DateTimeFormat("de",{dateStyle:'full',timeZone:'UTC'});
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
    refresh();field.min=now();
    month=at((field.value>=field.min?field.value:field.min).slice(0,7)+'-01');
    render();dlg.showModal();
    (grid.querySelector('[aria-pressed=true]')||grid.querySelector(':enabled')||next).focus({preventScroll:true});
  }
  refreshDialog=()=>{if(dlg.open){const active=document.activeElement?.dataset.day;render();if(active)grid.querySelector('[data-day="'+active+'"]')?.focus({preventScroll:true})}};
  trigger.onclick=open;
  trigger.hidden=false;root.classList.add('sal-ready');
  field.addEventListener('click',open);
  field.addEventListener('keydown',e=>{if(e.key==='F4'||(e.altKey&&e.key==='ArrowDown'))open(e)});
})();
