// Botones: onda al tocar y código único de cada reserva. Sin seguimiento ni datos del cliente.
(()=>{
  const buttons='button,.cta,.btn,.bt-action,.bt-pay-link,.booking-primary,.booking-secondary,.buggy-jump,.salida,.bt-review-write,.bt-whatsapp,.tour-fixed a,#pay,#identity,#friend-send';
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  document.addEventListener('pointerdown',e=>{
    const b=e.target.closest?.(buttons);
    if(!b||b.disabled||b.id==='bt-video'||b.getAttribute('role')==='option'||calm.matches||e.button)return;
    const css=getComputedStyle(b);if(css.display==='inline')return;
    const box=b.getBoundingClientRect(),size=2*Math.hypot(box.width,box.height),wave=document.createElement('span');
    if(css.position==='static')b.classList.add('bt-wave-static');
    b.classList.add('bt-wave');
    wave.className='bt-ripple';wave.setAttribute('aria-hidden','true');
    wave.style.cssText=`width:${size}px;height:${size}px;left:${e.clientX-box.left-size/2}px;top:${e.clientY-box.top-size/2}px`;
    wave.addEventListener('animationend',()=>{wave.remove();if(!b.querySelector('.bt-ripple'))b.classList.remove('bt-wave','bt-wave-static')});
    b.append(wave);
  },{passive:true});

  // Mismos datos durante 30 minutos = misma reserva, aunque se recargue la página o se vuelva atrás.
  // El servidor devuelve la reserva ya hecha si recibe el mismo código. En el teléfono solo queda una huella, no los datos.
  const store='bt-once',life=30*60000;
  const print=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
    a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return (b>>>0).toString(36)+(a>>>0).toString(36)};
  const read=()=>{try{const now=Date.now();return Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(store))||{}).filter(([,v])=>now-v[1]<life&&v[1]<=now))}catch{return {}}};
  const write=all=>{try{localStorage.setItem(store,JSON.stringify(all))}catch{}};
  window.btOnce={
    id(data){const all=read(),k=print(data);if(!all[k]){all[k]=[crypto.randomUUID(),Date.now()];write(all)}return all[k][0]},
    forget(id){write(Object.fromEntries(Object.entries(read()).filter(([,v])=>v[0]!==id)))}
  };
})();
