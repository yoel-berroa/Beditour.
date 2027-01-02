(() => {
 'use strict';
 // Cap Cana: sin recogida en el hotel. El aviso solo sale cuando el hotel escrito es de esa zona y el cliente
 // no va por su cuenta al muelle. window.btMeeting da el lugar que se guarda como recogida (máx. 120 caracteres).
 const input = document.getElementById('bt-pickup') || document.getElementById('customer-pickup');
 if (!input) return;
 const link = 'https://maps.app.goo.gl/yWowsPHGBg8uKm9B6';
 // [lugar, aviso, enlace]
 const words = {
  es: ['Estación de combustible United Petroleum', 'En los hoteles de Cap Cana no hay recogida. Te reúnes con nosotros en el punto de encuentro, la estación de combustible United Petroleum, y desde allí seguimos juntos. Más adelante te daremos la hora exacta de encuentro.', 'Ver el punto de encuentro en Google Maps'],
  en: ['United Petroleum gas station', 'There is no pickup at Cap Cana hotels. You meet us at the meeting point, the United Petroleum gas station, and we continue together from there. We will give you the exact meeting time later.', 'View the meeting point on Google Maps'],
  fr: ['Station-service United Petroleum', 'Il n’y a pas de prise en charge dans les hôtels de Cap Cana. Vous nous retrouvez au point de rencontre, la station-service United Petroleum, et nous continuons ensemble. Nous vous donnerons plus tard l’heure exacte du rendez-vous.', 'Voir le point de rencontre sur Google Maps'],
  pt: ['Posto de combustível United Petroleum', 'Não buscamos nos hotéis de Cap Cana. Você se encontra conosco no ponto de encontro, o posto de combustível United Petroleum, e de lá seguimos juntos. Mais adiante informaremos o horário exato do encontro.', 'Ver o ponto de encontro no Google Maps'],
  it: ['Stazione di servizio United Petroleum', 'Negli hotel di Cap Cana non è previsto il prelievo. Ci raggiungi al punto di incontro, la stazione di servizio United Petroleum, e da lì proseguiamo insieme. Più avanti ti daremo l’orario esatto dell’incontro.', 'Vedi il punto di incontro su Google Maps'],
  de: ['Tankstelle United Petroleum', 'An den Hotels in Cap Cana gibt es keine Abholung. Sie treffen uns am Treffpunkt, der Tankstelle United Petroleum, und von dort fahren wir gemeinsam weiter. Die genaue Treffzeit teilen wir Ihnen später mit.', 'Treffpunkt in Google Maps ansehen']
 };
 const own = () => document.querySelector('input[name="transport"]:checked')?.value === 'own';
 const applies = () => !own() && (/cap\s*cana/i.test(input.value) || window.beditoursHotelZone?.(input.value) === 'Cap Cana');
 window.btMeeting = lang => applies() ? (words[lang] || words.es)[0] + ' · ' + link : '';

 // Con hotel en Bayahibe se añade un taxi: en Catalina y Santo Domingo deja en este punto de encuentro; en Saona y Saona VIP, en el muelle.
 // Mismo criterio que el cobro del taxi en la página: zona del hotel (o la salida elegida, si no está en la lista) y sin ir por su cuenta.
 const taxiStop = 'https://maps.app.goo.gl/n15cuyjeB4AtaDiGA';
 const taxiWords = {"es": ["No hacemos recogida directa en los hoteles de Bayahibe. Por eso se agrega un servicio de taxi de ida y vuelta, ya incluido en el total. Te recoge en tu hotel y te lleva al punto de encuentro, el cruce de Benerito, donde te reúnes con nosotros.", "No hacemos recogida directa en los hoteles de Bayahibe. Por eso se agrega un servicio de taxi de ida y vuelta, ya incluido en el total. Te recoge en tu hotel y te lleva al muelle."], "en": ["We do not pick up directly at Bayahibe hotels, so a round-trip taxi service is added, already included in the total. It picks you up at your hotel and takes you to the meeting point, the Benerito junction (Cruce de Benerito), where you join us.", "We do not pick up directly at Bayahibe hotels, so a round-trip taxi service is added, already included in the total. It picks you up at your hotel and takes you to the dock."], "fr": ["Nous n’assurons pas de prise en charge directe dans les hôtels de Bayahibe. Un service de taxi aller-retour est donc ajouté, déjà compris dans le total. Il vient vous chercher à votre hôtel et vous conduit au point de rencontre, le carrefour de Benerito (Cruce de Benerito), où vous nous rejoignez.", "Nous n’assurons pas de prise en charge directe dans les hôtels de Bayahibe. Un service de taxi aller-retour est donc ajouté, déjà compris dans le total. Il vient vous chercher à votre hôtel et vous conduit au quai."], "pt": ["Não buscamos diretamente nos hotéis de Bayahibe. Por isso se acrescenta um serviço de táxi de ida e volta, já incluído no total. Ele busca você no hotel e leva ao ponto de encontro, o cruzamento de Benerito (Cruce de Benerito), onde você se reúne conosco.", "Não buscamos diretamente nos hotéis de Bayahibe. Por isso se acrescenta um serviço de táxi de ida e volta, já incluído no total. Ele busca você no hotel e leva ao cais."], "it": ["Non effettuiamo il prelievo diretto negli hotel di Bayahibe. Per questo si aggiunge un servizio di taxi andata e ritorno, già incluso nel totale. Ti viene a prendere in hotel e ti porta al punto di incontro, l’incrocio di Benerito (Cruce de Benerito), dove ti unisci a noi.", "Non effettuiamo il prelievo diretto negli hotel di Bayahibe. Per questo si aggiunge un servizio di taxi andata e ritorno, già incluso nel totale. Ti viene a prendere in hotel e ti porta al molo."], "de": ["Wir holen nicht direkt an den Hotels in Bayahibe ab. Deshalb kommt ein Taxi für die Hin- und Rückfahrt hinzu, das bereits im Gesamtpreis enthalten ist. Es holt Sie am Hotel ab und bringt Sie zum Treffpunkt, der Kreuzung von Benerito (Cruce de Benerito), wo Sie uns treffen.", "Wir holen nicht direkt an den Hotels in Bayahibe ab. Deshalb kommt ein Taxi für die Hin- und Rückfahrt hinzu, das bereits im Gesamtpreis enthalten ist. Es holt Sie am Hotel ab und bringt Sie zum Anleger."]}; // [con punto de encuentro, al muelle]
 // Samaná: transporte de ida y vuelta desde el hotel de Bayahibe.
 const rideWords = {"es": "Desde los hoteles de Bayahibe se agrega un transporte de ida y vuelta, ya incluido en el total. Te recoge en tu hotel y al final te lleva de regreso.", "en": "From Bayahibe hotels, a round-trip transfer is added, already included in the total. It picks you up at your hotel and takes you back at the end.", "fr": "Depuis les hôtels de Bayahibe, un transport aller-retour est ajouté, déjà inclus dans le total. Il vous prend à votre hôtel et vous y ramène à la fin.", "pt": "Dos hotéis de Bayahibe, é adicionado um transporte de ida e volta, já incluído no total. Ele busca você no hotel e leva de volta no final.", "it": "Dagli hotel di Bayahibe si aggiunge un trasporto di andata e ritorno, già incluso nel totale. Ti viene a prendere in hotel e alla fine ti riporta indietro.", "de": "Ab den Hotels in Bayahibe kommt ein Hin- und Rücktransfer hinzu, der bereits im Gesamtbetrag enthalten ist. Er holt Sie am Hotel ab und bringt Sie am Ende zurück."};
 const tour = location.pathname.split('/').pop().replace('.html', '').replace(/-desde-(bayahibe|santo-domingo)$/, ''), meets = /^(isla-catalina|santo-domingo)$/.test(tour);
 const ride = tour === 'samana', taxiText = ride ? rideWords[document.documentElement.lang] || rideWords.es : (taxiWords[document.documentElement.lang] || taxiWords.es)[meets ? 0 : 1];
 const byTaxi = () => (meets || ride || /^(isla-saona|saona-vip(-4-playas)?)$/.test(tour)) && !own() && (window.beditoursHotelZone?.(input.value) || document.getElementById('origin')?.value) === 'Bayahibe';
 window.btTaxi = () => byTaxi() ? { note: ride ? '\nTransporte: ida y vuelta desde el hotel de Bayahibe' : meets ? '\nTaxi: del hotel al cruce de Benerito ' + taxiStop : '\nTaxi: del hotel al muelle', text: taxiText + (meets ? ' ' + taxiStop : '') } : null;

 const text = words[document.documentElement.lang] || words.es;
 const notice = (id, message, href) => {
 const box = document.createElement('div');
 box.id = id;
 box.setAttribute('role', 'status');
 box.style.cssText = 'grid-column:1/-1;background:#fff3e3;border:1px solid #f0cf9f;border-radius:14px;padding:12px 14px;font-size:15px;font-weight:400;line-height:1.5;color:#0d2b2f';
 box.hidden = true;
 const a = document.createElement('a');
 a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = text[2];
 a.style.cssText = 'color:#075c57;font-weight:650';
 box.append(message + ' ');
 if (href) box.append(a);
 input.closest('label').after(box);
 return box;
 };
 const cap = notice('cap-cana-aviso', text[1], link), taxi = notice('taxi-aviso', taxiText, meets ? taxiStop : '');
 // Hotel de otra salida: no se puede enviar hasta elegir uno de esta o pasar a la página que le toca, con los datos ya puestos.
 // [aviso, recomendación, botón]; {a} es la salida de esta página y {b} la del hotel.
 const zoneWords = {
  es: ['Elegiste la salida desde {a}. Elige un hotel de {a}.', 'Para tu hotel te recomendamos la salida desde {b}.', 'Ir a la salida desde {b}'],
  en: ['You chose the departure from {a}. Please choose a hotel in {a}.', 'For your hotel, we recommend the departure from {b}.', 'Go to the departure from {b}'],
  fr: ['Vous avez choisi le départ de {a}. Choisissez un hôtel de {a}.', 'Pour votre hôtel, nous vous recommandons le départ de {b}.', 'Voir le départ de {b}'],
  pt: ['Você escolheu a saída de {a}. Escolha um hotel de {a}.', 'Para o seu hotel, recomendamos a saída de {b}.', 'Ir para a saída de {b}'],
  it: ['Hai scelto la partenza da {a}. Scegli un hotel di {a}.', 'Per il tuo hotel ti consigliamo la partenza da {b}.', 'Vai alla partenza da {b}'],
  de: ['Sie haben die Abfahrt ab {a} gewählt. Bitte wählen Sie ein Hotel in {a}.', 'Für Ihr Hotel empfehlen wir die Abfahrt ab {b}.', 'Zur Abfahrt ab {b}']
 }[document.documentElement.lang] || null;
 // City tour: quien está en Santo Domingo no necesita traslado; se une al grupo en Los Tres Ojos. [aviso, botón]
 const cityWords = {
  es: ['Esta excursión se hace en Santo Domingo. Si te hospedas allí, te unes al grupo por tu cuenta en el Parque Nacional Los Tres Ojos, a las 10:20 a. m.', 'Voy por mi cuenta a Los Tres Ojos'],
  en: ['This tour takes place in Santo Domingo. If you are staying there, you join the group on your own at Los Tres Ojos National Park at 10:20 a.m.', 'I will go to Los Tres Ojos on my own'],
  fr: ['Cette excursion se déroule à Saint-Domingue. Si vous y logez, vous rejoignez le groupe par vos propres moyens au parc national Los Tres Ojos à 10 h 20.', 'Je vais à Los Tres Ojos par mes propres moyens'],
  pt: ['Este passeio acontece em Santo Domingo. Se você está hospedado lá, encontra o grupo por conta própria no Parque Nacional Los Tres Ojos, às 10:20.', 'Vou a Los Tres Ojos por conta própria'],
  it: ['Questa escursione si svolge a Santo Domingo. Se alloggi lì, ti unisci al gruppo per conto tuo al Parco Nazionale Los Tres Ojos alle 10:20.', 'Vado a Los Tres Ojos per conto mio'],
  de: ['Dieser Ausflug findet in Santo Domingo statt. Wenn Sie dort wohnen, treffen Sie die Gruppe selbst um 10:20 Uhr am Nationalpark Los Tres Ojos.', 'Ich komme selbst nach Los Tres Ojos']
 }[document.documentElement.lang] || null;
 const inCity = to => tour === 'santo-domingo' && to === 'Santo Domingo' && !!cityWords;
 const KEY = 'bt-cambio-salida', form = input.form;
 const zoneBox = notice('zona-aviso', '', ''), zoneText = document.createElement('span'), zoneGo = document.createElement('a');
 zoneGo.style.cssText = 'display:block;width:fit-content;margin-top:10px;padding:12px 18px;border-radius:12px;background:#075c57;color:#fff;font-weight:650;text-decoration:none';
 const cityGo = document.createElement('button');
 cityGo.type = 'button'; cityGo.textContent = cityWords?.[1] || '';
 cityGo.style.cssText = 'margin-top:10px;padding:12px 18px;min-height:44px;border:0;border-radius:12px;background:#075c57;color:#fff;font:inherit;font-weight:650;cursor:pointer';
 cityGo.addEventListener('click', () => { document.querySelector('input[name="transport"][value="own"]')?.click(); dispatchEvent(new Event('bt-ciudad')); });
 zoneBox.replaceChildren(zoneText, zoneGo, cityGo);
 const named = x => x.replace('Bayahibe', 'Bayahíbe');
 const target = to => Array.from(document.querySelectorAll('.bf-salidas a')).find(a => {
  const m = a.pathname.match(/-desde-(bayahibe|santo-domingo)$/);
  return (m ? m[1] === 'bayahibe' ? 'Bayahibe' : 'Santo Domingo' : 'Punta Cana') === to;
 });
 const zoneCheck = () => {
  const to = zoneWords && window.beditoursElsewhere?.(input.value) || '';
  const link = to && target(to);
  const city = inCity(to);
  zoneBox.hidden = !to || !city && !link && !!window.beditoursFree?.();
  cityGo.hidden = !city; zoneGo.style.display = 'none';
  if (zoneBox.hidden) return;
  if (city) { zoneText.textContent = cityWords[0]; return; }
  const put = t => t.replaceAll('{a}', named(window.beditoursPage)).replaceAll('{b}', named(to));
  zoneText.textContent = put(zoneWords[0]) + (link ? ' ' + put(zoneWords[1]) : '');
  zoneGo.hidden = !link; zoneGo.style.display = link ? 'block' : 'none';
  if (link) { zoneGo.href = link.href.split('#')[0] + '#reservar'; zoneGo.textContent = put(zoneWords[2]); }
  // Este aviso ya explica el cambio: no se repite el de «actualizamos la salida».
  document.querySelectorAll('[data-bf-zone]').forEach(n => { n.hidden = true; });
 };
 // Con otra salida a la que ir, el hotel de otra zona no deja enviar. Una dirección por coordinar sí: la salida solo se recomienda.
 window.btZoneBlock = () => {
  if (inCity(window.beditoursElsewhere?.(input.value))) return cityWords[0];
  const to = zoneWords && !window.beditoursFree?.() && window.beditoursElsewhere?.(input.value) || '';
  return to && target(to) ? (zoneWords[0] + ' ' + zoneWords[1]).replaceAll('{a}', named(window.beditoursPage)).replaceAll('{b}', named(to)) : '';
 };
 // Los datos pasan a la otra página solo en esta pestaña y se borran al leerlos.
 const fields = () => Array.from(form.elements).filter(e => (e.id || e.name) && e.name !== 'website' && !/^(button|submit)$/.test(e.type));
 zoneGo.addEventListener('click', () => {
  const data = { at: Date.now(), to: zoneGo.pathname, own: own(), fuera: !!window.beditoursOutside?.(), sam: document.querySelector('input[name="sam-version"]:checked')?.value || '', counts: {}, values: {}, pay: '' };
  for (const id of ['adult', 'child', 'baby']) data.counts[id] = Number(document.getElementById(id)?.textContent) || 0;
  for (const e of fields()) {
   if (e.type === 'radio') { if (e.checked && e.name === 'payment_method') data.pay = e.value; }
   else data.values[e.id || e.name] = e.type === 'tel' ? window.beditoursPhone?.() || e.value : e.value;
  }
  try { sessionStorage.setItem(KEY, JSON.stringify(data)); } catch {}
 });
 const fire = (el, ...types) => types.forEach(t => el.dispatchEvent(new Event(t, { bubbles: true })));
 function restore() {
  let data = null;
  try { data = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); } catch {}
  if (!data || data.to !== location.pathname.replace(/\.html$/, '') || Date.now() - data.at > 300000) return;
  if (data.fuera) window.beditoursOutside?.(true);
  const mine = document.getElementById('bf-own');
  if (data.own && mine) { mine.checked = true; fire(mine, 'change'); }
  const sam = data.sam && document.querySelector('input[name="sam-version"][value="' + data.sam + '"]');
  if (sam) { sam.checked = true; fire(sam, 'change'); }
  for (const id in data.counts) {
   const now = () => Number(document.getElementById(id)?.textContent) || 0;
   for (let i = 0; i < 200 && now() !== data.counts[id]; i++) document.querySelector('.qty-btn[data-group="' + id + '"][data-delta="' + (now() < data.counts[id] ? 1 : -1) + '"]')?.click();
  }
  for (const e of fields()) {
   const v = data.values[e.id || e.name];
   if (e.type === 'radio' || !v) continue;
   e.value = v; fire(e, 'input', 'change');
  }
  // Tarjeta y PayPal se activan cuando carga el pago: se espera un poco, salvo que el cliente ya haya elegido.
  let tries = 0;
  const pay = () => {
   const r = data.pay && form.querySelector('input[name="payment_method"][value="' + data.pay + '"]');
   if (!r || form.querySelector('input[name="payment_method"]:checked')) return;
   if (r.disabled) { if (tries++ < 20) setTimeout(pay, 500); return; }
   r.checked = true; fire(r, 'change');
  };
  pay();
  (document.getElementById('bt-start') || document.getElementById('reserve'))?.click();
 }
 const refresh = () => { cap.hidden = !applies(); taxi.hidden = !byTaxi() || !!window.beditoursFree?.(); zoneCheck(); if (window.btZoneBlock?.()) taxi.hidden = true; };
 window.addEventListener('bt-hoteles', refresh);
 if (document.readyState === 'complete') restore(); else window.addEventListener('load', restore);
 for (const type of ['input', 'change']) input.addEventListener(type, refresh);
 document.querySelectorAll('input[name="transport"],#origin').forEach(r => r.addEventListener('change', refresh));
 refresh();
})();
