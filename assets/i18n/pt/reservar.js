(() => {
  const $ = id => document.getElementById(id);
  const panel=$('bt-panel'), form=$('bt-form'), start=$('bt-start'), submit=$('bt-submit');
  const tour=panel.dataset.tour, title=document.querySelector('main h1').textContent.trim();
  const boat=tour==='lancha-privada'||tour==='barco-privado', buggy=tour==='buggy';
  const people=$('bt-count'), date=boat?$('date'):$('bt-date'), pickup=boat?$('hotel'):$('bt-pickup');
  function buttonText(){
    if(boat)return "Solicitar disponibilidade";
    const method=form.querySelector('input[name="payment_method"]:checked')?.value;
    return method==='card'?"Reservar e pagar com cartão":method==='paypal'?"Reservar e continuar para PayPal":"Confirmar reserva";
  }
  form.addEventListener('change',()=>{if(!busy&&!done)submit.textContent=buttonText()});
  const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santo_Domingo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const key='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhnaWl1dGRzdGdxZG9ydmRveXd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NjgyOTksImV4cCI6MjExMzE0NDI5OX0.-J0Ci45Z8U0Q6fyJoRl8EfWAQ3srT_QG5S38OkfE9GY';
  const api='https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/create-reservation';
  const usd=n=>'US$'+n.toLocaleString('en-US');
  let busy=false,done=false,last=null;
  const controls=$('saona');
  const quote=()=>{
    const q=calc();
    const info={tour,origin:boat?'Bayahibe':buggy?'Punta Cana':$('origin').value};
    let detail, valid=true;
    if(boat){
      const index=Array.from(document.querySelectorAll('input[name="group-size"]')).findIndex(o=>o.checked);
      const tier=tiers[index];
      if(!tier)return {valid:false,info};
      const [low,high]=tier;
      people.min=low;people.max=high;people.placeholder="Entre "+low+' y '+high;
      $('bt-range').textContent="Grupo selecionado de "+low+" a "+high+" pessoas, incluindo bebês.";
      info.group_size=people.valueAsNumber;
      info.hotel_zone=$('zone').value.trim();
      detail="Grupo de "+low+" a "+high+" pessoas · Embarque em Bayahíbe";
    }else if(buggy){
      valid=q.ok;
      Object.assign(info,{group_size:people.valueAsNumber,buggy_shift:Number(q.turno),buggy_double:q.d,buggy_family:q.f});
      detail="Turno "+(q.turno||"a selecionar")+" · Duplos "+q.d+" · Familiares "+q.f;
    }else{
      valid=q.valid;
      Object.assign(info,{adults:counts.adult,children:counts.child,infants:counts.baby});
      detail="Total de pessoas: "+(counts.adult+counts.child+counts.baby)+" · Saída de "+$('origin').selectedOptions[0].textContent;
    }
    $('bt-summary').textContent=title+(q.label?' · '+q.label:'')+' · '+usd(q.total||q.t||0)+'\n'+detail;
    return {valid,info,label:q.label};
  };
  function update(){
    if(busy||done)return;
    const {valid}=quote();
    start.disabled=!valid;submit.disabled=!valid||date.validity.customError;
    $('bt-status').textContent=valid?'':(buggy?"Escolha um turno e pelo menos um veículo acima.":"Revise as quantidades de passageiros.");
  }
  function show(){
    panel.hidden=false;
    if(!done){
      if(boat&&!form.contains(pickup)){
        const fields=$('bt-fields');
        const parts=[date.closest('[data-salidas]'),pickup.closest('label'),$('zone').closest('label')];
        fields.prepend(...parts);
        pickup.required=true;pickup.minLength=2;pickup.maxLength=200;
        $('zone').maxLength=120;
      }
      date.min=today();date.required=true;update();
    }
    panel.scrollIntoView({behavior:'smooth',block:'start'});
  }
  start.addEventListener('click',show);
  {date.addEventListener('input',update);date.addEventListener('change',update)}
  controls.addEventListener('change',update);
  controls.querySelectorAll('.qty-btn,.vehicle-btn').forEach(button=>button.addEventListener('click',update));
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(done||busy||!form.reportValidity())return;
    const {info,valid,label}=quote();
    const tourName=title+(label?' · '+label:'');
    if(!valid){update();return}
    const data=new FormData(form);
    const body={...info,invite:window.bookingInvite(),customer_name:$('bt-name').value.trim(),excursion_date:date.value,pickup:pickup.value.trim(),
      email:$('bt-email').value.trim(),whatsapp:window.beditoursPhone ? window.beditoursPhone() : $('bt-phone').value.replace(/[\s().-]/g,''),
      notes:'Idioma: '+data.get('notice_lang'),whatsapp_opt_in:$('bt-wa').checked, payment_method:boat?'request':data.get('payment_method'),website:data.get('website')};
    const note=$('bt-status');
    if(!/^\+[1-9]\d{6,14}$/.test(body.whatsapp)){note.textContent="Inclua código do país. Exemplo: +1 809 000 0000.";$('bt-phone').focus();return}
    if(body.customer_name.split(/\s+/).length<2){note.textContent="Digite nome e sobrenome.";$('bt-name').focus();return}
    if(boat){
      if(data.get('regreso')<=data.get('salida')){note.textContent=$('bt-time-error').textContent;$('bt-return').focus();return}
      const plan=String(data.get('plan')||'').replace(/\s+/g,' ').trim();
      body.notes+='\nDestino: '+data.get('destino')+' · Salida: '+data.get('salida')+' · Regreso: '+data.get('regreso')+(plan?' · Tiempo en cada lugar: '+plan:'');
    }
    const signature=JSON.stringify(body);
    if(!last||signature!==last.signature)last={signature,id:crypto.randomUUID()};
    busy=true;note.textContent='';submit.textContent="Registrando…";
    const enabled=[...controls.querySelectorAll('input,button,select'),...form.elements].filter(n=>!n.disabled);
    enabled.forEach(n=>n.disabled=true);
    try{
      const response=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json',apikey:key,Authorization:'Bearer '+key},body:JSON.stringify({...body,request_id:last.id}),signal:AbortSignal.timeout(22000)});
      const saved=await response.json().catch(()=>null);
      if(!response.ok||!saved?.ok||!saved.reference){note.textContent=saved?.message||"Não foi possível verificar. Tente com os mesmos dados.";return}
      done=true;
      window.dispatchEvent(new CustomEvent("bt-registered",{detail:{proof:last.id,ref:saved.reference}}));
      const status=saved.paypal_link&&saved.payment_status!=='paid'?"Pagamento pendente":({pending:"Aguardando confirmação",confirmed:"Confirmada",cancelled:"Cancelada",completed:"Concluída"})[saved.reservation_status];
      const method=body.payment_method==='card'?"Cartão":body.payment_method==='paypal'?'PayPal':"Dinheiro";
      $('bt-code').textContent=saved.reference;
      $('bt-detail').textContent=[tourName+' · '+body.excursion_date.split('-').reverse().join('/'), "Pessoas: "+saved.passenger_count+' · '+usd(saved.total_usd),"Reserva: "+status,"Pagamento: "+method+' · '+(saved.payment_status==='paid'?"Pago":"Pendente")].join('\n');
      if(boat){
        $('bt-detail').textContent=[tourName+' · '+body.excursion_date.split('-').reverse().join('/'),"Pessoas: "+saved.passenger_count+' · '+usd(saved.total_usd),
          "Adiantamento após aprovação (40%): "+usd(saved.total_usd*2/5),"Saldo após adiantamento (60%): "+usd(saved.total_usd*3/5)].join('\n')+'\n'+data.get('destino')+' · '+data.get('salida')+' – '+data.get('regreso');
        if(saved.tracking){
          const track=$('bt-track'),copy=$('bt-copy-track');
          track.href='/pt/pago#solicitud='+saved.tracking;track.hidden=false;
          if(copy){
            copy.hidden=false;copy.onclick=async()=>{
              try{await navigator.clipboard.writeText(track.href);copy.textContent="Link copiado"}
              catch{copy.textContent="Abra o link e copie pelo navegador"}
            };
          }
        }
      }else{
        const pp=$('bt-pay-online');
        pp.hidden=!saved.paypal_link;
        if(saved.paypal_link){
          pp.href='/pt/pago'+(body.payment_method==='card'?'?metodo=tarjeta':'')+'#'+saved.paypal_link;
          pp.textContent=saved.payment_status==='paid'?"Ver pagamento":"Pagar total · "+usd(saved.total_usd);
          if(saved.payment_status!=='paid')$('bt-detail').textContent+="\nVocê pode pagar agora. Se interromper, volte ao link.";
        }
      }
      $('bt-contact').href='https://wa.me/18299772410?text='+encodeURIComponent('Hola, Beditour. Quiero dar seguimiento a mi reserva '+saved.reference+' de '+tourName+'.');
      form.hidden=true;$('bt-receipt').hidden=false;start.textContent=boat?"Ver minha solicitação":"Ver minha reserva";
      show();
      if(!boat&&['card','paypal'].includes(body.payment_method))window.btStartOnline?.(saved,body.payment_method);
    }catch{note.textContent="Não sabemos se salvou. Tente com os mesmos dados para evitar duplicatas."}
    finally{busy=false;enabled.forEach(n=>n.disabled=false);submit.textContent=buttonText();if(done){controls.querySelectorAll('input,button,select').forEach(n=>n.disabled=n!==start)}else updateAfterFailure()}
  });
  function updateAfterFailure(){const message=$('bt-status').textContent;update();$('bt-status').textContent=message}
  $('bt-again').addEventListener('click',e=>{e.preventDefault();location.reload()});
  start.hidden=false;update();
})();
