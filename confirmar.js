(()=>{
 'use strict';
 const endpoint="https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/excursion-checkin";
 const key="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhnaWl1dGRzdGdxZG9ydmRveXd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NjgyOTksImV4cCI6MjExMzE0NDI5OX0.-J0Ci45Z8U0Q6fyJoRl8EfWAQ3srT_QG5S38OkfE9GY";
 // título, consultando, pregunta, botón, aviso de datos, guardando, listo, aún no, cerrado, enlace inválido, error, ubicación
 const T={
  es:["Confirma tu excursión","Consultando tu reserva…","Cuando ya estés con nosotros, toca el botón.","Sí, estoy realizando esta excursión","Al confirmar guardamos la hora, tu conexión y dispositivo y, si lo permites, tu ubicación en ese momento, como constancia de que hiciste la excursión.","Guardando tu confirmación…","¡Listo! Confirmaste a las {h}. Disfruta tu excursión.","Podrás confirmar el día de tu excursión.","Esta confirmación ya no está disponible. Escríbenos por WhatsApp si necesitas ayuda.","Abre el enlace que recibiste por correo o WhatsApp.","No se pudo guardar. Revisa tu conexión y vuelve a tocar el botón.","Si tu teléfono pregunta por la ubicación, toca «Permitir»."],
  en:["Confirm your excursion","Checking your booking…","Once you are with us, tap the button.","Yes, I am on this excursion","When you confirm, we save the time, your connection and device and, if you allow it, your location at that moment, as a record that you took the excursion.","Saving your confirmation…","Done! You confirmed at {h}. Enjoy your excursion.","You can confirm on the day of your excursion.","This confirmation is no longer available. Message us on WhatsApp if you need help.","Open the link you received by email or WhatsApp.","It could not be saved. Check your connection and tap the button again.","If your phone asks for your location, tap “Allow”."],
  fr:["Confirmez votre excursion","Consultation de votre réservation…","Une fois avec nous, touchez le bouton.","Oui, je participe à cette excursion","En confirmant, nous enregistrons l’heure, votre connexion et votre appareil et, si vous l’autorisez, votre position à ce moment, comme preuve de votre participation.","Enregistrement…","C’est fait ! Vous avez confirmé à {h}. Bonne excursion.","Vous pourrez confirmer le jour de votre excursion.","Cette confirmation n’est plus disponible. Écrivez-nous sur WhatsApp si besoin.","Ouvrez le lien reçu par e-mail ou WhatsApp.","Échec de l’enregistrement. Vérifiez votre connexion et réessayez.","Si votre téléphone demande votre position, touchez « Autoriser »."],
  pt:["Confirme seu passeio","Consultando sua reserva…","Quando já estiver conosco, toque no botão.","Sim, estou fazendo este passeio","Ao confirmar, guardamos a hora, sua conexão e dispositivo e, se você permitir, sua localização nesse momento, como registro de que fez o passeio.","Salvando sua confirmação…","Pronto! Você confirmou às {h}. Aproveite o passeio.","Você poderá confirmar no dia do passeio.","Esta confirmação não está mais disponível. Escreva no WhatsApp se precisar de ajuda.","Abra o link que recebeu por e-mail ou WhatsApp.","Não foi possível salvar. Verifique a conexão e toque de novo.","Se o telefone pedir a localização, toque em “Permitir”."],
  it:["Conferma la tua escursione","Controllo della prenotazione…","Quando sei con noi, tocca il pulsante.","Sì, sto facendo questa escursione","Confermando salviamo l’ora, la connessione e il dispositivo e, se lo consenti, la tua posizione in quel momento, come prova della tua partecipazione.","Salvataggio…","Fatto! Hai confermato alle {h}. Buona escursione.","Potrai confermare il giorno dell’escursione.","Questa conferma non è più disponibile. Scrivici su WhatsApp se hai bisogno.","Apri il link ricevuto via e-mail o WhatsApp.","Salvataggio non riuscito. Controlla la connessione e riprova.","Se il telefono chiede la posizione, tocca «Consenti»."],
  de:["Bestätigen Sie Ihren Ausflug","Buchung wird geprüft…","Tippen Sie auf die Schaltfläche, sobald Sie bei uns sind.","Ja, ich nehme an diesem Ausflug teil","Bei der Bestätigung speichern wir die Uhrzeit, Ihre Verbindung und Ihr Gerät sowie, wenn Sie es erlauben, Ihren Standort in diesem Moment als Nachweis Ihrer Teilnahme.","Wird gespeichert…","Fertig! Bestätigt um {h}. Viel Spaß beim Ausflug.","Sie können am Tag Ihres Ausflugs bestätigen.","Diese Bestätigung ist nicht mehr verfügbar. Schreiben Sie uns bei Bedarf per WhatsApp.","Öffnen Sie den Link aus der E-Mail oder WhatsApp.","Speichern fehlgeschlagen. Prüfen Sie die Verbindung und tippen Sie erneut.","Wenn Ihr Telefon nach dem Standort fragt, tippen Sie auf „Erlauben“."]};
 // Selfie después del check-in: botón, aviso de privacidad, guardando, listo
 const F={"es": ["📸 Tomarme la foto", "Falta un paso: una selfie donde se te vea, en el autobús o en el lugar de la excursión. La guardamos en privado y solo la usamos para comprobar tu asistencia, también si hay una reclamación de pago. Se borra a los 180 días o, si hay una reclamación, al cerrarse.", "Guardando tu foto…", "¡Listo! Check-in y foto guardados. Disfruta tu excursión."], "en": ["📸 Take my photo", "One step left: a selfie showing you, on the bus or at the excursion. We keep it private and only use it to verify your attendance, including if there is a payment dispute. It is deleted after 180 days or, if there is a dispute, once it is closed.", "Saving your photo…", "All done! Check-in and photo saved. Enjoy your excursion."], "fr": ["📸 Prendre ma photo", "Dernière étape : un selfie où l’on vous voit, dans le bus ou sur place. Il reste privé et sert uniquement à vérifier votre présence, y compris en cas de litige de paiement. Il est supprimé après 180 jours ou, en cas de litige, une fois celui-ci clos.", "Enregistrement de la photo…", "C’est fait ! Présence et photo enregistrées. Bonne excursion."], "pt": ["📸 Tirar minha foto", "Falta um passo: uma selfie em que você apareça, no ônibus ou no local do passeio. Ela fica privada e só é usada para comprovar sua presença, inclusive em caso de disputa de pagamento. É apagada após 180 dias ou, se houver uma disputa, quando ela for encerrada.", "Salvando sua foto…", "Pronto! Check-in e foto salvos. Aproveite o passeio."], "it": ["📸 Scattare la foto", "Manca un passo: un selfie in cui ti si veda, sul bus o sul posto. Resta privato e serve solo a verificare la tua presenza, anche in caso di contestazione del pagamento. Viene eliminato dopo 180 giorni o, in caso di contestazione, alla sua chiusura.", "Salvataggio della foto…", "Fatto! Check-in e foto salvati. Buona escursione."], "de": ["📸 Foto aufnehmen", "Noch ein Schritt: ein Selfie, auf dem Sie zu sehen sind, im Bus oder am Ausflugsort. Es bleibt privat und dient nur als Nachweis Ihrer Teilnahme, auch bei einem Zahlungsstreit. Es wird nach 180 Tagen gelöscht oder, falls ein Streitfall läuft, nach dessen Abschluss.", "Foto wird gespeichert…", "Fertig! Check-in und Foto gespeichert. Viel Spaß beim Ausflug."]};
 const $=id=>document.getElementById(id),link=location.hash.slice(1),asked=new URLSearchParams(location.search).get("l");
 let lang=Object.hasOwn(T,asked||"")?asked:"es",w=T[lang];
 const button=$("confirm"),tell=s=>{$("message").textContent=s};
 function words(l){if(Object.hasOwn(T,l||""))lang=l;w=T[lang];document.documentElement.lang=lang;document.title=w[0]+" | Beditours";$("title").textContent=w[0];button.textContent=w[3];$("note").textContent=w[4]+" "+w[11]}
 async function api(extra){
  const r=await fetch(endpoint,{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({link,...extra}),cache:"no-store",signal:AbortSignal.timeout(15000)});
  if(r.status===404||r.status===400)return null;
  const d=await r.json();if(!r.ok||!d.ok)throw Error();return d;
 }
 function show(d){
  if(!d){tell(w[9]);button.hidden=$("note").hidden=true;return}
  if(!asked)words(d.lang);
  $("trip").hidden=false;$("tour").textContent=d.tour;$("detail").textContent=[d.customer,(lang==="en"?new Date(d.date+"T12:00").toLocaleDateString("en-US",{year:"numeric",month:"short",day:"numeric"}):d.date.split("-").reverse().join("/")),d.reference].join(" · ");
  $("help").href="https://wa.me/18299772410?text="+encodeURIComponent("Beditours · "+d.reference);
  button.hidden=$("note").hidden=!d.open;
  // El check-in ya vale por sí solo; la foto es el segundo paso.
  const f=F[lang],pide=d.camera&&!d.selfie;$("shoot").hidden=!pide;if(pide){$("shoot").textContent=f[0];$("note").textContent=f[1];$("note").hidden=false}
  tell(d.confirmed&&d.selfie?f[3]:d.confirmed?w[6].replace("{h}",()=>new Date(d.confirmed).toLocaleTimeString(lang,{timeZone:"America/Santo_Domingo",hour:"numeric",minute:"2-digit"})):d.open?w[2]:d.early?w[7]:w[8]);
 }
 // La ubicación es opcional: sin permiso o sin señal se confirma igual.
 const place=()=>new Promise(done=>{
  if(!navigator.geolocation)return done({});
  const timer=setTimeout(()=>done({}),20000),end=v=>{clearTimeout(timer);done(v)};
  navigator.geolocation.getCurrentPosition(p=>end({lat:p.coords.latitude,lng:p.coords.longitude,accuracy:p.coords.accuracy}),()=>end({}),{enableHighAccuracy:true,timeout:12000,maximumAge:60000});
 });
 button.onclick=async()=>{
  if(button.disabled)return;button.disabled=true;tell(w[11]);
  try{const where=await place();tell(w[5]);show(await api({action:"confirm",lang,statement:w[3],...where}))}
  catch{tell(w[10])}finally{button.disabled=false}
 };
 async function shrink(file){
  const url=URL.createObjectURL(file);
  try{const img=new Image();img.src=url;await img.decode();
   for(const [side,q] of [[1600,.82],[1200,.7]]){const k=Math.min(1,side/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);c.getContext("2d").drawImage(img,0,0,c.width,c.height);
    const b=await new Promise(done=>c.toBlob(done,"image/jpeg",q));if(b&&b.size<3500000)return b}
   throw Error()}finally{URL.revokeObjectURL(url)}
 }
 $("shoot").onclick=()=>$("camera").click();
 $("camera").onchange=async()=>{
  const file=$("camera").files[0];$("camera").value="";if(!file||$("shoot").disabled)return;
  $("shoot").disabled=true;tell(F[lang][2]);
  try{const b=await shrink(file),r=await fetch(endpoint,{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"image/jpeg","x-link":link,"x-statement":encodeURIComponent(F[lang][1])},body:b,signal:AbortSignal.timeout(60000)});
   if(!r.ok&&r.status!==404)throw Error();show(await api({action:"read"}))}
  catch{tell(w[10])}finally{$("shoot").disabled=false}
 };
 words(lang);tell(w[1]);
 if(!/^[0-9a-f-]{36}$/i.test(link))tell(w[9]);
 else api({action:"read"}).then(show).catch(()=>{tell(w[10]);button.hidden=$("note").hidden=false});
})();
