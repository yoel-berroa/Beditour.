(() => {
 'use strict';
 // Cap Cana: sin recogida en el hotel. El aviso solo sale cuando el hotel escrito es de esa zona y el cliente
 // no va por su cuenta al muelle. window.btMeeting da el lugar que se guarda como recogida (máx. 120 caracteres).
 const input = document.getElementById('bt-pickup') || document.getElementById('customer-pickup');
 if (!input) return;
 const link = 'https://maps.app.goo.gl/yWowsPHGBg8uKm9B6';
 // [lugar, aviso, enlace]
 const words = {
  es: ['Estación de combustible United Petroleum', 'En los hoteles de Cap Cana no hay recogida. Tienes que llegar por tu cuenta al punto de encuentro: la estación de combustible United Petroleum. Más adelante te daremos la hora exacta de encuentro.', 'Ver el punto de encuentro en Google Maps'],
  en: ['United Petroleum gas station', 'There is no pickup at Cap Cana hotels. You need to get to the meeting point on your own: the United Petroleum gas station. We will give you the exact meeting time later.', 'View the meeting point on Google Maps'],
  fr: ['Station-service United Petroleum', 'Il n’y a pas de prise en charge dans les hôtels de Cap Cana. Vous devez rejoindre par vos propres moyens le point de rencontre : la station-service United Petroleum. Nous vous donnerons plus tard l’heure exacte du rendez-vous.', 'Voir le point de rencontre sur Google Maps'],
  pt: ['Posto de combustível United Petroleum', 'Não buscamos nos hotéis de Cap Cana. Você precisa ir por conta própria até o ponto de encontro: o posto de combustível United Petroleum. Mais adiante informaremos o horário exato do encontro.', 'Ver o ponto de encontro no Google Maps'],
  it: ['Stazione di servizio United Petroleum', 'Negli hotel di Cap Cana non è previsto il prelievo. Devi raggiungere per conto tuo il punto di incontro: la stazione di servizio United Petroleum. Più avanti ti daremo l’orario esatto dell’incontro.', 'Vedi il punto di incontro su Google Maps'],
  de: ['Tankstelle United Petroleum', 'An den Hotels in Cap Cana gibt es keine Abholung. Sie müssen selbst zum Treffpunkt kommen: zur Tankstelle United Petroleum. Die genaue Treffzeit teilen wir Ihnen später mit.', 'Treffpunkt in Google Maps ansehen']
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
 box.style.cssText = 'grid-column:1/-1;background:#fff6e0;border:1px solid #ecd18b;border-radius:14px;padding:12px 14px;font-size:15px;font-weight:400;line-height:1.5;color:#143b40';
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
 const refresh = () => { cap.hidden = !applies(); taxi.hidden = !byTaxi(); };
 for (const type of ['input', 'change']) input.addEventListener(type, refresh);
 document.querySelectorAll('input[name="transport"],#origin').forEach(r => r.addEventListener('change', refresh));
 refresh();
})();
