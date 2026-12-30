// Pago aprobado en PayPal y sin terminar (el cliente no volvió a la página): aviso al propietario.
// Solo lee la orden en PayPal; nunca cobra, retiene ni cambia la reserva.
const clean=(s,n=200)=>String(s??"").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g," ").trim().slice(0,n);
export function approved(order){
 const p=order?.purchase_units?.[0]?.payments;
 return order?.status==="APPROVED"&&!p?.captures?.length&&!p?.authorizations?.length;
}
export function approvedMessage(x){
 const day=String(x.date||"").split("-").reverse().join("/"),phone=clean(x.phone,20);
 return ["⏳ PAGO APROBADO SIN TERMINAR","","El cliente aprobó el pago en PayPal pero no volvió a la página. NO se le ha cobrado.","",
  "Nombre: "+clean(x.customer),"WhatsApp: "+(phone||"—"),"Reserva: "+clean(x.reference,40)+" · "+clean(x.tour)+" · "+day,"Importe: US$"+Number(x.amount),"",
  "Envíale su enlace para que toque «Completar pago aprobado»:","https://beditours.com/pago#"+x.link].join("\n");
}
// Devuelve, por orden, si sigue aprobada sin cobrar. Una orden que no se pudo leer se omite.
export async function readApproved(id,secret,orders){
 if(!id||!secret)return {error:"config"};
 const base="https://api-m.paypal.com",get=async(url,o={})=>{const r=await fetch(url,{signal:AbortSignal.timeout(9000),...o});return {status:r.status,data:await r.json().catch(()=>null)}};
 const a=await get(base+"/v1/oauth2/token",{method:"POST",headers:{Authorization:"Basic "+btoa(id+":"+secret),"Content-Type":"application/x-www-form-urlencoded"},body:"grant_type=client_credentials"});
 if(!a.data?.access_token)return {error:"auth_"+a.status};
 const headers={Authorization:"Bearer "+a.data.access_token},items=[];
 for(const order of orders.filter(o=>/^[A-Z0-9]{8,40}$/.test(o))){
  try{
   const r=await get(base+"/v2/checkout/orders/"+order,{headers});
   // 404: PayPal ya borró la orden.
   if(r.status===200||r.status===404)items.push({order,approved:r.status===200&&approved(r.data)});
  }catch{}
 }
 return {items};
}
