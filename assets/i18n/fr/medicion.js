// 1) Recuento anónimo: sumas por día, sin enviar identificadores. Una marca diaria en el dispositivo evita contar
//    dos veces a la misma persona en el formulario de reserva; en Europa solo se guarda si la acepta.
// 2) Medición por sesión: solo con permiso explícito.
(()=>{
 'use strict';
 const page=location.pathname.replace(/^\/(en|fr|pt|it|de)(?=\/|$)/,'').replace(/\.html$/,'').replace(/^\/index$/,'/');
 // Vista previa del aviso europeo (?ver-aviso=1): solo lo muestra, no guarda ni cuenta nada.
 if(new URLSearchParams(location.search).get('ver-aviso')==='1'){ask(()=>{},()=>{});return}
 // Dispositivos del propietario: ?no-contar=1 los excluye de las estadísticas y ?no-contar=0 los vuelve a incluir.
 try{
  const mark=new URLSearchParams(location.search).get('no-contar');
  if(mark==='1')localStorage.setItem('beditours.propio','1');
  if(mark==='0')localStorage.removeItem('beditours.propio');
  const own=localStorage.getItem('beditours.propio')==='1';
  if(mark==='1'||mark==='0'){
   const note=document.createElement('p');note.id='bt-no-contar';note.setAttribute('role','status');
   note.textContent=own?'✅ Este dispositivo ya no se cuenta en las estadísticas.':'Este dispositivo vuelve a contarse en las estadísticas.';
   note.style.cssText='position:sticky;top:0;z-index:9999;margin:0;padding:14px;text-align:center;font:700 16px system-ui;background:#087567;color:#fff';
   document.body.prepend(note);setTimeout(()=>note.remove(),5000);
  }
  if(own){
   // El contador de Cloudflare lo inserta la red después de este archivo; se bloquea solo su envío.
   const counter=u=>String(u&&u.url||u).includes('/cdn-cgi/rum');
   const beacon=navigator.sendBeacon?.bind(navigator),get=window.fetch.bind(window),open=XMLHttpRequest.prototype.open,send=XMLHttpRequest.prototype.send;
   if(beacon)navigator.sendBeacon=(u,d)=>counter(u)||beacon(u,d);
   window.fetch=(u,o)=>counter(u)?Promise.resolve(new Response(null,{status:204})):get(u,o);
   XMLHttpRequest.prototype.open=function(m,u,...rest){this.btSkip=counter(u);return open.call(this,m,u,...rest)};
   XMLHttpRequest.prototype.send=function(body){if(!this.btSkip)return send.call(this,body)};
   return;
  }
 }catch{}
 if(navigator.globalPrivacyControl||navigator.doNotTrack==='1'||navigator.webdriver||/bot|spider|crawler|lighthouse|headless/i.test(navigator.userAgent)
   ||new URLSearchParams(location.search).has('sandbox')||['/admin-reservas','/pago'].includes(page))return;
 const storage='beditours.analitica.1',id='beditours.visita.1';
 let choice,sid,started=false;
 try{choice=localStorage.getItem(storage);sid=sessionStorage.getItem(id)}catch{return}
 const since=id+'.start';
 try{
   const t=Number(sessionStorage.getItem(since));
   if(sid&&(!t||Date.now()-t>=21600000||Date.now()<t)){sid=null;sessionStorage.removeItem(id)}
 }catch{return}
 const api='https://hgiiutdstgqdorvdoyww.supabase.co/rest/v1/rpc/beditour_signal';
 const key='sb_publishable_PeOTc5L7tKs969yJ5WwDeg_BQxC4V1p';
 const lang=document.documentElement.lang.toLowerCase().slice(0,2);
 // Al pasar de una página a otra de la web, el enlace lleva de dónde llegó la persona (#de=google) y aquí se borra. No se guarda nada en el dispositivo.
 let origin='',landed=false;
 try{
   const m=/^#de=(google|bing|search|social|chatgpt|perplexity|claude|gemini|copilot|metaai|grok|deepseek|other|paid|direct)(\.v)?$/.exec(location.hash);
   if(m){if(document.referrer&&new URL(document.referrer).hostname===location.hostname){origin=m[1];landed=!!m[2]}history.replaceState(history.state,'',location.pathname+location.search)}
 }catch{}
 const channel=()=>{
   const tags=new URLSearchParams(location.search);
   if(['gclid','gbraid','wbraid','msclkid','dclid','gad_source'].some(k=>tags.has(k))||
     /^(cpc|ppc|paid|paid[-_ ]?(social|search|shopping|video)|display|cpm|cpa|sem|sponsored|retargeting)$/i.test(tags.get('utm_medium')||''))return 'paid';
   if(/^(facebook|instagram|tiktok)$/.test(tags.get('utm_source')||'')&&tags.get('utm_medium')==='organic_social'&&tags.get('utm_campaign')==='beditours_social')return 'social';
   // ChatGPT y otras IAs firman sus enlaces; la app del teléfono no manda la página de origen, pero sí esta firma.
   const signed=(tags.get('utm_source')||'').toLowerCase().match(/^(?:www\.|chat\.)?(chatgpt|openai|perplexity|claude|gemini|copilot|grok|deepseek|metaai|meta\.ai)(?:\.com|\.ai)?$/)?.[1];
   if(signed)return signed==='openai'?'chatgpt':signed==='meta.ai'?'metaai':signed;
   if(!document.referrer)return 'direct';
   const h=new URL(document.referrer).hostname.toLowerCase();
   if(h===location.hostname)return origin||'direct';
   const is=d=>h===d||h.endsWith('.'+d);
   if(is('chatgpt.com')||is('chat.openai.com'))return 'chatgpt';
   if(is('perplexity.ai'))return 'perplexity';
   if(is('claude.ai'))return 'claude';
   if(is('gemini.google.com'))return 'gemini';
   if(is('copilot.microsoft.com')||is('copilot.com'))return 'copilot';
   if(is('meta.ai'))return 'metaai';
   if(is('grok.com')||is('grok.x.ai'))return 'grok';
   if(is('deepseek.com'))return 'deepseek';
   if(/^(www\.)?google\.(com|[a-z]{2}|com\.[a-z]{2}|co\.[a-z]{2})$/.test(h))return 'google';
   if(is('bing.com'))return 'bing';
   if(['duckduckgo.com','search.yahoo.com','ecosia.org'].some(is))return 'search';
   if(['facebook.com','instagram.com','tiktok.com','pinterest.com','youtube.com'].some(is))return 'social';
   return 'other';
 };
 const info={page,channel:channel(),lang:['es','en','fr','de','pt','it'].includes(lang)?lang:'other',mobile:matchMedia('(max-width:760px)').matches};
 // Una visita es una llegada desde fuera de la web; recargar o volver atrás solo suma una página vista.
 const arrival=()=>{
   if(landed)return true;
   const nav=performance.getEntriesByType?.('navigation')[0]?.type;
   if(nav==='reload'||nav==='back_forward')return false;
   try{return !document.referrer||new URL(document.referrer).hostname!==location.hostname}catch{return true}
 };
 // Marca diaria: ya entró hoy (v), páginas cuyo formulario se abrió (s) o envió (e) en este dispositivo y la última parte llenada (l). No sale de él.
 const mark='beditours.hoy',accepted='beditours.marca';
 const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Santo_Domingo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const europe=(()=>{
   try{return /^(Europe\/|Arctic\/Longyearbyen|Atlantic\/(Canary|Madeira|Azores|Reykjavik|Faroe|Faeroe)|Asia\/(Nicosia|Famagusta)|Africa\/Ceuta|America\/(Martinique|Guadeloupe|Cayenne|Marigot|St_Barthelemy)|Indian\/(Reunion|Mayotte))/.test(Intl.DateTimeFormat().resolvedOptions().timeZone||'Europe/')}catch{return true}
 })();
 const mayMark=()=>localStorage.getItem(storage)!=='no'&&(!europe||localStorage.getItem(accepted)==='yes');
 try{if(localStorage.getItem(mark)&&(!mayMark()||JSON.parse(localStorage.getItem(mark)).d!==today()))localStorage.removeItem(mark)}catch{}
 // true: primera vez hoy; false: repetición; undefined: no se puede saber sin la marca.
 function first(kind){
   try{
    if(!mayMark())return;
    let m;try{m=JSON.parse(localStorage.getItem(mark))}catch{}
    if(m?.d!==today()||!Array.isArray(m.s)||!Array.isArray(m.e))m={d:today(),s:[],e:[]};
    if(kind==='view'){if(m.v)return false;m.v=1;localStorage.setItem(mark,JSON.stringify(m));return true}
    if(kind==='submit'&&!m.s.includes(page))return;
    const seen=kind==='start'?m.s:m.e;
    if(seen.includes(page))return false;
    seen.push(page);localStorage.setItem(mark,JSON.stringify(m));return true;
   }catch{}
 }
 const counted=new Set();
 function hit(event){
   const kind=event==='visit'?'view':event;
   if(choice==='no'||counted.has(kind))return;
   counted.add(kind);
   const once=kind==='contact'?undefined:first(kind);
   try{fetch(api.replace(/beditour_signal$/,'beditour_hit'),{method:'POST',body:JSON.stringify({ev:{...info,event,...(once===undefined?{}:{first:once})}}),credentials:'omit',referrerPolicy:'no-referrer',
     headers:{apikey:key,'Content-Type':'application/json'},keepalive:true}).catch(()=>{})}catch{/* Never interrupt a booking. */}
 }
 // Se cuenta con la página a la vista tres segundos, o antes si la persona hace algo: deja fuera a los robots que solo la abren.
 const entry=arrival()?'visit':'view';let clock=0,left=3000,from=0;
 const enter=()=>{if(clock)clearTimeout(clock);clock=0;stop();hit(entry)};
 const watchView=()=>{
   if(document.visibilityState==='visible'){if(!clock){from=Date.now();clock=setTimeout(enter,left)}}
   else if(clock){clearTimeout(clock);clock=0;left=Math.max(0,left-(Date.now()-from))}
 };
 // Si la portada cambia sola de idioma, la visita se cuenta una vez, en la página donde se queda (idiomas.js).
 window.btEntrada=()=>counted.has('view')?'#de='+info.channel:'#de='+info.channel+(entry==='visit'?'.v':'');
 const human=e=>{if(e.isTrusted)enter()},acts=['pointerdown','keydown','touchstart','wheel'];
 function stop(){document.removeEventListener('visibilitychange',watchView);for(const a of acts)removeEventListener(a,human,true)}
 document.addEventListener('visibilitychange',watchView);for(const a of acts)addEventListener(a,human,{capture:true,passive:true});watchView();
 document.addEventListener('click',e=>{
   const a=info.channel!=='direct'&&e.target.closest?.('a[href]');
   if(a&&a.origin===location.origin&&!a.hash&&!a.hasAttribute('download')&&a.pathname!==location.pathname){
     const old=a.getAttribute('href');a.hash='de='+info.channel;setTimeout(()=>a.setAttribute('href',old),0);
   }
   if(e.target.closest?.('#bt-start,#reserve,#df-start'))hit('start');
   if(e.target.closest?.('a[href^="https://wa.me/"]'))hit('contact');
 },true);
 // Hasta qué parte se llena el formulario: 1 hotel, 2 fecha y turno, 3 datos del cliente, 4 pago y envío.
 // Solo se envía el número de la parte, nunca el contenido.
 const partOf=el=>{
   const k=el.id||'',n=el.name||'';
   if(/^(customer-pickup|bt-pickup|hotel|zone|q[0-4])$/.test(k)||n==='bf-how')return 1;
   if(/^(booking-date|bt-date|day|date)$/.test(k)||n==='turno'||n==='turn')return 2;
   if(/^(customer-(name|whatsapp|email|room|notes)|bt-(name|email|phone|room|count)|name|email|room)$/.test(k)||n==='found_via')return 3;
   if(n==='payment_method'||/^(bt-policy|method)$/.test(k))return 4;
   return 0;
 };
 let reached=0;
 function part(to){
   if(!to||to<=reached||choice==='no')return;
   hit('start');
   let from=reached,person=false;reached=to;
   try{
    const m=mayMark()?JSON.parse(localStorage.getItem(mark)):null;
    if(m?.d===today()&&m.s.includes(page)){
     person=true;m.l=m.l||{};from=m.l[page]||0;
     if(to<=from)return;
     m.l[page]=to;localStorage.setItem(mark,JSON.stringify(m));
    }
   }catch{}
   try{fetch(api.replace(/beditour_signal$/,'beditour_form_step'),{method:'POST',body:JSON.stringify({ev:{page,from,to,person}}),credentials:'omit',referrerPolicy:'no-referrer',
     headers:{apikey:key,'Content-Type':'application/json'},keepalive:true}).catch(()=>{})}catch{/* Never interrupt a booking. */}
 }
 const inForm=e=>e.isTrusted&&e.target.closest?.('#bt-form,#booking-form');
 for(const type of ['input','change'])document.addEventListener(type,e=>{if(inForm(e))part(partOf(e.target))},true);
 // Botones + y − de cantidad.
 document.addEventListener('click',e=>{const b=inForm(e)&&e.target.closest('button[type=button]'),f=b&&b.parentElement.querySelector('input[type=number]');if(f)part(partOf(f))},true);
 document.addEventListener('submit',e=>{if(e.target.matches('#bt-form,#booking-form')){part(4);hit('submit')}},true);
 async function send(event,extra={}){
   try{
    if(choice!=='yes'||localStorage.getItem(storage)!=='yes'||!sid)return;
    const ev={...info,event,session:sid,...extra};
    const r=await fetch(api,{method:'POST',body:JSON.stringify({ev}),credentials:'omit',referrerPolicy:'no-referrer',
     headers:{apikey:key,'Content-Type':'application/json'},keepalive:true,signal:AbortSignal.timeout(10000)});
    if(r.ok)return await r.json();
   }catch{/* Never interrupt a booking. */}
 }
 async function recordSocial(registered,initialSid){
   try{
    if(registered==null||choice!=='yes'||localStorage.getItem(storage)!=='yes'||sid!==initialSid||info.channel!=='social')return;
    const tags=new URLSearchParams(location.search),post=tags.get('bt_post');
    if(tags.get('utm_campaign')!=='beditours_social'||tags.get('utm_medium')!=='organic_social'||!/^[0-9a-f-]{36}$/i.test(post||''))return;
    await fetch(api.replace(/beditour_signal$/,'beditour_social_signal'),{method:'POST',body:JSON.stringify({p_session:sid,p_post:post}),credentials:'omit',referrerPolicy:'no-referrer',headers:{apikey:key,'Content-Type':'application/json'},keepalive:true,signal:AbortSignal.timeout(10000)});
   }catch{}
 }
 const ctaEl=document.getElementById('guia-cta'),originalCTA=ctaEl?.textContent;
 const box=document.createElement('div'),notice=document.createElement('p'),options=document.createElement('div');
 box.style.cssText='font:14px/1.45 system-ui;max-width:760px;margin:14px auto;padding:12px;color:#143b40;background:#f2faf7;border-radius:12px;text-align:center';
 const button=(text,cb)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=cb;
  b.style.cssText='display:inline-block;width:auto;min-height:40px;font:600 14px system-ui;padding:8px 14px;margin:4px;border-radius:10px;color:#075c57;background:white;border:1px solid #bfd5d0;cursor:pointer';options.append(b)};
 function render(){
  options.replaceChildren();notice.style.margin='0 0 6px';
  if(!choice){
   notice.textContent="Nous comptons les visites de façon anonyme. Pour ne pas compter deux fois la même personne, nous enregistrons sur cet appareil un marqueur valable un seul jour, qui indique que vous êtes déjà venu aujourd’hui, quels formulaires de réservation ont été ouverts ou envoyés et jusqu’où ils ont été remplis, jamais ce que vous écrivez. Il ne contient ni votre nom, ni vos données, ni identifiant et, en Europe, il n’est enregistré que si vous l’acceptez. Pouvons-nous améliorer le site ? Avec votre accord, nous mesurons pages vues, origine (y compris publication sociale), langue, performance et réservation. Identifiant de session et association de réservation jusqu'à 181 jours. Modifiez votre choix en bas de page. Si vous choisissez « Pas maintenant », cet appareil est aussi exclu du comptage anonyme.";
   button("Autoriser la mesure",()=>choose('yes'));button("Pas maintenant",()=>choose('no'));
  }else{
   notice.textContent=choice==='yes'?"Mesure facultative activée.":"Mesure facultative désactivée.";
   button("Modifier le choix",()=>{choice=null;render()});
  }
 }
 function choose(v){
  choice=v;
  try{localStorage.setItem(storage,v);if(v==='no'){localStorage.removeItem(mark);localStorage.removeItem(accepted);sessionStorage.removeItem(id);sessionStorage.removeItem(since);sid=null}}catch{return}
  render();if(v==='yes')start();
  else if(originalCTA&&ctaEl)ctaEl.textContent=originalCTA;
 }
 box.append(notice,options);
 const footer=document.querySelector('footer');
 if(!footer)return;
 footer.append(box);render();
 try{
  if(europe&&!choice&&localStorage.getItem(accepted)!=='yes'&&document.querySelector('#bt-form,#booking-form'))
   ask(()=>{try{localStorage.setItem(accepted,'yes')}catch{}},()=>choose('no'));
 }catch{}
 function ask(yes,no){
  const card=document.createElement('section'),text=document.createElement('p'),row=document.createElement('div');
  card.id='bt-aviso';card.setAttribute('aria-label',"Avis de mesure");
  card.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:29;box-sizing:border-box;max-width:420px;padding:12px 14px;font:14px/1.4 system-ui;color:#143b40;background:white;border:1px solid #bfd5d0;border-radius:14px;box-shadow:0 4px 18px #032f3133';
  text.style.margin='0 0 8px';row.style.cssText='display:flex;gap:8px';
  text.textContent="Pouvons-nous enregistrer sur cet appareil un marqueur anonyme d’un jour pour ne pas vous compter deux fois ? Cela nous aide à améliorer le site. Il n’enregistre ni votre nom ni vos données.";
  for(const [label,act] of [["Accepter",yes],["Non, merci",no]]){
   const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{card.remove();act()};
   b.style.cssText='flex:1;width:auto;min-height:42px;margin:0;padding:8px 10px;font:600 14px system-ui;border-radius:10px;color:#075c57;background:white;border:1px solid #075c57;cursor:pointer';row.append(b);
  }
  card.append(text,row);document.body.append(card);
 }
 function start(){
  try{
   if(!sid){sid=crypto.randomUUID();sessionStorage.setItem(id,sid);sessionStorage.setItem(since,String(Date.now()))}
   const ready=send('view'),initialSid=sid;
   ready.then(v=>recordSocial(v,initialSid));
   const cta=document.getElementById('guia-cta');
   if(cta)ready.then(v=>{if(choice==='yes'&&initialSid===sid&&v?.arm==='B')cta.textContent="Comparer excursions et prix"});
   if(started)return;started=true;
   const step=(event,extra)=>ready.then(()=>send(event,extra));
   document.addEventListener('click',e=>{
    if(e.target.closest('#bt-start,#reserve,#df-start'))step('start');
    if(e.target.closest('a[href^="https://wa.me/"]'))step('contact');
    if(e.target.closest('#guia-cta'))step('guide_click');
   },true);
   document.addEventListener('submit',e=>{if(e.target.matches('#bt-form,#booking-form'))step('submit')},true);
   window.addEventListener('bt-registered',e=>step('registered',{proof:e.detail.proof,ref:e.detail.ref}));
   const vitals={};let shift=0,first=0,last=0;
   const watch=(type,cb,extra={})=>{try{if(PerformanceObserver.supportedEntryTypes.includes(type))
     new PerformanceObserver(list=>list.getEntries().forEach(cb)).observe({type,buffered:true,...extra})}catch{}};
   watch('largest-contentful-paint',e=>vitals.lcp=Math.round(e.startTime));
   if(PerformanceObserver.supportedEntryTypes.includes('layout-shift'))vitals.cls=0;
   watch('layout-shift',e=>{if(e.hadRecentInput)return;
    if(e.startTime-last>1000||e.startTime-first>5000){shift=0;first=e.startTime}
    last=e.startTime;shift+=e.value;vitals.cls=Math.max(vitals.cls,Math.round(shift*1000)/1000)});
   watch('event',e=>{if(e.interactionId)vitals.inp=Math.max(vitals.inp||0,Math.round(e.duration))},{durationThreshold:40});
   addEventListener('pagehide',()=>{if(Object.keys(vitals).length)step('vitals',vitals)},{once:true});
  }catch{}
 }
 if(choice==='yes')start();
})();

