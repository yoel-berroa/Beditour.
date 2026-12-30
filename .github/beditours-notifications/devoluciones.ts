// Pagos devueltos desde PayPal: se leen, se avisa al propietario y la reserva queda marcada «reembolsado».
// Solo lee; nunca devuelve, cobra ni cancela la reserva.
const clean=(s,n=200)=>String(s??"").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g," ").trim().slice(0,n);
const usd=n=>"US$"+Number(n);
export function refundLine(x){
 return x.state==="full"?"↩️ REEMBOLSADO: "+usd(x.amount):"↩️ REEMBOLSADO EN PARTE"+(Number(x.amount)>0?": "+usd(x.amount)+" de "+usd(x.paid):" (mira el importe en PayPal)");
}
export function refundMessage(x){
 const day=String(x.date||"").split("-").reverse().join("/");
 return ["↩️ PAGO DEVUELTO EN PAYPAL","",refundLine(x),"","Nombre: "+clean(x.customer),"Reserva: "+clean(x.reference,40)+" · "+clean(x.tour)+" · "+day,"",
  x.cancelled?"La reserva ya está cancelada.":"La reserva NO se canceló sola. Si el cliente ya no va, cancélala."].join("\n");
}
// state: none | partial | full. amount: lo devuelto, 0 si PayPal no dice cuánto.
export async function readRefunds(id,secret,list){
 if(!id||!secret)return {error:"config"};
 const base="https://api-m.paypal.com",ok=s=>typeof s==="string"&&/^[A-Z0-9]{8,40}$/.test(s),get=async(url,o={})=>{const r=await fetch(url,{signal:AbortSignal.timeout(9000),...o});return {status:r.status,data:await r.json().catch(()=>null)}};
 const a=await get(base+"/v1/oauth2/token",{method:"POST",headers:{Authorization:"Basic "+btoa(id+":"+secret),"Content-Type":"application/x-www-form-urlencoded"},body:"grant_type=client_credentials"});
 if(!a.data?.access_token)return {error:"auth_"+a.status};
 const headers={Authorization:"Bearer "+a.data.access_token},items=[];
 for(const {capture,order} of list.filter(x=>ok(x.capture))){
  try{
   const c=await get(base+"/v2/payments/captures/"+capture,{headers});
   if(c.status!==200)continue;
   const s=c.data?.status;
   if(s==="REFUNDED"){items.push({capture,state:"full",amount:Number(c.data.amount?.value)||0});continue}
   if(s!=="PARTIALLY_REFUNDED"){items.push({capture,state:"none",amount:0});continue}
   let amount=0;
   if(ok(order)){
    const o=await get(base+"/v2/checkout/orders/"+order,{headers});
    for(const f of o.data?.purchase_units?.[0]?.payments?.refunds||[])if(f.status==="COMPLETED"&&f.amount?.currency_code==="USD")amount+=Number(f.amount.value)||0;
   }
   items.push({capture,state:"partial",amount:Math.round(amount*100)/100});
  }catch{}
 }
 return {items};
}
