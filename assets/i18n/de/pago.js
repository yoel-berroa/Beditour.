(() => {
  'use strict';
  const endpoint="https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/paypal-live";
  const key="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhnaWl1dGRzdGdxZG9ydmRveXd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NjgyOTksImV4cCI6MjExMzE0NDI5OX0.-J0Ci45Z8U0Q6fyJoRl8EfWAQ3srT_QG5S38OkfE9GY";
  const byId=id=>document.getElementById(id);
  const api=async body=>{
    const res=await fetch(endpoint,{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store",signal:AbortSignal.timeout(38000)});
    const data=await res.json().catch(()=>null);
    if(!res.ok||!data?.ok)throw new Error(data?.message||"Zahlung nicht abrufbar. Status aktualisieren.");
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
      feedback.textContent="Online-Zahlung wird geprüft…";
      try{
        const data=await api({action:"config"});
        if(!data.enabled)throw Error();
        if(form.hidden||form.querySelector("button[type=submit]")?.disabled&&form.querySelector("input[value=cash]")?.disabled){
          feedback.hidden=true;
          return;
        }
        radio.disabled=false;chooser.hidden=false;if(cardRadio)cardRadio.disabled=!data.client_id;feedback.hidden=!!data.client_id;if(!data.client_id)feedback.textContent="Kartenzahlung derzeit nicht verfügbar.";
      }catch{
        feedback.textContent=document.querySelector("input[value=cash]")?"Online-Zahlung nicht verfügbar. Erneut versuchen oder bar zahlen.":"Die Online-Zahlung konnte nicht geladen werden. Versuchen Sie es erneut oder schreiben Sie uns auf WhatsApp.";
        retry.hidden=false;
      }finally{checking=false}
    }
    opener?.addEventListener("click",check);
    retry.onclick=check;
    window.btStartOnline=(saved,method="paypal")=>{
      if(!valid(saved.paypal_link)||saved.availability!=null||saved.reservation_status!=="confirmed"||saved.payment_status!=="pending")return;
      if(method==="paypal")try{sessionStorage.setItem(intentKey+saved.paypal_link,String(Date.now()))}catch{}
      // Keep the receipt and payment link accessible with the browser's Back button.
      location.assign("/de/pago"+(method==="card"?"?metodo=tarjeta":"")+"#"+saved.paypal_link);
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
    if(returning||location.search)history.replaceState(null,"","/de/pago"+(link?"#"+link:""));
  }catch{}
  const track=new URLSearchParams(ref).get('solicitud');
  if(!link&&valid(track)){
    document.querySelector('main h1').textContent="Verfügbarkeit Ihres Ausflugs";
    update.textContent="Anfrage aktualisieren";
    const wa=document.querySelector('.bt-whatsapp');
    let watch;
    byId('payment-help').textContent="Link aufbewahren. Nach Bootsbestätigung für den Termin sind hier 40 % zahlbar.";
    const reloadPayment=key=>{
      clearInterval(watch);
      location.replace('/de/pago?paso=anticipo#'+key);
    };
    async function check(){
      if(update.disabled)return;
      update.disabled=true;
      try{
        const res=await fetch(endpoint.replace('paypal-live','saona-availability'),{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({track}),signal:AbortSignal.timeout(12000)});
        const d=await res.json();
        if(!res.ok||!d?.ok)throw Error();
        const date=v=>v.split('-').reverse().join('/');
        const labels={requested:"Wir prüfen die Bootsverfügbarkeit. Noch nicht zahlen.",
          proposed:"Wir schlagen vor: "+(d.proposal?date(d.proposal):'')+'. Responde por WhatsApp para acordar el cambio. No se ha cobrado nada.',
          rejected:"Anfrage ohne Zahlung geschlossen. Andere Termine erfragen.",
          secured:"Buchung bestätigt. Anzahlung erhalten: US$"+d.received+'. Conserva tu referencia.'};
        if(d.availability==='approved'&&valid(d.link)){reloadPayment(d.link);return}
        if(['secured','rejected'].includes(d.availability)){clearInterval(watch);byId('payment-help').textContent="Anfragecode aufbewahren."}
        tell(d.reference+' · '+date(d.date)+' · '+labels[d.availability]);
        if(wa)wa.href='https://wa.me/18299772410?text='+encodeURIComponent("Hallo, Beditours. Zu meiner Anfrage "+d.reference+(d.proposal?": Ich möchte auf den Vorschlag antworten für den "+date(d.proposal):": Ich möchte die Verfügbarkeit erfragen."));
      }catch{tell("Anfrage nicht abrufbar. Referenz aufbewahren und erneut versuchen.")}
      finally{update.disabled=false}
    }
    update.onclick=check;
    watch=setInterval(()=>{if(!document.hidden)check()},60000);
    setTimeout(()=>clearInterval(watch),15*60000);
    check();return;
  }
  if(!link){
    tell("Privaten Buchungslink öffnen. Nach PayPal-Nutzung vor erneuter Zahlung Beditours fragen.");
    update.hidden=true;return;
  }
  const card=byId("live-card"), cardContainer=byId("live-card-container"), cardButton=byId("live-card-button"), cardMessage=byId("live-card-message");
  // Mientras se cobra, el navegador pregunta antes de cerrar o recargar.
  const stay=e=>{e.preventDefault();e.returnValue=''};
  const charge=async body=>{
    addEventListener('beforeunload',stay);tell("Ihre Zahlung wird verarbeitet. Bitte diese Seite nicht schließen oder neu laden.");
    try{return await api(body)}finally{removeEventListener('beforeunload',stay)}
  };
  let cardSDK,cardSetup,cardReady=false,latest=null,cardAttempt=null;
  // El cliente acepta antes de cada pago; se guarda con la fecha como constancia.
  const accept=byId("accept"),acceptRow=byId("accept-row"),acceptText=byId("accept-text");
  const terms={own:"Ich bin Inhaber der verwendeten Karte oder des Kontos und der Name stimmt mit der Buchung überein.",
    friend:"Ich zahle mit der Karte oder dem Konto einer anderen Person, die zustimmt und dies über einen Link bestätigt.",
    full:"Ich autorisiere diese Zahlung und akzeptiere die Stornobedingungen: Erstattung, wenn ich mindestens 24 Stunden vor dem Ausflug absage.",
    deposit:"Ich autorisiere diese Zahlung und akzeptiere die Stornobedingungen: Storniere ich, wird die Anzahlung von 40 % nicht erstattet; storniert Beditours, wird sie erstattet.",
    rest:"Ich autorisiere die Zahlung der restlichen 60 % dieses Ausflugs."};
  const holds={friend:"Senden Sie diesen Link an den Karteninhaber, damit er seine Identität bestätigt und der Zahlung zustimmt. Es wurde noch nichts abgebucht.",
    held:"Ihre Zahlung wurde autorisiert, ist aber zurückgehalten und noch nicht abgebucht. Sie wird abgeschlossen, sobald Sie Ihre Identität bestätigen und wir geprüft haben, dass Sie Inhaber der verwendeten Karte oder des Kontos sind.",
    open:"Es wurde nichts abgebucht. Bestätigen Sie zum Abschluss Ihre Identität und dass Sie Inhaber der Karte oder des Kontos sind. Sie können auch mit einer Karte auf Ihren Namen zahlen.",
    sent:"Foto erhalten. Es wurde noch nichts abgebucht. Wir prüfen es und melden uns per E-Mail oder WhatsApp.",
    approved:"Identität bestätigt. PayPal schließt die Zahlung ab. Aktualisieren Sie den Status in einigen Minuten.",
    rejected:"Wir konnten Ihre Identität nicht bestätigen. Es wurde nichts abgebucht. Schreiben Sie uns bei Bedarf per WhatsApp.",
    released:"Die Zahlung wurde nicht abgeschlossen und das zurückgehaltene Geld freigegeben. Die Anzeige bei Ihrer Bank kann einige Tage dauern. Schreiben Sie uns bei Bedarf per WhatsApp."};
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
  friendCopy.onclick=async()=>{try{await navigator.clipboard.writeText(friendUrl);friendCopy.textContent="Link kopiert"}catch{prompt("Link kopieren",friendUrl)}};
  const consent=()=>({accept:accept.checked,owner:whose(),statement:acceptText.textContent});
  accept.onchange=()=>{acceptRow.classList.remove("missing");enableCard(cardReady&&!working&&!card.hidden&&!cardAttempt);if(cardReady)cardMessage.textContent=accept.checked?"Ohne PayPal-Anmeldung.":"Kreuzen Sie das Kästchen an, um mit Karte zu zahlen."};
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
          if(!config.enabled||!config.client_id)throw Error("Karte nicht verfügbar");
          if(!window.paypal?.createInstance)await new Promise((resolve,reject)=>{
            const script=document.createElement("script");
            script.src="https://www.paypal.com/web-sdk/v6/core";script.async=true;
            const timer=setTimeout(()=>{script.remove();reject(Error("Zeitüberschreitung"))},15000);
            script.onload=()=>{clearTimeout(timer);resolve()};script.onerror=()=>{clearTimeout(timer);script.remove();reject(Error("PayPal nicht geladen"))};
            document.head.append(script);
          });
          cardSDK=await window.paypal.createInstance({clientId:config.client_id,components:["paypal-guest-payments"],pageType:"checkout"});
        }
        const methods=await cardSDK.findEligibleMethods({currencyCode:"USD"});
        cardReady=methods.isEligible("card");
        cardMessage.textContent=cardReady?(accept.checked?"Ohne PayPal-Anmeldung.":"Kreuzen Sie das Kästchen an, um mit Karte zu zahlen."):"PayPal bietet keine Gastkartenzahlung für diese Sitzung. Ohne gestartete Bestellung können Sie PayPal nutzen.";
      }catch{
        cardReady=false;cardMessage.textContent="Karte nicht verfügbar. Status aktualisieren oder PayPal nutzen, falls verfügbar.";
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
    tell("Sicheres Kartenformular wird geöffnet…");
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
          if(cardAttempt!==attempt||!attempt.order||attempt.order!==data.orderId)throw Error("Bestellung stimmt nicht überein.");
          attempt.approved=true;
          const receipt=await charge({action:"capture",link,order:data.orderId});
          attempt.receipt=receipt;view(receipt);
          return receipt;
        },
        onComplete:()=>finish(),
        onCancel:()=>finish("Kartenzahlung abgebrochen. Buchung bleibt erfasst."),
        onError:()=>finish("Zahlung unvollständig. Status vor erneutem Versuch prüfen.")
      });
      const orderPromise=api({action:"create_card",link,...consent()}).then(d=>{
        if(!d.order||!d.can_pay||d.checkout_method!=="card"||d.approved)throw Error("Bestellstatus prüfen.");
        attempt.order=d.order;return {orderId:d.order};
      });
      await session.start({presentationMode:"auto",targetElement:cardButton},orderPromise);
    }catch{await finish("Karte nicht gestartet. Status vor erneutem Versuch prüfen.")}
  }
  cardButton.addEventListener("click",startCard);
  // Después del anticipo de una privada, el cliente elige cómo pagará el 60 % restante.
  const picker=byId("balance-choice"),pickerNote=byId("balance-message"),pickerSave=byId("balance-save");
  const chosen={cash:"Sie haben Barzahlung gewählt. Sie zahlen direkt vor dem Einsteigen.",card:"Sie haben Karte gewählt. Sie können jetzt zahlen oder am Tag des Ausflugs vor dem Einsteigen, über denselben Link auf Ihrem Handy.",paypal:"Sie haben PayPal gewählt. Sie können jetzt zahlen oder am Tag des Ausflugs vor dem Einsteigen, über denselben Link auf Ihrem Handy."};
  const cashRow=byId("balance-cash-row"),cashInput=byId("balance-cash"),later=byId("balance-later"),back=byId("bc-back"),resume=byId("bc-resume");
  const splitText=b=>"Bar, vor dem Einsteigen: "+money(b.cash)+". Online, mit Karte oder PayPal: "+money(b.amount-b.cash)+"."+" Sie können jetzt zahlen oder am Tag des Ausflugs vor dem Einsteigen, über denselben Link auf Ihrem Handy.";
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
    resume.textContent=how==="cash"?"Bar, am Tag des Ausflugs: "+all:how==="later"?"Mit Karte oder PayPal, am Tag des Ausflugs: "+all:how==="card"?"Mit Karte, jetzt: "+all:how==="paypal"?"Mit PayPal, jetzt: "+all:n?"Bar: "+money(n)+" · Mit Karte oder PayPal: "+rest:"";
    pickerSave.textContent=how==="cash"?"Barzahlung bestätigen":how==="later"?"Karte an dem Tag bestätigen":how==="mixed"?"Kombination bestätigen":"Jetzt bezahlen: "+all;
    later.textContent="Jetzt bezahlen: "+rest;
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
      pickerNote.textContent=b.method==="mixed"?splitText(b):chosen[b.method]+" Sie können es hier ändern.";
    }else pickerNote.textContent="";
    paint();
  }
  // Guarda la elección y, si toca pagar ya, lleva a los botones de pago.
  async function choose(pay){
    const cash=cashOK();
    if(!how){go(2);return}
    if(how==="mixed"&&!cash){pickerNote.textContent="Geben Sie den Barbetrag ohne Cent ein, kleiner als der offene Gesamtbetrag.";return}
    const picked=how,method=how==="later"?"card":how;
    pickerSave.disabled=later.disabled=true;pickerSave.setAttribute("aria-busy","true");pickerNote.textContent="Wird gespeichert…";
    try{
      const saved=(await api({action:"balance",link,method,...(method==="mixed"?{cash}:{})})).balance;
      showChoice(saved);how=picked;when=picked==="card"||picked==="paypal"?"now":"day";step=3;
      pickerNote.textContent=method==="mixed"?splitText(saved):chosen[method]+" Sie können es hier ändern.";paint();
      // En el enlace del saldo cambia el importe a pagar en línea.
      if(latest?.balance_payment){await run("status");if(pay)byId("payment-options").scrollIntoView({behavior:"smooth",block:"center"})}
      else if(pay&&saved.link){location.hash=saved.link;location.reload()}
    }
    catch(e){pickerNote.textContent=e.name==="TimeoutError"||e.name==="TypeError"?"Speichern nicht möglich. Bitte erneut versuchen.":e.message}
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
    byId("payment-label").textContent=d.balance_payment?"Restbetrag 60 %":d.deposit?"40 % Anzahlung":"Ausflugszahlung";
    byId("amount").textContent=money(d.amount);
    byId("outstanding").hidden=!d.deposit;
    byId("balance").textContent=money(d.payment==="paid"?0:d.total-d.amount);
    byId("receipt").hidden=!d.received;
    byId("received").textContent=money(d.received);
    const wa=document.querySelector(".bt-whatsapp");
    // Mientras falta el resto, el mensaje avisa de que escriben desde ahí; la marca final va siempre en español.
    const rest=d.balance?.open&&d.payment!=="paid";
    if(wa)wa.href="https://wa.me/18299772410?text="+encodeURIComponent(rest?"Hallo Beditours. Ich bezahle gerade den Rest meiner Buchung und brauche Hilfe oder Informationen."+" (PAGAR EL RESTO · "+d.reference+")":"Hallo, Beditours. Ich habe eine Frage zur Zahlung meiner Buchung "+d.reference+".");
    const complete=d.payment==="paid"||d.received>0;
    info.classList.toggle("bt-done",complete&&d.reservation!=="cancelled");
    const unresolved=["capturing","pending","review"].includes(d.state);
    const payable=d.can_pay&&!complete&&!unresolved;
    action.hidden=!payable||(d.checkout_method==="card"&&!approved);
    action.textContent="Zahlen: "+money(d.amount)+" mit PayPal";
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
      friendSend.href="https://wa.me/?text="+encodeURIComponent("Hallo! Ich bezahle einen Beditours-Ausflug mit deiner Karte oder deinem Konto. Öffne diesen Link, um deine Identität zu bestätigen und der Zahlung zuzustimmen:"+" "+friendUrl);
    }
    if(!identity.hidden)identity.href="/verificar?l="+document.documentElement.lang.slice(0,2)+"#"+d.hold.link;
    policy=d.balance_payment?"rest":d.deposit?"deposit":"full";writeTerms();
    enableCard(!card.hidden&&cardReady&&!working);
    if(!card.hidden&&!cardReady)initializeCard();
    if(preferCard&&!card.hidden)card.dataset.preferred="true";
    if(d.reservation==="cancelled")return tell("Buchung storniert. Bei erfolgter Zahlung Beditours mit Referenz kontaktieren.");
    if(d.payment==="paid"&&d.turn&&d.turn!=="confirmed")return tell("Zahlung erhalten. Beditours bestätigt Ihren Termin oder schlägt einen anderen vor. Sehen Sie in Ihrer Anfrage nach.");
    if(d.payment==="paid")return tell("Buchung bestätigt und bezahlt. Buchungscode aufbewahren.");
    if(d.balance?.paid&&d.balance.cash)return tell("Online-Zahlung erhalten. Noch bar zu zahlen, vor dem Einsteigen: "+money(d.balance.cash)+".");
    if(d.received)return tell("Buchung bestätigt. Anzahlung erhalten. Restbetrag: "+money(d.total-d.received)+". Code aufbewahren.");
    if(d.balance_payment&&!unresolved)return tell(d.can_pay?"Zahlen Sie hier die restlichen 60 % vor dem Einsteigen. Wählen Sie Karte oder PayPal, je nach Verfügbarkeit.":"Diese Zahlung ist nicht mehr verfügbar. Schreiben Sie uns per WhatsApp.");
    const limit=d.hold?.state==="waiting"&&d.hold.until?" "+(d.hold.held?"Ohne rechtzeitige Bestätigung wird das Geld zurückgegeben und der Ausflug kann nicht stattfinden.":"Ohne rechtzeitige Bestätigung wird nichts abgebucht und der Ausflug kann nicht stattfinden."):"";
    if(d.hold)return tell((d.hold.state==="waiting"?d.hold.friend?holds.friend:(d.hold.held?holds.held:holds.open):holds[d.hold.state]||holds.held)+limit);
    if(unresolved)return tell("Zahlung wird geprüft. Nicht erneut zahlen. Status prüfen oder Beditours kontaktieren.");
    if(d.availability==="approved")return tell(d.can_pay?"Zahlen Sie die Anzahlung von 40 %, um Ihre Buchung zu bestätigen. Wählen Sie Karte oder PayPal, je nach Verfügbarkeit.":"Zahlung nicht verfügbar. Frist per WhatsApp bei Beditours erfragen.");
    if(d.deposit&&d.reservation==="pending")return tell("Verfügbarkeitsbestätigung ausstehend. Link zur Zahlung nach Bestätigung aufbewahren.");
    if(!d.can_pay)return tell("Zahlung nicht verfügbar. Datum und Status vor erneutem Versuch prüfen.");
    if(d.excursion==="Delfines en Punta Cana")return tell(d.turn==="requested"?"Zahlen Sie den Gesamtbetrag, um die Anfrage abzuschließen. Wir bestätigen den Termin oder schlagen einen anderen vor. Ohne Verfügbarkeit oder bei Ablehnung erstatten wir den Betrag.":"Termin bestätigt. Gesamtbetrag per Karte oder PayPal zahlen.");
    tell((returning==="cancelado"?"Sie haben PayPal verlassen. Buchung bleibt erfasst. ":"")+"Sie können sofort ohne Beditours-Freigabe zahlen. Karte oder PayPal wählen.");
  };
  // Retry verification only. A status query never sends a capture request.
  let verificationTimer,checks=0;
  async function run(kind,token){
    if(working)return;
    clearTimeout(verificationTimer);
    working=true;update.disabled=action.disabled=true;enableCard(false);
    const pressed=kind==="status"||action.hidden?update:action;pressed.setAttribute("aria-busy","true");
    tell(kind==="create"?"PayPal-Bestellung wird vorbereitet…":"Zahlungsstatus wird geprüft…");
    try{
      const d=await (kind==="capture"?charge:api)({action:kind,link,order:token,...(kind==="create"?consent():{})});
      view(d);
      if(['pending','capturing'].includes(d.state)&&!d.received&&(!d.hold||d.hold.state==='approved')&&checks++<8){
        verificationTimer=setTimeout(()=>{if(!document.hidden)run('status')},15000);
      }
      if(d.url&&d.order){
        const u=new URL(d.url);
        if(u.protocol!=="https:"||u.port||u.username||u.password||!["www.paypal.com","paypal.com"].includes(u.hostname)||u.searchParams.get("token")!==d.order)throw Error("Ungültiger PayPal-Link.");
        try{sessionStorage.setItem(storage+d.order,link);if(sessionStorage.getItem(storage+d.order)!==link)throw Error()}catch{throw Error("Sitzungsspeicher für PayPal erlauben.")}
        action.hidden=true;tell("PayPal wird geöffnet…");location.assign(u.href);return;
      }
      if(d.approved){
        approved=d.approved;action.hidden=false;action.textContent="Genehmigte Zahlung abschließen: "+money(d.amount);
        tell("PayPal meldet, dass Sie die Bestellung bereits genehmigt haben. Mit derselben Bestellung abschließen.");return;
      }
      if(d.hold){retry="";return d}
      if(kind==="capture"&&d.state==="capturing")retry=token;
      if(d.received||d.payment==="paid"){approved=retry="";if(token)try{sessionStorage.removeItem(storage+token)}catch{}}
      return d;
    }catch(e){
      action.hidden=card.hidden=true;
      if(kind==="capture")retry=token;
      tell(e.name==="TimeoutError"||e.name==="TypeError"?"Status nicht abrufbar. Vor erneuter Zahlung prüfen.":e.message);
    }finally{working=false;pressed.removeAttribute("aria-busy");action.disabled=update.disabled=false;enableCard(cardReady&&!card.hidden&&!cardAttempt)}
  }
  update.onclick=()=>run(retry?"capture":"status",retry);
  action.onclick=()=>{
    if(!approved&&!whose()){owner.classList.add("missing");owner.querySelector("input").focus();return tell("Geben Sie an, wem die Karte oder das Konto gehört.")}
    if(!approved&&!accept.checked){acceptRow.classList.add("missing");accept.focus();return tell("Kreuzen Sie das Kästchen an, um fortzufahren.")}
    run(approved?"capture":"create",approved);
  };
  addEventListener("pageshow",evt=>{if(evt.persisted)run("status")});
  if(returning==="regreso"&&order&&verifiedReturn)run("capture",order);
  else {
    try{sessionStorage.removeItem(intentKey+link)}catch{}
    run("status");
  }
})();
