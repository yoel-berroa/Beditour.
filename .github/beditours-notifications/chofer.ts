// Datos de la reserva para el chofer. El texto lo arma la base (bt_notify_driver), igual para el bot y el panel.
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
export const driverButton=ref=>({text:"📋 Copiar datos de la reserva",callback_data:"drv:"+ref});
export const spotButtons=(ref,now)=>[["lobby","Lobby"],["entrance","Entrada principal"]].map(([k,t])=>({text:(now===k?"✅ ":"📍 ")+t,callback_data:"spot:"+ref+":"+k}));
export const spotName={lobby:"Lobby del hotel",entrance:"Entrada principal del hotel"};
export function driverMessage(x){
 const url="https://wa.me/?text="+encodeURIComponent(x.text),keys=[];
 if(url.length<=2000)keys.push([{text:"🚐 Enviar al chofer por WhatsApp",url}]);
 if(!x.dolphin&&!x.spot)keys.push(spotButtons(x.reference,x.spot));
 keys.push([{text:"‹ Ver reserva",callback_data:"detail:"+x.reference},{text:"Menú",callback_data:"menu"}]);
 // Sin protección: el propietario necesita copiar y reenviar el texto.
 return {parse_mode:"HTML",protect_content:false,link_preview_options:{is_disabled:true},reply_markup:{inline_keyboard:keys},
  text:"📋 Toca el texto y se copia completo:\n\n<code>"+esc(x.text)+"</code>"+(x.warn||[]).map(w=>"\n\n⚠️ "+esc(w)).join("")
   +(x.due?"\n\n💵 El chofer cobra US$"+Number(x.due).toLocaleString("en-US")+" en efectivo. Cuando te entregue el dinero, pulsa «Ya cobré» en la reserva para enviar el recibo.":"")};
}
