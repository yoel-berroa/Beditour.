// Language preference only; no tracking, no third-party translation and no changes to bookings.
(()=>{
  const supported=['es','en','fr','pt','it','de'];
  const current=document.documentElement.lang.split('-')[0];
  const key='beditours.language.1';
  let chosen=null;
  try{chosen=localStorage.getItem(key)}catch{}
  // La cookie dice solo el idioma: con ella Cloudflare sabe que el cliente ya eligió y no lo cambia de página al entrar.
  const remember=l=>{try{localStorage.setItem(key,l)}catch{}document.cookie='bt_lang='+l+';path=/;max-age=31536000;samesite=lax;secure'};
  if(supported.includes(chosen))remember(chosen);
  // Deep links and provider callbacks retain their exact URLs. Only the entry page detects language.
  const clean=location.pathname.replace(/index\.html$/,'').replace(/\.html$/,'');
  if(clean==='/'&&current==='es'&&!/(bot|crawler|spider|lighthouse|headless)/i.test(navigator.userAgent)){
    const first=(navigator.languages||[navigator.language]).map(s=>s.toLowerCase().split('-')[0]).find(s=>supported.includes(s));
    const target=supported.includes(chosen)?chosen:first;
    if(target&&target!=='es'){
      // Preserve campaign parameters and fragment. A manual ES choice persists before navigation.
      location.replace('/'+target+'/'+location.search+(location.hash||window.btEntrada?.()||''));return;
    }
  }
  if(current!=='es'&&supported.includes(current)){
    remember(current);
  }
  const menu=document.querySelector('details.bt-language');
  if(menu){
    document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
    menu.addEventListener('keydown',e=>{if(e.key==='Escape'){menu.open=false;menu.firstElementChild.focus()}});
  }
  document.addEventListener('click',e=>{
    const link=e.target.closest?.('a[data-bt-language]');
    if(!link)return;
    const target=link.dataset.btLanguage;
    if(!supported.includes(target))return;
    remember(target);
    // Keep the exact query and fragment, including the private payment reference, on the same origin.
    const u=new URL(link.href,location.origin);
    if(u.origin===location.origin){
      u.search=location.search;u.hash=location.hash||(link.hash.startsWith('#de=')?link.hash:'');link.href=u.href;
    }
  });
})();
