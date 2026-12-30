(() => {
  'use strict';
  const endpoint="https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/paypal-live";
  const key="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhnaWl1dGRzdGdxZG9ydmRveXd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NjgyOTksImV4cCI6MjExMzE0NDI5OX0.-J0Ci45Z8U0Q6fyJoRl8EfWAQ3srT_QG5S38OkfE9GY";
  const byId=id=>document.getElementById(id);
  const api=async body=>{
    const res=await fetch(endpoint,{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store",signal:AbortSignal.timeout(38000)});
    const data=await res.json().catch(()=>null);
    if(!res.ok||!data?.ok)throw new Error(data?.message||"Impossible de consulter le paiement. Actualisez le statut.");
    return data;
  };
  // Continuation is a one-time hint in this tab. Amount and eligibility always come from the server.
  const intentKey="bt-paypal-start/";
  const valid=k=>typeof k==="string"&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(k);
  const chooser=byId("bt-paypal-option");
  if(chooser){
    const radio=chooser.querySelector("input"),cardRadio=byId("bt-card-option")?.querySelector("input");
    const form=chooser.closest("form");
    const opener=byId("bt-start")||byId("reserve");
    const feedback=byId("bt-payment-state");
    const retry=byId("bt-payment-retry");
    let checking=false;
    async function check(){
      if(checking||!radio.disabled)return;
      checking=true;
      feedback.hidden=false;retry.hidden=true;
      feedback.textContent="Vérification du paiement en ligne…";
      try{
        const data=await api({action:"config"});
        if(!data.enabled)throw Error();
        if(form.hidden||form.querySelector("button[type=submit]")?.disabled&&form.querySelector("input[value=cash]")?.disabled){
          feedback.hidden=true;
          return;
        }
        radio.disabled=false;chooser.hidden=false;if(cardRadio)cardRadio.disabled=!data.client_id;feedback.hidden=!!data.client_id;if(!data.client_id)feedback.textContent="Paiement par carte indisponible actuellement.";
      }catch{
        feedback.textContent=document.querySelector("input[value=cash]")?"Paiement en ligne indisponible. Réessayez ou choisissez espèces.":"Le paiement en ligne n’a pas pu être chargé. Réessayez ou écrivez-nous sur WhatsApp.";
        retry.hidden=false;
      }finally{checking=false}
    }
    opener?.addEventListener("click",check);
    retry.onclick=check;
    window.btStartOnline=(saved,method="paypal")=>{
      if(!valid(saved.paypal_link)||saved.availability!=null||saved.reservation_status!=="confirmed"||saved.payment_status!=="pending")return;
      if(method==="paypal")try{sessionStorage.setItem(intentKey+saved.paypal_link,String(Date.now()))}catch{}
      // Keep the receipt and payment link accessible with the browser's Back button.
      location.assign("/fr/pago"+(method==="card"?"?metodo=tarjeta":"")+"#"+saved.paypal_link);
    };
    return;
  }
  if(!byId("check-payment"))return;
  const money=n=>"US$"+Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
  const params=new URLSearchParams(location.search);
  const returning=params.get("paypal"),order=params.get("token"),preferCard=params.get("metodo")==="tarjeta";
  const ref=location.hash.slice(1);
  const storage="bt-payment/";
  let verifiedReturn=false,link=valid(ref)?ref:"", approved="",retry="",working=false;
  const action=byId("pay-now"),update=byId("check-payment"),info=byId("message");
  const tell=msg=>info.textContent=msg;
  try{
    if(returning&&order&&/^[A-Z0-9]{8,40}$/.test(order)){
       const saved=sessionStorage.getItem(storage+order);
       if(valid(saved)){link=saved;verifiedReturn=true}
    }
    if(returning||location.search)history.replaceState(null,"","/fr/pago"+(link?"#"+link:""));
  }catch{}
  const track=new URLSearchParams(ref).get('solicitud');
  if(!link&&valid(track)){
    document.querySelector('main h1').textContent="Disponibilité de votre excursion";
    update.textContent="Actualiser la demande";
    const wa=document.querySelector('.bt-whatsapp');
    let watch;
    byId('payment-help').textContent="Conservez ce lien. Après confirmation du bateau pour votre date, vous pourrez payer 40 % ici.";
    const reloadPayment=key=>{
      clearInterval(watch);
      location.replace('/fr/pago?paso=anticipo#'+key);
    };
    async function check(){
      if(update.disabled)return;
      update.disabled=true;
      try{
        const res=await fetch(endpoint.replace('paypal-live','saona-availability'),{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({track}),signal:AbortSignal.timeout(12000)});
        const d=await res.json();
        if(!res.ok||!d?.ok)throw Error();
        const date=v=>v.split('-').reverse().join('/');
        const labels={requested:"Nous vérifions la disponibilité du bateau. Pas de paiement pour l'instant.",
          proposed:"Nous proposons "+(d.proposal?date(d.proposal):'')+'. Responde por WhatsApp para acordar el cambio. No se ha cobrado nada.',
          rejected:"Demande clôturée sans débit. Contactez-nous pour d'autres dates.",
          secured:"Réservation confirmée. Acompte reçu : US$"+d.received+'. Conserva tu referencia.'};
        if(d.availability==='approved'&&valid(d.link)){reloadPayment(d.link);return}
        if(['secured','rejected'].includes(d.availability)){clearInterval(watch);byId('payment-help').textContent="Conservez votre code de demande."}
        tell(d.reference+' · '+date(d.date)+' · '+labels[d.availability]);
        if(wa)wa.href='https://wa.me/18299772410?text='+encodeURIComponent("Bonjour, Beditours. Au sujet de ma demande "+d.reference+(d.proposal?", je souhaite répondre à la proposition pour le "+date(d.proposal):", je souhaite vérifier la disponibilité."));
      }catch{tell("Impossible de consulter la demande. Gardez la référence et réessayez.")}
      finally{update.disabled=false}
    }
    update.onclick=check;
    watch=setInterval(()=>{if(!document.hidden)check()},60000);
    setTimeout(()=>clearInterval(watch),15*60000);
    check();return;
  }
  if(!link){
    tell("Ouvrez le lien privé. Si vous êtes déjà passé par PayPal, contactez Beditours avant de repayer.");
    update.hidden=true;return;
  }
  const card=byId("live-card"), cardContainer=byId("live-card-container"), cardButton=byId("live-card-button"), cardMessage=byId("live-card-message");
  // Mientras se cobra, el navegador pregunta antes de cerrar o recargar.
  const stay=e=>{e.preventDefault();e.returnValue=''};
  const charge=async body=>{
    addEventListener('beforeunload',stay);tell("Paiement en cours. Ne fermez pas et ne rechargez pas cette page.");
    try{return await api(body)}finally{removeEventListener('beforeunload',stay)}
  };
  let cardSDK,cardSetup,cardReady=false,latest=null,cardAttempt=null;
  // El cliente acepta antes de cada pago; se guarda con la fecha como constancia.
  const accept=byId("accept"),acceptRow=byId("accept-row"),acceptText=byId("accept-text");
  const terms={own:"Je suis titulaire de la carte ou du compte utilisé et son nom correspond à celui de la réservation.",
    friend:"Je paie avec la carte ou le compte d’une autre personne, qui est d’accord et le confirmera depuis un lien.",
    full:"J’autorise ce paiement et j’accepte la politique d’annulation : remboursement si je préviens au moins 24 heures avant l’excursion.",
    deposit:"J’autorise ce paiement et j’accepte la politique d’annulation : si j’annule, l’acompte de 40 % n’est pas remboursé ; si Beditours annule, il est remboursé.",
    rest:"J’autorise le paiement des 60 % restants de cette excursion."};
  const holds={friend:"Envoyez ce lien au titulaire de la carte pour qu’il vérifie son identité et confirme son accord pour le paiement. Rien n’a encore été débité.",
    held:"Votre paiement est autorisé mais bloqué ; il n’a pas encore été débité. Il sera finalisé quand vous aurez confirmé votre identité et que nous aurons vérifié que vous êtes titulaire de la carte ou du compte utilisé.",
    open:"Rien n’a été débité. Pour finaliser le paiement, confirmez votre identité et que vous êtes titulaire de la carte ou du compte. Vous pouvez aussi payer avec une carte à votre nom.",
    sent:"Photo reçue. Rien n’a encore été débité. Nous allons la vérifier et vous répondre par e-mail ou WhatsApp.",
    approved:"Identité confirmée. PayPal finalise le paiement. Actualisez le statut dans quelques minutes.",
    rejected:"Nous n’avons pas pu confirmer votre identité. Rien n’a été débité. Écrivez-nous sur WhatsApp si besoin.",
    released:"Le paiement n’a pas abouti et la somme bloquée a été libérée. Votre banque peut mettre quelques jours à l’afficher. Écrivez-nous sur WhatsApp si besoin."};
  const identity=byId("identity");
  const owner=byId("owner"),ownerNote=byId("owner-note"),friendBox=byId("friend-link"),friendSend=byId("friend-send"),friendCopy=byId("friend-copy");
  const whose=()=>owner.querySelector("input:checked")?.value||"";
  let policy="",friendUrl="";
  function writeTerms(){
    const text=whose()?terms[whose()==="own"?"own":"friend"]+" "+terms[policy]:"";
    if(acceptText.textContent!==text){acceptText.textContent=text;accept.checked=false}
    acceptRow.hidden=owner.hidden||!whose();ownerNote.hidden=!whose()||whose()==="own";
  }
  owner.onchange=()=>{owner.classList.remove("missing");writeTerms();accept.onchange()};
  friendCopy.onclick=async()=>{try{await navigator.clipboard.writeText(friendUrl);friendCopy.textContent="Lien copié"}catch{prompt("Copiez ce lien",friendUrl)}};
  const consent=()=>({accept:accept.checked,owner:whose(),statement:acceptText.textContent});
  accept.onchange=()=>{acceptRow.classList.remove("missing");enableCard(cardReady&&!working&&!card.hidden&&!cardAttempt);if(cardReady)cardMessage.textContent=accept.checked?"Sans connexion à PayPal.":"Cochez la case pour payer par carte."};
  function enableCard(enabled){
    enabled=enabled&&accept.checked;
    cardButton.disabled=!enabled;
    cardButton.toggleAttribute("disabled",!enabled);
  }
  async function initializeCard(){
    if(cardSetup)return cardSetup;
    cardSetup=(async()=>{
      try{
        if(!cardSDK){
          const config=await api({action:"config"});
          if(!config.enabled||!config.client_id)throw Error("Carte indisponible");
          if(!window.paypal?.createInstance)await new Promise((resolve,reject)=>{
            const script=document.createElement("script");
            script.src="https://www.paypal.com/web-sdk/v6/core";script.async=true;
            const timer=setTimeout(()=>{script.remove();reject(Error("Délai dépassé"))},15000);
            script.onload=()=>{clearTimeout(timer);resolve()};script.onerror=()=>{clearTimeout(timer);script.remove();reject(Error("PayPal ne s'est pas chargé"))};
            document.head.append(script);
          });
          cardSDK=await window.paypal.createInstance({clientId:config.client_id,components:["paypal-guest-payments"],pageType:"checkout"});
        }
        const methods=await cardSDK.findEligibleMethods({currencyCode:"USD"});
        cardReady=methods.isEligible("card");
        cardMessage.textContent=cardReady?(accept.checked?"Sans connexion à PayPal.":"Cochez la case pour payer par carte."):"PayPal ne propose pas la carte sans compte pour cette session. Si aucune commande n'est lancée, utilisez PayPal.";
      }catch{
        cardReady=false;cardMessage.textContent="Carte indisponible. Actualisez le statut ou utilisez PayPal si disponible.";
      }finally{
        cardContainer.hidden=!cardReady;
        enableCard(cardReady&&!working&&!card.hidden&&!cardAttempt);
      }
    })();
    try{await cardSetup}finally{cardSetup=null}
  }
  async function startCard(){
    if(!cardReady||working||card.hidden||!latest?.can_pay||cardAttempt||approved)return;
    const attempt={order:"",receipt:null,approved:false};
    cardAttempt=attempt;working=true;update.disabled=action.disabled=true;enableCard(false);
    tell("Ouverture du formulaire carte sécurisé…");
    clearTimeout(verificationTimer);
    const finish=async(message)=>{
      if(cardAttempt!==attempt)return;
      cardAttempt=null;working=false;action.disabled=update.disabled=false;
      if(attempt.receipt){view(attempt.receipt);if(attempt.receipt.received||attempt.receipt.payment==="paid")return;}
      if(attempt.approved&&(!attempt.receipt||attempt.receipt.state==="capturing"))retry=attempt.order;
      await run("status");
      if(message&&!card.hidden&&latest?.can_pay&&!approved&&!latest.received)tell(message);
    };
    try{
      const session=await cardSDK.createPayPalGuestOneTimePaymentSession({
        onApprove:async data=>{
          if(cardAttempt!==attempt||!attempt.order||attempt.order!==data.orderId)throw Error("Commande non correspondante.");
          attempt.approved=true;
          const receipt=await charge({action:"capture",link,order:data.orderId});
          attempt.receipt=receipt;view(receipt);
          return receipt;
        },
        onComplete:()=>finish(),
        onCancel:()=>finish("Paiement carte annulé. Votre réservation reste enregistrée."),
        onError:()=>finish("Paiement non terminé. Vérifiez le statut avant de réessayer.")
      });
      const orderPromise=api({action:"create_card",link,...consent()}).then(d=>{
        if(!d.order||!d.can_pay||d.checkout_method!=="card"||d.approved)throw Error("Vérifiez l'état de la commande.");
        attempt.order=d.order;return {orderId:d.order};
      });
      await session.start({presentationMode:"auto",targetElement:cardButton},orderPromise);
    }catch{await finish("Carte non lancée. Vérifiez le statut avant de réessayer.")}
  }
  cardButton.addEventListener("click",startCard);
  // Después del anticipo de una privada, el cliente elige cómo pagará el 60 % restante.
  const picker=byId("balance-choice"),pickerNote=byId("balance-message"),pickerSave=byId("balance-save");
  const chosen={cash:"Vous avez choisi les espèces. Vous réglez juste avant l’embarquement.",card:"Vous avez choisi la carte. Vous pouvez payer maintenant, ou le jour de l’excursion avant l’embarquement, depuis ce même lien sur votre téléphone.",paypal:"Vous avez choisi PayPal. Vous pouvez payer maintenant, ou le jour de l’excursion avant l’embarquement, depuis ce même lien sur votre téléphone."};
  const cashRow=byId("balance-cash-row"),cashInput=byId("balance-cash"),later=byId("balance-later"),back=byId("bc-back"),resume=byId("bc-resume");
  const splitText=b=>"En espèces, avant l’embarquement : "+money(b.cash)+". En ligne, par carte ou PayPal : "+money(b.amount-b.cash)+"."+" Vous pouvez payer maintenant, ou le jour de l’excursion avant l’embarquement, depuis ce même lien sur votre téléphone.";
  // Una pregunta por paso: cuándo, cómo y confirmar. Lo ya guardado se abre en el último paso.
  let current=null,step=1,when="",how="",online=false;
  const cashOK=()=>{const n=Number(cashInput.value);return Number.isInteger(n)&&n>0&&n<=Number(cashInput.max)?n:0};
  function paint(){
    for(const n of [1,2,3])byId("bc-"+n).hidden=n!==step;
    byId("bc-stepno").textContent=step;byId("bc-prog").style.width=Math.round(step*100/3)+"%";back.hidden=step===1;
    for(const l of picker.querySelectorAll("label[data-when]"))l.hidden=l.dataset.when!==when;
    for(const r of picker.querySelectorAll("input[name=cuando]"))r.checked=r.value===when;
    for(const r of picker.querySelectorAll("input[name=saldo]"))r.checked=r.value===how;
    // En el enlace del saldo, los botones de pago salen solo cuando ya eligió pagar en línea.
    const stored=current&&current.method===(how==="later"?"card":how)&&(how!=="mixed"||current.cash===cashOK());
    picker.parentElement.classList.toggle("bt-choosing",online&&!(step===3&&how!=="cash"&&stored));
    if(step<3||!current)return;
    const all=money(current.amount),n=cashOK(),rest=n?money(current.amount-n):"";
    cashRow.hidden=how!=="mixed";later.hidden=how!=="mixed"||!n;
    resume.textContent=how==="cash"?"En espèces, le jour de l’excursion : "+all:how==="later"?"Par carte ou PayPal, le jour de l’excursion : "+all:how==="card"?"Par carte, maintenant : "+all:how==="paypal"?"Avec PayPal, maintenant : "+all:n?"En espèces : "+money(n)+" · Par carte ou PayPal : "+rest:"";
    pickerSave.textContent=how==="cash"?"Confirmer les espèces":how==="later"?"Confirmer la carte ce jour-là":how==="mixed"?"Confirmer le paiement combiné":"Payer maintenant : "+all;
    later.textContent="Payer maintenant : "+rest;
  }
  const go=n=>{step=n;pickerNote.textContent="";paint()};
  picker.addEventListener("click",e=>{
    const r=e.target.closest("input[type=radio]");if(!r)return;
    if(r.name==="cuando"){if(when!==r.value)how="";when=r.value;go(2)}else{how=r.value;go(3)}
  });
  back.onclick=()=>go(step-1);cashInput.addEventListener("input",()=>{pickerNote.textContent="";paint()});
  function showChoice(b){
    picker.hidden=!b?.open;byId("amounts").hidden=!picker.hidden;
    if(!b?.open){picker.parentElement.classList.remove("bt-choosing");return}
    const same=current&&current.method===b.method&&current.cash===b.cash&&current.amount===b.amount;
    current=b;online=!!latest?.balance_payment&&!latest.approved&&!latest.hold;
    const total=latest.total,paid=total-b.amount;
    byId("bc-total").textContent=money(total);byId("bc-paid").textContent=money(paid);
    byId("bc-bar").style.width=Math.round(paid*100/total)+"%";
    byId("balance-amount").textContent=money(b.amount);
    cashInput.max=b.amount-1;
    if(same){paint();return}
    cashInput.value=b.cash||"";
    if(b.method){
      how=b.method==="cash"||b.method==="mixed"?b.method:latest?.balance_payment?b.method:"later";
      when=how==="card"||how==="paypal"?"now":"day";step=3;
      pickerNote.textContent=b.method==="mixed"?splitText(b):chosen[b.method]+" Vous pouvez le modifier ici.";
    }else pickerNote.textContent="";
    paint();
  }
  // Guarda la elección y, si toca pagar ya, lleva a los botones de pago.
  async function choose(pay){
    const cash=cashOK();
    if(!how){go(2);return}
    if(how==="mixed"&&!cash){pickerNote.textContent="Saisissez le montant en espèces, sans centimes et inférieur au reste à payer.";return}
    const picked=how,method=how==="later"?"card":how;
    pickerSave.disabled=later.disabled=true;pickerSave.setAttribute("aria-busy","true");pickerNote.textContent="Enregistrement…";
    try{
      const saved=(await api({action:"balance",link,method,...(method==="mixed"?{cash}:{})})).balance;
      showChoice(saved);how=picked;when=picked==="card"||picked==="paypal"?"now":"day";step=3;
      pickerNote.textContent=method==="mixed"?splitText(saved):chosen[method]+" Vous pouvez le modifier ici.";paint();
      // En el enlace del saldo cambia el importe a pagar en línea.
      if(latest?.balance_payment){await run("status");if(pay)byId("payment-options").scrollIntoView({behavior:"smooth",block:"center"})}
      else if(pay&&saved.link){location.hash=saved.link;location.reload()}
    }
    catch(e){pickerNote.textContent=e.name==="TimeoutError"||e.name==="TypeError"?"Enregistrement impossible. Réessayez.":e.message}
    finally{pickerSave.disabled=later.disabled=false;pickerSave.removeAttribute("aria-busy")}
  }
  pickerSave.onclick=()=>choose(how==="card"||how==="paypal");
  later.onclick=()=>choose(true);
  const view=d=>{
    latest=d;
    showChoice(d.payment==="paid"?null:d.balance);
    approved=d.approved||"";
    byId("booking-info").hidden=false;
    byId("reference").textContent=d.reference;
    byId("tour").textContent=d.excursion;
    byId("date").textContent=d.date.split("-").reverse().join("/");
    byId("total").textContent=money(d.total);
    byId("payment-label").textContent=d.balance_payment?"Solde de 60 %":d.deposit?"Acompte de 40 %":"Paiement de l'excursion";
    byId("amount").textContent=money(d.amount);
    byId("outstanding").hidden=!d.deposit;
    byId("balance").textContent=money(d.payment==="paid"?0:d.total-d.amount);
    byId("receipt").hidden=!d.received;
    byId("received").textContent=money(d.received);
    const wa=document.querySelector(".bt-whatsapp");
    // Mientras falta el resto, el mensaje avisa de que escriben desde ahí; la marca final va siempre en español.
    const rest=d.balance?.open&&d.payment!=="paid";
    if(wa)wa.href="https://wa.me/18299772410?text="+encodeURIComponent(rest?"Bonjour Beditours. Je suis en train de payer le reste de ma réservation et j’ai besoin d’aide ou d’informations."+" (PAGAR EL RESTO · "+d.reference+")":"Bonjour, Beditours. J’ai une question sur le paiement de ma réservation "+d.reference+".");
    const complete=d.payment==="paid"||d.received>0;
    info.classList.toggle("bt-done",complete&&d.reservation!=="cancelled");
    const unresolved=["capturing","pending","review"].includes(d.state);
    const payable=d.can_pay&&!complete&&!unresolved;
    action.hidden=!payable||(d.checkout_method==="card"&&!approved);
    action.textContent="Payer "+money(d.amount)+" avec PayPal";
    card.hidden=!payable||!!approved||d.checkout_method==="paypal"&&!d.name_hold;
    if(d.name_hold&&payable)action.hidden=false;
    owner.hidden=!payable||!!approved;
    const clock=byId("clock");
    if(d.hold?.state==="waiting"&&d.hold.until&&!complete)btClock(clock,d.hold.until,d.hold.now,()=>run("status"));else btClockStop(clock);
    // Para hoy o mañana hay 2 horas; el plazo exacto lo fija el servidor.
    const soon=d.date<=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Santo_Domingo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(Date.now()+864e5));
    byId("owner-soon").hidden=!soon;byId("owner-later").hidden=soon;
    identity.hidden=!(d.hold&&d.hold.link&&["waiting","sent"].includes(d.hold.state)&&!complete);
    const friend=!identity.hidden&&d.hold.friend;
    friendBox.hidden=!friend||d.hold.state!=="waiting";
    if(friend){
      identity.hidden=true;friendUrl="https://beditours.com/verificar?l="+document.documentElement.lang.slice(0,2)+"#"+d.hold.link;
      friendSend.href="https://wa.me/?text="+encodeURIComponent("Bonjour ! Je règle une excursion Beditours avec ta carte ou ton compte. Ouvre ce lien pour vérifier ton identité et confirmer ton accord :"+" "+friendUrl);
    }
    if(!identity.hidden)identity.href="/verificar?l="+document.documentElement.lang.slice(0,2)+"#"+d.hold.link;
    policy=d.balance_payment?"rest":d.deposit?"deposit":"full";writeTerms();
    enableCard(!card.hidden&&cardReady&&!working);
    if(!card.hidden&&!cardReady)initializeCard();
    if(preferCard&&!card.hidden)card.dataset.preferred="true";
    if(d.reservation==="cancelled")return tell("Réservation annulée. Si vous avez payé, contactez Beditours avec la référence.");
    if(d.payment==="paid"&&d.turn&&d.turn!=="confirmed")return tell("Paiement reçu. Beditours confirmera votre créneau ou vous en proposera un autre. Revenez à votre demande pour le consulter.");
    if(d.payment==="paid")return tell("Réservation confirmée et payée. Gardez votre code.");
    if(d.balance?.paid&&d.balance.cash)return tell("Paiement en ligne reçu. Reste à payer en espèces, avant l’embarquement : "+money(d.balance.cash)+".");
    if(d.received)return tell("Réservation confirmée. Acompte reçu. Solde : "+money(d.total-d.received)+". Conservez votre code.");
    if(d.balance_payment&&!unresolved)return tell(d.can_pay?"Réglez ici les 60 % restants avant l’embarquement. Choisissez carte ou PayPal, selon disponibilité.":"Ce paiement n’est plus disponible. Écrivez-nous sur WhatsApp.");
    const limit=d.hold?.state==="waiting"&&d.hold.until?" "+(d.hold.held?"Sans vérification à temps, l’argent est restitué et l’excursion ne pourra pas avoir lieu.":"Sans vérification à temps, rien ne sera débité et l’excursion ne pourra pas avoir lieu."):"";
    if(d.hold)return tell((d.hold.state==="waiting"?d.hold.friend?holds.friend:(d.hold.held?holds.held:holds.open):holds[d.hold.state]||holds.held)+limit);
    if(unresolved)return tell("Nous vérifions le paiement. Ne payez pas de nouveau. Consultez le statut ou contactez Beditours.");
    if(d.availability==="approved")return tell(d.can_pay?"Réglez l’acompte de 40 % pour confirmer votre réservation. Choisissez carte ou PayPal, selon disponibilité.":"Paiement indisponible. Demandez le délai à Beditours sur WhatsApp.");
    if(d.deposit&&d.reservation==="pending")return tell("Disponibilité en attente. Gardez le lien pour payer après confirmation.");
    if(!d.can_pay)return tell("Paiement indisponible. Vérifiez la date et actualisez le statut avant de réessayer.");
    if(d.excursion==="Delfines en Punta Cana")return tell(d.turn==="requested"?"Payez le total pour compléter votre demande. Nous confirmerons votre créneau ou vous en proposerons un autre. Sans disponibilité ou si vous refusez le changement, nous vous rembourserons.":"Créneau confirmé. Réglez le total par carte ou PayPal.");
    tell((returning==="cancelado"?"Vous avez quitté PayPal. Votre réservation reste enregistrée. ":"")+"Vous pouvez payer le total maintenant sans approbation Beditours. Carte ou PayPal.");
  };
  // Retry verification only. A status query never sends a capture request.
  let verificationTimer,checks=0;
  async function run(kind,token){
    if(working)return;
    clearTimeout(verificationTimer);
    working=true;update.disabled=action.disabled=true;enableCard(false);
    const pressed=kind==="status"||action.hidden?update:action;pressed.setAttribute("aria-busy","true");
    tell(kind==="create"?"Préparation de la commande PayPal…":"Vérification du statut de paiement…");
    try{
      const d=await (kind==="capture"?charge:api)({action:kind,link,order:token,...(kind==="create"?consent():{})});
      view(d);
      if(['pending','capturing'].includes(d.state)&&!d.received&&(!d.hold||d.hold.state==='approved')&&checks++<8){
        verificationTimer=setTimeout(()=>{if(!document.hidden)run('status')},15000);
      }
      if(d.url&&d.order){
        const u=new URL(d.url);
        if(u.protocol!=="https:"||u.port||u.username||u.password||!["www.paypal.com","paypal.com"].includes(u.hostname)||u.searchParams.get("token")!==d.order)throw Error("Lien PayPal invalide.");
        try{sessionStorage.setItem(storage+d.order,link);if(sessionStorage.getItem(storage+d.order)!==link)throw Error()}catch{throw Error("Autorisez le stockage de session pour continuer avec PayPal.")}
        action.hidden=true;tell("Ouverture de PayPal…");location.assign(u.href);return;
      }
      if(d.approved){
        approved=d.approved;action.hidden=false;action.textContent="Terminer le paiement approuvé de "+money(d.amount);
        tell("PayPal indique que vous avez déjà autorisé la commande. Terminez avec la même commande.");return;
      }
      if(d.hold){retry="";return d}
      if(kind==="capture"&&d.state==="capturing")retry=token;
      if(d.received||d.payment==="paid"){approved=retry="";if(token)try{sessionStorage.removeItem(storage+token)}catch{}}
      return d;
    }catch(e){
      action.hidden=card.hidden=true;
      if(kind==="capture")retry=token;
      tell(e.name==="TimeoutError"||e.name==="TypeError"?"Statut indisponible. Vérifiez-le avant de payer de nouveau.":e.message);
    }finally{working=false;pressed.removeAttribute("aria-busy");action.disabled=update.disabled=false;enableCard(cardReady&&!card.hidden&&!cardAttempt)}
  }
  update.onclick=()=>run(retry?"capture":"status",retry);
  action.onclick=()=>{
    if(!approved&&!whose()){owner.classList.add("missing");owner.querySelector("input").focus();return tell("Indiquez à qui appartient la carte ou le compte.")}
    if(!approved&&!accept.checked){acceptRow.classList.add("missing");accept.focus();return tell("Cochez la case pour continuer le paiement.")}
    run(approved?"capture":"create",approved);
  };
  addEventListener("pageshow",evt=>{if(evt.persisted)run("status")});
  if(returning==="regreso"&&order&&verifiedReturn)run("capture",order);
  else {
    try{sessionStorage.removeItem(intentKey+link)}catch{}
    run("status");
  }
})();
