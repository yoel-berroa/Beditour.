// Sirve la rama «pruebas» con un seguro: nada de lo que se haga aquí llega a reservas, pagos ni estadísticas.
// La política de contenido impide que el navegador hable con otro servidor; el simulador da la respuesta de ejemplo.
const CSP = "default-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; media-src 'self' https:; connect-src 'self'; form-action 'self'; frame-src https://www.youtube.com https://www.youtube-nocookie.com; frame-ancestors 'self'; base-uri 'self'";

// Al publicar, Cloudflare envuelve las funciones con «__name», que no existe en el navegador: sin esto el simulador no arranca.
const AYUDA = 'var __name=f=>f;';

function simulador() {
  const real = window.fetch.bind(window), espera = ms => new Promise(r => setTimeout(r, ms));
  const uuid = () => crypto.randomUUID(), total = () => {
    const e = document.querySelector('#booking-total') || document.querySelector('#total') || document.querySelector('#sum');
    return Number((e?.textContent || '').replace(/[^\d]/g, '')) || 0;
  };
  const da = async o => { await espera(450); return new Response(JSON.stringify(o), { status: 200, headers: { 'Content-Type': 'application/json' } }); };
  // Hora dominicana sin depender del formato de cada navegador (Safari lo escribe distinto).
  const rd = () => new Date(Date.now() - 4 * 36e5).toISOString().slice(0, 19);
  let ultima = null;
  // Hora de cierre de cada turno, igual que en beditour_private (20270101063000_beditours_cierre_por_turno).
  const TURNOS = {'buggy': {'1': '06:10', '2': '09:10', '3': '12:10'}, 'adventure-park': {'1': '06:00', '2': '09:00', '3': '11:00'}, 'adventure-park-noche': {'4': '16:30'}, 'jet-ski-punta-cana': {'1': '06:00', '2': '10:00'}};
  window.fetch = async (url, op = {}) => {
    const u = new URL(typeof url === 'string' ? url : url.url || url, location.href);
    if (u.origin === location.origin) return real(url, op);
    let b = {}; try { b = JSON.parse(op.body || '{}'); } catch {}
    const f = u.pathname.split('/').pop();
    if (f === 'saona-availability') return b.calendar
      ? da({ ok: true, clock: rd(), cutoff: '23:59', shifts: TURNOS[b.tour], blocked: [], special: null, full: [] })
      : da({ ok: true, configured: true, sales_open: true, available: 60 });
    // Página del enlace de Instagram y TikTok: publicaciones de ejemplo.
    if (f === 'hoy') return da([{ ruta: '/isla-saona' }, { ruta: '/buggy' }, { ruta: '/guia-que-llevar-a-punta-cana' }]);
    if (f === 'paypal-live') return b.action === 'config' ? da({ ok: true, enabled: true, client_id: 'prueba' }) : da({ ok: false });
    if (f === 'create-reservation') {
      if (b.action) return da({ ok: true, reference: ultima?.reference || 'PRUEBA', date: ultima?.date || rd().slice(0, 10), hotel: ultima?.hotel || '', total: ultima?.total || 0, paid: false, link: ultima?.link || '', details: ultima?.details || {} });
      const pide = b.payment_method === 'request', linea = ['card', 'paypal'].includes(b.payment_method), jet = /jet-ski/.test(location.pathname), bote = /barco-privado/.test(location.pathname);
      const gente = (b.adults || 0) + (b.children || 0) + (b.infants || 0) || b.group_size || b.people || b.guests || 0;
      const r = { ok: true, reference: 'PRUEBA-' + Math.random().toString(16).slice(2, 8).toUpperCase(), tracking: uuid(), passenger_count: gente, total_usd: b.expected_total || total(), payment_status: 'pending', availability: null,
        reservation_status: jet || bote ? 'pending' : 'confirmed', paypal_link: linea && !jet || pide && !bote ? uuid() : null };
      if (pide) r.availability = bote ? 'requested' : 'approved';
      if (Array.isArray(b.qty)) {
        const own = /cuenta/i.test(b.pickup || '') || b.origin !== 'Bayahibe' && !b.pickup;
        const h = { 1: '09:30', 3: '11:30', 5: '14:10' };
        r.passenger_count = b.qty.reduce((a, n) => a + n, 0);
        ultima = { reference: r.reference, date: b.excursion_date, hotel: b.pickup, total: r.total_usd, link: linea ? r.paypal_link : '',
          details: { state: 'requested', method: b.payment_method, qty: b.qty, requested: b.slot, final: null, offer: null, route: { own, zone: b.origin, meeting: own ? 'Cabeza de Toro, Punta Cana' : 'Recepción del hotel', starts: h, slots: { 1: ['08:30'], 3: ['10:30'], 5: ['13:10'], B: ['08:00'] } } } };
      }
      return da(r);
    }
    return da({ ok: true });
  };
  navigator.sendBeacon = () => true;
  // Los enlaces completos a la web real se quedan en la de pruebas.
  addEventListener('click', e => {
    const a = e.target.closest?.('a[href^="https://beditours.com"]');
    if (a) a.href = a.href.replace('https://beditours.com', location.origin);
  }, true);
}

const cinta = '<div id="web-pruebas" role="note" style="background:#0d2b2f;color:#fff;font:600 13px/1.35 system-ui,sans-serif;text-align:center;padding:7px 12px">Web de pruebas · aquí nada se reserva ni se cobra</div>';
const pago = '<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pago de prueba</title><body style="margin:0;font:17px/1.5 system-ui,sans-serif;color:#0d2b2f;background:#f6faf9">' + cinta + '<main style="max-width:480px;margin:0 auto;padding:48px 20px"><h1 style="font-size:28px;line-height:1.15">Hasta aquí llega la prueba</h1><p>En la web real, ahora el cliente paga con PayPal o tarjeta. En la web de pruebas no se cobra nada.</p><p><a href="/" style="display:inline-block;background:#075c57;color:#fff;text-decoration:none;font-weight:700;padding:14px 20px;border-radius:14px">Volver al inicio</a></p></main>';

export default {
  async fetch(request, env) {
    const u = new URL(request.url);
    if (!['GET', 'HEAD'].includes(request.method)) return new Response('Web de pruebas', { status: 405 });
    if (u.pathname === '/robots.txt') return new Response('User-agent: *\nDisallow: /\n');
    const base = { 'X-Robots-Tag': 'noindex, nofollow, noarchive', 'Cache-Control': 'no-store', 'Content-Security-Policy': CSP };
    if (/^(\/(en|fr|pt|it|de))?\/pago(\.html)?$/.test(u.pathname)) return new Response(pago, { headers: { ...base, 'Content-Type': 'text/html; charset=utf-8' } });
    // El panel, la confirmación de asistencia y las fotos trabajan con datos reales: aquí no existen.
    if (/^\/(admin-reservas|confirmar|foto|verificar)(\.html)?$/.test(u.pathname)) return Response.redirect(u.origin + '/', 302);
    const r = await env.ASSETS.fetch(request), h = new Headers(r.headers);
    for (const [k, v] of Object.entries(base)) h.set(k, v);
    const sale = new Response(r.body, { status: r.status, headers: h });
    if (!(h.get('Content-Type') || '').includes('text/html')) return sale;
    return new HTMLRewriter()
      .on('head', { element(e) { e.prepend('<script>' + AYUDA + '(' + simulador + ')()</script>', { html: true }); } })
      .on('body', { element(e) { e.prepend(cinta, { html: true }); } })
      .transform(sale);
  }
};
