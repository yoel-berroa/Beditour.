(() => {
  const $ = id => document.getElementById(id);
  const panel=$('bt-panel'), form=$('bt-form'), start=$('bt-start'), submit=$('bt-submit');
  const tour=panel.dataset.tour, title=document.querySelector('main h1').textContent.trim();
  const boat=tour==='lancha-privada'||tour==='barco-privado', buggy=tour==='buggy';
  const people=$('bt-count'), date=boat?$('date'):$('bt-date'), pickup=boat?$('hotel'):$('bt-pickup');
  function buttonText(){
    if(boat)return "Demander la disponibilité";
    const method=form.querySelector('input[name="payment_method"]:checked')?.value;
    return method==='card'?"Réserver et payer par carte":method==='paypal'?"Réserver et continuer vers PayPal":"Confirmer la réservation";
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
      $('bt-range').textContent="Groupe choisi de "+low+" à "+high+" personnes, bébés compris.";
      info.group_size=people.valueAsNumber;
      info.hotel_zone=$('zone').value.trim();
      detail="Groupe de "+low+" à "+high+" personnes · Embarquement à Bayahíbe";
    }else if(buggy){
      valid=q.ok;
      Object.assign(info,{group_size:people.valueAsNumber,buggy_shift:Number(q.turno),buggy_double:q.d,buggy_family:q.f});
      detail="Créneau "+(q.turno||"à choisir")+" · Doubles "+q.d+" · Familiaux "+q.f;
    }else{
      valid=q.valid;
      Object.assign(info,{adults:counts.adult,children:counts.child,infants:counts.baby});
      detail="Total de personnes : "+(counts.adult+counts.child+counts.baby)+" · Départ de "+$('origin').selectedOptions[0].textContent;
    }
    $('bt-summary').textContent=title+(q.label?' · '+q.label:'')+' · '+usd(q.total||q.t||0)+'\n'+detail;
    return {valid,info,label:q.label};
  };
  function update(){
    if(busy||done)return;
    const {valid}=quote();
    start.disabled=!valid;submit.disabled=!valid||date.validity.customError;
    $('bt-status').textContent=valid?'':(buggy?"Choisissez un créneau et au moins un véhicule.":"Vérifiez les quantités de passagers.");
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
    if(!/^\+[1-9]\d{6,14}$/.test(body.whatsapp)){note.textContent="Indiquez l'indicatif. Exemple : +1 809 000 0000.";$('bt-phone').focus();return}
    if(body.customer_name.split(/\s+/).length<2){note.textContent="Saisissez votre prénom et nom.";$('bt-name').focus();return}
    if(boat){
      if(data.get('regreso')<=data.get('salida')){note.textContent=$('bt-time-error').textContent;$('bt-return').focus();return}
      const plan=String(data.get('plan')||'').replace(/\s+/g,' ').trim();
      body.notes+='\nDestino: '+data.get('destino')+' · Salida: '+data.get('salida')+' · Regreso: '+data.get('regreso')+(plan?' · Tiempo en cada lugar: '+plan:'');
    }
    const signature=JSON.stringify(body);
    if(!last||signature!==last.signature)last={signature,id:crypto.randomUUID()};
    busy=true;note.textContent='';submit.textContent="Enregistrement…";
    const enabled=[...controls.querySelectorAll('input,button,select'),...form.elements].filter(n=>!n.disabled);
    enabled.forEach(n=>n.disabled=true);
    try{
      const response=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json',apikey:key,Authorization:'Bearer '+key},body:JSON.stringify({...body,request_id:last.id}),signal:AbortSignal.timeout(22000)});
      const saved=await response.json().catch(()=>null);
      if(!response.ok||!saved?.ok||!saved.reference){note.textContent=saved?.message||"Demande non vérifiée. Réessayez avec les mêmes informations.";return}
      done=true;
      window.dispatchEvent(new CustomEvent("bt-registered",{detail:{proof:last.id,ref:saved.reference}}));
      const status=saved.paypal_link&&saved.payment_status!=='paid'?"Paiement en attente":({pending:"En attente de confirmation",confirmed:"Confirmée",cancelled:"Annulée",completed:"Terminée"})[saved.reservation_status];
      const method=body.payment_method==='card'?"Carte":body.payment_method==='paypal'?'PayPal':"Espèces";
      $('bt-code').textContent=saved.reference;
      $('bt-detail').textContent=[tourName+' · '+body.excursion_date.split('-').reverse().join('/'), "Personnes : "+saved.passenger_count+' · '+usd(saved.total_usd),"Réservation : "+status,"Paiement : "+method+' · '+(saved.payment_status==='paid'?"Payé":"En attente")].join('\n');
      if(boat){
        $('bt-detail').textContent=[tourName+' · '+body.excursion_date.split('-').reverse().join('/'),"Personnes : "+saved.passenger_count+' · '+usd(saved.total_usd),
          "Acompte après approbation (40 %) : "+usd(saved.total_usd*2/5),"Solde après acompte (60 %) : "+usd(saved.total_usd*3/5)].join('\n')+'\n'+data.get('destino')+' · '+data.get('salida')+' – '+data.get('regreso');
        if(saved.tracking){
          const track=$('bt-track'),copy=$('bt-copy-track');
          track.href='/fr/pago#solicitud='+saved.tracking;track.hidden=false;
          if(copy){
            copy.hidden=false;copy.onclick=async()=>{
              try{await navigator.clipboard.writeText(track.href);copy.textContent="Lien copié"}
              catch{copy.textContent="Ouvrez le lien et copiez-le depuis le navigateur"}
            };
          }
        }
      }else{
        const pp=$('bt-pay-online');
        pp.hidden=!saved.paypal_link;
        if(saved.paypal_link){
          pp.href='/fr/pago'+(body.payment_method==='card'?'?metodo=tarjeta':'')+'#'+saved.paypal_link;
          pp.textContent=saved.payment_status==='paid'?"Voir le paiement":"Payer le total · "+usd(saved.total_usd);
          if(saved.payment_status!=='paid')$('bt-detail').textContent+="\nVous pouvez payer maintenant. En cas d'interruption, revenez à ce lien.";
        }
      }
      $('bt-contact').href='https://wa.me/18299772410?text='+encodeURIComponent('Hola, Beditour. Quiero dar seguimiento a mi reserva '+saved.reference+' de '+tourName+'.');
      form.hidden=true;$('bt-receipt').hidden=false;start.textContent=boat?"Voir ma demande":"Voir ma réservation";
      show();
      if(!boat&&['card','paypal'].includes(body.payment_method))window.btStartOnline?.(saved,body.payment_method);
    }catch{note.textContent="Enregistrement non vérifié. Réessayez avec les mêmes données pour éviter les doublons."}
    finally{busy=false;enabled.forEach(n=>n.disabled=false);submit.textContent=buttonText();if(done){controls.querySelectorAll('input,button,select').forEach(n=>n.disabled=n!==start)}else updateAfterFailure()}
  });
  function updateAfterFailure(){const message=$('bt-status').textContent;update();$('bt-status').textContent=message}
  $('bt-again').addEventListener('click',e=>{e.preventDefault();location.reload()});
  start.hidden=false;update();
})();
