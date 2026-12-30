// beditours.com/hoy: la página del enlace del perfil de Instagram y de TikTok (?r=tiktok). Facebook no la usa: su botón ya lleva a la excursión. Los nombres, fotos y precios salen del inicio de la web, así nunca se quedan viejos.
(()=>{
 const T={
  es:['Excursiones en Punta Cana','Escríbenos por WhatsApp','Lo que viste en nuestras redes','Las más pedidas','Ver todas las excursiones','Ver y reservar','Leer la guía','Hola, Beditours. Vengo de Instagram y quiero información sobre '],
  en:['Tours in Punta Cana','Message us on WhatsApp','What you saw on our social media','Most booked tours','See all tours','See and book','Read the guide','Hi Beditours! I found you on Instagram and I would like information about '],
  fr:['Excursions à Punta Cana','Écrivez-nous sur WhatsApp','Ce que vous avez vu sur nos réseaux','Les plus demandées','Voir toutes les excursions','Voir et réserver','Lire le guide','Bonjour Beditours ! Je viens d’Instagram et je voudrais des informations sur '],
  pt:['Passeios em Punta Cana','Fale conosco no WhatsApp','O que você viu nas nossas redes','Os mais pedidos','Ver todos os passeios','Ver e reservar','Ler o guia','Olá, Beditours! Vim do Instagram e quero informações sobre '],
  it:['Escursioni a Punta Cana','Scrivici su WhatsApp','Quello che hai visto sui nostri social','Le più richieste','Vedi tutte le escursioni','Vedi e prenota','Leggi la guida','Ciao Beditours! Vengo da Instagram e vorrei informazioni su '],
  de:['Ausflüge in Punta Cana','Schreib uns auf WhatsApp','Das hast du bei uns gesehen','Am meisten gebucht','Alle Ausflüge ansehen','Ansehen und buchen','Zum Ratgeber','Hallo Beditours! Ich komme von Instagram und hätte gern Informationen über ']};
 const GEN={es:'sus excursiones.',en:'your tours.',fr:'vos excursions.',pt:'os passeios.',it:'le vostre escursioni.',de:'eure Ausflüge.'};
 const TOP=['/isla-saona','/santo-domingo','/buggy','/saona-vip-4-playas','/samana','/delfines-punta-cana'];
 const clave='beditours.language.1',$=i=>document.getElementById(i);
 let elegido=null;try{elegido=localStorage.getItem(clave)}catch{}
 let L=T[elegido]?elegido:(navigator.languages||[navigator.language||'es']).map(x=>x.toLowerCase().split('-')[0]).find(x=>T[x])||'es';
 // Etiquetas de redes: la visita y lo que se toque aquí cuentan como venidos de redes.
 const q=new URLSearchParams(location.search);
 const REDES={instagram:'Instagram',tiktok:'TikTok'};
 let vino='';try{vino=new URL(document.referrer).hostname}catch{}
 const red=[q.get('r'),q.get('utm_source'),(vino.match(/(?:^|\.)(instagram|tiktok)\.com$/)||[])[1]].find(x=>Object.hasOwn(REDES,x||''))||'instagram';
 q.set('utm_source',red);
 q.set('utm_medium','organic_social');q.set('utm_campaign','beditours_social');
 try{history.replaceState(null,'',location.pathname+'?'+q)}catch{}
 const marca='?'+new URLSearchParams({utm_source:red,utm_medium:'organic_social',utm_campaign:'beditours_social'});
 const ruta=(r,l=L)=>(l==='es'?'':'/'+l)+r,sinIdioma=h=>new URL(h,location.origin).pathname.replace(/^\/(en|fr|pt|it|de)(?=\/|$)/,'')||'/';
 const leer=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(9000)});if(!r.ok)throw Error();return new DOMParser().parseFromString(await r.text(),'text/html')};
 const el=(n,t)=>{const e=document.createElement(n);if(t)e.textContent=t;return e};
 const local=s=>s&&new URL(s,location.origin).origin===location.origin?new URL(s,location.origin).pathname:'';
 function tarjeta(x,grande){
  const a=el('a');a.className='t'+(grande?' g':'')+(x.foto?'':' sola');a.href=ruta(x.ruta)+marca;
  if(x.foto){const i=el('img');i.src=x.foto;i.alt=x.alt||'';i.decoding='async';if(!grande)i.loading='lazy';a.append(i)}
  const s=el('span');s.append(el('b',x.nombre));
  // Las figuritas de lo que incluye, las mismas del inicio; solo en la tarjeta grande.
  if(grande&&x.figs?.length){const f=el('span');f.className='figs';f.append(...x.figs.map(([k,t])=>{const c=el('span'),n='http://www.w3.org/2000/svg',v=document.createElementNS(n,'svg'),u=document.createElementNS(n,'use');c.title=t;v.setAttribute('viewBox','0 0 48 48');v.setAttribute('role','img');v.setAttribute('aria-label',t);u.setAttribute('href','/figuras.svg?v=4#'+k);v.append(u);c.append(v);return c}));s.append(f)}
  if(x.dias)s.append(el('small',x.dias));
  if(x.precio)s.append(el('i',x.precio));
  if(grande)s.append(el('em',x.guia?T[L][6]:T[L][5]));
  a.append(s);return a;
 }
 const precio=c=>{const f=c.querySelector('.price-from')?.textContent.trim(),p=c.querySelector('.price-line strong')?.textContent.trim(),d=c.querySelector('.price-line span')?.textContent.trim();return p?[f,p,d].filter(Boolean).join(' '):''};
 function catalogo(doc){
  const m={};
  for(const c of doc.querySelectorAll('article.tour')){
   const img=c.querySelector('img'),chica=(img?.getAttribute('srcset')||'').match(/(\S+-700\.webp)\s/)?.[1];
   const base={nombre:c.querySelector('h3')?.textContent.trim()||'',dias:c.querySelector('.sal-card b')?.textContent.trim()||'',precio:precio(c),foto:local(chica?(chica.startsWith('/')?chica:'/'+chica):img?.getAttribute('src')&&'/'+img.getAttribute('src').replace(/^\//,'')),alt:img?.alt,figs:[...c.querySelectorAll('.d-figs li[data-f]')].map(li=>[li.dataset.f,li.textContent.trim()]).filter(([k])=>/^[a-z0-9-]+$/i.test(k))};
   if(base.nombre)for(const a of c.querySelectorAll('a[href]')){const r=sinIdioma(a.getAttribute('href'));if(!m[r])m[r]={...base,ruta:r}}
  }
  return m;
 }
 async function otra(r){ // guías y páginas que no están en el inicio
  const d=await leer(ruta(r)),h=d.querySelector('h1')?.textContent.trim();if(!h)return null;
  return {ruta:r,nombre:h,foto:local(d.querySelector('meta[property="og:image"]')?.content||d.querySelector('main img[src$=".webp"],article img[src$=".webp"]')?.getAttribute('src')),guia:r.startsWith('/guia-')};
 }
 let turno=0,abiertas=false,lista=[];
 // «Ver todas» las abre aquí mismo; si el inicio no cargó, el enlace lleva a la página principal.
 function todas(){$('l-todas').replaceChildren(...lista.map(x=>tarjeta(x)));$('l-todas').hidden=false;$('todas').hidden=true}
 $('todas').onclick=e=>{if(!lista.length)return;e.preventDefault();abiertas=true;todas()};
 async function pintar(){
  const n=++turno,t=T[L],saluda=t[7].replace('Instagram',REDES[red]);document.documentElement.lang=L;
  $('lema').textContent=t[0];$('wa-texto').textContent=t[1];$('t-visto').textContent=t[2];$('t-top').textContent=t[3];$('todas').textContent=t[4];$('todas').href=ruta('/')+marca;
  $('wa').href='https://wa.me/18299772410?text='+encodeURIComponent(saluda+GEN[L]);
  for(const b of $('idiomas').children)b.setAttribute('aria-pressed',String(b.dataset.l===L));
  const [inicio,visto]=await Promise.all([leer(ruta('/')).then(catalogo).catch(()=>null),
   fetch('https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/hoy',{credentials:'omit',signal:AbortSignal.timeout(6000)}).then(r=>r.ok?r.json():[]).catch(()=>
    // La web de pruebas no puede leer lo publicado hoy: enseña Saona de ejemplo para ver el diseño.
    location.hostname.startsWith('beditours-pruebas.')?[{ruta:'/isla-saona'}]:[])]);
  if(n!==turno)return;
  const vistas=(await Promise.all((Array.isArray(visto)?visto:[]).filter(x=>/^\/[a-z0-9-]+$/.test(x?.ruta)).slice(0,3).map(async x=>inicio?.[x.ruta]||await otra(x.ruta).catch(()=>null)))).filter(Boolean);
  if(n!==turno)return;
  const ya=new Set(vistas.map(x=>x.nombre));
  $('l-visto').replaceChildren(...vistas.map((x,i)=>tarjeta(x,i===0)));$('visto').hidden=!vistas.length;
  if(inicio){const top=TOP.map(r=>inicio[r]).filter(x=>x&&!ya.has(x.nombre));if(top.length)$('l-top').replaceChildren(...top.map(x=>tarjeta(x)))}
  if(inicio){const puestas=new Set([...ya,...TOP.map(r=>inicio[r]?.nombre)]);lista=Object.values(inicio).filter((x,i,a)=>!puestas.has(x.nombre)&&a.findIndex(y=>y.nombre===x.nombre)===i)}
  if(abiertas&&lista.length)todas();
  if(vistas[0]&&!vistas[0].guia)$('wa').href='https://wa.me/18299772410?text='+encodeURIComponent(saluda+vistas[0].nombre+'.');
 }
 for(const l of Object.keys(T)){const b=el('button',l.toUpperCase());b.type='button';b.dataset.l=l;b.onclick=()=>{L=l;try{localStorage.setItem(clave,l)}catch{}document.cookie='bt_lang='+l+';path=/;max-age=31536000;samesite=lax;secure';pintar()};$('idiomas').append(b)}
 pintar();
 // La medición de siempre, en el idioma de la página.
 // Lee el nombre de la página al cargar: así cada perfil se cuenta aparte (/hoy-instagram, /hoy-tiktok) y después se deja la dirección real.
 const s=el('script'),real=location.pathname+location.search,vuelve=()=>{try{history.replaceState(null,'',real)}catch{}};
 s.src=(L==='es'?'':'/assets/i18n/'+L)+'/medicion.js?v=5';s.onload=s.onerror=vuelve;
 try{history.replaceState(null,'','/hoy-'+red+location.search)}catch{}
 document.body.append(s);setTimeout(vuelve,4000);
})();
