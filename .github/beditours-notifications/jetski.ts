// Jet ski: el cliente solicita sin pagar; el propietario consulta el cupo y acepta o responde que no hay.
const clean=(s,n=120)=>String(s??"").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g," ").trim().slice(0,n);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
import {INI,FIN,titulo,parrafos,boton,aire} from "./carta.ts";
import {day} from "./fecha.ts";
const usd=n=>"US$"+Number(n).toLocaleString("en-US");
export const jetName={es:"Jet ski en Cañitas",en:"Jet ski in Cañitas",fr:"Jet ski à Cañitas",pt:"Jet ski em Cañitas",it:"Moto d’acqua a Cañitas",de:"Jetski in Cañitas"};
// Hora de la actividad en Cañitas. La recogida se comunica después, según el hotel.
export const jetShift={1:"8:00 AM",2:"12:00 PM"};
const units={es:["Jet ski single","Jet ski doble"],en:["Single jet ski","Double jet ski"],fr:["Jet ski solo","Jet ski double"],pt:["Jet ski individual","Jet ski duplo"],it:["Moto d’acqua singola","Moto d’acqua doppia"],de:["Einzel-Jetski","Doppel-Jetski"]};
export const jetUnits=(j,lang)=>[j.single,j.double].map((n,i)=>[(units[lang]||units.es)[i],n]).filter(r=>r[1]>0);
export const jetNote={
 es:"Tu solicitud está en revisión y no has pagado nada. Los cupos son limitados: comprobamos la disponibilidad del turno y te respondemos. Si hay lugar, la aceptamos y ahí podrás pagar.",
 en:"Your request is under review and you have not paid anything. Places are limited: we check availability for that time slot and get back to you. If there is room, we accept it and you can pay then.",
 fr:"Votre demande est en cours de vérification et vous n’avez rien payé. Les places sont limitées : nous vérifions la disponibilité du créneau et nous vous répondons. S’il reste de la place, nous l’acceptons et vous pourrez alors payer.",
 pt:"Seu pedido está em análise e você não pagou nada. As vagas são limitadas: verificamos a disponibilidade do turno e respondemos. Se houver vaga, aceitamos e então você poderá pagar.",
 it:"La tua richiesta è in verifica e non hai pagato nulla. I posti sono limitati: controlliamo la disponibilità del turno e ti rispondiamo. Se c’è posto, la accettiamo e a quel punto potrai pagare.",
 de:"Ihre Anfrage wird geprüft und Sie haben noch nichts bezahlt. Die Plätze sind begrenzt: Wir prüfen die Verfügbarkeit des Termins und melden uns. Ist etwas frei, nehmen wir sie an und Sie können dann bezahlen."};
