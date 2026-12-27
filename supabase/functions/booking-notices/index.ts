import {day as fecha} from "../../../.github/beditours-notifications/fecha.ts";
// The database posts an opaque one-use ticket after commit. Only the worker can resolve it.
const env=(k:string)=>Deno.env.get(k)?.trim()||"";
async function rpc(name:string,body:object){
 const key=env("SUPABASE_SERVICE_ROLE_KEY");
 const res=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/beditour_notice_"+name,{
  method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},
  body:JSON.stringify(body),signal:AbortSignal.timeout(5000)
 });
 if(!res.ok)throw Error("queue");
 return name==="take"?res.json():null;
}
// Texto para el cliente en su idioma: propuesta, aprobada, rechazada, anticipo verificado, botón y saludo.
type Words={proposed:string,approved:string,rejected:string,secured:string,pay:string,write:string,hello:string,tours:Record<string,string>};
const words:Record<string,Words>={
 es:{proposed:"Te proponemos la fecha indicada. Escríbenos para aceptar o acordar otra. No se ha realizado ningún cobro.",approved:"Tu reserva está aprobada. Paga el anticipo del 40 % ({a}) para confirmarla. El 60 % restante se paga justo antes de embarcar.",rejected:"No pudimos aprobar tu solicitud y se ha cerrado sin cobro. Escríbenos si quieres consultar otra fecha.",secured:"Reserva confirmada. Recibimos tu anticipo del 40 % ({a}). El 60 % restante se paga justo antes de embarcar.",pay:"Pagar anticipo",write:"Escribir por WhatsApp",hello:"Hola",tours:{"Lancha privada":"Lancha privada","Barco privado":"Barco privado"}},
 en:{proposed:"We suggest the date shown. Message us to accept it or agree on another one. Nothing has been charged.",approved:"Your booking is approved. Pay the 40% deposit ({a}) to confirm it. The remaining 60% is paid right before boarding.",rejected:"We could not approve your request and it has been closed without any charge. Message us to ask about another date.",secured:"Booking confirmed. We received your 40% deposit ({a}). The remaining 60% is paid right before boarding.",pay:"Pay deposit",write:"Message us on WhatsApp",hello:"Hello",tours:{"Lancha privada":"Private speedboat","Barco privado":"Private boat"}},
 fr:{proposed:"Nous vous proposons la date indiquée. Écrivez-nous pour l’accepter ou en convenir d’une autre. Rien n’a été débité.",approved:"Votre réservation est approuvée. Réglez l’acompte de 40 % ({a}) pour la confirmer. Les 60 % restants se règlent juste avant l’embarquement.",rejected:"Nous n’avons pas pu approuver votre demande ; elle est close sans aucun frais. Écrivez-nous pour une autre date.",secured:"Réservation confirmée. Nous avons reçu votre acompte de 40 % ({a}). Les 60 % restants se règlent juste avant l’embarquement.",pay:"Régler l’acompte",write:"Écrire sur WhatsApp",hello:"Bonjour",tours:{"Lancha privada":"Bateau rapide privé","Barco privado":"Bateau privé"}},
 pt:{proposed:"Propomos a data indicada. Escreva-nos para aceitar ou combinar outra. Nada foi cobrado.",approved:"Sua reserva foi aprovada. Pague o sinal de 40% ({a}) para confirmá-la. Os 60% restantes são pagos logo antes do embarque.",rejected:"Não conseguimos aprovar seu pedido, que foi encerrado sem cobrança. Escreva-nos para consultar outra data.",secured:"Reserva confirmada. Recebemos seu sinal de 40% ({a}). Os 60% restantes são pagos logo antes do embarque.",pay:"Pagar o sinal",write:"Escrever no WhatsApp",hello:"Olá",tours:{"Lancha privada":"Lancha privativa","Barco privado":"Barco privativo"}},
 it:{proposed:"Ti proponiamo la data indicata. Scrivici per accettarla o concordarne un’altra. Non è stato addebitato nulla.",approved:"La tua prenotazione è approvata. Paga l’acconto del 40% ({a}) per confermarla. Il restante 60% si paga subito prima dell’imbarco.",rejected:"Non abbiamo potuto approvare la tua richiesta, chiusa senza alcun addebito. Scrivici per un’altra data.",secured:"Prenotazione confermata. Abbiamo ricevuto l’acconto del 40% ({a}). Il restante 60% si paga subito prima dell’imbarco.",pay:"Paga l’acconto",write:"Scrivi su WhatsApp",hello:"Ciao",tours:{"Lancha privada":"Motoscafo privato","Barco privado":"Barca privata"}},
 de:{proposed:"Wir schlagen den angegebenen Termin vor. Schreiben Sie uns, um ihn anzunehmen oder einen anderen zu vereinbaren. Es wurde nichts berechnet.",approved:"Ihre Buchung ist genehmigt. Zahlen Sie die Anzahlung von 40 % ({a}), um sie zu bestätigen. Die restlichen 60 % zahlen Sie direkt vor dem Einsteigen.",rejected:"Wir konnten Ihre Anfrage nicht genehmigen; sie wurde ohne Kosten geschlossen. Schreiben Sie uns für einen anderen Termin.",secured:"Buchung bestätigt. Wir haben Ihre Anzahlung von 40 % ({a}) erhalten. Die restlichen 60 % zahlen Sie direkt vor dem Einsteigen.",pay:"Anzahlung zahlen",write:"Per WhatsApp schreiben",hello:"Hallo",tours:{"Lancha privada":"Privates Schnellboot","Barco privado":"Privates Boot"}}
};
const choice:Record<string,string[]>={"es": ["Elegir cómo pagar el resto", " Dinos si lo pagarás en efectivo, con tarjeta o con PayPal."], "en": ["Choose how to pay the rest", " Tell us whether you will pay it in cash, by card or with PayPal."], "fr": ["Choisir comment payer le solde", " Dites-nous si vous le réglerez en espèces, par carte ou avec PayPal."], "pt": ["Escolher como pagar o restante", " Diga se vai pagar em dinheiro, com cartão ou pelo PayPal."], "it": ["Scegli come pagare il saldo", " Dicci se lo pagherai in contanti, con carta o con PayPal."], "de": ["Zahlungsart für den Rest wählen", " Sagen Sie uns, ob Sie bar, mit Karte oder mit PayPal zahlen."]};
const events=["requested","proposed","approved","rejected","secured"];
const esc=(s:string)=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]!));
export function compose(n:any){
 const lang=Object.hasOwn(words,n.lang||"")?n.lang:"es",w=words[lang],day=fecha(n.date,n.event==="requested"?"es":lang);
 if(n.event==="requested")return {summary:[n.tour,day,n.reference].join(" · "),message:"Nueva solicitud de disponibilidad. Revisa los datos y asigna una embarcación en el panel.",link:"https://beditours.com/admin-reservas",button:"Abrir panel",hello:""};
 const pay=n.event==="approved"&&n.link,choose=n.event==="secured"&&n.link;
 return {summary:[w.tours[n.tour]||n.tour,day,n.reference].join(" · "),message:(w as any)[n.event].replace("{a}",()=>"US$"+n.deposit)+(choose?choice[lang][1]:""),
  link:pay||choose?"https://beditours.com"+(lang==="es"?"":"/"+lang)+"/pago#"+n.link:"https://wa.me/18299772410?text="+encodeURIComponent("Beditours · "+n.reference+(n.event==="proposed"?" · "+day:"")),button:pay?w.pay:choose?choice[lang][0]:w.write,
  hello:w.hello+(n.customer?", "+String(n.customer).replace(/[\u0000-\u001f\u007f]+/g," ").trim().slice(0,100):"")+"."};
}
const html=(c:ReturnType<typeof compose>)=>'<div style="font:16px/1.5 Arial,sans-serif;color:#143c42;max-width:560px;margin:auto"><h2>Beditours</h2>'+(c.hello?"<p>"+esc(c.hello)+"</p>":"")+"<p><b>"+esc(c.summary)+"</b></p><p>"+esc(c.message)+'</p><p><a href="'+esc(c.link)+'" style="display:inline-block;background:#087567;color:white;border-radius:10px;padding:14px 20px;text-decoration:none">'+esc(c.button)+"</a></p></div>";
async function deliver(url:string,headers:Record<string,string>,body:object,channel:string){
 try{
  const res=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json",...headers},
   body:JSON.stringify(body),signal:AbortSignal.timeout(10000)});
  if(!res.ok)return "failed";
  const result=await res.json();
  return (channel==="email"?result.id:result.messages?.[0]?.id)?"accepted":"unknown";
 }catch{return "unknown"}
}
Deno.serve(async(req:Request)=>{
 const end=(status:number)=>new Response(null,{status});
 if(req.method!=="POST")return end(405);
 try{
  const {ticket}=await req.json();
  if(typeof ticket!=="string"||!/^[a-f0-9-]{36}$/.test(ticket))return end(400);
  const n=await rpc("take",{p_ticket:ticket});
  if(!n||!events.includes(n.event))return end(404);
  const admin=n.event==="requested";
  const c=compose(n),{summary,message,link}=c;
  // Mismo remitente verificado que el resto de avisos. WhatsApp sigue apagado hasta tener plantilla aprobada.
  const from=env("BEDITOUR_FROM")||"Beditours <reservas@beditours.com>";
  const mail=env("RESEND_API_KEY")&&n.email?
   deliver("https://api.resend.com/emails",{Authorization:"Bearer "+env("RESEND_API_KEY"),"Idempotency-Key":ticket},
    {from,to:[n.email],subject:"Beditours · "+summary,text:[c.hello,summary,message,c.button+": "+link].filter(Boolean).join("\n\n"),html:html(c)},"email"):"unconfigured";
  const to=admin?env("BEDITOUR_ADMIN_WHATSAPP"):n.whatsapp;
  const version=env("WHATSAPP_GRAPH_VERSION"),phone=env("WHATSAPP_PHONE_NUMBER_ID");
  const wa=!admin&&!to?"declined":to&&env("WHATSAPP_ACCESS_TOKEN")&&env("WHATSAPP_TEMPLATE")&&/^v\d+\.\d+$/.test(version)&&/^\d+$/.test(phone)?
   deliver("https://graph.facebook.com/"+version+"/"+phone+"/messages",{Authorization:"Bearer "+env("WHATSAPP_ACCESS_TOKEN")},
    {messaging_product:"whatsapp",to:to.replace(/\D/g,""),type:"template",template:{name:env("WHATSAPP_TEMPLATE"),
     language:{code:env("WHATSAPP_LANGUAGE")||"es"},components:[{type:"body",parameters:[summary,message,link].map(text=>({type:"text",text}))}]}},"wa"):"unconfigured";
  const [p_email,p_wa]=await Promise.all([mail,wa]);
  await rpc("finish",{p_ticket:ticket,p_email,p_wa});
  return end(204);
 }catch{return end(500)}
});
