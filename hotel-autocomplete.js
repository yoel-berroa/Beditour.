(() => {
 'use strict';
 // Sugerencias de hotel para el formulario de reserva general.
 // Reutiliza la lista de hoteles (sin horas de recogida; esas las fija el operador al contactar).
 // El cliente elige su hotel de la lista. La última opción, «no está en la lista o es una dirección», deja escribir
 // cualquier sitio y la recogida queda por coordinar. Si la lista no carga, los campos siguen como texto normal.
 const byId = id => document.getElementById(id);
 const fields = [];
 for (const id of ['bt-pickup', 'customer-pickup']) {
  const el = byId(id);
  if (el) fields.push(el);
 }
 // Lanchas/barcos usan #hotel como recogida (reservar.js). Delfines ya tiene su propio autocompletado,
 // reconocible por #df-state: en esa página no tocamos nada.
 const boat = byId('hotel');
 if (boat && !byId('df-state') && !fields.includes(boat)) fields.push(boat);
 if (!fields.length) return;

 const clean = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/\bhotel\b/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

 const style = document.createElement('style');
 style.textContent =
  '.bt-hotel-wrap{position:relative}' +
  '.bt-hotel-suggest{position:absolute;left:0;right:0;top:100%;z-index:40;margin-top:4px;background:#fff;' +
  'border:1px solid #c6dcd6;border-radius:12px;box-shadow:0 10px 30px #0b3b3b1f;max-height:280px;overflow:auto;padding:4px}' +
  '.bt-hotel-suggest[hidden]{display:none}' +
  '.bt-hotel-opt{display:flex;justify-content:space-between;align-items:baseline;gap:12px;width:100%;text-align:left;' +
  'border:0;background:none;border-radius:8px;padding:10px 12px;cursor:pointer;color:#143b40;font:inherit}' +
  '.bt-hotel-opt:hover,.bt-hotel-opt[aria-selected="true"]{background:#edf5f2}' +
  '.bt-hotel-opt small{color:#52706b;font-size:12px;white-space:nowrap}' +
  '.bt-hotel-no{position:sticky;bottom:-4px;background:#fff;border-top:1px solid #c6dcd6;border-radius:0 0 8px 8px;color:#075c57;font-weight:650}' +
  '.bt-hotel-help{grid-column:1/-1;background:#e7f4ee;border-radius:12px;padding:12px 14px;margin:8px 0 0;font-size:15px;font-weight:400;line-height:1.5;color:#143b40}' +
  '.bt-hotel-help[hidden]{display:none}' +
  '.bt-hotel-help button{display:block;min-height:44px;margin-top:6px;padding:0;border:0;background:none;color:#075c57;font:inherit;font-weight:650;text-align:left;text-decoration:underline;cursor:pointer}';
 document.head.appendChild(style);

 // [opción, ayuda del campo, ayuda al escribir una dirección, recogida por coordinar sin pagar, recogida por WhatsApp, volver, error]
 const W = {
  es: ['Mi hotel no está en la lista o es una dirección', 'Busca tu hotel', 'Nombre del sitio o dirección completa', 'Escribe arriba el nombre del sitio o la dirección completa. La recogida queda por coordinar: te damos por WhatsApp el precio del traslado, si lo hay, y la hora. No pagas nada hasta entonces.', 'Escribe arriba el nombre del sitio o la dirección completa. Coordinamos la recogida por WhatsApp y puede tener un extra.', 'Volver a la lista de hoteles', 'Elige tu hotel de la lista. Si no aparece, toca «Mi hotel no está en la lista o es una dirección».'],
  en: ['My hotel is not on the list or it is an address', 'Search for your hotel', 'Name of the place or full address', 'Write the name of the place or the full address above. Your pickup will be arranged: we send you the transfer price, if any, and the time on WhatsApp. You pay nothing until then.', 'Write the name of the place or the full address above. We arrange the pickup on WhatsApp and it may have an extra charge.', 'Back to the hotel list', 'Choose your hotel from the list. If it is not there, tap “My hotel is not on the list or it is an address”.'],
  fr: ['Mon hôtel n’est pas dans la liste ou c’est une adresse', 'Cherchez votre hôtel', 'Nom du lieu ou adresse complète', 'Écrivez ci-dessus le nom du lieu ou l’adresse complète. La prise en charge reste à organiser : nous vous envoyons par WhatsApp le prix du transfert, s’il y en a un, et l’heure. Vous ne payez rien avant.', 'Écrivez ci-dessus le nom du lieu ou l’adresse complète. Nous organisons la prise en charge par WhatsApp et elle peut entraîner un supplément.', 'Revenir à la liste des hôtels', 'Choisissez votre hôtel dans la liste. S’il n’y est pas, touchez « Mon hôtel n’est pas dans la liste ou c’est une adresse ».'],
  pt: ['Meu hotel não está na lista ou é um endereço', 'Busque seu hotel', 'Nome do lugar ou endereço completo', 'Escreva acima o nome do lugar ou o endereço completo. A busca fica a combinar: enviamos pelo WhatsApp o preço do traslado, se houver, e o horário. Você não paga nada até lá.', 'Escreva acima o nome do lugar ou o endereço completo. Combinamos a busca pelo WhatsApp e pode haver um valor extra.', 'Voltar à lista de hotéis', 'Escolha seu hotel na lista. Se ele não aparecer, toque em “Meu hotel não está na lista ou é um endereço”.'],
  it: ['Il mio hotel non è nella lista o è un indirizzo', 'Cerca il tuo hotel', 'Nome del posto o indirizzo completo', 'Scrivi sopra il nome del posto o l’indirizzo completo. Il prelievo resta da organizzare: ti inviamo su WhatsApp il prezzo del trasferimento, se previsto, e l’orario. Fino ad allora non paghi nulla.', 'Scrivi sopra il nome del posto o l’indirizzo completo. Organizziamo il prelievo su WhatsApp e può avere un supplemento.', 'Torna alla lista degli hotel', 'Scegli il tuo hotel dalla lista. Se non c’è, tocca «Il mio hotel non è nella lista o è un indirizzo».'],
  de: ['Mein Hotel steht nicht auf der Liste oder es ist eine Adresse', 'Hotel suchen', 'Name der Unterkunft oder vollständige Adresse', 'Geben Sie oben den Namen der Unterkunft oder die vollständige Adresse ein. Die Abholung wird noch vereinbart: Preis für den Transfer, falls einer anfällt, und Uhrzeit schicken wir per WhatsApp. Bis dahin zahlen Sie nichts.', 'Geben Sie oben den Namen der Unterkunft oder die vollständige Adresse ein. Wir vereinbaren die Abholung per WhatsApp; dafür kann ein Aufpreis anfallen.', 'Zurück zur Hotelliste', 'Wählen Sie Ihr Hotel aus der Liste. Falls es fehlt, tippen Sie auf „Mein Hotel steht nicht auf der Liste oder es ist eine Adresse“.']
 };
 const w = W[document.documentElement.lang] || W.es;
 // Bávaro Adventure Park: solo hay recogida en los hoteles de la hoja del parque. Cualquier otro llega por su cuenta (propietario, 1/1/2027).
 // [opción, aviso, título de los horarios, botón, error, volver]
 const park = /^adventure-park/.test(byId('bt-panel')?.dataset.tour || '') && ({
  es: ['Mi hotel no está en la lista', 'Tu hotel no está en la lista de recogidas del parque. La única opción es ir por tu cuenta al parque.', 'Horario para quien va directo al parque:', 'Ir por mi cuenta al parque', 'Elige tu hotel de la lista. Si no aparece, la única opción es ir por tu cuenta al parque.', 'Elegir un hotel de la lista'],
  en: ['My hotel is not on the list', 'Your hotel is not on the park’s pick-up list. The only option is to get to the park on your own.', 'Times if you go straight to the park:', 'Get to the park on my own', 'Choose your hotel from the list. If it is not there, the only option is to get to the park on your own.', 'Choose a hotel from the list'],
  fr: ['Mon hôtel n’est pas dans la liste', 'Votre hôtel n’est pas dans la liste des prises en charge du parc. La seule option est de venir au parc par vos propres moyens.', 'Horaires si vous venez directement au parc :', 'Venir au parc par mes propres moyens', 'Choisissez votre hôtel dans la liste. S’il n’y figure pas, la seule option est de venir au parc par vos propres moyens.', 'Choisir un hôtel de la liste'],
  pt: ['Meu hotel não está na lista', 'Seu hotel não está na lista de buscas do parque. A única opção é ir ao parque por conta própria.', 'Horários para quem vai direto ao parque:', 'Ir ao parque por conta própria', 'Escolha seu hotel na lista. Se não aparecer, a única opção é ir ao parque por conta própria.', 'Escolher um hotel da lista'],
  it: ['Il mio hotel non è nella lista', 'Il tuo hotel non è nella lista dei prelievi del parco. L’unica opzione è arrivare al parco per conto tuo.', 'Orari per chi va direttamente al parco:', 'Arrivo al parco per conto mio', 'Scegli il tuo hotel dalla lista. Se non c’è, l’unica opzione è arrivare al parco per conto tuo.', 'Scegli un hotel dalla lista'],
  de: ['Mein Hotel steht nicht auf der Liste', 'Ihr Hotel steht nicht auf der Abholliste des Parks. Die einzige Möglichkeit ist, selbst zum Park zu kommen.', 'Zeiten, wenn Sie direkt zum Park kommen:', 'Ich komme selbst zum Park', 'Wählen Sie Ihr Hotel aus der Liste. Steht es nicht darauf, ist die einzige Möglichkeit, selbst zum Park zu kommen.', 'Hotel aus der Liste wählen']
 })[document.documentElement.lang];
 const far = {
  es: 'Ese lugar queda fuera de la ciudad de Santo Domingo. La recogida queda por coordinar: te damos por WhatsApp el precio del traslado, si lo hay, y la hora. No pagas nada hasta entonces.',
  en: 'That place is outside the city of Santo Domingo. Your pickup will be arranged: we send you the transfer price, if any, and the time on WhatsApp. You pay nothing until then.',
  fr: 'Ce lieu se trouve hors de la ville de Saint-Domingue. La prise en charge reste à organiser : nous vous envoyons par WhatsApp le prix du transfert, s’il y en a un, et l’heure. Vous ne payez rien avant.',
  pt: 'Esse lugar fica fora da cidade de Santo Domingo. A busca fica a combinar: enviamos pelo WhatsApp o preço do traslado, se houver, e o horário. Você não paga nada até lá.',
  it: 'Questo posto è fuori dalla città di Santo Domingo. Il prelievo resta da organizzare: ti inviamo su WhatsApp il prezzo del trasferimento, se previsto, e l’orario. Fino ad allora non paghi nulla.',
  de: 'Dieser Ort liegt außerhalb der Stadt Santo Domingo. Die Abholung wird noch vereinbart: Preis für den Transfer, falls einer anfällt, und Uhrzeit schicken wir per WhatsApp. Bis dahin zahlen Sie nichts.'
 }[document.documentElement.lang];
 // Barcos, catamarán privado y jet ski no admiten la reserva «por coordinar»: siguen su solicitud y la recogida se habla por WhatsApp.
 const byChat = /^(lancha-privada|barco-privado|jet-ski-punta-cana|adventure-park-privado)$/.test(byId('bt-panel')?.dataset.tour || '');
 let routes = {}, chosen = false;
 // Hoteles de la capital: solo se sugieren cuando la salida es Santo Domingo. Van aparte porque «routes» decide zona y taxi.
 let city = {};
 const inCity = q => Object.keys(city).find(h => [h, ...(city[h].aliases || [])].some(a => clean(a) === q));
 // Zona de un hotel ya elegido (coincidencia exacta de nombre o alias); null si no se reconoce.
 // La usa el cotizador de Catalina y Santo Domingo para el taxi de Bayahíbe.
 window.beditoursHotel = value => {
  const q = clean(value || '');
  if (!q) return null;
  for (const h in routes) {
   if ([h, ...(routes[h].aliases || [])].some(a => clean(a) === q)) return routes[h];
  }
  return null;
 };
 // Excursiones con una página por lugar de salida (tienen .bf-salidas): solo se sugieren los hoteles de esa salida.
 // Santo Domingo no tiene hoteles en la lista, así que ahí se escribe el hotel o la dirección. Quien va por su cuenta ve todos.
 const place = zone => zone === 'Bayahibe' ? 'Bayahibe' : 'Punta Cana';
 const page = document.querySelector('.bf-salidas') ? { bayahibe: 'Bayahibe', 'santo-domingo': 'Santo Domingo' }[(location.pathname.match(/-desde-(bayahibe|santo-domingo)(?:\.html)?$/) || [])[1]] || 'Punta Cana' : '';
 const own = () => document.querySelector('input[name="transport"]:checked')?.value === 'own';
 const offered = h => !page || own() || place(routes[h].zone) === page;
 const hits = q => Object.keys(routes).filter(h => {
  const hay = clean(h + ' ' + routes[h].zone + ' ' + (routes[h].aliases || []).join(' '));
  return q.split(' ').every(k => hay.includes(k));
 });
 window.beditoursPage = page;
 // Salida de Santo Domingo: se recoge en cualquier hotel o dirección de allí, así que no hay lista que exigir.
 const anywhere = () => page === 'Santo Domingo' || byId('origin')?.value === 'Santo Domingo';
 const input0 = fields[0];
 const away = () => Array.from(document.querySelectorAll('input[name="transport"][value="away"]:checked,.bf-how input[value="away"]:checked')).some(r => !r.closest('label')?.hidden);
 // Sitio fuera de la lista con la recogida por coordinar. Cap Cana tiene su punto de encuentro fijo y no entra aquí.
 // Salida de Santo Domingo: se recoge en la ciudad. Un lugar de otra provincia queda por coordinar y sin pagar (propietario, 1/1/2027).
 // El servidor repite esta lista (create-reservation). Una calle con nombre de pueblo sigue siendo de la ciudad.
 const TOWNS = 'puerto plata|sosua|cabarete|luperon|punta rucia|las terrenas|las galeras|samana|sanchez ramirez|nagua|rio san juan|santiago|la vega|jarabacoa|constanza|bonao|moca|monte cristi|montecristi|dajabon|el seibo|hato mayor|sabana de la mar|higuey|barahona|pedernales|azua|bani|ocoa|san cristobal|haina|palenque|najayo|juan dolio|guayacanes|boca chica|san pedro|monte plata|bayaguana|cotui|san francisco de macoris|san juan de la maguana|neiba|jimani|miches';
 const inTown = new RegExp('\\b(' + TOWNS + ')\\b'), inCapital = new RegExp('santo domingo|zona colonial|distrito nacional|piantini|naco|gazcue|malecon|bella vista|\\b(calle|c|av|ave|avenida|esquina|esq|ensanche|ens|sector|urbanizacion|urb|residencial|res|plaza|autopista|torre)( \\w+)? (' + TOWNS + ')\\b');
 const outCity = v => { const q = clean(v || ''); return anywhere() && !own() && !window.beditoursHotel(v) && inTown.test(q) && !inCapital.test(q); };
 window.beditoursFree = () => !park && !own() && !window.beditoursHotel(input0.value) && !!clean(input0.value) &&
  // City tour con dirección en la capital: no hay traslado que coordinar.
  !(/\/santo-domingo(-desde-bayahibe)?(\.html)?$/.test(location.pathname) && window.beditoursElsewhere(input0.value) === 'Santo Domingo') &&
  (away() || outCity(input0.value) || chosen && !anywhere() && !window.btMeeting?.());
 // Por qué no se puede enviar con lo escrito; '' si vale.
 window.beditoursHotelError = () => {
  if (own() || !clean(input0.value) || !Object.keys(routes).length) return '';
  if (park) return window.beditoursHotel(input0.value) ? '' : park[4];
  const zone = window.btZoneBlock?.();
  if (zone) return zone;
  return window.beditoursHotel(input0.value) || window.beditoursFree() || anywhere() || window.btMeeting?.() || window.btZoneKnown?.() ? '' : w[6];
 };
 window.beditoursOutside = on => { if (on !== undefined) chosen = !!on; return chosen; };
 // Nombres de hoteles y zonas que solo existen en la capital. Los de cadenas que también están en Punta Cana van completos.
 const CAPITAL = /santo domingo|zona colonial|el conde|distrito nacional|piantini|\bnaco\b|gazcue|malecon|\bjaragua\b|\bembajador\b|hodelpa|nicolas de ovando|\bbillini\b|casas del xvi|dominican fiesta|napolitano|intercontinental|jw marriott|sheraton|courtyard|homewood|embassy suites|crowne plaza|radisson|hotel frances|\bbarcelo santo|quinto centenario/;
 // También en Saona, Saona VIP y Catalina, que tienen salida desde la capital: se ofrece esa.
 const capital = /\/santo-domingo(-desde-bayahibe)?(\.html)?$/.test(location.pathname) || !!document.querySelector('.bf-salidas a[href*="-desde-santo-domingo"]');
 // Lugar de salida que le toca al hotel escrito cuando no es el de esta página; '' si coincide o no se sabe.
 window.beditoursElsewhere = value => {
  const q = clean(value || '');
  if (!page || !q || own()) return '';
  const known = window.beditoursHotel(value);
  // El lugar escrito manda; una marca sola («Radisson», «Courtyard») es de la capital si en la lista de Punta Cana y Bayahíbe no hay ninguno.
  let to = known ? place(known.zone) : /santo domingo/.test(q) ? 'Santo Domingo' : /bayahibe|dominicus|la romana/.test(q) ? 'Bayahibe' :
   /bavaro|punta ?cana|cap ?cana|uvero alto|macao|cabeza de toro/.test(q) ? 'Punta Cana' : capital && (inCity(q) || CAPITAL.test(q) && !hits(q).length) ? 'Santo Domingo' : '';
  // Nombre a medias («majestic»): solo si ningún hotel de esta salida coincide. En Santo Domingo no, porque puede ser uno de allí.
  if (!to && page !== 'Santo Domingo' && q.length > 3) {
   const places = new Set(hits(q).map(h => place(routes[h].zone)));
   if (places.size === 1) to = [...places][0];
  }
  if (to === 'Santo Domingo' && byId('origin')?.value === to) return '';
  return to === page ? '' : to;
 };
 window.beditoursHotelZone = value => window.beditoursHotel(value)?.zone ?? null;
 if (capital || page === 'Santo Domingo' || byId('origin')) fetch('/assets/hoteles-capital.json?v=1').then(r => r.json()).then(data => { city = data; if (Object.keys(routes).length) window.dispatchEvent(new Event('bt-hoteles')); }).catch(() => {});
 fetch(byId('bt-panel')?.dataset.hoteles || '/assets/hoteles.json?v=2', { cache: 'no-store' })
  .then(r => r.json())
  .then(data => { routes = data; fields.forEach(attach); window.dispatchEvent(new Event('bt-hoteles')); })
  .catch(() => {});

 function attach(input) {
  const names = () => Object.keys(routes);
  const near = q => {
   const all = hits(q).filter(offered);
   if (all.length) return all;
   // «Dreams Macao Beach Resort»: el nombre de la lista, entero, está dentro de lo escrito.
   const typed = q.split(' ');
   return names().filter(offered).filter(h => [h, ...(routes[h].aliases || [])].some(a => { const k = clean(a).split(' '); return k.join('').length > 4 && k.every(x => typed.includes(x)); }));
  };
  const wrap = document.createElement('div');
  wrap.className = 'bt-hotel-wrap';
  input.parentNode.insertBefore(wrap, input);
  wrap.appendChild(input);
  const list = document.createElement('div');
  list.className = 'bt-hotel-suggest';
  list.hidden = true;
  list.setAttribute('role', 'listbox');
  wrap.appendChild(list);
  input.setAttribute('autocomplete', 'off');
  input.setAttribute('aria-autocomplete', 'list');
  let opts = [], active = -1;

  function hide() { list.hidden = true; list.replaceChildren(); opts = []; active = -1; }

  function render() {
   const q = clean(input.value);
   list.replaceChildren(); opts = []; active = -1;
   const all = names();
   const exact = q && all.find(h => [h, ...(routes[h].aliases || [])].some(a => clean(a) === q));
   const here = anywhere();
   if (park && chosen && document.activeElement === input && q) chosen = false;
   if (exact || chosen || own() || here && q && inCity(q)) { hide(); return; }
   // Sin escribir nada sale la lista entera, por orden; al escribir, solo lo que coincide.
   const town = here ? Object.keys(city).filter(h => { const hay = clean(h + ' ' + (city[h].aliases || []).join(' ')); return q.split(' ').every(k => hay.includes(k)); }) : [];
   const matches = q ? [...town, ...near(q)].slice(0, 8) : [...town, ...(here && town.length ? [] : all.filter(offered))].sort((a, b) => a.localeCompare(b));
   const other = !anywhere() && !away();
   if (!matches.length && !other) { hide(); return; }
   for (const h of matches) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'bt-hotel-opt'; b.setAttribute('role', 'option');
    const n = document.createElement('span'); n.textContent = h;
    const z = document.createElement('small'); z.textContent = (here && city[h] || routes[h]).zone;
    b.append(n, z);
    b.addEventListener('mousedown', e => {
     e.preventDefault();
     input.value = h; hide();
     input.dispatchEvent(new Event('input', { bubbles: true }));
     input.dispatchEvent(new Event('change', { bubbles: true }));
     input.focus();
    });
    list.append(b); opts.push(b);
   }
   if (other) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'bt-hotel-opt bt-hotel-no'; b.setAttribute('role', 'option'); b.textContent = park ? park[0] : w[0];
    b.addEventListener('mousedown', e => { e.preventDefault(); outside(true); });
    list.append(b); opts.push(b);
   }
   list.hidden = false;
  }

  const help = document.createElement('div'), say = document.createElement('span'), change = document.createElement('button');
  help.className = 'bt-hotel-help'; help.hidden = true; help.setAttribute('role', 'status'); change.type = 'button';
  help.append(say, change); (input.closest('label') || wrap).after(help);
  // Parque: el aviso enseña las horas de llegada y un botón que deja puesto «voy por mi cuenta».
  const solo = document.createElement('button'), hours = document.createElement('span');
  if (park) {
   hours.style.cssText = 'display:block;margin-top:8px;white-space:pre-line;font-weight:600';
   solo.type = 'button'; solo.className = 'bt-hotel-solo'; solo.textContent = park[3];
   solo.style.cssText = 'width:100%;min-height:48px;margin-top:10px;padding:10px 14px;border-radius:12px;background:#075c57;color:#fff;text-align:center;text-decoration:none';
   solo.addEventListener('click', () => { chosen = false; (document.querySelector('.bf-how input[value="own"]') || document.querySelector('input[name="transport"][value="own"]'))?.click(); setTimeout(check); });
   say.after(hours, solo);
  }
  const arrivals = () => Array.from({ length: 4 }, (_, i) => i + 1).filter(n => /noche/.test(byId('bt-panel').dataset.tour) ? n === 4 : n < 4 && n <= (window.btMaxShift?.() || 3)).map(n => window.btParkOwn?.[n]).filter(Boolean);
  function outside(on) {
   chosen = on; hide();
   if (!on || park) input.value = '';
   input.dispatchEvent(new Event('input', { bubbles: true }));
   input.dispatchEvent(new Event('change', { bubbles: true }));
   input.focus();
  }
  change.addEventListener('click', () => outside(park ? false : !chosen));
  let error = '', flipped = false;
  function check() {
   const origin = byId('origin'), known = window.beditoursHotel(input.value);
   // Un hotel de otra zona movió la salida; si ya no está escrito, vuelve la de esta página.
   if (known) flipped = true;
   else if (flipped && !own()) { flipped = false; if (page && origin && origin.value !== page) { origin.value = page; origin.dispatchEvent(new Event('change', { bubbles: true })); }
    document.querySelectorAll('input[name="bf-origin"]').forEach(c => { c.checked = c.value === origin?.value; });
    document.querySelectorAll('[data-bf-zone]').forEach(n => { n.hidden = true; }); }
   const now = window.beditoursHotelError();
   if (now) input.setCustomValidity(now);
   else if (error && input.validationMessage === error) input.setCustomValidity('');
   error = now;
   if (park) {
    input.placeholder = w[1];
    const typed = !!clean(input.value) && !known;
    help.hidden = own() || !(chosen && !clean(input.value) || typed && document.activeElement !== input);
    if (help.hidden) return;
    const llega = { es: 'Llega a las {h} · empieza a las {s}', en: 'Arrive at {h} · starts at {s}', fr: 'Arrivée à {h} · début à {s}', pt: 'Chegue às {h} · começa às {s}', it: 'Arriva alle {h} · inizia alle {s}', de: 'Ankunft um {h} · Beginn um {s}' }[document.documentElement.lang];
    say.textContent = park[1]; change.textContent = park[5];
    hours.textContent = park[2] + '\n' + arrivals().map(([h, s]) => llega.replace('{h}', h.replace(' ', '\u00a0')).replace('{s}', s.replace(' ', '\u00a0'))).join('\n');
    return;
   }
   input.placeholder = anywhere() ? plain : chosen || away() ? w[2] : w[1];
   const free = chosen && !known && !anywhere() && !away() && !window.btMeeting?.(), missing = now === w[6] && document.activeElement !== input;
   const out = outCity(input.value);
   help.hidden = own() || !free && !missing && !out;change.hidden = out;change.style.display = out ? 'none' : '';
   const t = out ? far : free ? w[byChat ? 4 : 3] : w[6], b = chosen ? w[5] : w[0];
   if (say.textContent !== t) say.textContent = t;
   if (change.textContent !== b) change.textContent = b;
  }
  const plain = input.placeholder;
  for (const type of ['input', 'change', 'focus', 'blur']) input.addEventListener(type, () => setTimeout(check));
  for (const type of ['input', 'change']) input.addEventListener(type, check);
  document.addEventListener('change', e => { if (e.target !== input) setTimeout(check); });
  // La salida elegida a mano no la movió el hotel.
  document.addEventListener('change', e => { if (e.target.name === 'bf-origin') flipped = false; }, true);
  document.addEventListener('bt-zona', () => setTimeout(check));
  input.form?.addEventListener('submit', check, true);
  setTimeout(check);
  input.addEventListener('input', render);
  input.addEventListener('focus', render);
  input.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== input) hide(); }, 150));
  input.addEventListener('keydown', e => {
   if (list.hidden || !opts.length) return;
   if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    active = (active + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length;
    opts.forEach((b, i) => b.setAttribute('aria-selected', i === active));
    opts[active].scrollIntoView({ block: 'nearest' });
   } else if (e.key === 'Enter' && active >= 0) {
    e.preventDefault();
    opts[active].dispatchEvent(new MouseEvent('mousedown'));
   } else if (e.key === 'Escape') { hide(); }
  });
 }
})();