// [asunto, aceptada, pagar en línea, efectivo, recogida, botón, asunto sin cupo, sin cupo]
const T={
 es:["Tu reserva está aceptada","Hola, {n}. ¡Hay disponibilidad! Aceptamos tu reserva de jet ski para el {d}, turno de las {h}.","Paga el total ({a}) aquí:","Pagas {a} en efectivo el día de la excursión, al momento de la recogida.","Te diremos el lugar y la hora exacta de salida.","Pagar {a}","No hay disponibilidad","Hola, {n}. No queda disponibilidad de jet ski para el {d}, turno de las {h}. No se te ha cobrado nada. Escríbenos y buscamos otro turno u otra fecha."],
 en:["Your booking is accepted","Hi {n}, good news: there is availability! We have accepted your jet ski booking for {d}, {h} time slot.","Pay the full amount ({a}) here:","You pay {a} in cash on the day of the tour, at pickup.","We will tell you the departure place and exact time.","Pay {a}","No availability","Hi {n}, there is no jet ski availability left for {d}, {h} time slot. You have not been charged. Message us and we will look for another time slot or date."],
 fr:["Votre réservation est acceptée","Bonjour {n}, il y a de la disponibilité ! Nous avons accepté votre réservation de jet ski pour le {d}, créneau de {h}.","Réglez le total ({a}) ici :","Vous réglez {a} en espèces le jour de l’excursion, lors de la prise en charge.","Nous vous communiquerons le lieu et l’heure exacte de départ.","Payer {a}","Aucune disponibilité","Bonjour {n}, il n’y a plus de disponibilité pour le jet ski le {d}, créneau de {h}. Rien ne vous a été débité. Écrivez-nous et nous chercherons un autre créneau ou une autre date."],
 pt:["Sua reserva foi aceita","Olá, {n}. Há disponibilidade! Aceitamos sua reserva de jet ski para {d}, turno das {h}.","Pague o total ({a}) aqui:","Você paga {a} em dinheiro no dia do passeio, quando buscarmos você.","Vamos informar o local e o horário exato de saída.","Pagar {a}","Sem disponibilidade","Olá, {n}. Não há mais disponibilidade de jet ski para {d}, turno das {h}. Nada foi cobrado. Escreva para nós e procuramos outro turno ou outra data."],
 it:["La tua prenotazione è accettata","Ciao {n}, c’è disponibilità! Abbiamo accettato la tua prenotazione di moto d’acqua per il {d}, turno delle {h}.","Paga il totale ({a}) qui:","Paghi {a} in contanti il giorno dell’escursione, al momento del prelievo.","Ti comunicheremo il luogo e l’orario esatto di partenza.","Paga {a}","Nessuna disponibilità","Ciao {n}, non c’è più disponibilità di moto d’acqua per il {d}, turno delle {h}. Non ti è stato addebitato nulla. Scrivici e cerchiamo un altro turno o un’altra data."],
 de:["Ihre Buchung ist angenommen","Hallo {n}, es ist noch etwas frei! Wir haben Ihre Jetski-Buchung für den {d}, Termin um {h}, angenommen.","Zahlen Sie den Gesamtbetrag ({a}) hier:","Sie zahlen {a} bar am Tag des Ausflugs bei der Abholung.","Wir teilen Ihnen den Abfahrtsort und die genaue Uhrzeit mit.","{a} zahlen","Keine Verfügbarkeit","Hallo {n}, für den {d}, Termin um {h}, ist kein Jetski mehr frei. Es wurde nichts berechnet. Schreiben Sie uns, dann suchen wir einen anderen Termin oder Tag."]};
