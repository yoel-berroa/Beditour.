(() => {
  'use strict';
  const endpoint="https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/paypal-live";
  const key="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhnaWl1dGRzdGdxZG9ydmRveXd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NjgyOTksImV4cCI6MjExMzE0NDI5OX0.-J0Ci45Z8U0Q6fyJoRl8EfWAQ3srT_QG5S38OkfE9GY";
  const byId=id=>document.getElementById(id);
  const api=async body=>{
    const res=await fetch(endpoint,{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store",signal:AbortSignal.timeout(38000)});
    const data=await res.json().catch(()=>null);
    if(!res.ok||!data?.ok)throw new Error(data?.message||"No pudimos consultar el pago. Vuelve a comprobar el estado.");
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
      feedback.textContent="Comprobando el pago en línea…";
      try{
        const data=await api({action:"config"});
        if(!data.enabled)throw Error();
        if(form.hidden||form.querySelector("button[type=submit]")?.disabled&&form.querySelector("input[value=cash]")?.disabled){
          feedback.hidden=true;
          return;
        }
        radio.disabled=false;chooser.hidden=false;if(cardRadio)cardRadio.disabled=!data.client_id;feedback.hidden=!!data.client_id;if(!data.client_id)feedback.textContent="La tarjeta no está disponible en este momento.";
      }catch{
        feedback.textContent=document.querySelector("input[value=cash]")?"No se pudo habilitar el pago en línea. Puedes volver a intentar o elegir efectivo.":"No se pudo habilitar el pago en línea. Vuelve a intentarlo o escríbenos por WhatsApp.";
        retry.hidden=false;
      }finally{checking=false}
    }
    opener?.addEventListener("click",check);
    retry.onclick=check;
    window.btStartOnline=(saved,method="paypal")=>{
      if(!valid(saved.paypal_link)||saved.availability!=null||saved.reservation_status!=="confirmed"||saved.payment_status!=="pending")return;
      if(method==="paypal")try{sessionStorage.setItem(intentKey+saved.paypal_link,String(Date.now()))}catch{}
      // Keep the receipt and payment link accessible with the browser's Back button.
      location.assign("/pago"+(method==="card"?"?metodo=tarjeta":"")+"#"+saved.paypal_link);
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
    if(returning||location.search)history.replaceState(null,"","/pago"+(link?"#"+link:""));
  }catch{}
  const track=new URLSearchParams(ref).get('solicitud');
  if(!link&&valid(track)){
    document.querySelector('main h1').textContent='Disponibilidad de tu excursión';
    update.textContent='Actualizar solicitud';
    const wa=document.querySelector('.bt-whatsapp');
    let watch;
    byId('payment-help').textContent='Guarda este enlace. Cuando confirmemos la embarcación para tu fecha, aquí podrás pagar el 40 %.';
    const reloadPayment=key=>{
      clearInterval(watch);
      location.replace('/pago?paso=anticipo#'+key);
    };
    async function check(){
      if(update.disabled)return;
      update.disabled=true;
      try{
        const res=await fetch(endpoint.replace('paypal-live','saona-availability'),{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({track}),signal:AbortSignal.timeout(12000)});
        const d=await res.json();
        if(!res.ok||!d?.ok)throw Error();
        const date=v=>v.split('-').reverse().join('/');
        const labels={requested:'Estamos revisando la disponibilidad de la embarcación. Aún no tienes que pagar.',
          proposed:'Te proponemos el '+(d.proposal?date(d.proposal):'')+'. Responde por WhatsApp para acordar el cambio. No se ha cobrado nada.',
          rejected:'Solicitud cerrada sin cobro. Puedes consultarnos por otras fechas.',
          secured:'Reserva confirmada. Anticipo recibido de US$'+d.received+'. Conserva tu referencia.'};
        if(d.availability==='approved'&&valid(d.link)){reloadPayment(d.link);return}
        if(['secured','rejected'].includes(d.availability)){clearInterval(watch);byId('payment-help').textContent='Conserva el código de tu solicitud.'}
        tell(d.reference+' · '+date(d.date)+' · '+labels[d.availability]);
        if(wa)wa.href='https://wa.me/18299772410?text='+encodeURIComponent('Hola, Beditours. Sobre mi solicitud '+d.reference+(d.proposal?', quiero responder a la propuesta para el '+date(d.proposal):', quisiera consultar la disponibilidad.'));
      }catch{tell('No pudimos consultar la solicitud. Conserva tu referencia y vuelve a intentarlo.')}
      finally{update.disabled=false}
    }
    update.onclick=check;
    watch=setInterval(()=>{if(!document.hidden)check()},60000);
    setTimeout(()=>clearInterval(watch),15*60000);
    check();return;
  }
  if(!link){
    tell("Abre el enlace privado de tu reserva. Si ya pasaste por PayPal, consulta con Beditours antes de intentar otro pago.");
    update.hidden=true;return;
  }
  const card=byId("live-card"), cardContainer=byId("live-card-container"), cardButton=byId("live-card-button"), cardMessage=byId("live-card-message");
  // Mientras se cobra, el navegador pregunta antes de cerrar o recargar.
  const stay=e=>{e.preventDefault();e.returnValue=''};
  const charge=async body=>{
    addEventListener('beforeunload',stay);tell('Procesando tu pago. No cierres ni recargues esta página.');
    try{return await api(body)}finally{removeEventListener('beforeunload',stay)}
  };
  let cardSDK,cardSetup,cardReady=false,latest=null,cardAttempt=null;
  // El cliente acepta antes de cada pago; se guarda con la fecha como constancia.
  const accept=byId("accept"),acceptRow=byId("accept-row"),acceptText=byId("accept-text");
  const terms={own:"Soy titular de la tarjeta o cuenta que voy a usar y su nombre coincide con el de la reserva.",
    friend:"Pago con la tarjeta o cuenta de otra persona, que está de acuerdo y lo confirmará desde un enlace.",
    full:"Autorizo este pago y acepto la política de cancelación: se devuelve el dinero si aviso al menos 24 horas antes de la excursión.",
    deposit:"Autorizo este pago y acepto la política de cancelación: si yo cancelo, el adelanto del 40 % no se devuelve; si cancela Beditours, sí se devuelve.",
    rest:"Autorizo el pago del 60 % restante de esta excursión."};
  const holds={friend:"Envíale este enlace al dueño de la tarjeta para que verifique su identidad y confirme que está de acuerdo con el pago. Todavía no se ha cobrado.",
    held:"Tu pago se autorizó, pero está retenido y todavía no se ha cobrado. Se completará cuando confirmes tu identidad y verifiquemos que eres el dueño de la tarjeta o cuenta con la que pagaste.",
    open:"No se ha cobrado nada. Para completar el pago, confirma tu identidad y que eres el dueño de la tarjeta o cuenta. También puedes pagar con una a tu nombre.",
    sent:"Recibimos tu foto. Todavía no se ha cobrado. La revisaremos y te avisaremos por correo o WhatsApp.",
    approved:"Identidad confirmada. PayPal está completando el cobro. Actualiza el estado en unos minutos.",
    rejected:"No pudimos confirmar tu identidad. No se te cobró. Escríbenos por WhatsApp si necesitas ayuda.",
    released:"El pago no se completó y se liberó el dinero retenido. Tu banco puede tardar unos días en mostrarlo. Escríbenos por WhatsApp si necesitas ayuda."};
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
  friendCopy.onclick=async()=>{try{await navigator.clipboard.writeText(friendUrl);friendCopy.textContent="Enlace copiado"}catch{prompt("Copia este enlace",friendUrl)}};
  const consent=()=>({accept:accept.checked,owner:whose(),statement:acceptText.textContent});
  accept.onchange=()=>{acceptRow.classList.remove("missing");enableCard(cardReady&&!working&&!card.hidden&&!cardAttempt);if(cardReady)cardMessage.textContent=accept.checked?"Sin iniciar sesión en PayPal.":"Marca la casilla para pagar con tarjeta."};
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
          if(!config.enabled||!config.client_id)throw Error("Tarjeta no disponible");
          if(!window.paypal?.createInstance)await new Promise((resolve,reject)=>{
            const script=document.createElement("script");
            script.src="https://www.paypal.com/web-sdk/v6/core";script.async=true;
            const timer=setTimeout(()=>{script.remove();reject(Error("Tiempo de espera agotado"))},15000);
            script.onload=()=>{clearTimeout(timer);resolve()};script.onerror=()=>{clearTimeout(timer);script.remove();reject(Error("No cargó PayPal"))};
            document.head.append(script);
          });
          cardSDK=await window.paypal.createInstance({clientId:config.client_id,components:["paypal-guest-payments"],pageType:"checkout"});
        }
        const methods=await cardSDK.findEligibleMethods({currencyCode:"USD"});
        cardReady=methods.isEligible("card");
        cardMessage.textContent=cardReady?(accept.checked?"Sin iniciar sesión en PayPal.":"Marca la casilla para pagar con tarjeta."):"PayPal no ofrece tarjeta sin cuenta para esta sesión. Si todavía no iniciaste una orden, puedes usar PayPal.";
      }catch{
        cardReady=false;cardMessage.textContent="No pudimos habilitar la tarjeta. Actualiza el estado para volver a comprobar o usa PayPal si está disponible.";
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
    tell("Abriendo el formulario seguro de tarjeta…");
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
          if(cardAttempt!==attempt||!attempt.order||attempt.order!==data.orderId)throw Error("La orden no coincide.");
          attempt.approved=true;
          const receipt=await charge({action:"capture",link,order:data.orderId});
          attempt.receipt=receipt;view(receipt);
          return receipt;
        },
        onComplete:()=>finish(),
        onCancel:()=>finish("Pago con tarjeta cancelado. Tu reserva sigue registrada."),
        onError:()=>finish("No se pudo completar el pago. Verifica el estado antes de reintentar.")
      });
      const orderPromise=api({action:"create_card",link,...consent()}).then(d=>{
        if(!d.order||!d.can_pay||d.checkout_method!=="card"||d.approved)throw Error("Comprueba el estado de la orden.");
        attempt.order=d.order;return {orderId:d.order};
      });
      await session.start({presentationMode:"auto",targetElement:cardButton},orderPromise);
    }catch{await finish("No se pudo iniciar la tarjeta. Comprueba el estado antes de reintentar.")}
  }
  cardButton.addEventListener("click",startCard);
  // Después del anticipo de una privada, el cliente elige cómo pagará el 60 % restante.
  const picker=byId("balance-choice"),pickerNote=byId("balance-message"),pickerSave=byId("balance-save");
  const chosen={cash:"Elegiste efectivo. Lo pagas justo antes de embarcar.",card:"Elegiste tarjeta. Puedes pagar ahora, o el día de la excursión antes de embarcar, desde este mismo enlace en tu teléfono.",paypal:"Elegiste PayPal. Puedes pagar ahora, o el día de la excursión antes de embarcar, desde este mismo enlace en tu teléfono."};
  const cashRow=byId("balance-cash-row"),cashInput=byId("balance-cash"),later=byId("balance-later"),back=byId("bc-back"),resume=byId("bc-resume");
  const splitText=b=>"En efectivo, antes de embarcar: "+money(b.cash)+". En línea, con tarjeta o PayPal: "+money(b.amount-b.cash)+"."+" Puedes pagar ahora, o el día de la excursión antes de embarcar, desde este mismo enlace en tu teléfono.";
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
    resume.textContent=how==="cash"?"En efectivo, el día de la excursión: "+all:how==="later"?"Con tarjeta o PayPal, el día de la excursión: "+all:how==="card"?"Con tarjeta, ahora: "+all:how==="paypal"?"Con PayPal, ahora: "+all:n?"En efectivo: "+money(n)+" · Con tarjeta o PayPal: "+rest:"";
    pickerSave.textContent=how==="cash"?"Confirmar efectivo":how==="later"?"Confirmar tarjeta ese día":how==="mixed"?"Confirmar combinado":"Pagar ahora: "+all;
    later.textContent="Pagar ahora: "+rest;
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
      pickerNote.textContent=b.method==="mixed"?splitText(b):chosen[b.method]+" Puedes cambiarlo aquí.";
    }else pickerNote.textContent="";
    paint();
  }
  // Guarda la elección y, si toca pagar ya, lleva a los botones de pago.
  async function choose(pay){
    const cash=cashOK();
    if(!how){go(2);return}
    if(how==="mixed"&&!cash){pickerNote.textContent="Escribe la cantidad en efectivo, sin centavos y menor que el total por pagar.";return}
    const picked=how,method=how==="later"?"card":how;
    pickerSave.disabled=later.disabled=true;pickerSave.setAttribute("aria-busy","true");pickerNote.textContent="Guardando…";
    try{
      const saved=(await api({action:"balance",link,method,...(method==="mixed"?{cash}:{})})).balance;
      showChoice(saved);how=picked;when=picked==="card"||picked==="paypal"?"now":"day";step=3;
      pickerNote.textContent=method==="mixed"?splitText(saved):chosen[method]+" Puedes cambiarlo aquí.";paint();
      // En el enlace del saldo cambia el importe a pagar en línea.
      if(latest?.balance_payment){await run("status");if(pay)byId("payment-options").scrollIntoView({behavior:"smooth",block:"center"})}
      else if(pay&&saved.link){location.hash=saved.link;location.reload()}
    }
    catch(e){pickerNote.textContent=e.name==="TimeoutError"||e.name==="TypeError"?"No se pudo guardar. Inténtalo de nuevo.":e.message}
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
    byId("payment-label").textContent=d.balance_payment?"Saldo del 60 %":d.deposit?"Anticipo del 40 %":"Pago de la excursión";
    byId("amount").textContent=money(d.amount);
    byId("outstanding").hidden=!d.deposit;
    byId("balance").textContent=money(d.payment==="paid"?0:d.total-d.amount);
    byId("receipt").hidden=!d.received;
    byId("received").textContent=money(d.received);
    const wa=document.querySelector(".bt-whatsapp");
    // Mientras falta el resto, el mensaje avisa de que escriben desde ahí; la marca final va siempre en español.
    const rest=d.balance?.open&&d.payment!=="paid";
    if(wa)wa.href="https://wa.me/18299772410?text="+encodeURIComponent(rest?"Hola, Beditours. Estoy pagando el resto de mi reserva y necesito ayuda o información."+" (PAGAR EL RESTO · "+d.reference+")":"Hola, Beditours. Quiero consultar el pago de mi reserva "+d.reference+".");
    const complete=d.payment==="paid"||d.received>0;
    info.classList.toggle("bt-done",complete&&d.reservation!=="cancelled");
    const unresolved=["capturing","pending","review"].includes(d.state);
    const payable=d.can_pay&&!complete&&!unresolved;
    action.hidden=!payable||(d.checkout_method==="card"&&!approved);
    action.textContent="Pagar "+money(d.amount)+" con PayPal";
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
      friendSend.href="https://wa.me/?text="+encodeURIComponent("Hola. Estoy pagando una excursión de Beditours con tu tarjeta o cuenta. Abre este enlace para verificar tu identidad y confirmar que estás de acuerdo con el pago:"+" "+friendUrl);
    }
    if(!identity.hidden)identity.href="/verificar?l="+document.documentElement.lang.slice(0,2)+"#"+d.hold.link;
    policy=d.balance_payment?"rest":d.deposit?"deposit":"full";writeTerms();
    enableCard(!card.hidden&&cardReady&&!working);
    if(!card.hidden&&!cardReady)initializeCard();
    if(preferCard&&!card.hidden)card.dataset.preferred="true";
    if(d.reservation==="cancelled")return tell("Reserva cancelada. Si realizaste un pago, contacta con Beditours con tu referencia.");
    if(d.payment==="paid"&&d.turn&&d.turn!=="confirmed")return tell("Pago recibido. Beditours confirmará tu turno o te propondrá otro. Vuelve a tu solicitud para consultarlo.");
    if(d.payment==="paid")return tell("Reserva confirmada y pagada. Conserva tu código de reserva.");
    if(d.balance?.paid&&d.balance.cash)return tell("Pago en línea recibido. Te queda por pagar en efectivo, antes de embarcar: "+money(d.balance.cash)+".");
    if(d.received)return tell("Reserva confirmada. Anticipo recibido. Queda por pagar "+money(d.total-d.received)+". Conserva tu código.");
    if(d.balance_payment&&!unresolved)return tell(d.can_pay?"Paga aquí el 60 % restante antes de embarcar. Elige tarjeta o PayPal, según disponibilidad.":"Este pago ya no está disponible. Escríbenos por WhatsApp.");
    const limit=d.hold?.state==="waiting"&&d.hold.until?" "+(d.hold.held?"Si no se verifica a tiempo, el dinero se devuelve y no se podrá hacer la excursión.":"Si no se verifica a tiempo, no se cobrará y no se podrá hacer la excursión."):"";
    if(d.hold)return tell((d.hold.state==="waiting"?d.hold.friend?holds.friend:(d.hold.held?holds.held:holds.open):holds[d.hold.state]||holds.held)+limit);
    if(unresolved)return tell("Estamos verificando el pago. No vuelvas a pagar. Consulta el estado o escribe a Beditours.");
    if(d.availability==="approved")return tell(d.can_pay?"Paga el anticipo del 40 % para confirmar tu reserva. Elige tarjeta o PayPal, según disponibilidad.":"El pago no está disponible. Consulta el plazo con Beditours por WhatsApp.");
    if(d.deposit&&d.reservation==="pending")return tell("Esperando confirmación de disponibilidad. Guarda este enlace para pagar cuando Beditours confirme tu reserva.");
    if(!d.can_pay)return tell("El pago no está disponible. Comprueba la fecha y actualiza el estado antes de volver a intentarlo.");
    if(d.excursion==="Delfines en Punta Cana")return tell(d.turn==="requested"?"Paga el total para completar tu solicitud. Confirmaremos tu turno o te propondremos otro. Si no hay disponibilidad o no aceptas el cambio, te devolveremos el dinero.":"Turno confirmado. Puedes pagar el total con tarjeta o PayPal.");
    tell((returning==="cancelado"?"Saliste de PayPal. Tu reserva sigue registrada. ":"")+"Puedes pagar el total ahora. No necesitas aprobación de Beditours. Elige tarjeta o PayPal para pagar.");
  };
  // Retry verification only. A status query never sends a capture request.
  let verificationTimer,checks=0;
  async function run(kind,token){
    if(working)return;
    clearTimeout(verificationTimer);
    working=true;update.disabled=action.disabled=true;enableCard(false);
    const pressed=kind==="status"||action.hidden?update:action;pressed.setAttribute("aria-busy","true");
    tell(kind==="create"?"Preparando la orden de PayPal…":"Verificando el estado del pago…");
    try{
      const d=await (kind==="capture"?charge:api)({action:kind,link,order:token,...(kind==="create"?consent():{})});
      view(d);
      if(['pending','capturing'].includes(d.state)&&!d.received&&(!d.hold||d.hold.state==='approved')&&checks++<8){
        verificationTimer=setTimeout(()=>{if(!document.hidden)run('status')},15000);
      }
      if(d.url&&d.order){
        const u=new URL(d.url);
        if(u.protocol!=="https:"||u.port||u.username||u.password||!["www.paypal.com","paypal.com"].includes(u.hostname)||u.searchParams.get("token")!==d.order)throw Error("Enlace de PayPal no válido.");
        try{sessionStorage.setItem(storage+d.order,link);if(sessionStorage.getItem(storage+d.order)!==link)throw Error()}catch{throw Error("Permite el almacenamiento de sesión en tu navegador para continuar con PayPal.")}
        action.hidden=true;tell("Abriendo PayPal…");location.assign(u.href);return;
      }
      if(d.approved){
        approved=d.approved;action.hidden=false;action.textContent="Completar pago aprobado de "+money(d.amount);
        tell("PayPal indica que ya autorizaste esta orden. Completa el pago con la misma orden.");return;
      }
      if(d.hold){retry="";return d}
      if(kind==="capture"&&d.state==="capturing")retry=token;
      if(d.received||d.payment==="paid"){approved=retry="";if(token)try{sessionStorage.removeItem(storage+token)}catch{}}
      return d;
    }catch(e){
      action.hidden=card.hidden=true;
      if(kind==="capture")retry=token;
      tell(e.name==="TimeoutError"||e.name==="TypeError"?"No pudimos consultar el estado. Compruébalo antes de repetir el pago.":e.message);
    }finally{working=false;pressed.removeAttribute("aria-busy");action.disabled=update.disabled=false;enableCard(cardReady&&!card.hidden&&!cardAttempt)}
  }
  update.onclick=()=>run(retry?"capture":"status",retry);
  action.onclick=()=>{
    if(!approved&&!whose()){owner.classList.add("missing");owner.querySelector("input").focus();return tell("Indica de quién es la tarjeta o cuenta.")}
    if(!approved&&!accept.checked){acceptRow.classList.add("missing");accept.focus();return tell("Marca la casilla para continuar con el pago.")}
    run(approved?"capture":"create",approved);
  };
  addEventListener("pageshow",evt=>{if(evt.persisted)run("status")});
  if(returning==="regreso"&&order&&verifiedReturn)run("capture",order);
  else {
    try{sessionStorage.removeItem(intentKey+link)}catch{}
    run("status");
  }
})();
