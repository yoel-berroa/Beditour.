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

 // Catalina y Santo Domingo con hotel en Bayahibe: el taxi recoge en el hotel y deja en este punto de encuentro.
 // Mismo criterio que el cobro del taxi en la página: zona del hotel y sin ir por su cuenta.
 const taxiStop = 'https://maps.app.goo.gl/n15cuyjeB4AtaDiGA';
 const taxiWords = {"es": "Un taxi te recoge en tu hotel y te lleva al punto de encuentro, donde te reúnes con nosotros. Es ida y vuelta.", "en": "A taxi picks you up at your hotel and takes you to the meeting point, where you join us. It is a round trip.", "fr": "Un taxi vient vous chercher à votre hôtel et vous conduit au point de rencontre, où vous nous rejoignez. L’aller-retour est compris.", "pt": "Um táxi busca você no hotel e leva ao ponto de encontro, onde você se reúne conosco. É ida e volta.", "it": "Un taxi ti viene a prendere in hotel e ti porta al punto di incontro, dove ti unisci a noi. È andata e ritorno.", "de": "Ein Taxi holt Sie am Hotel ab und bringt Sie zum Treffpunkt, wo Sie uns treffen. Hin- und Rückfahrt sind enthalten."};
 const byTaxi = () => /^(isla-catalina|santo-domingo)$/.test(document.querySelector('[data-salidas]')?.dataset.salidas || '') && !own() && window.beditoursHotelZone?.(input.value) === 'Bayahibe';
 window.btTaxi = () => byTaxi() ? { note: '\nTaxi: del hotel al punto de encuentro ' + taxiStop, text: (taxiWords[document.documentElement.lang] || taxiWords.es) + ' ' + taxiStop } : null;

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
 box.append(message + ' ', a);
 input.closest('label').after(box);
 return box;
 };
 const cap = notice('cap-cana-aviso', text[1], link), taxi = notice('taxi-aviso', taxiWords[document.documentElement.lang] || taxiWords.es, taxiStop);
 const refresh = () => { cap.hidden = !applies(); taxi.hidden = !byTaxi(); };
 for (const type of ['input', 'change']) input.addEventListener(type, refresh);
 document.querySelectorAll('input[name="transport"]').forEach(r => r.addEventListener('change', refresh));
 refresh();
})();
