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
  const chooser=byId("bt-paypal-option");
  if(chooser){
    const check=()=>api({action:"config"}).then(data=>{
      if(!data.enabled)return;
      const input=chooser.querySelector("input");
      if(chooser.closest("form")?.hidden===false&&chooser.closest("form").querySelector("button[type=submit]")?.dataset.wasDisabled!==undefined)return;
      input.disabled=false; chooser.hidden=false;
    }).catch(()=>{});
    const opener=byId("bt-start")||byId("reserve");
    if(opener)opener.addEventListener("click",()=>{if(chooser.hidden)check()});
    return;
  }
  if(!byId("check-payment"))return;
  const money=n=>"US$"+Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
  const params=new URLSearchParams(location.search);
  const returning=params.get("paypal"),order=params.get("token");
  const ref=location.hash.slice(1);
  const valid=k=>typeof k==="string"&&/^[0-9a-f-]{36}$/.test(k);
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
    async function check(){
      if(update.disabled)return;
      update.disabled=true;
      try{
        const res=await fetch(endpoint.replace('paypal-live','saona-availability'),{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({track}),signal:AbortSignal.timeout(12000)});
        const d=await res.json();
        if(!res.ok||!d?.ok)throw Error();
        const date=v=>v.split('-').reverse().join('/');
        const labels={requested:'Solicitud pendiente de disponibilidad. No se ha realizado ningún cobro.',
          proposed:'Te proponemos el '+(d.proposal?date(d.proposal):'')+'. Responde por WhatsApp para acordar el cambio. No se ha cobrado nada.',
          rejected:'Solicitud cerrada sin cobro. Puedes consultarnos por otras fechas.',
          secured:'Reserva confirmada. Anticipo recibido de US$'+d.received+'. Conserva tu referencia.'};
        if(d.availability==='approved'&&valid(d.link)){location.replace('/pago#'+d.link);location.reload();return}
        tell(d.reference+' · '+date(d.date)+' · '+labels[d.availability]);
        if(wa)wa.href='https://wa.me/18299772410?text='+encodeURIComponent('Hola, Beditour. Sobre mi solicitud '+d.reference+(d.proposal?', quiero responder a la propuesta para el '+date(d.proposal):', quisiera consultar la disponibilidad.'));
      }catch{tell('No pudimos consultar la solicitud. Conserva tu referencia y vuelve a intentarlo.')}
      finally{update.disabled=false}
    }
    update.onclick=check;
    const watch=setInterval(()=>{if(!document.hidden)check()},60000);
    setTimeout(()=>clearInterval(watch),15*60000);
    check();return;
  }
  if(!link){
    tell("Abre el enlace privado de tu reserva. Si ya pasaste por PayPal, consulta con Beditour antes de intentar otro pago.");
    update.hidden=true;return;
  }
  const view=d=>{
    byId("booking-info").hidden=false;
    byId("reference").textContent=d.reference;
    byId("tour").textContent=d.excursion;
    byId("date").textContent=d.date.split("-").reverse().join("/");
    byId("total").textContent=money(d.total);
    byId("payment-label").textContent=d.deposit?"Anticipo del 40 %":"Pago de la excursión";
    byId("amount").textContent=money(d.amount);
    byId("outstanding").hidden=!d.deposit;
    byId("balance").textContent=money(d.payment==="paid"?0:d.total-d.amount);
    byId("receipt").hidden=!d.received;
    byId("received").textContent=money(d.received);
    const wa=document.querySelector(".bt-whatsapp");
    if(wa)wa.href="https://wa.me/18299772410?text="+encodeURIComponent("Hola, Beditour. Quiero consultar el pago de mi reserva "+d.reference+".");
    const complete=d.payment==="paid"||d.received>0;
    const unresolved=["capturing","pending","review"].includes(d.state);
    action.hidden=!d.can_pay||complete||unresolved;
    action.textContent="Pagar "+money(d.amount)+" con PayPal"+(d.deposit?" o tarjeta si está disponible":"");
    if(d.reservation==="cancelled")return tell("Reserva cancelada. Si realizaste un pago, contacta con Beditour con tu referencia.");
    if(d.payment==="paid")return tell("Pago completo registrado. Conserva el código de tu reserva.");
    if(d.received)return tell("Reserva confirmada. Anticipo recibido. Queda por pagar "+money(d.total-d.received)+". Conserva tu código.");
    if(unresolved)return tell("Estamos verificando el pago. No vuelvas a pagar. Consulta el estado o escribe a Beditour.");
    if(d.availability==="approved")return tell(d.can_pay?"Disponibilidad aprobada. Tu reserva se confirma al verificar el anticipo del 40 %. PayPal mostrará los métodos habilitados.":"El pago no está disponible. Consulta el plazo con Beditour por WhatsApp.");
    if(d.reservation==="pending")return tell("Esperando confirmación de disponibilidad. Guarda este enlace para pagar cuando Beditour confirme tu reserva.");
    if(!d.can_pay)return tell("El pago en línea no está disponible para esta reserva. Escríbenos por WhatsApp.");
    tell((returning==="cancelado"?"Saliste de PayPal. Tu reserva sigue registrada. ":"")+"Reserva confirmada. Revisa el importe y continúa a PayPal para autorizar el pago.");
  };
  // Retry verification only. A status query never sends a capture request.
  let verificationTimer,checks=0;
  async function run(kind,token){
    if(working)return;
    clearTimeout(verificationTimer);
    working=true;update.disabled=action.disabled=true;
    tell(kind==="create"?"Preparando la orden de PayPal…":"Verificando el estado del pago…");
    try{
      const d=await api({action:kind,link,order:token});
      view(d);
      if(['pending','capturing'].includes(d.state)&&!d.received&&checks++<8){
        verificationTimer=setTimeout(()=>{if(!document.hidden)run('status')},15000);
      }
      if(d.url&&d.order){
        const u=new URL(d.url);
        if(u.protocol!=="https:"||!["www.paypal.com","paypal.com"].includes(u.hostname)||u.searchParams.get("token")!==d.order)throw Error("Enlace de PayPal no válido.");
        try{sessionStorage.setItem(storage+d.order,link);if(sessionStorage.getItem(storage+d.order)!==link)throw Error()}catch{throw Error("Permite el almacenamiento de sesión en tu navegador para continuar con PayPal.")}
        action.hidden=true;tell("Abriendo PayPal…");location.assign(u.href);return;
      }
      if(d.approved){
        approved=d.approved;action.hidden=false;action.textContent="Completar pago aprobado de "+money(d.amount);
        tell("PayPal indica que ya autorizaste esta orden. Completa el pago con la misma orden.");return;
      }
      if(kind==="capture"&&d.state==="capturing")retry=token;
      if(d.received||d.payment==="paid"){approved=retry="";if(token)try{sessionStorage.removeItem(storage+token)}catch{}}
    }catch(e){
      action.hidden=true;
      if(kind==="capture")retry=token;
      tell(e.name==="TimeoutError"||e.name==="TypeError"?"No pudimos consultar el estado. Compruébalo antes de repetir el pago.":e.message);
    }finally{working=false;action.disabled=update.disabled=false}
  }
  update.onclick=()=>run(retry?"capture":"status",retry);
  action.onclick=()=>run(approved?"capture":"create",approved);
  addEventListener("pageshow",evt=>{if(evt.persisted)run("status")});
  if(returning==="regreso"&&order&&verifiedReturn)run("capture",order);
  else run("status");
})();
