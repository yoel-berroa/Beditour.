// Prueba de la lista de hoteles y de la lógica de coincidencia del autocompletado.
// Sin navegador ni red: replica clean() y el filtro de hotel-autocomplete.js.
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const routes = JSON.parse(readFileSync(join(ROOT, 'assets', 'hoteles.json'), 'utf8'));

const clean = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/\bhotel\b/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

function suggest(typed) {
  const q = clean(typed);
  if (!q) return { exact: false, opts: [] };
  const all = Object.keys(routes);
  const exact = all.some(h => [h, ...(routes[h].aliases || [])].some(a => clean(a) === q));
  if (exact) return { exact: true, opts: [] };
  const opts = all.filter(h => {
    const hay = clean(h + ' ' + routes[h].zone + ' ' + (routes[h].aliases || []).join(' '));
    return q.split(' ').every(k => hay.includes(k));
  });
  return { exact: false, opts };
}

let fail = 0;
const ok = (cond, msg) => { if (!cond) { console.error('FALLO:', msg); fail++; } };

// La lista no está vacía y no lleva datos de recogida (sin slots/days/meeting/supplement).
const names = Object.keys(routes);
ok(names.length >= 100, 'al menos 100 hoteles (hay ' + names.length + ')');
ok(names.every(h => {
  const k = Object.keys(routes[h]);
  return k.every(x => x === 'zone' || x === 'aliases') && routes[h].zone;
}), 'cada hotel solo tiene zone y aliases (sin horas de recogida)');

// Todas las zonas pedidas están cubiertas.
const zones = new Set(names.map(h => routes[h].zone));
for (const z of ['Bávaro', 'Punta Cana', 'Cap Cana', 'Uvero Alto', 'Cabeza de Toro', 'Bayahibe'])
  ok([...zones].some(x => x.includes(z) || z === x || x === 'Macao / Bávaro' && z === 'Bávaro'), 'zona presente: ' + z);

// Coincidencias por nombre parcial.
ok(suggest('barcelo').opts.length >= 2, 'barcelo sugiere 2+');
ok(suggest('riu palace').opts.length >= 2, 'riu palace sugiere 2+');
ok(suggest('dreams').opts.length >= 3, 'dreams sugiere varios');

// Coincidencia por zona escrita.
ok(suggest('cap cana').opts.some(h => /Cap Cana/.test(h)), 'cap cana trae hoteles de Cap Cana');

// Nombre completo => coincidencia exacta (oculta sugerencias).
ok(suggest('Barceló Palace').exact, 'nombre completo = exacto');

// Hoteles nuevos encontrados en la investigación.
for (const nuevo of ['St. Regis Cap Cana', 'Hilton La Romana', 'Zoëtry Agua', 'Natura Park', 'Four Points Puntacana Village'])
  ok(names.includes(nuevo), 'hotel nuevo presente: ' + nuevo);

// Alias: escribir una variante encuentra el hotel.
ok(suggest('zel punta cana').exact || suggest('zel punta cana').opts.includes('Meliá Zel'), 'alias Zel -> Meliá Zel');

if (fail) { console.error('Autocompletado de hotel: ' + fail + ' fallo(s)'); process.exit(1); }
console.log('Autocompletado de hotel: ' + names.length + ' hoteles, coincidencias OK, sin horas de recogida.');
