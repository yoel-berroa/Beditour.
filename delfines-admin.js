// Only called by the authenticated reservations panel. Postgres applies the existing owner policy.
const dfNames=['Funtastic','Explorer','Royal Excellence','Acompañante','Funtastic < 1 m'];
const dfMoney=n=>'US$'+n.toLocaleString('en-US',{maximumFractionDigits:2});
const dfStage={requested:'Pendiente de disponibilidad',proposed:'Esperando aceptación',confirmed:'Turno confirmado',rejected:'Cerrada'};
const dfMethod={card:'Tarjeta',paypal:'PayPal',cash:'Efectivo en la recogida o el parque'};
function dfCard(r,article,dl){
 const d=r.dolphin,slots=d.route.slots;
 const clock=t=>{const [h,m]=String(t).split(':');return (h%12||12)+':'+m+(h<12?' AM':' PM')};
 const slot=t=>d.route.pending?(t==='B'?'Único':t)+' · '+'Sin hora en la hoja: se la pones tú':d.route.own?t+' · Llega '+clock(slots[t][0]):(t==='B'?'Único':t)+' · Recogida '+clock(slots[t][0]);
 const paid=r.payment_status==='paid';
 if(paid)field(dl,'Pago',d.state==='rejected'?'Cobrado · Devuelve el dinero desde PayPal':'Cobrado',true);
 field(dl,'Turno solicitado',slot(d.requested));
 field(dl,'Encuentro',d.route.own?'🚗 Va por su cuenta al parque':d.route.meeting||(d.route.free?'⚠️ Hotel fuera de la lista: por coordinar':'Por confirmar'));
 if(d.offer)field(dl,'Propuesta pendiente',(d.offer_date?dateLabel(d.offer_date)+' · ':'')+slot(d.offer));
 if(d.final)field(dl,'Turno definitivo',slot(d.final));
 field(dl,'Programas',d.qty.map((n,i)=>n?dfNames[i]+' × '+n:null).filter(Boolean).join(' · '),true);
 field(dl,'Costo del proveedor',dfMoney(d.cost));
 if(d.transport_supplement)field(dl,'Suplemento de transporte cobrado',dfMoney(d.transport_supplement));
 field(dl,d.transport_supplement?'Margen de programas (sin transporte)':'Beneficio bruto',dfMoney(r.total_usd-(d.transport_supplement||0)-d.cost));
 if(d.route.schedule_review)field(dl,'Horario','Pendiente de cotejo con la nueva hoja. Confirmar con el operador antes de aprobar.');
 field(dl,'Comisión',r.dolphin_fee!=null?dfMoney(r.dolphin_fee):d.method==='cash'?'Sin comisión':'Sin dato del proveedor');
 if(!['requested','proposed'].includes(d.state))return;
 const group=mk('div','edit-actions');
 function add(label,op,t){
  const b=mk('button',op==='approve'?'primary':'secondary',label);
  b.type='button';group.append(b);
  b.onclick=async()=>{
   if(!session||!confirm(r.reference+' · '+label+'\n'+r.pickup+' · '+dateLabel(r.excursion_date)+(paid&&op==='reject'?'\nEl cliente ya pagó: tendrás que devolverle el dinero desde PayPal.':'')+(d.route.schedule_review?'\nVerifica la hora de recogida con la nueva hoja antes de confirmar.':'')))return;
   for(const x of group.children)x.disabled=true;
   const token=session;
   try{
    await api('/rest/v1/rpc/bt_notify_dolphin',{method:'POST',token,body:{p:{op,ref:r.reference,slot:t,rev:d.rev}}});
    if(session===token)await loadReservations();
   }catch{
    if(session===token){await loadReservations();notice('admin-status','Revisa la solicitud actual. El turno pudo cambiar o vencer.',true)}
   }
  };
 }
 if(d.state==='requested')add('Confirmar turno '+slot(d.requested),'approve');
 for(const t of Object.keys(slots))if(t!==d.requested&&(t!==d.offer||d.offer_date))add('Proponer turno '+slot(t),'propose',t);
 add('Sin disponibilidad','reject');article.append(group);
}
let dfSeq=0;
async function dfMetrics(){
 const box=e('df-data'),token=session,seq=++dfSeq;
 if(!token||!e('df-stats').open)return;
 box.textContent='Actualizando…';
 try{
  const rows=[];
  for(;;){
   const params=new URLSearchParams({select:'dolphin,total_usd,passenger_count,pickup,dolphin_fee,payment_status',dolphin:'not.is.null',order:'created_at.asc,id.asc',offset:String(rows.length),limit:'500'});
   const block=await api('/rest/v1/beditour_reservations?'+params,{token});
   if(session!==token||seq!==dfSeq)return;
   rows.push(...block);
   if(block.length<500)break;
  }
  const dl=mk('dl','reservation-details'),state=s=>rows.filter(r=>r.dolphin.state===s);
  const sales=state('confirmed'),paid=sales.filter(x=>x.payment_status==='paid');
  const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0),income=sum(sales,x=>x.total_usd),cost=sum(sales,x=>x.dolphin.cost),fees=sum(sales,x=>Number(x.dolphin_fee||0));
  const pair=(k,v)=>field(dl,k,String(v));
  pair('Solicitudes recibidas',rows.length);pair('Pendientes de disponibilidad',state('requested').length);
  pair('Solicitudes con alternativa',rows.filter(x=>x.dolphin.offer||x.dolphin.rev>1).length);
  pair('Esperando aceptación',state('proposed').length);pair('Canceladas',state('rejected').length);
  pair('Canceladas ya cobradas (revisar reembolso)',state('rejected').filter(x=>x.payment_status==='paid').length);pair('Turnos confirmados',sales.length);pair('Conversión a turno confirmado',rows.length?(100*sales.length/rows.length).toFixed(1)+' %':'—');
  pair('Pagos pendientes tras confirmar',sales.length-paid.length);pair('Pagos ejecutados',paid.length);
  pair('Pasajeros confirmados',sum(sales,x=>x.passenger_count));pair('Venta confirmada',dfMoney(income));pair('Ingresos cobrados',dfMoney(sum(paid,x=>x.total_usd)));
  const transport=sum(sales,x=>x.dolphin.transport_supplement||0);
  pair('Costo previsto de programas',dfMoney(cost));pair('Suplementos de transporte cobrados',dfMoney(transport));pair('Margen de programas (sin transporte)',dfMoney(income-transport-cost));pair('Comisiones conocidas',dfMoney(fees));
  pair('Margen tras comisiones conocidas (sin transporte)',dfMoney(income-transport-cost-fees));
  pair('Cobros en línea sin comisión informada',paid.filter(x=>x.dolphin.method!=='cash'&&x.dolphin_fee==null).length);
  dfNames.forEach((name,i)=>{const n=sum(sales,x=>x.dolphin.qty[i]);const total=sum(sales,x=>x.dolphin.qty[i]*(x.dolphin.unit_rates||[110,110,199,35,0])[i]);pair(name,n+' · '+dfMoney(total))});
  for(const [title,by] of [['Hotel',x=>x.pickup],['Turno',x=>x.dolphin.final]]){
   const groups=new Map();
   for(const row of sales){const key=by(row);groups.set(key,(groups.get(key)||0)+row.passenger_count)}
   for(const [key,n] of groups)pair(title+' · '+key,n+' personas');
  }
  box.replaceChildren(dl);
 }catch{if(session===token&&seq===dfSeq)box.textContent='No se pudieron consultar los totales.'}
}
e('df-stats').ontoggle=dfMetrics;
e('df-refresh').onclick=dfMetrics;
