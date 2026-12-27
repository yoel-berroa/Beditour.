(() => {
 'use strict';
 // Sugerencias de hotel para el formulario de reserva general.
 // Reutiliza la lista de hoteles (sin horas de recogida; esas las fija el operador al contactar).
 // Es aditivo y seguro: el texto libre siempre se permite (direcciones, hoteles fuera de lista);
 // si la lista no carga, los campos siguen funcionando como texto normal.
 // No incluye textos traducibles: los nombres de hotel y zona son nombres propios, iguales en todos los idiomas.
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
  '.bt-hotel-opt small{color:#52706b;font-size:12px;white-space:nowrap}';
 document.head.appendChild(style);

 let routes = {};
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
 // Lugar de salida que le toca al hotel escrito cuando no es el de esta página; '' si coincide o no se sabe.
 window.beditoursElsewhere = value => {
  const q = clean(value || '');
  if (!page || !q || own()) return '';
  const known = window.beditoursHotel(value);
  let to = known ? place(known.zone) : /santo domingo/.test(q) ? 'Santo Domingo' : /bayahibe|dominicus|la romana/.test(q) ? 'Bayahibe' :
   /bavaro|punta ?cana|cap ?cana|uvero alto|macao|cabeza de toro/.test(q) ? 'Punta Cana' : '';
  // Nombre a medias («majestic»): solo si ningún hotel de esta salida coincide. En Santo Domingo no, porque puede ser uno de allí.
  if (!to && page !== 'Santo Domingo' && q.length > 3) {
   const places = new Set(hits(q).map(h => place(routes[h].zone)));
   if (places.size === 1) to = [...places][0];
  }
  return to === page ? '' : to;
 };
 window.beditoursHotelZone = value => window.beditoursHotel(value)?.zone ?? null;
 fetch(byId('bt-panel')?.dataset.hoteles || '/assets/hoteles.json?v=1', { cache: 'no-store' })
  .then(r => r.json())
  .then(data => { routes = data; fields.forEach(attach); window.dispatchEvent(new Event('bt-hoteles')); })
  .catch(() => {});

 function attach(input) {
  const names = () => Object.keys(routes);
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

  function hide() { list.hidden = true; active = -1; }

  function render() {
   const q = clean(input.value);
   list.replaceChildren(); opts = []; active = -1;
   if (!q) { hide(); return; }
   const all = names();
   const exact = all.find(h => [h, ...(routes[h].aliases || [])].some(a => clean(a) === q));
   if (exact) { hide(); return; }
   const matches = hits(q).filter(offered).slice(0, 8);
   if (!matches.length) { hide(); return; }
   for (const h of matches) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'bt-hotel-opt'; b.setAttribute('role', 'option');
    const n = document.createElement('span'); n.textContent = h;
    const z = document.createElement('small'); z.textContent = routes[h].zone;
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
   list.hidden = false;
  }

  input.addEventListener('input', render);
  input.addEventListener('focus', render);
  input.addEventListener('blur', () => setTimeout(hide, 150));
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
