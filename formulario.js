(() => {
 'use strict';
 // Primer paso del formulario: lugar de salida e ir por su cuenta al muelle.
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
 const own = document.getElementById('bf-own');
 own?.addEventListener('change', () => {
  const radio = document.querySelector('input[name="transport"][value="' + (own.checked ? 'own' : 'pickup') + '"]');
  radio.checked = true;
  fire(radio, 'change');
 });
})();
