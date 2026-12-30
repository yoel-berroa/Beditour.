(() => {
  'use strict';
  const endpoint="https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/paypal-live";
  const key="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhnaWl1dGRzdGdxZG9ydmRveXd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NjgyOTksImV4cCI6MjExMzE0NDI5OX0.-J0Ci45Z8U0Q6fyJoRl8EfWAQ3srT_QG5S38OkfE9GY";
  const byId=id=>document.getElementById(id);
  const api=async body=>{
    const res=await fetch(endpoint,{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store",signal:AbortSignal.timeout(38000)});
    const data=await res.json().catch(()=>null);
    if(!res.ok||!data?.ok)throw new Error(data?.message||"Impossibile consultare il pagamento. Aggiorna lo stato.");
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
      feedback.textContent="Verifica pagamento online…";
      try{
        const data=await api({action:"config"});
        if(!data.enabled)throw Error();
        if(form.hidden||form.querySelector("button[type=submit]")?.disabled&&form.querySelector("input[value=cash]")?.disabled){
          feedback.hidden=true;
          return;
        }
        radio.disabled=false;chooser.hidden=false;if(cardRadio)cardRadio.disabled=!data.client_id;feedback.hidden=!!data.client_id;if(!data.client_id)feedback.textContent="Carta non disponibile al momento.";
      }catch{
        feedback.textContent=document.querySelector("input[value=cash]")?"Pagamento online non disponibile. Riprova o scegli contanti.":"Impossibile caricare il pagamento online. Riprova o scrivici su WhatsApp.";
        retry.hidden=false;
      }finally{checking=false}
    }
    opener?.addEventListener("click",check);
    retry.onclick=check;
    window.btStartOnline=(saved,method="paypal")=>{
      if(!valid(saved.paypal_link)||saved.availability!=null||saved.reservation_status!=="confirmed"||saved.payment_status!=="pending")return;
      if(method==="paypal")try{sessionStorage.setItem(intentKey+saved.paypal_link,String(Date.now()))}catch{}
      // Keep the receipt and payment link accessible with the browser's Back button.
      location.assign("/it/pago"+(method==="card"?"?metodo=tarjeta":"")+"#"+saved.paypal_link);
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
    if(returning||location.search)history.replaceState(null,"","/it/pago"+(link?"#"+link:""));
  }catch{}
  const track=new URLSearchParams(ref).get('solicitud');
  if(!link&&valid(track)){
    document.querySelector('main h1').textContent="Disponibilità dell'escursione";
    update.textContent="Aggiorna richiesta";
    const wa=document.querySelector('.bt-whatsapp');
    let watch;
    byId('payment-help').textContent="Conserva il link. Quando confermiamo la barca per la data, potrai pagare il 40% qui.";
    const reloadPayment=key=>{
      clearInterval(watch);
      location.replace('/it/pago?paso=anticipo#'+key);
    };
    async function check(){
      if(update.disabled)return;
      update.disabled=true;
      try{
        const res=await fetch(endpoint.replace('paypal-live','saona-availability'),{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({track}),signal:AbortSignal.timeout(12000)});
        const d=await res.json();
        if(!res.ok||!d?.ok)throw Error();
        const date=v=>v.split('-').reverse().join('/');
        const labels={requested:"Verifichiamo la disponibilità della barca. Non devi ancora pagare.",
          proposed:"Proponiamo "+(d.proposal?date(d.proposal):'')+'. Responde por WhatsApp para acordar el cambio. No se ha cobrado nada.',
          rejected:"Richiesta chiusa senza addebito. Chiedi altre date.",
          secured:"Prenotazione confermata. Acconto ricevuto: US$"+d.received+'. Conserva tu referencia.'};
        if(d.availability==='approved'&&valid(d.link)){reloadPayment(d.link);return}
        if(['secured','rejected'].includes(d.availability)){clearInterval(watch);byId('payment-help').textContent="Conserva il codice della richiesta."}
        tell(d.reference+' · '+date(d.date)+' · '+labels[d.availability]);
        if(wa)wa.href='https://wa.me/18299772410?text='+encodeURIComponent("Salve, Beditours. Riguardo alla mia richiesta "+d.reference+(d.proposal?", vorrei rispondere alla proposta per il "+date(d.proposal):", vorrei verificare la disponibilità."));
      }catch{tell("Impossibile consultare la richiesta. Conserva il riferimento e riprova.")}
      finally{update.disabled=false}
    }
    update.onclick=check;
    watch=setInterval(()=>{if(!document.hidden)check()},60000);
    setTimeout(()=>clearInterval(watch),15*60000);
    check();return;
  }
  if(!link){
    tell("Apri il link privato. Se hai già usato PayPal, consulta Beditours prima di ripagare.");
    update.hidden=true;return;
  }
  const card=byId("live-card"), cardContainer=byId("live-card-container"), cardButton=byId("live-card-button"), cardMessage=byId("live-card-message");
  // Mientras se cobra, el navegador pregunta antes de cerrar o recargar.
  const stay=e=>{e.preventDefault();e.returnValue=''};
  const charge=async body=>{
    addEventListener('beforeunload',stay);tell("Pagamento in corso. Non chiudere né ricaricare questa pagina.");
    try{return await api(body)}finally{removeEventListener('beforeunload',stay)}
  };
  let cardSDK,cardSetup,cardReady=false,latest=null,cardAttempt=null;
  // El cliente acepta antes de cada pago; se guarda con la fecha como constancia.
  const accept=byId("accept"),acceptRow=byId("accept-row"),acceptText=byId("accept-text");
  const terms={own:"Sono titolare della carta o del conto che userò e il nome corrisponde a quello della prenotazione.",
    friend:"Pago con la carta o il conto di un’altra persona, che è d’accordo e lo confermerà da un link.",
    full:"Autorizzo questo pagamento e accetto la politica di cancellazione: rimborso se avviso almeno 24 ore prima dell’escursione.",
    deposit:"Autorizzo questo pagamento e accetto la politica di cancellazione: se annullo io, l’acconto del 40% non viene rimborsato; se annulla Beditours, viene rimborsato.",
    rest:"Autorizzo il pagamento del restante 60% di questa escursione."};
  const holds={friend:"Invia questo link al titolare della carta perché verifichi la sua identità e confermi di essere d’accordo con il pagamento. Non è stato ancora addebitato nulla.",
    held:"Il pagamento è autorizzato ma bloccato e non è ancora stato addebitato. Sarà completato quando confermerai la tua identità e verificheremo che sei il titolare della carta o del conto usato.",
    open:"Non è stato addebitato nulla. Per completare il pagamento, conferma la tua identità e di essere il titolare della carta o del conto. Puoi anche pagare con una a tuo nome.",
    sent:"Abbiamo ricevuto la foto. Non è stato ancora addebitato nulla. La controlleremo e ti avviseremo via e-mail o WhatsApp.",
    approved:"Identità confermata. PayPal sta completando l’addebito. Aggiorna lo stato tra qualche minuto.",
    rejected:"Non abbiamo potuto confermare la tua identità. Non ti è stato addebitato nulla. Scrivici su WhatsApp se hai bisogno.",
    released:"Il pagamento non è stato completato e il denaro bloccato è stato sbloccato. La banca può impiegare qualche giorno a mostrarlo. Scrivici su WhatsApp se hai bisogno."};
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
  friendCopy.onclick=async()=>{try{await navigator.clipboard.writeText(friendUrl);friendCopy.textContent="Link copiato"}catch{prompt("Copia questo link",friendUrl)}};
  const consent=()=>({accept:accept.checked,owner:whose(),statement:acceptText.textContent});
  accept.onchange=()=>{acceptRow.classList.remove("missing");enableCard(cardReady&&!working&&!card.hidden&&!cardAttempt);if(cardReady)cardMessage.textContent=accept.checked?"Senza accedere a PayPal.":"Spunta la casella per pagare con carta."};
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
          if(!config.enabled||!config.client_id)throw Error("Carta non disponibile");
          if(!window.paypal?.createInstance)await new Promise((resolve,reject)=>{
            const script=document.createElement("script");
            script.src="https://www.paypal.com/web-sdk/v6/core";script.async=true;
            const timer=setTimeout(()=>{script.remove();reject(Error("Tempo scaduto"))},15000);
            script.onload=()=>{clearTimeout(timer);resolve()};script.onerror=()=>{clearTimeout(timer);script.remove();reject(Error("PayPal non caricato"))};
            document.head.append(script);
          });
          cardSDK=await window.paypal.createInstance({clientId:config.client_id,components:["paypal-guest-payments"],pageType:"checkout"});
        }
        const methods=await cardSDK.findEligibleMethods({currencyCode:"USD"});
        cardReady=methods.isEligible("card");
        cardMessage.textContent=cardReady?(accept.checked?"Senza accedere a PayPal.":"Spunta la casella per pagare con carta."):"PayPal non offre carta senza conto per questa sessione. Se non hai avviato un ordine, usa PayPal.";
      }catch{
        cardReady=false;cardMessage.textContent="Carta non disponibile. Aggiorna lo stato o usa PayPal se disponibile.";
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
    tell("Apertura modulo carta sicuro…");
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
          if(cardAttempt!==attempt||!attempt.order||attempt.order!==data.orderId)throw Error("Ordine non corrispondente.");
          attempt.approved=true;
          const receipt=await charge({action:"capture",link,order:data.orderId});
          attempt.receipt=receipt;view(receipt);
          return receipt;
        },
        onComplete:()=>finish(),
        onCancel:()=>finish("Pagamento carta annullato. Prenotazione registrata."),
        onError:()=>finish("Pagamento incompleto. Verifica stato prima di riprovare.")
      });
      const orderPromise=api({action:"create_card",link,...consent()}).then(d=>{
        if(!d.order||!d.can_pay||d.checkout_method!=="card"||d.approved)throw Error("Verifica stato dell'ordine.");
        attempt.order=d.order;return {orderId:d.order};
      });
      await session.start({presentationMode:"auto",targetElement:cardButton},orderPromise);
    }catch{await finish("Carta non avviata. Verifica stato prima di riprovare.")}
  }
  cardButton.addEventListener("click",startCard);
  // Después del anticipo de una privada, el cliente elige cómo pagará el 60 % restante.
  const picker=byId("balance-choice"),pickerNote=byId("balance-message"),pickerSave=byId("balance-save");
  const chosen={cash:"Hai scelto i contanti. Paghi subito prima dell’imbarco.",card:"Hai scelto la carta. Puoi pagare ora, o il giorno dell’escursione prima dell’imbarco, da questo stesso link sul tuo telefono.",paypal:"Hai scelto PayPal. Puoi pagare ora, o il giorno dell’escursione prima dell’imbarco, da questo stesso link sul tuo telefono."};
  const cashRow=byId("balance-cash-row"),cashInput=byId("balance-cash"),later=byId("balance-later"),back=byId("bc-back"),resume=byId("bc-resume");
  const splitText=b=>"In contanti, prima dell’imbarco: "+money(b.cash)+". Online, con carta o PayPal: "+money(b.amount-b.cash)+"."+" Puoi pagare ora, o il giorno dell’escursione prima dell’imbarco, da questo stesso link sul tuo telefono.";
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
    resume.textContent=how==="cash"?"In contanti, il giorno dell’escursione: "+all:how==="later"?"Con carta o PayPal, il giorno dell’escursione: "+all:how==="card"?"Con carta, ora: "+all:how==="paypal"?"Con PayPal, ora: "+all:n?"In contanti: "+money(n)+" · Con carta o PayPal: "+rest:"";
    pickerSave.textContent=how==="cash"?"Conferma contanti":how==="later"?"Conferma carta quel giorno":how==="mixed"?"Conferma combinato":"Paga ora: "+all;
    later.textContent="Paga ora: "+rest;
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
      pickerNote.textContent=b.method==="mixed"?splitText(b):chosen[b.method]+" Puoi cambiarlo qui.";
    }else pickerNote.textContent="";
    paint();
  }
  // Guarda la elección y, si toca pagar ya, lleva a los botones de pago.
  async function choose(pay){
    const cash=cashOK();
    if(!how){go(2);return}
    if(how==="mixed"&&!cash){pickerNote.textContent="Scrivi l’importo in contanti, senza centesimi e inferiore al totale da pagare.";return}
    const picked=how,method=how==="later"?"card":how;
    pickerSave.disabled=later.disabled=true;pickerSave.setAttribute("aria-busy","true");pickerNote.textContent="Salvataggio…";
    try{
      const saved=(await api({action:"balance",link,method,...(method==="mixed"?{cash}:{})})).balance;
      showChoice(saved);how=picked;when=picked==="card"||picked==="paypal"?"now":"day";step=3;
      pickerNote.textContent=method==="mixed"?splitText(saved):chosen[method]+" Puoi cambiarlo qui.";paint();
      // En el enlace del saldo cambia el importe a pagar en línea.
      if(latest?.balance_payment){await run("status");if(pay)byId("payment-options").scrollIntoView({behavior:"smooth",block:"center"})}
      else if(pay&&saved.link){location.hash=saved.link;location.reload()}
    }
    catch(e){pickerNote.textContent=e.name==="TimeoutError"||e.name==="TypeError"?"Impossibile salvare. Riprova.":e.message}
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
    byId("payment-label").textContent=d.balance_payment?"Saldo del 60%":d.deposit?"Acconto del 40%":"Pagamento dell'escursione";
    byId("amount").textContent=money(d.amount);
    byId("outstanding").hidden=!d.deposit;
    byId("balance").textContent=money(d.payment==="paid"?0:d.total-d.amount);
    byId("receipt").hidden=!d.received;
    byId("received").textContent=money(d.received);
    const wa=document.querySelector(".bt-whatsapp");
    // Mientras falta el resto, el mensaje avisa de que escriben desde ahí; la marca final va siempre en español.
    const rest=d.balance?.open&&d.payment!=="paid";
    if(wa)wa.href="https://wa.me/18299772410?text="+encodeURIComponent(rest?"Ciao Beditours. Sto pagando il resto della mia prenotazione e ho bisogno di aiuto o informazioni."+" (PAGAR EL RESTO · "+d.reference+")":"Salve, Beditours. Ho una domanda sul pagamento della mia prenotazione "+d.reference+".");
    const complete=d.payment==="paid"||d.received>0;
    info.classList.toggle("bt-done",complete&&d.reservation!=="cancelled");
    const unresolved=["capturing","pending","review"].includes(d.state);
    const payable=d.can_pay&&!complete&&!unresolved;
    action.hidden=!payable||(d.checkout_method==="card"&&!approved);
    action.textContent="Paga "+money(d.amount)+" con PayPal";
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
      friendSend.href="https://wa.me/?text="+encodeURIComponent("Ciao! Sto pagando un’escursione Beditours con la tua carta o il tuo conto. Apri questo link per verificare la tua identità e confermare che sei d’accordo:"+" "+friendUrl);
    }
    if(!identity.hidden)identity.href="/verificar?l="+document.documentElement.lang.slice(0,2)+"#"+d.hold.link;
    policy=d.balance_payment?"rest":d.deposit?"deposit":"full";writeTerms();
    enableCard(!card.hidden&&cardReady&&!working);
    if(!card.hidden&&!cardReady)initializeCard();
    if(preferCard&&!card.hidden)card.dataset.preferred="true";
    if(d.reservation==="cancelled")return tell("Prenotazione annullata. Se hai pagato, contatta Beditours con riferimento.");
    if(d.payment==="paid"&&d.turn&&d.turn!=="confirmed")return tell("Pagamento ricevuto. Beditours confermerà il turno o ne proporrà un altro. Torna alla richiesta per controllare.");
    if(d.payment==="paid")return tell("Prenotazione confermata e pagata. Conserva il codice.");
    if(d.balance?.paid&&d.balance.cash)return tell("Pagamento online ricevuto. Resta da pagare in contanti, prima dell’imbarco: "+money(d.balance.cash)+".");
    if(d.received)return tell("Prenotazione confermata. Acconto ricevuto. Saldo: "+money(d.total-d.received)+". Conserva il codice.");
    if(d.balance_payment&&!unresolved)return tell(d.can_pay?"Paga qui il restante 60% prima dell’imbarco. Scegli carta o PayPal, secondo disponibilità.":"Questo pagamento non è più disponibile. Scrivici su WhatsApp.");
    const limit=d.hold?.state==="waiting"&&d.hold.until?" "+(d.hold.held?"Senza verifica entro il termine, il denaro viene restituito e l’escursione non si potrà fare.":"Senza verifica entro il termine, non verrà addebitato nulla e l’escursione non si potrà fare."):"";
    if(d.hold)return tell((d.hold.state==="waiting"?d.hold.friend?holds.friend:(d.hold.held?holds.held:holds.open):holds[d.hold.state]||holds.held)+limit);
    if(unresolved)return tell("Verifichiamo il pagamento. Non pagare di nuovo. Controlla lo stato o contatta Beditours.");
    if(d.availability==="approved")return tell(d.can_pay?"Paga l’acconto del 40% per confermare la prenotazione. Scegli carta o PayPal, secondo disponibilità.":"Pagamento non disponibile. Chiedi la scadenza a Beditours su WhatsApp.");
    if(d.deposit&&d.reservation==="pending")return tell("In attesa di disponibilità. Conserva il link per pagare dopo conferma.");
    if(!d.can_pay)return tell("Pagamento non disponibile. Controlla data e stato prima di riprovare.");
    if(d.excursion==="Delfines en Punta Cana")return tell(d.turn==="requested"?"Paga il totale per completare la richiesta. Confermeremo il turno o ne proporremo un altro. Se non c’è disponibilità o non accetti il cambio, ti rimborseremo.":"Turno confermato. Paga il totale con carta o PayPal.");
    tell((returning==="cancelado"?"Hai lasciato PayPal. Prenotazione registrata. ":"")+"Puoi pagare ora senza approvazione Beditours. Scegli carta o PayPal.");
  };
  // Retry verification only. A status query never sends a capture request.
  let verificationTimer,checks=0;
  async function run(kind,token){
    if(working)return;
    clearTimeout(verificationTimer);
    working=true;update.disabled=action.disabled=true;enableCard(false);
    const pressed=kind==="status"||action.hidden?update:action;pressed.setAttribute("aria-busy","true");
    tell(kind==="create"?"Preparazione ordine PayPal…":"Verifica stato pagamento…");
    try{
      const d=await (kind==="capture"?charge:api)({action:kind,link,order:token,...(kind==="create"?consent():{})});
      view(d);
      if(['pending','capturing'].includes(d.state)&&!d.received&&(!d.hold||d.hold.state==='approved')&&checks++<8){
        verificationTimer=setTimeout(()=>{if(!document.hidden)run('status')},15000);
      }
      if(d.url&&d.order){
        const u=new URL(d.url);
        if(u.protocol!=="https:"||u.port||u.username||u.password||!["www.paypal.com","paypal.com"].includes(u.hostname)||u.searchParams.get("token")!==d.order)throw Error("Link PayPal non valido.");
        try{sessionStorage.setItem(storage+d.order,link);if(sessionStorage.getItem(storage+d.order)!==link)throw Error()}catch{throw Error("Consenti archiviazione di sessione per PayPal.")}
        action.hidden=true;tell("Apertura PayPal…");location.assign(u.href);return;
      }
      if(d.approved){
        approved=d.approved;action.hidden=false;action.textContent="Completa pagamento approvato di "+money(d.amount);
        tell("PayPal indica che hai già autorizzato l'ordine. Completa con lo stesso ordine.");return;
      }
      if(d.hold){retry="";return d}
      if(kind==="capture"&&d.state==="capturing")retry=token;
      if(d.received||d.payment==="paid"){approved=retry="";if(token)try{sessionStorage.removeItem(storage+token)}catch{}}
      return d;
    }catch(e){
      action.hidden=card.hidden=true;
      if(kind==="capture")retry=token;
      tell(e.name==="TimeoutError"||e.name==="TypeError"?"Stato non disponibile. Verifica prima di pagare di nuovo.":e.message);
    }finally{working=false;pressed.removeAttribute("aria-busy");action.disabled=update.disabled=false;enableCard(cardReady&&!card.hidden&&!cardAttempt)}
  }
  update.onclick=()=>run(retry?"capture":"status",retry);
  action.onclick=()=>{
    if(!approved&&!whose()){owner.classList.add("missing");owner.querySelector("input").focus();return tell("Indica di chi è la carta o il conto.")}
    if(!approved&&!accept.checked){acceptRow.classList.add("missing");accept.focus();return tell("Spunta la casella per continuare il pagamento.")}
    run(approved?"capture":"create",approved);
  };
  addEventListener("pageshow",evt=>{if(evt.persisted)run("status")});
  if(returning==="regreso"&&order&&verifiedReturn)run("capture",order);
  else {
    try{sessionStorage.removeItem(intentKey+link)}catch{}
    run("status");
  }
})();
