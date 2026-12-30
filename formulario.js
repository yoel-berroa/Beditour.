(() => {
 'use strict';
 // Lugar de salida y cómo llega el cliente (recogida o por su cuenta al muelle).
 // Los controles visibles solo mueven #origin y los radios «transport», que son los que lee el cotizador.
 const origin = document.getElementById('origin');
 const cards = Array.from(document.querySelectorAll('input[name="bf-origin"]'));
 const hotel = document.getElementById('bt-pickup') || document.getElementById('customer-pickup');
 const fire = (el, type) => el.dispatchEvent(new Event(type, { bubbles: true }));
 if (origin && cards.length) {
  const notes = Array.from(document.querySelectorAll('[data-bf-zone]'));
  const paint = () => cards.forEach(c => { c.checked = c.value === origin.value; });
  const tell = zone => notes.forEach(n => { n.hidden = n.dataset.bfZone !== zone; });
  cards.forEach(card => card.addEventListener('change', () => {
   // Un hotel de otra zona ya no sirve: se borra para que no devuelva la salida anterior.
   const zone = hotel && window.beditoursHotelZone?.(hotel.value);
   if (zone && (zone === 'Bayahibe') !== (card.value === 'Bayahibe')) hotel.value = '';
   tell('');
   origin.value = card.value;
   fire(origin, 'change');
   if (hotel) fire(hotel, 'change');
   paint();
  }));
  // El hotel escrito manda: si es de la otra zona, el cotizador cambia la salida y aquí se avisa del total nuevo.
  if (hotel) for (const type of ['input', 'change']) hotel.addEventListener(type, () => {
   const before = cards.find(c => c.checked)?.value;
   if (before === origin.value) return;
   paint();
   tell(origin.value);
  });
  paint();
 }
 // Cómo llega: «recógeme» o «voy al muelle». Se pregunta junto al precio y otra vez donde va el hotel, y quien va
 // por su cuenta no ve el hotel ni la habitación: así no quedan las dos cosas en la misma reserva.
 const own = document.getElementById('bf-own');
 if (!own) return;
 // Lo que se envía como recogida cuando no hay hotel; el servidor lo reconoce.
 const PIER = 'Muelle (por su cuenta)';
 const w = ({"es": ["¿Cómo quieres llegar?", "Recógeme en mi hotel", "Voy por mi cuenta al muelle", "No te recogeremos en el hotel: llegas por tu cuenta al muelle. Te enviaremos por WhatsApp el punto de encuentro exacto y la hora exacta de encuentro.", "Te recogemos en: ", "Punto de encuentro: ", "Llegas por tu cuenta al muelle. No hay recogida en el hotel."], "en": ["How will you get there?", "Pick me up at my hotel", "I will get to the pier on my own", "We will not pick you up at your hotel: you get to the pier on your own. We will message you the exact spot and time.", "We pick you up at: ", "Meeting point: ", "You get to the pier on your own. There is no hotel pickup."], "fr": ["Comment souhaitez-vous venir ?", "Venez me chercher à mon hôtel", "Je rejoins le quai par mes propres moyens", "Nous ne viendrons pas vous chercher à l’hôtel : vous rejoignez le quai par vos propres moyens. Nous vous enverrons le point et l’heure exacts.", "Nous venons vous chercher à : ", "Point de rencontre : ", "Vous rejoignez le quai par vos propres moyens. Pas de prise en charge à l’hôtel."], "pt": ["Como você quer chegar?", "Busquem-me no meu hotel", "Vou ao cais por conta própria", "Não vamos buscar você no hotel: você chega ao cais por conta própria. Enviaremos o ponto e o horário exatos.", "Buscamos você em: ", "Ponto de encontro: ", "Você chega ao cais por conta própria. Não há busca no hotel."], "it": ["Come vuoi arrivare?", "Venite a prendermi in hotel", "Raggiungo il molo per conto mio", "Non passeremo a prenderti in hotel: raggiungi il molo per conto tuo. Ti scriveremo il punto e l’orario esatti.", "Passiamo a prenderti a: ", "Punto di incontro: ", "Raggiungi il molo per conto tuo. Non c’è prelievo in hotel."], "de": ["Wie möchten Sie anreisen?", "Holen Sie mich am Hotel ab", "Ich komme selbst zum Anleger", "Wir holen Sie nicht am Hotel ab: Sie kommen selbst zum Anleger. Den genauen Ort und die Uhrzeit schicken wir Ihnen.", "Wir holen Sie ab: ", "Treffpunkt: ", "Sie kommen selbst zum Anleger. Keine Abholung am Hotel."]})[document.documentElement.lang] || null;
 if (!w || !hotel) return;
 // El muelle tiene nombre: Catalina sale de La Romana y Saona de Bayahíbe.
 const dock = /catalina/.test(location.pathname) ? 'La Romana' : 'Bayahíbe';
 for (const i of [3, 6]) w[i] = w[i].replace(/al muelle|the pier|le quai|ao cais|(il|al) molo|zum Anleger/, m => ({ 'al muelle': 'al muelle de ' + dock, 'the pier': 'the ' + dock + ' pier', 'le quai': 'le quai de ' + dock, 'ao cais': 'ao cais de ' + dock, 'il molo': 'il molo di ' + dock, 'al molo': 'al molo di ' + dock, 'zum Anleger': 'zum Anleger in ' + dock })[m]);
 const radios = [];
 // Se hospeda en otro lugar: reserva sin pagar y coordinamos la recogida. Solo saliendo desde Punta Cana.
 const away = ({"es":["Estoy en otro lugar: coordinar mi recogida","Escribe arriba dónde te hospedas. Te damos por WhatsApp el precio del traslado, si lo hay, y la hora. No pagas nada hasta entonces."],"en":["I am staying elsewhere: arrange my pickup","Write above where you are staying. We will send you the transfer price, if any, and the time on WhatsApp. You pay nothing until then."],"fr":["Je loge ailleurs : organiser ma prise en charge","Indiquez ci-dessus où vous logez. Nous vous enverrons par WhatsApp le prix du transfert, s’il y en a un, et l’heure. Vous ne payez rien avant."],"pt":["Estou em outro lugar: combinar meu transporte","Escreva acima onde você está hospedado. Enviaremos pelo WhatsApp o preço do traslado, se houver, e o horário. Você não paga nada até lá."],"it":["Alloggio altrove: organizzare il mio trasferimento","Scrivi sopra dove alloggi. Ti invieremo su WhatsApp il prezzo del trasferimento, se previsto, e l’orario. Fino ad allora non paghi nulla."],"de":["Ich wohne woanders: Abholung vereinbaren","Geben Sie oben an, wo Sie wohnen. Preis für den Transfer, falls einer anfällt, und Uhrzeit schicken wir per WhatsApp. Bis dahin zahlen Sie nichts."]})[document.documentElement.lang];
 let elsewhere = false;
 const from = document.getElementById('origin');
 // Si en el inicio eligió una zona, ya sabemos dónde está: solo se ofrece a quien eligió «otro lugar» o no eligió.
 let zone=null;try{zone=localStorage.getItem('d-lugar')||sessionStorage.getItem('d-lugar')}catch{}
 const known = !!zone && zone !== 'otro';
 window.btAway = () => !own.checked && (elsewhere && (!from || from.value === 'Punta Cana') || !!window.beditoursFree?.());
 const question = (name, title) => {
  const box = document.createElement('fieldset');
  box.className = 'bf-how';
  if (title) { const l = document.createElement('legend'); l.textContent = w[0]; box.append(l); } else box.setAttribute('aria-label', w[0]);
  for (const value of away ? ['pickup', 'own', 'away'] : ['pickup', 'own']) {
   const label = document.createElement('label'), r = document.createElement('input'), t = document.createElement('span');
   r.type = 'radio'; r.name = name; r.value = value; t.textContent = value === 'away' ? away[0] : w[value === 'own' ? 2 : 1];
   r.addEventListener('change', () => { if (!r.checked) return; elsewhere = value === 'away'; own.checked = value === 'own'; own.dispatchEvent(new Event('change', { bubbles: true })); });
   label.append(r, t); box.append(label); radios.push(r);
  }
  return box;
 };
 const old = own.closest('label');
 old.hidden = true;
 old.after(question('bf-how-top', true));
 const hotelLabel = hotel.closest('label'), card = hotel.closest('.bf-card');
 const room = document.getElementById('customer-room') || document.getElementById('bt-room'), roomLabel = room?.closest('label');
 hotelLabel.before(question('bf-how', false));
 const step = card?.querySelector('.bf-step');
 if (step?.lastChild) step.lastChild.textContent = ' ' + w[0];
 const note = document.createElement('p');
 note.className = 'bf-note bf-pier'; note.setAttribute('role', 'status'); note.textContent = w[3];
 hotelLabel.before(note);
 const later = document.createElement('p');
 later.className = 'bf-note'; later.textContent = away?.[1] || ''; later.hidden = true;
 hotelLabel.after(later);
 const summary = document.createElement('p');
 summary.className = 'bf-resumen'; summary.setAttribute('role', 'status');
 const send = document.getElementById('booking-submit') || document.getElementById('bt-submit');
 send?.before(summary);
 const toArrange = ({ es: 'Recogida por coordinar: ', en: 'Pickup to be arranged: ', fr: 'Prise en charge à organiser : ', pt: 'Busca a combinar: ', it: 'Prelievo da organizzare: ', de: 'Abholung noch zu vereinbaren: ' })[document.documentElement.lang];
 const tellPlan = () => {
  const meet = window.btMeeting?.(document.documentElement.lang), place = hotel.value.trim();
  summary.textContent = own.checked ? w[6] : window.btAway() && place ? toArrange + place : meet ? w[5] + (meet.startsWith('Por su cuenta') ? ({ es: 'se confirma por WhatsApp', en: 'we will confirm it on WhatsApp', fr: 'confirmé par WhatsApp', pt: 'confirmado pelo WhatsApp', it: 'confermato su WhatsApp', de: 'wird per WhatsApp bestätigt' })[document.documentElement.lang] : meet.split(' · ')[0]) : place && place !== PIER ? w[4] + place : '';
  summary.hidden = !summary.textContent;
 };
 let typed = '';
 const sync = () => {
  const alone = own.checked;
  radios.forEach(r => { r.checked = r.value === (alone ? 'own' : elsewhere ? 'away' : 'pickup'); });
  const offered = (!known || window.btSinRecogida) && (!from || from.value === 'Punta Cana');
  radios.forEach(r => { if (r.value === 'away') r.parentNode.hidden = !offered; if (!offered && r.value === 'pickup' && elsewhere && !alone) r.checked = true; });
  later.hidden = alone || !elsewhere || !offered;
  document.querySelector('input[name="transport"][value="' + (alone ? 'own' : 'pickup') + '"]').checked = true;
  if (alone) { if (hotel.value !== PIER) typed = hotel.value; hotel.value = PIER; }
  else if (hotel.value === PIER) hotel.value = typed;
  hotel.required = !alone;
  hotelLabel.hidden = alone;
  note.hidden = !alone;
  if (roomLabel) { roomLabel.hidden = alone; if (alone) room.value = ''; }
  if (alone) card?.querySelectorAll('[data-bf-zone]').forEach(n => { n.hidden = true; });
  fire(document.querySelector('input[name="transport"]:checked'), 'change');
  fire(hotel, 'change');
  tellPlan();
  if (cash) cash.textContent = alone ? paying : usual;
 };
 const cash = document.querySelector('input[name="payment_method"][value="cash"]')?.closest('label')?.querySelector('small'), usual = cash?.textContent;
 const paying = ({"es": "Paga el día de la excursión, en el punto de encuentro.", "en": "Pay on the day of the excursion, at the meeting point.", "fr": "Payez le jour de l’excursion, au point de rendez-vous.", "pt": "Pague no dia do passeio, no ponto de encontro.", "it": "Paga il giorno dell’escursione, al punto di incontro.", "de": "Zahlen Sie am Tag des Ausflugs am Treffpunkt."})[document.documentElement.lang];
 try { if (sessionStorage.getItem('d-propio')) own.checked = true; } catch {}
 own.addEventListener('change', sync);
 from?.addEventListener('change', sync);
 document.addEventListener('bt-zona', sync);
 for (const type of ['input', 'change']) hotel.addEventListener(type, tellPlan);
 // Al volver atrás el navegador puede recordar la casilla o el texto.
 addEventListener('pageshow', sync);
 setTimeout(sync);
})();
