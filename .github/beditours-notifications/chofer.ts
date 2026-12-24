// Datos de la reserva para el chofer. El texto lo arma la base (bt_notify_driver), igual para el bot y el panel.
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
export const driverButton=ref=>({text:"📋 Datos para el chofer",callback_data:"drv:"+ref});
// Tres opciones: lobby, entrada principal o un punto exacto (cliente fuera de un hotel). Devuelve dos filas.
export const spotButtons=(ref,now,exact)=>[[["lobby","Lobby"],["entrance","Entrada principal"]].map(([k,t])=>({text:(now===k?"✅ ":"📍 ")+t,callback_data:"spot:"+ref+":"+k})),
 [{text:(exact?"✅ ":"📌 ")+"Punto de encuentro exacto",callback_data:"meeting:"+ref}]];
export const driverStatus={yes:"✅ El chofer ya lo tiene",changed:"🔄 El chofer tiene un texto viejo: falta enviarle el cambio",no:"❌ Todavía no se le ha enviado al chofer"};
export const roomButton=(ref,room)=>({text:room?"🛏 Cambiar habitación ("+String(room).slice(0,20)+")":"🛏 Agregar habitación",callback_data:"room:"+ref});
export const spotName={lobby:"Lobby del hotel",entrance:"Entrada principal del hotel"};
const usd=n=>"US$"+Number(n||0).toLocaleString("en-US");
// Primer paso: qué hay y qué falta. El texto del chofer solo se genera cuando el propietario confirma.
export function driverCheck(x){
 const c=x.check,ref=x.reference,row=(ok,name,value,none)=>(ok?"✅ ":none.optional?"▫️ ":"❌ ")+name+": "+(ok?value:none.text);
 const lines=["🚐 DATOS PARA EL CHOFER · "+ref,c.customer+" · "+c.tour+" · "+c.date.split("-").reverse().join("/"),"",
  row(!!c.time,"Hora de recogida",c.time,{text:"falta"}),row(!!c.place,"Lugar de recogida",c.place,{text:"falta (lobby, entrada o punto exacto)"}),
  row(true,"Hotel o dirección",c.hotel,{}),row(!!c.room,"Habitación",c.room,{text:"sin indicar (opcional)",optional:true}),
  row(true,"Personas",c.people,{}),row(true,"Teléfono",c.phone,{}),row(true,"Pago",c.method+" · total "+usd(c.total)+" · pagado "+usd(c.paid)+" · pendiente "+usd(c.total-c.paid),{}),
  driverStatus[x.status]||driverStatus.no,...(x.warn||[]).filter(w=>!w.startsWith("Falta indicar el lugar")).map(w=>"⚠️ "+w),"",
  c.time?(x.changed?"Hay cambios desde el último texto. El nuevo saldrá marcado como cambio.\n":"")+"¿Falta alguna información? Si todo está bien, confirma y te genero el texto.":"Pon primero la hora de recogida; sin ella no se genera el texto."];
 const keys=[];
 if(c.time)keys.push([{text:"✅ No falta nada, generar texto",callback_data:"drv:"+ref+":ok"}]);
 if(!x.dolphin)keys.push([{text:c.time?"🕐 Cambiar hora":"🕐 Poner hora",callback_data:"time:"+ref}],...spotButtons(ref,x.spot,x.exact));
 keys.push([roomButton(ref,c.room)],[{text:"‹ Ver reserva",callback_data:"detail:"+ref},{text:"Menú",callback_data:"menu"}]);
 return {text:lines.join("\n"),keys};
}
export function driverMessage(x){
 const url="https://wa.me/?text="+encodeURIComponent(x.text),keys=[];
 if(url.length<=3500)keys.push([{text:"🚐 Enviar al chofer por WhatsApp",url}]);
 keys.push([{text:"✅ Ya se lo envié",callback_data:"dsent:"+x.reference+":"+x.hash},{text:"⏳ Todavía no",callback_data:"dwait:"+x.reference}]);
 if(!x.dolphin&&!x.spot&&!x.exact)keys.push(...spotButtons(x.reference));
 keys.push([{text:"‹ Ver reserva",callback_data:"detail:"+x.reference},{text:"Menú",callback_data:"menu"}]);
 // Sin protección: el propietario necesita copiar y reenviar el texto.
 return {parse_mode:"HTML",protect_content:false,link_preview_options:{is_disabled:true},reply_markup:{inline_keyboard:keys},
  text:(x.changed?"🔄 NUEVO TEXTO PARA EL CHOFER\nEnvíaselo: reemplaza el anterior.\n\n":"")+"📋 Toca el texto y se copia completo:\n\n<code>"+esc(x.text)+"</code>\n\n¿Ya se lo enviaste al chofer? Márcalo abajo."+(x.warn||[]).map(w=>"\n\n⚠️ "+esc(w)).join("")
   +(x.due?"\n\n💵 El chofer cobra US$"+Number(x.due).toLocaleString("en-US")+" en efectivo. Cuando te entregue el dinero, pulsa «Ya cobré» en la reserva para enviar el recibo.":"")};
}
// Lista de próximas excursiones: primero lo que falta enviar.
export function driverList(d){
 const rows=Array.isArray(d?.rows)?d.rows:[],day=s=>s.split("-").reverse().slice(0,2).join("/"),keys=[],out=["🚐 EXCURSIONES Y CHOFER"];
 const line=r=>"• "+day(r.check.date)+" · "+(r.check.time||"sin hora")+" · "+String(r.check.customer).slice(0,40)+" · "+r.check.tour+" · "+r.check.people+(r.check.people===1?" persona":" personas");
 for(const [k,title] of [["no","❌ FALTA ENVIAR"],["changed","🔄 CAMBIÓ: ENVIAR DE NUEVO"],["yes","✅ YA LO TIENE EL CHOFER"]]){
  const list=rows.filter(r=>r.status===k);out.push("",title+" ("+list.length+")",...(list.length?list.map(line):["Ninguna."]));
  if(k!=="yes")for(const r of list)if(keys.length<12)keys.push([{text:(k==="no"?"❌ ":"🔄 ")+day(r.check.date)+" · "+String(r.check.customer).slice(0,30),callback_data:"drv:"+r.ref}]);
 }
 if(d.total>rows.length)out.push("","Se muestran las primeras "+rows.length+" de "+d.total+".");
 if(d.waiting>0)out.push("","Además hay "+d.waiting+(d.waiting===1?" reserva sin confirmar o sin pagar, que no sale":" reservas sin confirmar o sin pagar, que no salen")+" en la lista.");
 keys.push([{text:"↻ Actualizar",callback_data:"drivers"},{text:"‹ Menú",callback_data:"menu"}]);
 return {text:out.join("\n"),keys};
}
