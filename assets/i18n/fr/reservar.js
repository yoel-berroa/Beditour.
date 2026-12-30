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
    mode.textContent=directDay()?"Réglez maintenant l’acompte de 40 % et votre réservation est confirmée. Les 60 % restants se règlent juste avant l’embarquement.":"Pour demain, nous vérifions d’abord qu’un bateau est disponible. Envoyez votre demande sans payer ; une fois approuvée, vous pourrez régler l’acompte de 40 %.";
  }
  function buttonText(){
    if(deposit||(boat&&directDay()))return "Réserver et payer 40 %";
    if(boat||jet)return "Envoyer la demande";
    // Con la recogida por coordinar no se paga todavía.
    if(away())return "Confirmer la réservation";
    const method=form.querySelector('input[name="payment_method"]:checked')?.value;
    return method==='card'?"Réserver et payer par carte":method==='paypal'?"Réserver et continuer vers PayPal":"Confirmer la réservation";
  }
  form.addEventListener('change',()=>{if(!busy&&!done)submit.textContent=buttonText()});
  const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santo_Domingo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const key='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhnaWl1dGRzdGdxZG9ydmRveXd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NjgyOTksImV4cCI6MjExMzE0NDI5OX0.-J0Ci45Z8U0Q6fyJoRl8EfWAQ3srT_QG5S38OkfE9GY';
  const api='https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/create-reservation';
  const usd=n=>'US$'+n.toLocaleString('en-US');
  let busy=false,done=false,last=null;
 // Quien va por su cuenta: en las excursiones que no lo preguntaban. El hotel se oculta y el punto y la hora se confirman por WhatsApp.
 (()=>{
  if(boat||buggy||document.querySelector('input[name="transport"]')||!pickup)return;
  const w=({"es": ["¿Cómo quieres llegar?", "Recógeme en mi hotel", "Voy por mi cuenta", "No te recogeremos en el hotel: llegas por tu cuenta. Te enviaremos por WhatsApp el punto de encuentro exacto y la hora exacta de encuentro.", "Paga el día de la excursión, en el punto de encuentro."], "en": ["How will you get there?", "Pick me up at my hotel", "I will get there on my own", "We will not pick you up at your hotel: you get there on your own. We will message you on WhatsApp with the meeting point and time.", "Pay on the day of the excursion, at the meeting point."], "fr": ["Comment souhaitez-vous venir ?", "Venez me chercher à mon hôtel", "J’y vais par mes propres moyens", "Nous ne viendrons pas vous chercher à l’hôtel : vous venez par vos propres moyens. Nous vous enverrons par WhatsApp le point et l’heure de rendez-vous.", "Payez le jour de l’excursion, au point de rendez-vous."], "pt": ["Como você quer chegar?", "Busquem-me no meu hotel", "Vou por conta própria", "Não vamos buscar você no hotel: você chega por conta própria. Enviaremos pelo WhatsApp o ponto e o horário de encontro.", "Pague no dia do passeio, no ponto de encontro."], "it": ["Come vuoi arrivare?", "Venite a prendermi in hotel", "Arrivo per conto mio", "Non passeremo a prenderti in hotel: arrivi per conto tuo. Ti scriveremo su WhatsApp il punto e l’orario di incontro.", "Paga il giorno dell’escursione, al punto di incontro."], "de": ["Wie möchten Sie anreisen?", "Holen Sie mich am Hotel ab", "Ich reise selbst an", "Wir holen Sie nicht am Hotel ab: Sie reisen selbst an. Treffpunkt und Uhrzeit schicken wir Ihnen per WhatsApp.", "Zahlen Sie am Tag des Ausflugs am Treffpunkt."]})[document.documentElement.lang];
  if(!w)return;
  const PIER='Muelle (por su cuenta)',label=pickup.closest('label'),room=$('bt-room'),roomLabel=room?.closest('label'),card=pickup.closest('.bf-card');
  const box=document.createElement('fieldset');box.className='bf-how';
  const legend=document.createElement('legend');legend.textContent=w[0];box.append(legend);
  const radios=['pickup','own'].map((value,i)=>{const l=document.createElement('label'),r=document.createElement('input'),t=document.createElement('span');r.type='radio';r.name='transport';r.value=value;r.checked=!i;t.textContent=w[i+1];l.append(r,t);box.append(l);return r});
  const note=document.createElement('p');note.className='bf-note bf-pier';note.setAttribute('role','status');// Santo Domingo ya tiene punto y hora fijos.
  note.textContent=tour==='santo-domingo'?({"es": "No te recogeremos en el hotel: llegas por tu cuenta al Parque Nacional Los Tres Ojos a las 10:20 a. m.", "en": "We will not pick you up at your hotel: you get to Los Tres Ojos National Park on your own at 10:20 a.m.", "fr": "Nous ne viendrons pas vous chercher à l’hôtel : vous rejoignez le parc national Los Tres Ojos par vos propres moyens à 10 h 20.", "pt": "Não vamos buscar você no hotel: você chega por conta própria ao Parque Nacional Los Tres Ojos às 10:20.", "it": "Non passeremo a prenderti in hotel: raggiungi per conto tuo il Parco Nazionale Los Tres Ojos alle 10:20.", "de": "Wir holen Sie nicht am Hotel ab: Sie kommen um 10:20 Uhr selbst zum Nationalpark Los Tres Ojos."})[document.documentElement.lang]:jet?({es:'No te recogeremos en el hotel: llegas por tu cuenta. Te enviaremos el punto de encuentro exacto y la hora exacta de encuentro después de confirmar la disponibilidad.',en:'We will not pick you up at your hotel: you get there on your own. We give you the meeting point and time after confirming availability.',fr:'Nous ne viendrons pas vous chercher à l’hôtel : vous venez par vos propres moyens. Nous vous donnons le point et l’heure de rendez-vous après avoir confirmé la disponibilité.',pt:'Não vamos buscar você no hotel: você chega por conta própria. Informamos o ponto e o horário de encontro depois de confirmar a disponibilidade.',it:'Non passeremo a prenderti in hotel: arrivi per conto tuo. Ti diamo il punto e l’orario di incontro dopo aver confermato la disponibilità.',de:'Wir holen Sie nicht am Hotel ab: Sie reisen selbst an. Treffpunkt und Uhrzeit nennen wir Ihnen, nachdem wir die Verfügbarkeit bestätigt haben.'})[document.documentElement.lang]:w[3];note.hidden=true;
  // El parque es su propio punto de encuentro; la hora la damos nosotros.
  if(park){const P=({"es": ["No te recogeremos en el hotel: el punto de encuentro es Bávaro Adventure Park. La hora exacta de llegada te la damos por WhatsApp.", "Ver la ubicación en Google Maps"], "en": ["We will not pick you up at your hotel: the meeting point is Bávaro Adventure Park. We will send you the exact arrival time on WhatsApp.", "See the location on Google Maps"], "fr": ["Nous ne viendrons pas vous chercher à l’hôtel : le point de rendez-vous est Bávaro Adventure Park. Nous vous donnerons l’heure exacte d’arrivée par WhatsApp.", "Voir l’emplacement sur Google Maps"], "pt": ["Não vamos buscar você no hotel: o ponto de encontro é o Bávaro Adventure Park. Enviaremos pelo WhatsApp o horário exato de chegada.", "Ver a localização no Google Maps"], "it": ["Non passeremo a prenderti in hotel: il punto di incontro è il Bávaro Adventure Park. Ti daremo l’orario esatto di arrivo su WhatsApp.", "Vedi la posizione su Google Maps"], "de": ["Wir holen Sie nicht am Hotel ab: Treffpunkt ist der Bávaro Adventure Park. Die genaue Ankunftszeit schicken wir Ihnen per WhatsApp.", "Standort auf Google Maps ansehen"]})[document.documentElement.lang],a=document.createElement('a');a.href='https://maps.google.com/?q=18.608065,-68.386690';a.target='_blank';a.rel='noopener';a.textContent=P[1];note.textContent=P[0]+' ';note.append(a)}
  label.before(box,note);
  const step=card?.querySelector('.bf-step');if(step?.lastChild)step.lastChild.textContent=' '+w[0];
  const own=()=>radios[1].checked,extra=window.btTransportNote;
  window.btTransport=()=>own()?'own':'pickup';
  window.btTransportNote=()=>own()?(tour==='santo-domingo'?'\nTransporte: el cliente va por su cuenta. Encuentro a las 10:20 a. m. en el Parque Nacional Los Tres Ojos.':park?'\nTransporte: el cliente va por su cuenta. Punto de encuentro: Bávaro Adventure Park (https://maps.google.com/?q=18.608065,-68.386690); falta darle la hora exacta de llegada.':'\nTransporte: el cliente va por su cuenta (coordinar punto y hora de encuentro).'):extra?extra():'';
  const cash=form.querySelector('input[name="payment_method"][value="cash"]')?.closest('label')?.querySelector('small'),usual=cash?.textContent;
  let typed='';
  const sync=()=>{
   const alone=own();
   if(alone){if(pickup.value!==PIER)typed=pickup.value;pickup.value=PIER}else if(pickup.value===PIER)pickup.value=typed;
   pickup.required=!alone;label.hidden=alone;note.hidden=!alone;
   if(roomLabel){roomLabel.hidden=alone;if(alone)room.value=''}
   if(cash)cash.textContent=alone?w[4]:usual;
   pickup.dispatchEvent(new Event('input',{bubbles:true}));pickup.dispatchEvent(new Event('change',{bubbles:true}));
  };
  radios.forEach(r=>r.addEventListener('change',sync));
  addEventListener('pageshow',sync);
  try{if(sessionStorage.getItem('d-propio')){radios[1].checked=true;setTimeout(sync)}}catch{}
 })();
  // Se hospeda en otro lugar: reserva sin pagar y coordinamos la recogida. Las privadas, delfines y jet ski tienen lo suyo.
  const away=(()=>{
    if(document.getElementById('bf-own'))return ()=>window.btAway?.()===true;
    const free=()=>window.beditoursFree?.()===true;
    const first=document.querySelector('input[name="transport"]'),lang=document.documentElement.lang;
    if(boat||jet||deposit)return ()=>false;
    if(!first)return free;
    const w=({"es":["Estoy en otro lugar: coordinar mi recogida","Escribe arriba dónde te hospedas. Te damos por WhatsApp el precio del traslado, si lo hay, y la hora. No pagas nada hasta entonces."],"en":["I am staying elsewhere: arrange my pickup","Write above where you are staying. We will send you the transfer price, if any, and the time on WhatsApp. You pay nothing until then."],"fr":["Je loge ailleurs : organiser ma prise en charge","Indiquez ci-dessus où vous logez. Nous vous enverrons par WhatsApp le prix du transfert, s’il y en a un, et l’heure. Vous ne payez rien avant."],"pt":["Estou em outro lugar: combinar meu transporte","Escreva acima onde você está hospedado. Enviaremos pelo WhatsApp o preço do traslado, se houver, e o horário. Você não paga nada até lá."],"it":["Alloggio altrove: organizzare il mio trasferimento","Scrivi sopra dove alloggi. Ti invieremo su WhatsApp il prezzo del trasferimento, se previsto, e l’orario. Fino ad allora non paghi nulla."],"de":["Ich wohne woanders: Abholung vereinbaren","Geben Sie oben an, wo Sie wohnen. Preis für den Transfer, falls einer anfällt, und Uhrzeit schicken wir per WhatsApp. Bis dahin zahlen Sie nichts."]})[lang];
    if(!w)return free;
    const box=first.closest('fieldset')||first.closest('label').parentElement,l=document.createElement('label'),r=document.createElement('input'),t=document.createElement('span'),note=document.createElement('p');
    r.type='radio';r.name='transport';r.value='away';t.textContent=w[0];l.append(r,t);note.className='bf-note';note.textContent=w[1];note.hidden=true;box.append(l,note);
    const from=document.getElementById('origin');
    let zone=null;try{zone=localStorage.getItem('d-lugar')||sessionStorage.getItem('d-lugar')}catch{}
    const known=!!zone&&zone!=='otro';
    const sync=()=>{const offered=(!known||window.btSinRecogida)&&(!from||from.value==='Punta Cana');l.hidden=!offered;note.hidden=!offered||!r.checked};
    sync();
    form.addEventListener('change',sync);document.addEventListener('change',sync);document.addEventListener('bt-zona',sync);
    return ()=>free()||(!known||window.btSinRecogida)&&r.checked&&quote().info.origin==='Punta Cana';
  })();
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
      $('bt-range').textContent="Groupe choisi de "+low+" à "+high+" personnes, bébés compris.";
      info.group_size=Number(people.value);
      info.hotel_zone=$('zone').value.trim();
      detail="Groupe de "+low+" à "+high+" personnes · Embarquement à Bayahíbe";
    }else if(buggy){
      valid=q.ok;fillPeople(q.count||1,q.seats||1);
      $('bt-range').textContent=q.ok?"Jusqu’à "+q.seats+" personnes dans les véhicules choisis.":'';
      Object.assign(info,{group_size:Number(people.value),buggy_shift:Number(q.turno),buggy_double:q.vehicles.double,buggy_family:q.vehicles.family,buggy_kayo:q.vehicles.kayo,buggy_kayo_family:q.vehicles.kayo_family,buggy_atv:q.vehicles.atv});
      detail=(q.turno?"Créneau "+q.turno+' · '+q.range+' · ':'')+(q.list||'0');
    }else if(jet){
      valid=q.ok;
      Object.assign(info,{jetski_shift:Number(q.turno),jetski_single:q.units.single,jetski_double:q.units.double});
      detail=(q.range?"Créneau "+q.range+' · ':'')+(q.list||'0')+" · Personnes : "+q.people;
    }else if(park){
      info.tour='adventure-park';
      Object.assign(info,{group_size:q.people,park_code:q.code,park_shift:Number(q.turno),park_solo:q.single});
      detail=(q.turno&&q.turno!=='4'&&!deposit?"Créneau "+q.turno+' · ':'')+"Personnes : "+q.people+(deposit?'\nAnticipo (40 %): '+usd(Math.floor(q.total*2/5)):'');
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
    if(boat){explain();submit.textContent=buttonText()}
    const {valid}=quote();
    if(valid)$('bf-need').textContent='';
    submit.disabled=!valid||date.validity.customError;
    $('bt-status').textContent=valid?'':need();
  }
  // Qué falta en el primer paso.
  function need(){
    if(jet)return "Choisissez au moins un jet ski.";
    if(buggy)return "Choisissez au moins un véhicule.";
    if(boat)return form.elements.destino.value?"Choisissez la taille de votre groupe.":"Choisissez l’île.";
    if(tour==='samana'&&!document.querySelector('input[name="sam-version"]:checked'))return "Choisissez quand vous venez.";
    // Salida con mínimo de personas (Catalina y Saona VIP desde Santo Domingo): dice cuántas faltan.
    return (['isla-catalina','saona-vip-4-playas'].includes(tour)&&$('minimum').textContent)||"Indiquez combien vous êtes.";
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
    if(away()){body.transport='pickup';body.coordinate=true;body.notes='Idioma: '+data.get('notice_lang')+'\nTransporte: recogida por coordinar ('+(window.beditoursFree?.()?'hotel o dirección fuera de la lista':'se hospeda en otro lugar')+').'+(info.origin==='Punta Cana'?'':'\nSalida elegida: '+info.origin+'. El total no incluye el transporte desde allí.');body.origin='Punta Cana'}
    else if(window.beditoursFree?.())body.notes+='\nTransporte: hotel fuera de la lista; recogida por coordinar por WhatsApp.';
    // Zonas sin recogida: el cliente recibe el punto de encuentro como lugar y su hotel queda en las observaciones.
    const meeting=body.coordinate?null:window.btMeeting?.(data.get('notice_lang'));
    if(meeting){body.notes=body.notes.replace('\nTransporte: recogida en el hotel.','\nTransporte: punto de encuentro, sin recogida en el hotel.')+'\nHotel del cliente: '+body.pickup;body.pickup=meeting}
    const taxi=body.coordinate?null:window.btTaxi?.();
    if(taxi)body.notes+=taxi.note;
    const note=$('bt-status');
    if(!/^\+[1-9]\d{6,14}$/.test(body.whatsapp)){note.textContent="Indiquez l'indicatif. Exemple : +1 809 000 0000.";$('bt-phone').focus();return}
    if(body.customer_name.split(/\s+/).length<2){note.textContent="Saisissez votre prénom et nom.";$('bt-name').focus();return}
    if(window.btTransport&&!window.btTransport()){note.textContent="Choisissez comment vous rendre au quai pour continuer.";const bt=document.querySelector('input[name="transport"]');if(bt)bt.focus();return}
    if(boat){body.notes+='\nDestino: '+data.get('destino');body.policy_accepted=$('bt-policy').checked}
    if(jet||deposit)body.policy_accepted=$('bt-policy').checked;
    const signature=JSON.stringify(body);
    if(!last||signature!==last.signature)last={signature,id:window.btOnce?.id('r'+signature)||crypto.randomUUID()};
    busy=true;note.textContent="Ne fermez pas et ne rechargez pas cette page.";submit.textContent="Enregistrement…";
    const enabled=[...controls.querySelectorAll('input,button,select'),...form.elements].filter(n=>!n.disabled);
    enabled.forEach(n=>n.disabled=true);
    form.setAttribute('aria-busy','true');submit.setAttribute('aria-busy','true');
    try{
      const response=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json',apikey:key,Authorization:'Bearer '+key},body:JSON.stringify({...body,...window.beditoursFound?.(),request_id:last.id}),signal:AbortSignal.timeout(22000)});
      const saved=await response.json().catch(()=>null);
      if(!response.ok||!saved?.ok||!saved.reference){
        // La reserva guardada con este código ya cambió: el próximo intento lleva uno nuevo.
        if(response.status===409&&saved?.code!=='NO_AVAILABILITY'){window.btOnce?.forget(last.id);last=null}
        note.textContent=saved?.message||"Demande non vérifiée. Réessayez avec les mêmes informations.";return}
      done=true;note.textContent='';
      $('bt-receipt').querySelector('h2,h3,strong')?.classList.toggle('bt-done',!saved.paypal_link||saved.payment_status==='paid');
      window.dispatchEvent(new CustomEvent("bt-registered",{detail:{proof:last.id,ref:saved.reference}}));
      const status=body.coordinate?"Prise en charge à organiser":saved.paypal_link&&saved.payment_status!=='paid'?"Paiement en attente":({pending:"En attente de confirmation",confirmed:"Confirmée",cancelled:"Annulée",completed:"Terminée"})[saved.reservation_status];
      const method=body.payment_method==='card'?"Carte":body.payment_method==='paypal'?'PayPal':"Espèces";
      $('bt-code').textContent=saved.reference;
      $('bt-detail').textContent=[tourName+' · '+body.excursion_date.split('-').reverse().join('/'), "Personnes : "+saved.passenger_count+' · '+usd(saved.total_usd),"Réservation : "+status,"Paiement : "+method+' · '+(saved.payment_status==='paid'?"Payé":"En attente")].join('\n');
      const direct=(boat||deposit)&&saved.availability==='approved'&&saved.paypal_link;
      if(boat||deposit){
        $('bt-detail').textContent=[tourName+' · '+body.excursion_date.split('-').reverse().join('/'),"Personnes : "+saved.passenger_count+' · '+usd(saved.total_usd),
          (direct?"Acompte (40 %) : ":"Acompte après approbation (40 %) : ")+usd(Math.floor(saved.total_usd*2/5)),"Solde après acompte (60 %) : "+usd(saved.total_usd-Math.floor(saved.total_usd*2/5))].join('\n')+(boat?'\n'+data.get('destino'):'');
        if(saved.tracking){
          const track=$('bt-track'),copy=$('bt-copy-track');
          track.href='/fr/pago#solicitud='+saved.tracking;track.hidden=false;
          if(direct){track.href='/fr/pago?paso=anticipo#'+saved.paypal_link;track.textContent="Régler l’acompte";$('bt-receipt-title').textContent="Acompte à régler"}
          if(copy){
            copy.hidden=false;copy.onclick=async()=>{
              try{await navigator.clipboard.writeText(track.href);copy.textContent="Lien copié"}
              catch{copy.textContent="Ouvrez le lien et copiez-le depuis le navigateur"}
            };
          }
        }
      }else{
        if(jet)$('bt-detail').textContent+="\nVous n’avez rien payé. Nous vérifions la disponibilité et vous répondons.";
        if(meeting)$('bt-detail').textContent+="\nPoint de rencontre : "+meeting+"\nNous vous donnerons plus tard l’heure exacte du rendez-vous.";
        if(taxi)$('bt-detail').textContent+='\n'+taxi.text;
        if(body.coordinate)$('bt-detail').textContent+="\nVous n’avez encore rien à payer. Nous vous écrirons sur WhatsApp pour organiser votre prise en charge.";
        if(buggy&&body.transport==='own')$('bt-detail').textContent+="\nVous allez directement au ranch. Heure d’arrivée : "+calc().range+"\nAdresse : "+'https://maps.google.com/?q=18.735775,-68.547382';
        else if(body.transport==='own')$('bt-detail').textContent+=tour==='santo-domingo'?"\nNous vous attendons à 10 h 20 au parc national Los Tres Ojos.":['isla-saona','saona-vip-4-playas','isla-catalina'].includes(tour)?'\n'+(tour==='isla-catalina'?'Salida desde el muelle de La Romana. Te enviaremos por WhatsApp el punto de encuentro exacto y la hora exacta de encuentro.':'Salida desde el muelle de Bayahíbe. Te enviaremos por WhatsApp el punto de encuentro exacto y la hora exacta de encuentro.'):park?"\nNous vous attendons à Bávaro Adventure Park. Nous vous donnerons l’heure exacte d’arrivée par WhatsApp.\nLocalisation : https://maps.google.com/?q=18.608065,-68.386690":jet?'\nTe enviaremos el punto de encuentro exacto y la hora exacta de encuentro después de confirmar la disponibilidad.':"\nVous avez choisi de venir par vos propres moyens. Nous vous enverrons par WhatsApp le point et l’heure de rendez-vous.";
        const pp=$('bt-pay-online');
        pp.hidden=!saved.paypal_link;
        if(saved.paypal_link){
          pp.href='/fr/pago'+(body.payment_method==='card'?'?metodo=tarjeta':'')+'#'+saved.paypal_link;
          pp.textContent=saved.payment_status==='paid'?"Voir le paiement":"Payer le total · "+usd(saved.total_usd);
          if(saved.payment_status!=='paid')$('bt-detail').textContent+="\nVous pouvez payer maintenant. En cas d'interruption, revenez à ce lien.";
        }
      }
      $('bt-contact').href='https://wa.me/18299772410?text='+encodeURIComponent("Bonjour, Beditours. Je vous écris au sujet de ma réservation "+saved.reference+' · '+tourName+'.');
      form.hidden=true;$('bt-receipt').hidden=false;start.textContent=boat||jet?"Voir ma demande":"Voir ma réservation";
      show();
      if(direct)location.assign('/fr/pago?paso=anticipo#'+saved.paypal_link);
      if(!body.coordinate&&!boat&&!jet&&['card','paypal'].includes(body.payment_method))window.btStartOnline?.(saved,body.payment_method);
    }catch{note.textContent="Enregistrement non vérifié. Réessayez avec les mêmes données pour éviter les doublons."}
    finally{busy=false;form.removeAttribute('aria-busy');submit.removeAttribute('aria-busy');enabled.forEach(n=>n.disabled=false);submit.textContent=buttonText();if(done){controls.querySelectorAll('input,button,select').forEach(n=>n.disabled=n!==start)}else updateAfterFailure()}
  });
  function updateAfterFailure(){const message=$('bt-status').textContent;update();$('bt-status').textContent=message}
  $('bt-again').addEventListener('click',e=>{e.preventDefault();if(last)window.btOnce?.forget(last.id);location.reload()});
  start.hidden=false;update();
})();
