(() => {
  const $ = id => document.getElementById(id);
  const panel=$('bt-panel'), form=$('bt-form'), start=$('bt-start'), submit=$('bt-submit');
  const tour=panel.dataset.tour, title=document.querySelector('main h1').textContent.trim();
  const boat=tour==='lancha-privada'||tour==='barco-privado', buggy=tour==='buggy', jet=tour==='jet-ski-punta-cana', park=tour.startsWith('adventure-park'), deposit=tour==='adventure-park-privado';
  const people=$('bt-count'), date=boat?$('date'):$('bt-date'), pickup=boat?$('hotel'):$('bt-pickup');
  // Lancha: desde pasado mañana se paga el anticipo directamente. Para mañana se comprueba la disponibilidad.
  const directDay=()=>{
    if(tour!=='lancha-privada'||!date.value||window.bookingInvite?.())return false;
    const day=new Date(today()+'T00:00:00Z');day.setUTCDate(day.getUTCDate()+2);
    return date.value>=day.toISOString().slice(0,10);
  };
  function explain(){
    const mode=$('bt-mode');if(!mode||!date.value)return;
    mode.textContent=directDay()?'Paga ahora el anticipo del 40 % y tu reserva queda confirmada. El 60 % restante se paga justo antes de embarcar.':'Para mañana primero comprobamos que haya una lancha disponible. Envía tu solicitud sin pagar; cuando la aprobemos podrás pagar el anticipo del 40 %.';
  }
  function buttonText(){
    if(deposit||(boat&&directDay()))return 'Reservar y pagar el 40 %';
    if(boat||jet)return 'Enviar solicitud';
    const method=form.querySelector('input[name="payment_method"]:checked')?.value;
    return method==='card'?'Reservar y pagar con tarjeta':method==='paypal'?'Reservar y continuar a PayPal':'Confirmar reserva';
  }
  form.addEventListener('change',()=>{if(!busy&&!done)submit.textContent=buttonText()});
  const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santo_Domingo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const key='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhnaWl1dGRzdGdxZG9ydmRveXd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NjgyOTksImV4cCI6MjExMzE0NDI5OX0.-J0Ci45Z8U0Q6fyJoRl8EfWAQ3srT_QG5S38OkfE9GY';
  const api='https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/create-reservation';
  const usd=n=>'US$'+n.toLocaleString('en-US');
  let busy=false,done=false,last=null;
  // Personas: solo se ofrecen las que caben en el grupo o en las unidades elegidas.
  function fillPeople(low,high){
    const range=low+'-'+high;if(people.dataset.range===range)return;
    const kept=people.value;people.dataset.range=range;
    people.replaceChildren(people.options[0]);
    for(let n=low;n<=high;n++)people.add(new Option(n,n));
    people.value=Number(kept)>=low&&Number(kept)<=high?kept:'';
  }
  const controls=$('saona');
  const quote=()=>{
    const q=calc();
    const info={tour,origin:boat?'Bayahibe':buggy||jet?'Punta Cana':park?q.origin:$('origin').value};
    let detail, valid=true;
    if(boat){
      const index=Array.from(document.querySelectorAll('input[name="group-size"]')).findIndex(o=>o.checked);
      const tier=tiers[index];
      if(!tier||!form.elements.destino.value)return {valid:false,info};
      const [low,high]=tier;
      fillPeople(low,high);
      $('bt-range').textContent='Grupo seleccionado de '+low+' a '+high+' personas, incluidos los bebés.';
      info.group_size=Number(people.value);
      info.hotel_zone=$('zone').value.trim();
      detail='Grupo de '+low+' a '+high+' personas · Embarque en Bayahíbe';
    }else if(buggy){
      valid=q.ok;fillPeople(q.count||1,q.seats||1);
      $('bt-range').textContent=q.ok?'Máximo '+q.seats+' personas en las unidades que elegiste.':'';
      Object.assign(info,{group_size:Number(people.value),buggy_shift:Number(q.turno),buggy_double:q.vehicles.double,buggy_family:q.vehicles.family,buggy_kayo:q.vehicles.kayo,buggy_kayo_family:q.vehicles.kayo_family,buggy_atv:q.vehicles.atv});
      detail=(q.turno?'Turno '+q.turno+' · '+q.range+' · ':'')+(q.list||'0');
    }else if(jet){
      valid=q.ok;
      Object.assign(info,{jetski_shift:Number(q.turno),jetski_single:q.units.single,jetski_double:q.units.double});
      detail=(q.range?'Turno '+q.range+' · ':'')+(q.list||'0')+' · Personas: '+q.people;
    }else if(park){
      info.tour='adventure-park';
      Object.assign(info,{group_size:q.people,park_code:q.code,park_shift:Number(q.turno),park_solo:q.single});
      detail=(q.turno&&q.turno!=='4'&&!deposit?'Turno '+q.turno+' · ':'')+'Personas: '+q.people+(deposit?'\nAnticipo (40 %): '+usd(Math.floor(q.total*2/5)):'');
    }else{
      valid=q.valid;
      Object.assign(info,{adults:counts.adult,children:counts.child,infants:counts.baby});
      detail='Personas en total: '+(counts.adult+counts.child+counts.baby)+' · Salida desde '+$('origin').selectedOptions[0].textContent;
    }
    $('bt-summary').textContent=title+(q.label?' · '+q.label:'')+' · '+usd(q.total||q.t||0)+'\n'+detail;
    return {valid,info,label:q.label};
  };
  function update(){
    if(busy||done)return;
    if(boat){explain();submit.textContent=buttonText()}
    const {valid}=quote();
    if(valid)$('bf-need').textContent='';
    submit.disabled=!valid||date.validity.customError;
    $('bt-status').textContent=valid?'':need();
  }
  // Qué falta en el primer paso.
  function need(){
    if(jet)return 'Elige al menos un jet ski.';
    if(buggy)return 'Elige al menos una unidad.';
    if(boat)return form.elements.destino.value?'Elige el tamaño de tu grupo.':'Elige la isla.';
    if(tour==='samana'&&!document.querySelector('input[name="sam-version"]:checked'))return 'Elige cuándo vienes.';
    // Salida con mínimo de personas (Catalina y Saona VIP desde Santo Domingo): dice cuántas faltan.
    return (['isla-catalina','saona-vip-4-playas'].includes(tour)&&$('minimum').textContent)||'Indica cuántos van.';
  }
  function show(){
    if(!done&&!quote().valid){$('bf-need').textContent=need();return}
    panel.hidden=false;
    if(!done){
      date.min=today();date.required=true;update();
    }
    panel.scrollIntoView({behavior:'smooth',block:'start'});
  }
  start.addEventListener('click',show);
  {date.addEventListener('input',update);date.addEventListener('change',update)}
  controls.addEventListener('change',update);form.addEventListener('change',update);
  if(park)$('bt-pickup').addEventListener('input',()=>setTimeout(update));
  controls.querySelectorAll('.qty-btn,.vehicle-btn').forEach(button=>button.addEventListener('click',update));
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(done||busy||!form.reportValidity())return;
    const {info,valid,label}=quote();
    const tourName=title+(label?' · '+label:'');
    if(!valid){update();return}
    const data=new FormData(form);
    const body={...info,invite:window.bookingInvite(),customer_name:$('bt-name').value.trim(),excursion_date:date.value,pickup:buggy&&window.btTransport?.()==='own'?'Rancho':pickup.value.trim(),
      email:$('bt-email').value.trim(),whatsapp:window.beditoursPhone ? window.beditoursPhone() : $('bt-phone').value.replace(/[\s().-]/g,''),
      notes:'Idioma: '+data.get('notice_lang')+(window.btTransportNote?window.btTransportNote():''),transport:window.btTransport?window.btTransport():undefined,whatsapp_opt_in:true,contact:'whatsapp', payment_method:boat||deposit?'request':data.get('payment_method'),website:data.get('website')};
    // Zonas sin recogida: el cliente recibe el punto de encuentro como lugar y su hotel queda en las observaciones.
    const meeting=window.btMeeting?.(data.get('notice_lang'));
    if(meeting){body.notes=body.notes.replace('\nTransporte: recogida en el hotel.','\nTransporte: punto de encuentro, sin recogida en el hotel.')+'\nHotel del cliente: '+body.pickup;body.pickup=meeting}
    const taxi=window.btTaxi?.();
    if(taxi)body.notes+=taxi.note;
    const note=$('bt-status');
    if(!/^\+[1-9]\d{6,14}$/.test(body.whatsapp)){note.textContent='Incluye el código de país. Ejemplo: +1 809 000 0000.';$('bt-phone').focus();return}
    if(body.customer_name.split(/\s+/).length<2){note.textContent='Escribe tu nombre y apellido.';$('bt-name').focus();return}
    if(window.btTransport&&!window.btTransport()){note.textContent='Elige cómo llegas al muelle para continuar.';const bt=document.querySelector('input[name="transport"]');if(bt)bt.focus();return}
    if(boat){body.notes+='\nDestino: '+data.get('destino');body.policy_accepted=$('bt-policy').checked}
    if(jet||deposit)body.policy_accepted=$('bt-policy').checked;
    const signature=JSON.stringify(body);
    if(!last||signature!==last.signature)last={signature,id:window.btOnce?.id('r'+signature)||crypto.randomUUID()};
    busy=true;note.textContent='No cierres ni recargues esta página.';submit.textContent='Registrando…';
    const enabled=[...controls.querySelectorAll('input,button,select'),...form.elements].filter(n=>!n.disabled);
    enabled.forEach(n=>n.disabled=true);
    form.setAttribute('aria-busy','true');submit.setAttribute('aria-busy','true');
    try{
      const response=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json',apikey:key,Authorization:'Bearer '+key},body:JSON.stringify({...body,...window.beditoursFound?.(),request_id:last.id}),signal:AbortSignal.timeout(22000)});
      const saved=await response.json().catch(()=>null);
      if(!response.ok||!saved?.ok||!saved.reference){
        // La reserva guardada con este código ya cambió: el próximo intento lleva uno nuevo.
        if(response.status===409&&saved?.code!=='NO_AVAILABILITY'){window.btOnce?.forget(last.id);last=null}
        note.textContent=saved?.message||'No pudimos verificar tu solicitud. Vuelve a intentar con los mismos datos.';return}
      done=true;note.textContent='';
      $('bt-receipt').querySelector('h2,h3,strong')?.classList.toggle('bt-done',!saved.paypal_link||saved.payment_status==='paid');
      window.dispatchEvent(new CustomEvent("bt-registered",{detail:{proof:last.id,ref:saved.reference}}));
      const status=saved.paypal_link&&saved.payment_status!=='paid'?'Pago pendiente':({pending:'Pendiente de confirmación',confirmed:'Confirmada',cancelled:'Cancelada',completed:'Completada'})[saved.reservation_status];
      const method=body.payment_method==='card'?'Tarjeta':body.payment_method==='paypal'?'PayPal':'Efectivo';
      $('bt-code').textContent=saved.reference;
      $('bt-detail').textContent=[tourName+' · '+body.excursion_date.split('-').reverse().join('/'), 'Personas: '+saved.passenger_count+' · '+usd(saved.total_usd),'Reserva: '+status,'Pago: '+method+' · '+(saved.payment_status==='paid'?'Ejecutado':'Pendiente')].join('\n');
      const direct=(boat||deposit)&&saved.availability==='approved'&&saved.paypal_link;
      if(boat||deposit){
        $('bt-detail').textContent=[tourName+' · '+body.excursion_date.split('-').reverse().join('/'),'Personas: '+saved.passenger_count+' · '+usd(saved.total_usd),
          (direct?'Anticipo (40 %): ':'Anticipo al aprobar la fecha (40 %): ')+usd(Math.floor(saved.total_usd*2/5)),'Saldo tras el anticipo (60 %): '+usd(saved.total_usd-Math.floor(saved.total_usd*2/5))].join('\n')+(boat?'\n'+data.get('destino'):'');
        if(saved.tracking){
          const track=$('bt-track'),copy=$('bt-copy-track');
          track.href='/pago#solicitud='+saved.tracking;track.hidden=false;
          if(direct){track.href='/pago?paso=anticipo#'+saved.paypal_link;track.textContent='Pagar el anticipo';$('bt-receipt-title').textContent='Falta pagar el anticipo'}
          if(copy){
            copy.hidden=false;copy.onclick=async()=>{
              try{await navigator.clipboard.writeText(track.href);copy.textContent='Enlace copiado'}
              catch{copy.textContent='Abre el enlace y cópialo desde tu navegador'}
            };
          }
        }
      }else{
        if(jet)$('bt-detail').textContent+='\nNo has pagado nada. Comprobamos la disponibilidad y te respondemos.';
        if(meeting)$('bt-detail').textContent+='\nPunto de encuentro: '+meeting+'\nMás adelante te daremos la hora exacta de encuentro.';
        if(taxi)$('bt-detail').textContent+='\n'+taxi.text;
        if(buggy&&body.transport==='own')$('bt-detail').textContent+='\nVas directo al rancho. Hora de llegada: '+calc().range+'\nUbicación: '+'https://maps.google.com/?q=18.735775,-68.547382';
        else if(body.transport==='own')$('bt-detail').textContent+='\nElegiste ir por tu cuenta al muelle. Punto de encuentro: el muelle (te confirmamos la hora exacta).';
        const pp=$('bt-pay-online');
        pp.hidden=!saved.paypal_link;
        if(saved.paypal_link){
          pp.href='/pago'+(body.payment_method==='card'?'?metodo=tarjeta':'')+'#'+saved.paypal_link;
          pp.textContent=saved.payment_status==='paid'?'Ver el pago':'Pagar el total · '+usd(saved.total_usd);
          if(saved.payment_status!=='paid')$('bt-detail').textContent+='\nPuedes pagar ahora. Si se interrumpe el proceso, vuelve a este enlace para continuar.';
        }
      }
      $('bt-contact').href='https://wa.me/18299772410?text='+encodeURIComponent('Hola, Beditours. Quiero dar seguimiento a mi reserva '+saved.reference+' · '+tourName+'.');
      form.hidden=true;$('bt-receipt').hidden=false;start.textContent=boat||jet?'Ver mi solicitud':'Ver mi reserva';
      show();
      if(direct)location.assign('/pago?paso=anticipo#'+saved.paypal_link);
      if(!boat&&!jet&&['card','paypal'].includes(body.payment_method))window.btStartOnline?.(saved,body.payment_method);
    }catch{note.textContent='No pudimos comprobar si la solicitud se guardó. Reintenta con los mismos datos para evitar duplicados.'}
    finally{busy=false;form.removeAttribute('aria-busy');submit.removeAttribute('aria-busy');enabled.forEach(n=>n.disabled=false);submit.textContent=buttonText();if(done){controls.querySelectorAll('input,button,select').forEach(n=>n.disabled=n!==start)}else updateAfterFailure()}
  });
  function updateAfterFailure(){const message=$('bt-status').textContent;update();$('bt-status').textContent=message}
  $('bt-again').addEventListener('click',e=>{e.preventDefault();if(last)window.btOnce?.forget(last.id);location.reload()});
  start.hidden=false;update();
})();