// Zonas sin recogida: la web guarda el punto de encuentro como lugar. Sunix: reservas antiguas de jet ski; las nuevas quedan «Por su cuenta», sin lugar fijo.
// United Petroleum: Santo Domingo, Saona, Saona VIP, Catalina y Samaná (Cap Cana).
const spots=["https://maps.app.goo.gl/hbzVThdJgLcX7adG8","https://maps.app.goo.gl/yWowsPHGBg8uKm9B6"];
// [punto de encuentro, hora pendiente, botón del mapa]
const M={es:["Punto de encuentro","Más adelante te daremos la hora exacta de encuentro.","📍 Ver punto de encuentro"],en:["Meeting point","We will give you the exact meeting time later.","📍 View meeting point"],fr:["Point de rencontre","Nous vous donnerons plus tard l’heure exacte du rendez-vous.","📍 Voir le point de rencontre"],pt:["Ponto de encontro","Mais adiante informaremos o horário exato do encontro.","📍 Ver ponto de encontro"],it:["Punto di incontro","Più avanti ti daremo l’orario esatto dell’incontro.","📍 Vedi il punto di incontro"],de:["Treffpunkt","Die genaue Treffzeit teilen wir Ihnen später mit.","📍 Treffpunkt ansehen"]};
// Con punto de encuentro no se menciona el hotel (orden del propietario).
const noHotel={es:["desde tu hotel o punto de encuentro","desde el punto de encuentro"],en:["at your hotel or meeting point","at the meeting point"],fr:["à votre hôtel ou au point de rencontre","au point de rencontre"],pt:["de saída do hotel ou ponto de encontro","de saída do ponto de encontro"],it:["in hotel o al punto di incontro","al punto di incontro"],de:["am Hotel oder Treffpunkt","am Treffpunkt"]};
const mailLater={es:"Te vamos a suministrar la hora exacta de recogida en el punto de encuentro.",en:"We will provide you with the exact pickup time at the meeting point.",fr:"Nous vous communiquerons l’heure exacte de prise en charge au point de rencontre.",pt:"Vamos informar o horário exato de saída do ponto de encontro.",it:"Ti forniremo l’orario esatto del prelievo al punto di incontro.",de:"Wir teilen dir die genaue Abholzeit am Treffpunkt mit."};
const OWN={
 es:{pier:"Muelle de {m}",city:"Parque Nacional Los Tres Ojos",own:"Por confirmar",later:"Te enviaremos por WhatsApp el punto de encuentro exacto y la hora exacta de encuentro.",cityLater:"Te unes al grupo a las 10:20 a. m.",parkLater:"Te enviaremos por WhatsApp la hora exacta de llegada."},
 en:{pier:"{m} pier",city:"Los Tres Ojos National Park",own:"To be confirmed",later:"We will send you the exact meeting point and the exact meeting time on WhatsApp.",cityLater:"You join the group at 10:20 a.m.",parkLater:"We will send you the exact arrival time on WhatsApp."},
 fr:{pier:"Embarcadère de {m}",city:"Parc national Los Tres Ojos",own:"À confirmer",later:"Nous vous enverrons sur WhatsApp le point de rencontre exact et l’heure exacte du rendez-vous.",cityLater:"Vous rejoignez le groupe à 10 h 20.",parkLater:"Nous vous enverrons sur WhatsApp l’heure exacte d’arrivée."},
 pt:{pier:"Cais de {m}",city:"Parque Nacional Los Tres Ojos",own:"A confirmar",later:"Enviaremos pelo WhatsApp o ponto de encontro exato e o horário exato do encontro.",cityLater:"Você encontra o grupo às 10:20.",parkLater:"Enviaremos pelo WhatsApp o horário exato de chegada."},
 it:{pier:"Molo di {m}",city:"Parco Nazionale Los Tres Ojos",own:"Da confermare",later:"Ti invieremo su WhatsApp il punto di incontro esatto e l’orario esatto dell’incontro.",cityLater:"Ti unisci al gruppo alle 10:20.",parkLater:"Ti invieremo su WhatsApp l’orario esatto di arrivo."},
 de:{pier:"Anleger {m}",city:"Nationalpark Los Tres Ojos",own:"Wird noch bestätigt",later:"Wir senden Ihnen per WhatsApp den genauen Treffpunkt und die genaue Treffzeit.",cityLater:"Sie treffen die Gruppe um 10:20 Uhr.",parkLater:"Wir senden Ihnen per WhatsApp die genaue Ankunftszeit."}};
// Buggy por cuenta propia: el punto de encuentro es el rancho y la hora de llegada depende del turno.
// [lugar, WhatsApp, llegada]
const ranchSpot="https://maps.google.com/?q=18.735775,-68.547382",ranchTime={1:"8:30 AM",2:"11:30 AM",3:"2:30 PM"},ranch={
 es:["Rancho de los buggies","Hola, {n}. Te contactamos de Beditours con relación a tu reserva para {t} del día {d}.","Tienes que llegar al rancho a las {h}."],
 en:["Buggy ranch","Hello, {n}. This is Beditours regarding your booking for {t} on {d}.","Please arrive at the ranch at {h}."],
 fr:["Ranch des buggies","Bonjour, {n}. Beditours vous contacte au sujet de votre réservation pour {t} du {d}.","Vous devez arriver au ranch à {h}."],
 pt:["Rancho dos buggies","Olá, {n}. Aqui é a Beditours. Escrevemos sobre sua reserva para {t} no dia {d}.","Você precisa chegar ao rancho às {h}."],
 it:["Ranch dei buggy","Ciao, {n}. Ti scriviamo da Beditours per la tua prenotazione per {t} del {d}.","Devi arrivare al ranch alle {h}."],
 de:["Buggy-Ranch","Hallo, {n}. Hier ist Beditours zu deiner Buchung für {t} am {d}.","Bitte sei um {h} an der Ranch."]};
