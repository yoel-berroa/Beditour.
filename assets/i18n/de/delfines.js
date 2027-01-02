(()=>{
 'use strict';
 const $=id=>document.getElementById(id),form=$('bt-form'),hotel=$('hotel'),date=$('day');
 const tour='delfines-punta-cana',lang=document.documentElement.lang;
 const key='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhnaWl1dGRzdGdxZG9ydmRveXd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NjgyOTksImV4cCI6MjExMzE0NDI5OX0.-J0Ci45Z8U0Q6fyJoRl8EfWAQ3srT_QG5S38OkfE9GY';
 const api=async data=>{
  const r=await fetch('https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/create-reservation',{method:'POST',
   headers:{'Content-Type':'application/json',apikey:key,Authorization:'Bearer '+key},
   body:JSON.stringify({tour,...data}),cache:'no-store',signal:AbortSignal.timeout(23000)});
  const result=await r.json();
  if(!r.ok||!result.ok)throw Object.assign(Error(result.code||'retry'),{status:r.status});
  return result;
 };
 const labels={requested:"Verfügbarkeit wird geprüft. Keine Abbuchung.",proposed:"Bitte prüfen Sie den Ersatztermin vor der Annahme.",confirmed:"Termin bestätigt",rejected:"Anfrage ohne Zahlung geschlossen"};
 const paidLabels={requested:"Zahlung erhalten. Wir bestätigen den Termin oder schlagen einen anderen vor.",proposed:"Zahlung erhalten. Prüfen Sie den Ersatztermin.",confirmed:"Termin bestätigt und Zahlung geprüft",rejected:"Anfrage geschlossen. Wir erstatten die Zahlung."};
 const cashLabels={requested:"Buchung erhalten. Sie zahlen bar am Tag der Aktivität, bei der Abholung oder bei Ankunft im Park. Wir bestätigen den Termin oder schlagen einen anderen vor.",proposed:"Bitte prüfen Sie den Ersatztermin vor der Annahme.",confirmed:"Termin bestätigt. Sie zahlen bar am Tag der Aktivität, bei der Abholung oder bei Ankunft im Park.",rejected:"Anfrage ohne Zahlung geschlossen"};
 const unpaid="Schließen Sie die Zahlung ab. Danach bestätigen wir den Termin oder schlagen einen anderen vor.";
 const newDay="Wir schlagen einen anderen Tag vor. Bitte prüfen Sie ihn vor der Annahme.",paidDay="Zahlung erhalten. Wir schlagen einen anderen Tag vor. Bitte prüfen Sie ihn vor der Annahme.",yesDay="Neuen Tag annehmen";
 const yesTurn=$('yes').textContent;
 const pick="Abholung",alt="Alternative",choose="Wählen Sie ein Hotel aus der Liste.",onlyDays="Ab Hotels in Bayahibe gibt es Delfine nur montags und donnerstags. Wählen Sie eines dieser Daten:",badDate="Datum nicht verfügbar. Anderes Datum wählen oder per WhatsApp anfragen.",again="Status aktualisieren oder mit denselben Daten erneut versuchen.";
 const money=n=>'US$'+Number(n).toLocaleString('en-US');
 const methods=Object.fromEntries(Array.from($('method').options,o=>[o.value,o.text]));
 const qtyInputs=[0,1,2,3,4].map(i=>$('q'+i)),names=qtyInputs.map(i=>i.labels[0].firstChild.textContent);
 const clock=t=>{const [h,m]=String(t).split(':');return (h%12||12)+':'+m+(h<12?' AM':' PM')};
 const pickupTime=([time])=>pick+' '+clock(time);
 // Al cliente se le dice la hora, nunca el número de turno de las hojas de Dolphin Explorer (1, 3 y 5).
 const routeOrigin=r=>r?.zone==='Bayahibe'?'Bayahibe':'Punta Cana';
 // Quien va por su cuenta: la «ruta» es el parque, sin transporte. La hora de cada turno es la de estar en el parque para el check-in.
 const OWN='Dolphin Explorer (va por su cuenta)',parkMap='https://maps.google.com/?q=18.648560,-68.355780';
 const arrive="Sie müssen im Park sein um ";
 const turnText=(route,n)=>route.pending?turnName(route,n):route.own?arrive+clock(route.slots[n][0]):pickupTime(route.slots[n]);
 // Solo hay recogida en los 90 hoteles de las hojas de Dolphin Explorer. Con cualquier otro, la única opción es ir por su cuenta (propietario, 1/1/2027).
 // Los turnos sin hora (F[2] a F[5]) quedan solo para consultar las reservas hechas antes de esta regla.
 const F=({"es":["Mi hotel no está en la lista","Tu hotel no está en la lista de recogidas del parque de delfines. La única opción es ir por tu cuenta al parque.",["Primer turno · temprano en la mañana","Segundo turno · a media mañana","Tercer turno · al mediodía","Turno único · por la mañana","Turno único · a media mañana"],"La hora exacta de recogida te la damos por WhatsApp.","Abholung noch zu vereinbaren","Welches Zeitfenster bevorzugen Sie?","Elegir un hotel de la lista","Horario para quien va directo al parque:","Ir por mi cuenta al parque","Llega a las {h} · empieza a las {s}"],"en":["My hotel is not on the list","Your hotel is not on the dolphin park’s pick-up list. The only option is to get to the park on your own.",["First slot · early morning","Second slot · mid-morning","Third slot · around midday","Only slot · morning","Only slot · mid-morning"],"We will send you the exact pickup time on WhatsApp.","Pickup to be arranged","Which slot do you prefer?","Choose a hotel from the list","Times if you go straight to the park:","Get to the park on my own","Arrive at {h} · starts at {s}"],"fr":["Mon hôtel n’est pas dans la liste","Votre hôtel n’est pas dans la liste des prises en charge du parc des dauphins. La seule option est de venir au parc par vos propres moyens.",["Premier créneau · tôt le matin","Deuxième créneau · en milieu de matinée","Troisième créneau · vers midi","Créneau unique · le matin","Créneau unique · en milieu de matinée"],"L’heure exacte de prise en charge vous sera envoyée par WhatsApp.","Prise en charge à organiser","Quel créneau préférez-vous ?","Choisir un hôtel de la liste","Horaires si vous venez directement au parc :","Venir au parc par mes propres moyens","Arrivée à {h} · début à {s}"],"pt":["Meu hotel não está na lista","Seu hotel não está na lista de buscas do parque dos golfinhos. A única opção é ir ao parque por conta própria.",["Primeiro turno · cedo de manhã","Segundo turno · no meio da manhã","Terceiro turno · por volta do meio-dia","Turno único · de manhã","Turno único · no meio da manhã"],"O horário exato da busca será enviado pelo WhatsApp.","Busca a combinar","Qual turno você prefere?","Escolher um hotel da lista","Horários para quem vai direto ao parque:","Ir ao parque por conta própria","Chegue às {h} · começa às {s}"],"it":["Il mio hotel non è nella lista","Il tuo hotel non è nella lista dei prelievi del parco dei delfini. L’unica opzione è arrivare al parco per conto tuo.",["Primo turno · la mattina presto","Secondo turno · a metà mattina","Terzo turno · verso mezzogiorno","Turno unico · la mattina","Turno unico · a metà mattina"],"L’orario esatto del prelievo te lo inviamo su WhatsApp.","Prelievo da organizzare","Quale turno preferisci?","Scegli un hotel dalla lista","Orari per chi va direttamente al parco:","Arrivo al parco per conto mio","Arriva alle {h} · inizia alle {s}"],"de":["Mein Hotel steht nicht auf der Liste","Ihr Hotel steht nicht auf der Abholliste des Delfinparks. Die einzige Möglichkeit ist, selbst zum Park zu kommen.",["Erster Termin · früh am Morgen","Zweiter Termin · am Vormittag","Dritter Termin · gegen Mittag","Einziger Termin · am Morgen","Einziger Termin · am Vormittag"],"Die genaue Abholzeit schicken wir per WhatsApp.","Abholung wird vereinbart","Welchen Termin bevorzugen Sie?","Hotel aus der Liste wählen","Zeiten, wenn Sie direkt zum Park kommen:","Ich komme selbst zum Park","Ankunft um {h} · Beginn um {s}"]})[lang];
 const turnName=(route,n)=>F[2][n==='B'?3:Object.keys(route.slots).length===1?4:{1:0,3:1,5:2}[n]];
 const ownTimes=(route,n)=>F[9].replace('{h}',clock(route.slots[n][0]).replace(' ','\u00a0')).replace('{s}',clock(route.starts[n]).replace(' ','\u00a0'));
 let away=false;
 const outside=document.createElement('div'),why=document.createElement('strong'),hours=document.createElement('p'),solo=document.createElement('button'),back=document.createElement('button');
 outside.className='bf-note';outside.id='df-outside';outside.hidden=true;outside.setAttribute('role','status');
 why.textContent=F[1];why.style.color='#8a2f22';hours.style.cssText='white-space:pre-line;margin:8px 0 0;font-weight:600';
 solo.type=back.type='button';solo.textContent=F[8];solo.className='bt-hotel-solo';solo.style.cssText='display:block;width:100%;min-height:48px;margin:10px 0 0;padding:10px 14px;border:0;border-radius:12px;background:#075c57;color:#fff;font:inherit;font-weight:700;text-align:center;cursor:pointer';
 back.textContent=F[6];back.className='bt-hotel-back';back.style.cssText='display:block;min-height:44px;margin:4px 0 0;padding:0;border:0;background:none;box-shadow:none;color:#075c57;font:inherit;font-weight:700;text-decoration:underline;cursor:pointer';outside.append(why,hours,solo,back);$('df-hotel').append(outside);
 back.onclick=()=>{away=false;hotel.value='';showHotel();hotel.focus()};
 solo.onclick=()=>{away=false;hotel.value='';origins.find(o=>o.value==='own').click()};
 hotel.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==hotel&&!isOwn()&&!current&&clean(hotel.value)&&!$('matches').contains(document.activeElement)&&$('matches').children.length<2){away=true;showHotel()}},250));
 const tokenRE=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
 let track=new URLSearchParams(location.hash.slice(1)).get('solicitud'),last,locked=false;
 async function follow(action='track',offer=null){
  if(locked)return;
  locked=true;$('shop').hidden=true;$('follow').hidden=false;$('reload').disabled=true;
  for(const id of ['yes','no','pay'])$(id).hidden=true;
  $('df-state').textContent='…';
  try{
   const r=await api({action,track,rev:offer?.rev,slot:offer?.offer}),d=r.details;
   const turn=n=>turnText(d.route,n);
   $('df-state').textContent=r.reference+' · '+(d.state==='proposed'&&d.offer_date?(r.paid?paidDay:newDay):r.paid?paidLabels[d.state]:d.method==='cash'?cashLabels[d.state]:d.state==='requested'&&!d.route.free?unpaid:labels[d.state]);
   $('df-details').textContent=[r.date.split('-').reverse().join('/'),(d.route.own?'Dolphin Explorer':r.hotel)+(d.route.meeting?' · '+d.route.meeting:''),d.route.own&&parkMap,
    turn(d.final||d.requested),d.route.pending&&(r.time?pickupTime([r.time]):F[3]),d.route.schedule_review&&d.state!=='confirmed'&&"Bisherige Abholzeit muss mit dem neuen Plan abgeglichen werden; Bestätigung vor der Zahlung.",d.offer&&[alt,d.offer_date&&d.offer_date.split('-').reverse().join('/'),turn(d.offer)].filter(Boolean).join(' · '),
    ...d.qty.map((n,i)=>n&&names[i]+' × '+n),methods[d.method]+' · '+money(r.total)].filter(Boolean).join('\n');
   if(d.state==='proposed'){
    $('yes').hidden=$('no').hidden=false;$('yes').textContent=d.offer_date?yesDay:yesTurn;
    $('yes').onclick=()=>follow('accept',d);
    $('no').onclick=()=>{if(confirm($('no').textContent+'?'))follow('decline',d)};
   }
   if((d.state==='requested'||d.state==='confirmed')&&!r.paid&&d.method!=='cash'&&tokenRE.test(r.link)){
    $('pay').href=(lang==='es'?'':'/'+lang)+'/pago'+(d.method==='card'?'?metodo=tarjeta':'')+'#'+r.link;
    $('pay').hidden=false;
   }
  }catch{$('df-state').textContent=again}
  finally{locked=false;$('reload').disabled=false;$('follow').focus()}
 }
 $('reload').onclick=()=>follow();
 // Keep the floating chat clear of the quote, consent and payment controls.
 const chat=document.querySelector('.bt-whatsapp');
 if(chat&&'IntersectionObserver' in window){
  const regions=new Set();
  const observer=new IntersectionObserver(entries=>{
   for(const e of entries)e.isIntersecting?regions.add(e.target):regions.delete(e.target);
   chat.hidden=regions.size>0;
  });
  observer.observe($('reserva'));observer.observe($('follow'));
 }
 if(track){follow();return}
 const gallery=document.querySelector('.gallery'),photos=gallery.children.length;
 for(const id of ['prev','next'])$(id).onclick=()=>{
  const i=(Math.round(gallery.scrollLeft/gallery.clientWidth)+(id==='next'?1:photos-1))%photos;
  gallery.scrollTo({left:i*gallery.clientWidth,behavior:'smooth'});
 };
 gallery.onscroll=()=>$('photo').textContent=(1+Math.round(gallery.scrollLeft/gallery.clientWidth))+' / '+photos;
 const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\bhotel\b/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 let routes={},selected='',current='',sending=false;
 const origins=Array.from(document.querySelectorAll('input[name="bf-origin"]')),fromBay=()=>origins.find(o=>o.checked)?.value==='Bayahibe',isOwn=()=>origins.find(o=>o.checked)?.value==='own';
 const bayExtra=()=>Object.values(routes).find(r=>r.zone==='Bayahibe')?.supplement||0;
 const zoneNote=zone=>document.querySelectorAll('[data-bf-zone]').forEach(n=>{n.hidden=n.dataset.bfZone!==zone});
 // Al elegir turno se dice la hora de recogida de ese hotel.
 function pickNote(){
  const route=routes[current],pair=route?.slots[selected];
  $('df-pick').hidden=!pair;
  if(pair)$('df-pick').textContent=route.own?arrive+clock(pair[0])+'. '+ownTimes(route,selected)+'.':"Wir holen Sie ab um "+clock(pair[0])+' · '+current+' · '+route.meeting;
 }
 for(const o of origins)o.onchange=()=>{
  zoneNote('');
  if(away&&!isOwn())showHotel();
  else if(isOwn()||current===OWN||current&&(routes[current].zone==='Bayahibe')!==fromBay()){hotel.value='';showHotel()}
  price();
 };
 $('df-start').onclick=()=>{
  if(!price()){$('bf-need').textContent="Geben Sie an, wie viele Personen mitkommen.";return}
  $('bf-need').textContent='';$('df-rest').hidden=false;$('df-rest').scrollIntoView({behavior:'smooth',block:'start'});
 };
 function showHotel(){
  const own=isOwn(),query=clean(hotel.value),names=Object.keys(routes).filter(h=>h!==OWN),listed=names.find(h=>[h,...(routes[h].aliases||[])].some(a=>clean(a)===query)),name=own?OWN:listed;
  hotel.disabled=$('room').disabled=own;$('df-hotel').hidden=$('room').closest('label').hidden=own;$('df-own').hidden=!own;$('df-where').textContent=own?"Anfahrt zum Park":"Wo übernachten Sie?";
  $('matches').replaceChildren();if(own||listed)away=false;outside.hidden=own||!away||!!listed;if(!outside.hidden)hours.textContent=F[7]+'\n'+Object.keys(routes[OWN].slots).map(n=>ownTimes(routes[OWN],n)).join('\n');hotel.setCustomValidity(name?'':choose);
  if(!name&&!away&&query)for(const h of names.filter(h=>query.split(' ').every(k=>clean(h+' '+routes[h].zone+' '+(routes[h].aliases||[]).join(' ')).includes(k))).slice(0,6)){
   const b=document.createElement('button');b.type='button';b.textContent=h+' · '+routes[h].zone;
   b.onclick=()=>{hotel.value=h;showHotel()};$('matches').append(b);
  }
  // La última opción de la lista.
  if(!name&&!away){
   const b=document.createElement('button');b.type='button';b.textContent=F[0];
   b.onclick=()=>{away=true;hotel.value='';showHotel()};$('matches').append(b);
  }
  if(name===current)return;
  current=name;selected='';$('slots').replaceChildren();
  if(name&&!own){const zone=routes[name].zone==='Bayahibe'?'Bayahibe':'Punta Cana',card=origins.find(o=>o.value===zone);zoneNote(card.checked?'':zone);card.checked=true}
  date.disabled=$('day-open').disabled=!name;$('day-help').hidden=!!name;
  $('meeting').textContent=name?[routes[name].zone,routes[name].meeting].filter(Boolean).join(' · '):choose;
  $('route-notice').textContent=name?(routes[name].zone==='Bayahibe'?"Bayahibe: Montag und Donnerstag. Zuschlag im Gesamtpreis enthalten.":routes[name].schedule_review?"Bisherige Abholzeit muss mit dem neuen Plan abgeglichen werden; Bestätigung vor der Zahlung.":''):'';
  $('df-turn').textContent=name&&Object.keys(routes[name].slots).length===1?"Ihre Uhrzeit":"Welche Uhrzeit bevorzugen Sie?";
  if(!name){$('slots').textContent=choose;checkDay();price();return}
  for(const [n,pair] of Object.entries(routes[name].slots)){
   const label=document.createElement('label'),input=document.createElement('input'),txt=document.createElement('div');
   input.type='radio';input.name='turn';input.value=n;input.required=true;
   input.onchange=()=>{selected=n;pickNote()};txt.textContent=own?ownTimes(routes[name],n):pickupTime(pair);
   label.append(input,txt);$('slots').append(label);
  }
  checkDay();price();
 }
 hotel.oninput=()=>{away=false;showHotel()};
 const qty=()=>qtyInputs.map(el=>el.valueAsNumber||0);
 const unitRates=()=>{const t=current?routes[current].supplement||0:fromBay()?bayExtra():0;return [120+t,120+t,200+t,35+t,0]};
 const totalQuote=()=>qty().reduce((sum,n,i)=>sum+n*unitRates()[i],0);
 function price(){
  const q=qty(),n=q.reduce((a,b)=>a+b,0),unit=unitRates(),total=totalQuote();
  for(let i=0;i<4;i++)$('q'+i).labels[0].querySelector('small').textContent=money(unit[i]);
  if(total>0)$('bf-need').textContent='';
  $('people').textContent=n;$('sum').textContent=money(total);
  qtyInputs.forEach(el=>{el.previousElementSibling.disabled=el.valueAsNumber<=0;el.nextElementSibling.disabled=n>=1000});
  return n<=1000&&total>0;
 }
 qtyInputs.forEach((input,i)=>{
  input.oninput=price;
  for(const b of input.parentElement.querySelectorAll('button')){
   b.setAttribute('aria-label',b.getAttribute('aria-label')+' · '+names[i]);
   b.onclick=()=>{input.value=Math.max(0,(input.valueAsNumber||0)+Number(b.dataset.delta));price()};
  }
 });
 const rd=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Santo_Domingo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 let closed=()=>false,offDay=()=>false;
 // Cada turno cierra 1 hora antes de su recogida (o del check-in, si va por su cuenta). La base lo vuelve a comprobar.
 const shutAt=n=>{const [h,m]=routes[current].slots[n][0].split(':');return String(h-1).padStart(2,'0')+':'+m};
 function checkDay(){
  const [day,clock]=rd.format(new Date()).split(' ');
  const openToday=!!current&&Object.keys(routes[current].slots).some(n=>clock<shutAt(n));
  date.min=new Date(Date.parse(day+'T00:00Z')+(openToday?0:86400000)).toISOString().slice(0,10);
  const shut=n=>date.value===day&&clock>=shutAt(n);
  const weekdays=routes[current]?.days;
  closed=d=>d<date.min||/(12-25|01-01)$/.test(d);offDay=d=>Array.isArray(weekdays)&&!weekdays.includes(new Date(d+'T00:00:00Z').getUTCDay());
  const wrongDay=!!date.value&&offDay(date.value),invalid=!!date.value&&(closed(date.value)||wrongDay);
  for(const input of $('slots').querySelectorAll('input')){
   const late=!invalid&&shut(input.value),label=input.closest('label');let tag=label.querySelector('.sal-cerrado');
   input.disabled=invalid||late;if(input.disabled)input.checked=false;
   if(late&&!tag){tag=document.createElement('small');tag.className='sal-cerrado';tag.textContent="Für heute geschlossen";label.append(tag)}
   if(tag)tag.hidden=!late;label.classList.toggle('sal-turno-cerrado',late);
   if(late&&selected===input.value)selected='';
  }
  if(invalid)selected='';
  // Un solo turno: se marca solo.
  else{const only=$('slots').querySelectorAll('input');if(only.length===1&&!only[0].disabled){only[0].checked=true;selected=only[0].value}}
  pickNote();
  date.setCustomValidity(invalid?wrongDay?onlyDays.replace(/[^.]*:$/,'').trim():badDate:'');$('error').textContent='';
  // El aviso va junto a la fecha. Si el hotel no tiene salida ese día, se ofrecen las próximas fechas válidas.
  const notice=$('day-notice');notice.hidden=!invalid;notice.textContent=invalid?wrongDay?onlyDays:badDate:'';
  if(wrongDay){
   const from=Date.parse((date.value>date.min?date.value:date.min)+'T00:00Z'),row=document.createElement('div');
   for(let i=0;i<30&&row.children.length<4;i++){
    const next=new Date(from+i*86400000),iso=next.toISOString().slice(0,10);
    if(closed(iso)||offDay(iso))continue;
    const b=document.createElement('button');b.type='button';b.textContent=new Intl.DateTimeFormat(lang,{timeZone:'UTC',weekday:'long',day:'numeric',month:'long'}).format(next);
    b.onclick=()=>{date.value=iso;checkDay()};row.append(b);
   }
   notice.append(row);
  }
 }
 date.oninput=date.onchange=checkDay;checkDay();price();
 // La tira de días de la reserva (diseno.js) usa la misma regla que el calendario.
 window.btDayProblem=d=>current?closed(d)||offDay(d)?'x':'':null;
 // Calendario propio: el del navegador no puede cerrar días sueltos. Solo se pueden tocar los días con salida del hotel elegido.
 if(window.HTMLDialogElement?.prototype.showModal){
  const dlg=document.createElement('dialog');dlg.className='salidas-modal';dlg.setAttribute('aria-labelledby','day-title');
  dlg.innerHTML="<div class=\"sal-head\"><h2 id=\"day-title\">Besuchsdatum</h2><button type=\"button\" aria-label=\"Kalender schließen\">×</button></div><p class=\"sal-copy\"></p><div class=\"sal-month\"><button type=\"button\" aria-label=\"Vorheriger Monat\">‹</button><strong aria-live=\"polite\"></strong><button type=\"button\" aria-label=\"Nächster Monat\">›</button></div><div class=\"sal-labels\" aria-hidden=\"true\"></div><div class=\"sal-days\"></div><p class=\"sal-note\">Durchgestrichene Tage sind geschlossen.</p>";
  document.body.append(dlg);
  const [shut,prev,next]=dlg.querySelectorAll('button'),grid=dlg.querySelector('.sal-days'),iso=d=>d.toISOString().slice(0,10);
  const fmt=o=>new Intl.DateTimeFormat(lang,{timeZone:'UTC',...o}),monthName=fmt({month:'long',year:'numeric'}),full=fmt({dateStyle:'full'}),short=fmt({weekday:'short'});
  for(let i=0;i<7;i++){const s=document.createElement('span');s.textContent=short.format(new Date(Date.UTC(2024,0,1+i)));dlg.querySelector('.sal-labels').append(s)}
  let month;
  const draw=()=>{
   const m=iso(month).slice(0,7);dlg.querySelector('strong').textContent=monthName.format(month);prev.disabled=m<=date.min.slice(0,7);
   grid.replaceChildren();
   for(let d=new Date(month);iso(d).slice(0,7)===m;d.setUTCDate(d.getUTCDate()+1)){
    const value=iso(d),b=document.createElement('button');b.type='button';b.textContent=d.getUTCDate();b.dataset.day=value;
    if(d.getUTCDate()===1)b.style.gridColumnStart=String((d.getUTCDay()+6)%7+1);
    b.disabled=closed(value)||offDay(value);if(value<date.min)b.className='past';
    b.setAttribute('aria-label',full.format(d));b.setAttribute('aria-pressed',String(value===date.value&&!b.disabled));
    b.onclick=()=>{date.value=value;dlg.close();checkDay()};grid.append(b);
   }
  };
  const move=n=>{month.setUTCMonth(month.getUTCMonth()+n);draw()};
  shut.onclick=()=>dlg.close();prev.onclick=()=>move(-1);next.onclick=()=>move(1);
  dlg.onclick=e=>{if(e.target===dlg){const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close()}};
  const open=e=>{
   e.preventDefault();if(date.disabled||dlg.open)return;
   checkDay();dlg.querySelector('.sal-copy').textContent=$('route-notice').textContent;
   month=new Date((date.value>=date.min?date.value:date.min).slice(0,7)+'-01T00:00:00Z');draw();
   if(!grid.querySelector(':enabled'))move(1);
   dlg.showModal();(grid.querySelector('[aria-pressed=true]')||grid.querySelector(':enabled')||next).focus({preventScroll:true});
  };
  $('day-open').onclick=open;date.addEventListener('click',open);
  date.addEventListener('keydown',e=>{if(e.key==='F4'||e.altKey&&e.key==='ArrowDown')open(e)});
 }else $('day-open').hidden=true;
 form.onsubmit=async event=>{
  event.preventDefault();if(sending)return;
  checkDay();showHotel();if(!form.reportValidity())return;
  if(!price()){$('error').textContent="Mindestens einen kostenpflichtigen Eintritt wählen und Anzahl prüfen.";qtyInputs[0].focus();return}
  if(!current||!routes[current].slots[selected]){hotel.focus();return}
  const phone=window.beditoursPhone?.()||'';
  if(!phone||$('name').value.trim().split(/\s+/).length<2){$('error').textContent="Vor- und Nachnamen und WhatsApp-Nummer prüfen.";return}
  const body={origin:routeOrigin(routes[current]),quote_version:'dolphin-2026-12-21-v3',expected_total:totalQuote(),excursion_date:date.value,pickup:current,slot:selected,qty:qty(),payment_method:$('method').value,
   customer_name:$('name').value.trim(),whatsapp:phone,email:$('email').value.trim(),whatsapp_opt_in:true,contact:'whatsapp',notes:'Idioma: '+lang,website:$('site').value};
  const signature=JSON.stringify(body);
  if(last?.signature!==signature)last={signature,id:window.btOnce?.id('d'+signature)||crypto.randomUUID()};
  const send=$('send'),sendText=send.textContent;
  sending=true;$('fields').disabled=true;$('error').textContent="Bitte diese Seite nicht schließen oder neu laden.";form.setAttribute('aria-busy','true');send.setAttribute('aria-busy','true');send.textContent="Wird erfasst…";
  try{
   const send=human=>api({...body,...window.beditoursFound?.(),request_id:last.id,...(human?{human}:{})});
   let result;
   try{result=await send()}catch(err){
    // Freno contra reservas falsas: hay que comprobar que es una persona.
    if(err.message!=='HUMAN')throw err;
    $('error').textContent='';let human;
    try{human=await(await import('/humano.js?v=1')).humano($('error'))}catch{$('fields').disabled=false;return}
    result=await send(human);
   }
   if(!tokenRE.test(result.tracking)||!result.reference)throw Error();
   track=result.tracking;
   window.dispatchEvent(new CustomEvent('bt-registered',{detail:{proof:last.id,ref:result.reference}}));
   history.replaceState(null,'',location.pathname+'#solicitud='+track);
   $('df-details').textContent=result.reference+' · '+money(result.total_usd);
   await follow();
   if(!$('pay').hidden)location.assign($('pay').href);
  }catch(err){if(err.status===409&&err.message!=='NO_AVAILABILITY'&&last){window.btOnce?.forget(last.id);last=null}$('fields').disabled=false;$('error').textContent=err.message==='NO_AVAILABILITY'?badDate:again}
  finally{sending=false;form.removeAttribute('aria-busy');send.removeAttribute('aria-busy');send.textContent=sendText}
 };
 fetch('/assets/delfines/hoteles.json?v=5',{cache:'no-store'}).then(r=>r.json()).then(data=>{
  routes=data;
  routes[OWN]={own:true,zone:'Va por su cuenta',meeting:'Cabeza de Toro, Punta Cana',starts:{1:'09:30',3:'11:30',5:'14:10'},slots:{1:['08:30'],3:['10:30'],5:['13:10']}};
  $('fields').disabled=false;showHotel();
  // Si en la portada eligió ir por su cuenta, ya viene marcado.
 }).catch(()=>{$('error').textContent=again});
})();
