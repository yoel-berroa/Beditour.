(() => {
  'use strict';
  const endpoint="https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/paypal-live";
  const key="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhnaWl1dGRzdGdxZG9ydmRveXd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NjgyOTksImV4cCI6MjExMzE0NDI5OX0.-J0Ci45Z8U0Q6fyJoRl8EfWAQ3srT_QG5S38OkfE9GY";
  const byId=id=>document.getElementById(id);
  const api=async body=>{
    const res=await fetch(endpoint,{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store",signal:AbortSignal.timeout(38000)});
    const data=await res.json().catch(()=>null);
    if(!res.ok||!data?.ok)throw new Error(data?.message||"Unable to check payment. Refresh the status.");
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
      feedback.textContent="Checking online payment…";
      try{
        const data=await api({action:"config"});
        if(!data.enabled)throw Error();
        if(form.hidden||form.querySelector("button[type=submit]")?.disabled&&form.querySelector("input[value=cash]")?.disabled){
          feedback.hidden=true;
          return;
        }
        radio.disabled=false;chooser.hidden=false;if(cardRadio)cardRadio.disabled=!data.client_id;feedback.hidden=!!data.client_id;if(!data.client_id)feedback.textContent="Card payment is currently unavailable.";
      }catch{
        feedback.textContent=document.querySelector("input[value=cash]")?"Online payment could not be enabled. Try again or choose cash.":"Online payment could not be loaded. Try again or message us on WhatsApp.";
        retry.hidden=false;
      }finally{checking=false}
    }
    opener?.addEventListener("click",check);
    retry.onclick=check;
    window.btStartOnline=(saved,method="paypal")=>{
      if(!valid(saved.paypal_link)||saved.availability!=null||saved.reservation_status!=="confirmed"||saved.payment_status!=="pending")return;
      if(method==="paypal")try{sessionStorage.setItem(intentKey+saved.paypal_link,String(Date.now()))}catch{}
      // Keep the receipt and payment link accessible with the browser's Back button.
      location.assign("/en/pago"+(method==="card"?"?metodo=tarjeta":"")+"#"+saved.paypal_link);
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
    if(returning||location.search)history.replaceState(null,"","/en/pago"+(link?"#"+link:""));
  }catch{}
  const track=new URLSearchParams(ref).get('solicitud');
  if(!link&&valid(track)){
    document.querySelector('main h1').textContent="Your excursion availability";
    update.textContent="Refresh request";
    const wa=document.querySelector('.bt-whatsapp');
    let watch;
    byId('payment-help').textContent="Keep this link. When we confirm your vessel for the date, you can pay 40% here.";
    const reloadPayment=key=>{
      clearInterval(watch);
      location.replace('/en/pago?paso=anticipo#'+key);
    };
    async function check(){
      if(update.disabled)return;
      update.disabled=true;
      try{
        const res=await fetch(endpoint.replace('paypal-live','saona-availability'),{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({track}),signal:AbortSignal.timeout(12000)});
        const d=await res.json();
        if(!res.ok||!d?.ok)throw Error();
        const date=v=>new Date(v+'T12:00').toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'});
        const labels={requested:"We are checking vessel availability. You do not need to pay yet.",
          proposed:"We propose "+(d.proposal?date(d.proposal):'')+'. Responde por WhatsApp para acordar el cambio. No se ha cobrado nada.',
          rejected:"Request closed without charge. Ask us about other dates.",
          secured:"Booking confirmed. Deposit received: US$"+d.received+'. Conserva tu referencia.'};
        if(d.availability==='approved'&&valid(d.link)){reloadPayment(d.link);return}
        if(['secured','rejected'].includes(d.availability)){clearInterval(watch);byId('payment-help').textContent="Keep your request code."}
        tell(d.reference+' · '+date(d.date)+' · '+labels[d.availability]);
        if(wa)wa.href='https://wa.me/18299772410?text='+encodeURIComponent("Hello, Beditours. About my request "+d.reference+(d.proposal?", I would like to reply to the proposal for "+date(d.proposal):", I would like to check availability."));
      }catch{tell("Unable to check your request. Keep your reference and try again.")}
      finally{update.disabled=false}
    }
    update.onclick=check;
    watch=setInterval(()=>{if(!document.hidden)check()},60000);
    setTimeout(()=>clearInterval(watch),15*60000);
    check();return;
  }
  if(!link){
    tell("Open the private booking link. If you already went through PayPal, ask Beditours before another payment.");
    update.hidden=true;return;
  }
  const card=byId("live-card"), cardContainer=byId("live-card-container"), cardButton=byId("live-card-button"), cardMessage=byId("live-card-message");
  // Mientras se cobra, el navegador pregunta antes de cerrar o recargar.
  const stay=e=>{e.preventDefault();e.returnValue=''};
  const charge=async body=>{
    addEventListener('beforeunload',stay);tell("Processing your payment. Please don’t close or reload this page.");
    try{return await api(body)}finally{removeEventListener('beforeunload',stay)}
  };
  let cardSDK,cardSetup,cardReady=false,latest=null,cardAttempt=null;
  // El cliente acepta antes de cada pago; se guarda con la fecha como constancia.
  const accept=byId("accept"),acceptRow=byId("accept-row"),acceptText=byId("accept-text");
  const terms={own:"I am the holder of the card or account I am going to use, and its name matches the booking.",
    friend:"I am paying with another person’s card or account; they agree and will confirm it from a link.",
    full:"I authorize this payment and accept the cancellation policy: the money is refunded if I give notice at least 24 hours before the excursion.",
    deposit:"I authorize this payment and accept the cancellation policy: if I cancel, the 40% deposit is not refunded; if Beditours cancels, it is refunded.",
    rest:"I authorize the payment of the remaining 60% of this excursion."};
  const holds={friend:"Send this link to the card owner so they can verify their identity and confirm they agree with the payment. Nothing has been charged yet.",
    held:"Your payment was authorized, but it is on hold and has not been charged yet. It will be completed once you confirm your identity and we verify that you own the card or account you paid with.",
    open:"Nothing has been charged. To complete the payment, confirm your identity and that you own the card or account. You can also pay with one in your name.",
    sent:"We received your photo. Nothing has been charged yet. We will review it and let you know by email or WhatsApp.",
    approved:"Identity confirmed. PayPal is completing the charge. Refresh the status in a few minutes.",
    rejected:"We could not confirm your identity. You were not charged. Message us on WhatsApp if you need help.",
    released:"The payment was not completed and the money on hold was released. Your bank may take a few days to show it. Message us on WhatsApp if you need help."};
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
  friendCopy.onclick=async()=>{try{await navigator.clipboard.writeText(friendUrl);friendCopy.textContent="Link copied"}catch{prompt("Copy this link",friendUrl)}};
  const consent=()=>({accept:accept.checked,owner:whose(),statement:acceptText.textContent});
  accept.onchange=()=>{acceptRow.classList.remove("missing");enableCard(cardReady&&!working&&!card.hidden&&!cardAttempt);if(cardReady)cardMessage.textContent=accept.checked?"Without signing into PayPal.":"Tick the box to pay by card."};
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
          if(!config.enabled||!config.client_id)throw Error("Card unavailable");
          if(!window.paypal?.createInstance)await new Promise((resolve,reject)=>{
            const script=document.createElement("script");
            script.src="https://www.paypal.com/web-sdk/v6/core";script.async=true;
            const timer=setTimeout(()=>{script.remove();reject(Error("Timed out"))},15000);
            script.onload=()=>{clearTimeout(timer);resolve()};script.onerror=()=>{clearTimeout(timer);script.remove();reject(Error("PayPal did not load"))};
            document.head.append(script);
          });
          cardSDK=await window.paypal.createInstance({clientId:config.client_id,components:["paypal-guest-payments"],pageType:"checkout"});
        }
        const methods=await cardSDK.findEligibleMethods({currencyCode:"USD"});
        cardReady=methods.isEligible("card");
        cardMessage.textContent=cardReady?(accept.checked?"Without signing into PayPal.":"Tick the box to pay by card."):"PayPal does not offer guest card payment for this session. If you haven't started an order, use PayPal.";
      }catch{
        cardReady=false;cardMessage.textContent="Card unavailable. Refresh status to check again or use PayPal if available.";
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
    tell("Opening secure card form…");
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
          if(cardAttempt!==attempt||!attempt.order||attempt.order!==data.orderId)throw Error("Order mismatch.");
          attempt.approved=true;
          const receipt=await charge({action:"capture",link,order:data.orderId});
          attempt.receipt=receipt;view(receipt);
          return receipt;
        },
        onComplete:()=>finish(),
        onCancel:()=>finish("Card payment canceled. Your booking remains registered."),
        onError:()=>finish("Payment incomplete. Check status before retrying.")
      });
      const orderPromise=api({action:"create_card",link,...consent()}).then(d=>{
        if(!d.order||!d.can_pay||d.checkout_method!=="card"||d.approved)throw Error("Check order status.");
        attempt.order=d.order;return {orderId:d.order};
      });
      await session.start({presentationMode:"auto",targetElement:cardButton},orderPromise);
    }catch{await finish("Card could not start. Check status before retrying.")}
  }
  cardButton.addEventListener("click",startCard);
  // Después del anticipo de una privada, el cliente elige cómo pagará el 60 % restante.
  const picker=byId("balance-choice"),pickerNote=byId("balance-message"),pickerSave=byId("balance-save");
  const chosen={cash:"You chose cash. You pay it right before boarding.",card:"You chose card. You can pay now, or on the day of the excursion before boarding, from this same link on your phone.",paypal:"You chose PayPal. You can pay now, or on the day of the excursion before boarding, from this same link on your phone."};
  const cashRow=byId("balance-cash-row"),cashInput=byId("balance-cash"),later=byId("balance-later"),back=byId("bc-back"),resume=byId("bc-resume");
  const splitText=b=>"In cash, before boarding: "+money(b.cash)+". Online, by card or PayPal: "+money(b.amount-b.cash)+"."+" You can pay now, or on the day of the excursion before boarding, from this same link on your phone.";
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
    resume.textContent=how==="cash"?"In cash, on the day of the excursion: "+all:how==="later"?"By card or PayPal, on the day of the excursion: "+all:how==="card"?"By card, now: "+all:how==="paypal"?"With PayPal, now: "+all:n?"In cash: "+money(n)+" · By card or PayPal: "+rest:"";
    pickerSave.textContent=how==="cash"?"Confirm cash":how==="later"?"Confirm card on that day":how==="mixed"?"Confirm combined":"Pay now: "+all;
    later.textContent="Pay now: "+rest;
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
      pickerNote.textContent=b.method==="mixed"?splitText(b):chosen[b.method]+" You can change it here.";
    }else pickerNote.textContent="";
    paint();
  }
  // Guarda la elección y, si toca pagar ya, lleva a los botones de pago.
  async function choose(pay){
    const cash=cashOK();
    if(!how){go(2);return}
    if(how==="mixed"&&!cash){pickerNote.textContent="Enter the cash amount, without cents and lower than the total left to pay.";return}
    const picked=how,method=how==="later"?"card":how;
    pickerSave.disabled=later.disabled=true;pickerSave.setAttribute("aria-busy","true");pickerNote.textContent="Saving…";
    try{
      const saved=(await api({action:"balance",link,method,...(method==="mixed"?{cash}:{})})).balance;
      showChoice(saved);how=picked;when=picked==="card"||picked==="paypal"?"now":"day";step=3;
      pickerNote.textContent=method==="mixed"?splitText(saved):chosen[method]+" You can change it here.";paint();
      // En el enlace del saldo cambia el importe a pagar en línea.
      if(latest?.balance_payment){await run("status");if(pay)byId("payment-options").scrollIntoView({behavior:"smooth",block:"center"})}
      else if(pay&&saved.link){location.hash=saved.link;location.reload()}
    }
    catch(e){pickerNote.textContent=e.name==="TimeoutError"||e.name==="TypeError"?"Could not save. Please try again.":e.message}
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
    byId("date").textContent=new Date(d.date+'T12:00').toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'});
    byId("total").textContent=money(d.total);
    byId("payment-label").textContent=d.balance_payment?"Remaining 60%":d.deposit?"40% deposit":"Excursion payment";
    byId("amount").textContent=money(d.amount);
    byId("outstanding").hidden=!d.deposit;
    byId("balance").textContent=money(d.payment==="paid"?0:d.total-d.amount);
    byId("receipt").hidden=!d.received;
    byId("received").textContent=money(d.received);
    const wa=document.querySelector(".bt-whatsapp");
    // Mientras falta el resto, el mensaje avisa de que escriben desde ahí; la marca final va siempre en español.
    const rest=d.balance?.open&&d.payment!=="paid";
    if(wa)wa.href="https://wa.me/18299772410?text="+encodeURIComponent(rest?"Hello, Beditours. I am paying the rest of my booking and I need help or information."+" (PAGAR EL RESTO · "+d.reference+")":"Hello, Beditours. I have a question about the payment for my booking "+d.reference+".");
    const complete=d.payment==="paid"||d.received>0;
    info.classList.toggle("bt-done",complete&&d.reservation!=="cancelled");
    const unresolved=["capturing","pending","review"].includes(d.state);
    const payable=d.can_pay&&!complete&&!unresolved;
    action.hidden=!payable||(d.checkout_method==="card"&&!approved);
    action.textContent="Pay "+money(d.amount)+" with PayPal";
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
      friendSend.href="https://wa.me/?text="+encodeURIComponent("Hi! I am paying for a Beditours excursion with your card or account. Open this link to verify your identity and confirm you agree with the payment:"+" "+friendUrl);
    }
    if(!identity.hidden)identity.href="/verificar?l="+document.documentElement.lang.slice(0,2)+"#"+d.hold.link;
    policy=d.balance_payment?"rest":d.deposit?"deposit":"full";writeTerms();
    enableCard(!card.hidden&&cardReady&&!working);
    if(!card.hidden&&!cardReady)initializeCard();
    if(preferCard&&!card.hidden)card.dataset.preferred="true";
    if(d.reservation==="cancelled")return tell("Booking canceled. If you made a payment, contact Beditours with your reference.");
    if(d.payment==="paid"&&d.turn&&d.turn!=="confirmed")return tell("Payment received. Beditours will confirm your slot or suggest another. Go back to your request to check it.");
    if(d.payment==="paid")return tell("Booking confirmed and paid. Keep your booking code.");
    if(d.balance?.paid&&d.balance.cash)return tell("Online payment received. Left to pay in cash, before boarding: "+money(d.balance.cash)+".");
    if(d.received)return tell("Booking confirmed. Deposit received. Balance due: "+money(d.total-d.received)+". Keep your code.");
    if(d.balance_payment&&!unresolved)return tell(d.can_pay?"Pay the remaining 60% here before boarding. Choose card or PayPal, as available.":"This payment is no longer available. Message us on WhatsApp.");
    const limit=d.hold?.state==="waiting"&&d.hold.until?" "+(d.hold.held?"If it is not verified in time, the money is returned and the excursion cannot take place.":"If it is not verified in time, nothing is charged and the excursion cannot take place."):"";
    if(d.hold)return tell((d.hold.state==="waiting"?d.hold.friend?holds.friend:(d.hold.held?holds.held:holds.open):holds[d.hold.state]||holds.held)+limit);
    if(unresolved)return tell("We are verifying payment. Do not pay again. Check status or contact Beditours.");
    if(d.availability==="approved")return tell(d.can_pay?"Pay the 40% deposit to confirm your booking. Choose card or PayPal, as available.":"Payment unavailable. Ask Beditours about the deadline on WhatsApp.");
    if(d.deposit&&d.reservation==="pending")return tell("Awaiting availability confirmation. Keep this link to pay once Beditours confirms.");
    if(!d.can_pay)return tell("Payment unavailable. Check the date and refresh status before retrying.");
    if(d.excursion==="Delfines en Punta Cana")return tell(d.turn==="requested"?"Pay the total to complete your request. We will confirm your slot or suggest another. If there is no availability or you decline the change, we will refund you.":"Time slot confirmed. Pay in full by card or PayPal.");
    tell((returning==="cancelado"?"You left PayPal. Your booking remains registered. ":"")+"You can pay the full amount now without Beditours approval. Choose card or PayPal.");
  };
  // Retry verification only. A status query never sends a capture request.
  let verificationTimer,checks=0;
  async function run(kind,token){
    if(working)return;
    clearTimeout(verificationTimer);
    working=true;update.disabled=action.disabled=true;enableCard(false);
    const pressed=kind==="status"||action.hidden?update:action;pressed.setAttribute("aria-busy","true");
    tell(kind==="create"?"Preparing PayPal order…":"Checking payment status…");
    try{
      const d=await (kind==="capture"?charge:api)({action:kind,link,order:token,...(kind==="create"?consent():{})});
      view(d);
      if(['pending','capturing'].includes(d.state)&&!d.received&&(!d.hold||d.hold.state==='approved')&&checks++<8){
        verificationTimer=setTimeout(()=>{if(!document.hidden)run('status')},15000);
      }
      if(d.url&&d.order){
        const u=new URL(d.url);
        if(u.protocol!=="https:"||u.port||u.username||u.password||!["www.paypal.com","paypal.com"].includes(u.hostname)||u.searchParams.get("token")!==d.order)throw Error("Invalid PayPal link.");
        try{sessionStorage.setItem(storage+d.order,link);if(sessionStorage.getItem(storage+d.order)!==link)throw Error()}catch{throw Error("Enable browser session storage to continue with PayPal.")}
        action.hidden=true;tell("Opening PayPal…");location.assign(u.href);return;
      }
      if(d.approved){
        approved=d.approved;action.hidden=false;action.textContent="Complete approved payment of "+money(d.amount);
        tell("PayPal says you already authorized this order. Complete payment with the same order.");return;
      }
      if(d.hold){retry="";return d}
      if(kind==="capture"&&d.state==="capturing")retry=token;
      if(d.received||d.payment==="paid"){approved=retry="";if(token)try{sessionStorage.removeItem(storage+token)}catch{}}
      return d;
    }catch(e){
      action.hidden=card.hidden=true;
      if(kind==="capture")retry=token;
      tell(e.name==="TimeoutError"||e.name==="TypeError"?"Unable to check status. Verify it before paying again.":e.message);
    }finally{working=false;pressed.removeAttribute("aria-busy");action.disabled=update.disabled=false;enableCard(cardReady&&!card.hidden&&!cardAttempt)}
  }
  update.onclick=()=>run(retry?"capture":"status",retry);
  action.onclick=()=>{
    if(!approved&&!whose()){owner.classList.add("missing");owner.querySelector("input").focus();return tell("Tell us whose card or account it is.")}
    if(!approved&&!accept.checked){acceptRow.classList.add("missing");accept.focus();return tell("Tick the box to continue with the payment.")}
    run(approved?"capture":"create",approved);
  };
  addEventListener("pageshow",evt=>{if(evt.persisted)run("status")});
  if(returning==="regreso"&&order&&verifiedReturn)run("capture",order);
  else {
    try{sessionStorage.removeItem(intentKey+link)}catch{}
    run("status");
  }
})();