export const jetMeeting=x=>{
 const l=Object.hasOwn(M,x.lang||"")?x.lang:"es",w=M[l];
 if(String(x.pickup||"").startsWith("Rancho de los buggies")){
  const [name,hello,arrive]=ranch[l],time=ranchTime[x.shift]||"",place=name+" · "+ranchSpot,later=time?arrive.replace("{h}",time):w[1];
  return {own:true,time,place,line:w[0]+": "+place,later,button:[w[2],ranchSpot],label:w[0],mail:"",text:s=>s.includes("{t}")?hello:later};
 }
 // Quien va por su cuenta al muelle, a la ciudad o al parque: no hay recogida ni se habla del hotel.
 const p=String(x.pickup||""),kind=p.startsWith("Muelle")?"pier":p.startsWith("Por su cuenta · Parque Nacional Los Tres Ojos")?"city":p.startsWith("Bávaro Adventure Park")?"park":p.startsWith("Por su cuenta")?"own":"";
 if(kind){
  const o=OWN[l],pier=p.includes("La Romana")?"La Romana":"Bayahíbe",park=p.match(/https:\/\/\S+/)?.[0]||"";
  const place=kind==="pier"?o.pier.replace("{m}",pier):kind==="city"?o.city:kind==="park"?"Bávaro Adventure Park"+(park?" · "+park:""):o.own;
  const later=kind==="city"?o.cityLater:kind==="park"?o.parkLater:o.later;
  return {own:true,place,line:w[0]+": "+place,later,label:w[0],mail:"",...(park?{button:[w[2],park]}:{}),text:s=>s.includes("{t}")?s.replace(...noHotel[l]):later};
 }
 const spot=spots.find(u=>String(x.pickup||"").includes(u));if(!spot)return null;
 return {place:clean(x.pickup,200),line:w[0]+": "+clean(x.pickup,200),later:w[1],button:[w[2],spot],label:w[0],mail:mailLater[l],text:s=>s.replace(...noHotel[l])};
};
// Desde Bayahibe se cobra un taxi: Catalina y Santo Domingo, al punto de encuentro; Saona y Saona VIP, al muelle.
const taxiSpot="https://maps.app.goo.gl/n15cuyjeB4AtaDiGA",taxiText={"es": ["No hacemos recogida directa en los hoteles de Bayahibe. Por eso se agrega un servicio de taxi de ida y vuelta, ya incluido en el total. Te recoge en tu hotel y te lleva al punto de encuentro, el cruce de Benerito, donde te reúnes con nosotros.", "No hacemos recogida directa en los hoteles de Bayahibe. Por eso se agrega un servicio de taxi de ida y vuelta, ya incluido en el total. Te recoge en tu hotel y te lleva al muelle."], "en": ["We do not pick up directly at Bayahibe hotels, so a round-trip taxi service is added, already included in the total. It picks you up at your hotel and takes you to the meeting point, the Benerito junction (Cruce de Benerito), where you join us.", "We do not pick up directly at Bayahibe hotels, so a round-trip taxi service is added, already included in the total. It picks you up at your hotel and takes you to the dock."], "fr": ["Nous n’assurons pas de prise en charge directe dans les hôtels de Bayahibe. Un service de taxi aller-retour est donc ajouté, déjà compris dans le total. Il vient vous chercher à votre hôtel et vous conduit au point de rencontre, le carrefour de Benerito (Cruce de Benerito), où vous nous rejoignez.", "Nous n’assurons pas de prise en charge directe dans les hôtels de Bayahibe. Un service de taxi aller-retour est donc ajouté, déjà compris dans le total. Il vient vous chercher à votre hôtel et vous conduit au quai."], "pt": ["Não buscamos diretamente nos hotéis de Bayahibe. Por isso se acrescenta um serviço de táxi de ida e volta, já incluído no total. Ele busca você no hotel e leva ao ponto de encontro, o cruzamento de Benerito (Cruce de Benerito), onde você se reúne conosco.", "Não buscamos diretamente nos hotéis de Bayahibe. Por isso se acrescenta um serviço de táxi de ida e volta, já incluído no total. Ele busca você no hotel e leva ao cais."], "it": ["Non effettuiamo il prelievo diretto negli hotel di Bayahibe. Per questo si aggiunge un servizio di taxi andata e ritorno, già incluso nel totale. Ti viene a prendere in hotel e ti porta al punto di incontro, l’incrocio di Benerito (Cruce de Benerito), dove ti unisci a noi.", "Non effettuiamo il prelievo diretto negli hotel di Bayahibe. Per questo si aggiunge un servizio di taxi andata e ritorno, già incluso nel totale. Ti viene a prendere in hotel e ti porta al molo."], "de": ["Wir holen nicht direkt an den Hotels in Bayahibe ab. Deshalb kommt ein Taxi für die Hin- und Rückfahrt hinzu, das bereits im Gesamtpreis enthalten ist. Es holt Sie am Hotel ab und bringt Sie zum Treffpunkt, der Kreuzung von Benerito (Cruce de Benerito), wo Sie uns treffen.", "Wir holen nicht direkt an den Hotels in Bayahibe ab. Deshalb kommt ein Taxi für die Hin- und Rückfahrt hinzu, das bereits im Gesamtpreis enthalten ist. Es holt Sie am Hotel ab und bringt Sie zum Anleger."]};
// Samaná: transporte de ida y vuelta desde el hotel de Bayahibe (US$160 por cada 10 de pago).
const rideText={"es": "Desde los hoteles de Bayahibe se agrega un transporte de ida y vuelta, ya incluido en el total. Te recoge en tu hotel y al final te lleva de regreso.", "en": "From Bayahibe hotels, a round-trip transfer is added, already included in the total. It picks you up at your hotel and takes you back at the end.", "fr": "Depuis les hôtels de Bayahibe, un transport aller-retour est ajouté, déjà inclus dans le total. Il vous prend à votre hôtel et vous y ramène à la fin.", "pt": "Dos hotéis de Bayahibe, é adicionado um transporte de ida e volta, já incluído no total. Ele busca você no hotel e leva de volta no final.", "it": "Dagli hotel di Bayahibe si aggiunge un trasporto di andata e ritorno, già incluso nel totale. Ti viene a prendere in hotel e alla fine ti riporta indietro.", "de": "Ab den Hotels in Bayahibe kommt ein Hin- und Rücktransfer hinzu, der bereits im Gesamtbetrag enthalten ist. Er holt Sie am Hotel ab und bringt Sie am Ende zurück."};
export const taxiStop=x=>{
 if(x.tour==="Samaná"&&x.origin==="Bayahibe"&&!jetMeeting(x)&&!String(x.pickup||"").startsWith("Muelle"))return {line:rideText[x.lang]||rideText.es};
 const meets=["Isla Catalina","Santo Domingo"].includes(x.tour);
 if(!meets&&!["Isla Saona","Saona Vip 4 playas"].includes(x.tour)||x.origin!=="Bayahibe"||String(x.pickup||"").startsWith("Muelle"))return null;
 const l=Object.hasOwn(taxiText,x.lang||"")?x.lang:"es",line=taxiText[l][meets?0:1];
 return meets?{line,url:taxiSpot,button:[M[l][2],taxiSpot]}:{line};
};
const lang=x=>Object.hasOwn(T,x.lang||"")?x.lang:"es";
const fill=(s,x)=>s.replace(/\{([ndha])\}/g,(_,k)=>({n:clean(x.customer,80),d:day(x.date,lang(x)),h:jetShift[x.shift],a:usd(x.total)})[k]);
const link=x=>x.method==="online"&&x.link?"https://beditours.com"+(lang(x)==="es"?"":"/"+lang(x))+"/pago#"+x.link:"";
const parts=(x,ok)=>{const w=T[lang(x)],url=ok?link(x):"",meet=jetMeeting(x);return ok?[fill(aire(w[1]),x),url?fill(aire(w[2]),x):fill(aire(w[3]),x),url,...(meet?[meet.line,meet.later]:[w[4]])].filter(Boolean):[fill(aire(w[7]),x)]};
export function jetWhatsapp(x,ok){
 const d=String(x.phone||"").replace(/\D/g,"");
 return x.consent&&d.length>=8&&d.length<=15?"https://wa.me/"+d+"?text="+encodeURIComponent(parts(x,ok).join("\n\n")):null;
}
export function jetMail(x,from){
 const ok=x.kind==="jet_ok",w=T[lang(x)],title=w[ok?0:6],lines=parts(x,ok),url=ok?link(x):"",contact="https://wa.me/18299772410";
 const summary=[jetName[lang(x)],day(x.date,lang(x))+" · "+jetShift[x.shift],jetUnits(x,lang(x)).map(([k,n])=>n+" × "+k).join(", "),x.reference].join(" · ");
 return {from,to:[x.email],subject:"Beditours · "+title+" · "+x.reference,text:[title,summary,...lines,contact].join("\n\n"),
  html:INI+titulo(title)+parrafos(summary.split(" · ").join("\n"))+lines.map(s=>s===url&&url?boton(fill(w[5],x),url):parrafos(s)).join("")+boton("WhatsApp · +1 829 977 2410",contact,!url)+FIN};
}
const cb=(text,callback_data)=>({text,callback_data});
export const jetButtons=ref=>[[cb("✅ Hay disponibilidad: aceptar","jk:"+ref+":ask")],[cb("❌ No hay disponibilidad","jk:"+ref+":askno")]];
const card=x=>["🌊 "+x.reference+" · "+clean(x.customer),day(x.date)+" · turno de las "+jetShift[x.shift],jetUnits(x,"es").map(([k,n])=>n+" × "+k).join(", ")+" · "+x.people+(x.people===1?" persona":" personas"),"Total: "+usd(x.total)+" · "+(x.method==="online"?"pagará en línea":"pagará en efectivo")].join("\n");
// Devuelve el texto y los botones. Aceptar y rechazar siempre piden una segunda pulsación.
export async function jetAction(ref,op,call){
 const x=await call({op:["yes","no"].includes(op)?op:"read",ref}),see=[cb("Ver reserva","detail:"+ref),cb("‹ Menú","menu")];
 if(!x)return {text:"No encontré esa reserva de jet ski.",keys:[see]};
 const need=x.single+x.double,wa=ok=>{const url=jetWhatsapp(x,ok);return url?[[{text:"💬 Avisarle por WhatsApp",url}]]:[]},mail=x.email?"\nLe avisamos por correo.":"";
 if(x.done&&x.state==="confirmed")return {text:"✅ Aceptada\n"+card(x)+"\nQuedan "+(x.free-need)+" de 5 jet ski en ese turno."+mail+(x.method==="online"?" El correo lleva el enlace para pagar.":"")+"\n\nAhora ponle la hora de recogida.",keys:[...wa(true),[cb("🕐 Poner hora de recogida","time:"+ref)],see]};
 if(x.done)return {text:"❌ Sin disponibilidad\n"+card(x)+"\nLa solicitud quedó cancelada y no se cobró nada."+mail,keys:[...wa(false),see]};
 if(x.state==="full")return {text:"⚠️ No se aceptó: ese turno ya tiene ocupados "+(5-x.free)+" de 5 jet ski.\n"+card(x),keys:[[cb("❌ Responder que no hay","jk:"+ref+":askno")],see]};
 if(x.state==="closed")return {text:"⚠️ No se pudo guardar. Revisa la fecha en el panel.\n"+card(x),keys:[see]};
 if(x.state!=="pending")return {text:({confirmed:"Ya estaba aceptada.",completed:"Ya está completada.",cancelled:"Ya está cancelada."})[x.state]+"\n"+card(x),keys:[...(x.state==="confirmed"?wa(true):[]),see]};
 if(op==="ask")return {text:"¿La empresa te confirmó que hay disponibilidad?\n"+card(x)+"\nLibres en ese turno: "+x.free+" de 5.",keys:[[cb("✅ Sí, aceptar","jk:"+ref+":yes")],[cb("Todavía no","detail:"+ref)]]};
 return {text:"¿Seguro que no hay disponibilidad? La solicitud se cancela y el cliente recibe un correo.\n"+card(x),keys:[[cb("❌ Sí, no hay","jk:"+ref+":no")],[cb("Volver","jk:"+ref+":ask")]]};
}
