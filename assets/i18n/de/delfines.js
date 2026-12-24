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
  if(!r.ok||!result.ok)throw Error(result.code||'retry');
  return result;
 };
 const labels={requested:"Verfügbarkeit wird geprüft. Keine Abbuchung.",proposed:"Bitte prüfen Sie den Ersatztermin vor der Annahme.",confirmed:"Termin bestätigt",rejected:"Anfrage ohne Zahlung geschlossen"};
 const paidLabels={requested:"Zahlung erhalten. Wir bestätigen den Termin oder schlagen einen anderen vor.",proposed:"Zahlung erhalten. Prüfen Sie den Ersatztermin.",confirmed:"Termin bestätigt und Zahlung geprüft",rejected:"Anfrage geschlossen. Wir erstatten die Zahlung."};
 const cashLabels={requested:"Buchung erhalten. Sie zahlen bar am Tag der Aktivität, bei der Abholung oder bei Ankunft im Park. Wir bestätigen den Termin oder schlagen einen anderen vor.",proposed:"Bitte prüfen Sie den Ersatztermin vor der Annahme.",confirmed:"Termin bestätigt. Sie zahlen bar am Tag der Aktivität, bei der Abholung oder bei Ankunft im Park.",rejected:"Anfrage ohne Zahlung geschlossen"};
 const unpaid="Schließen Sie die Zahlung ab. Danach bestätigen wir den Termin oder schlagen einen anderen vor.";
 const newDay="Wir schlagen einen anderen Tag vor. Bitte prüfen Sie ihn vor der Annahme.",paidDay="Zahlung erhalten. Wir schlagen einen anderen Tag vor. Bitte prüfen Sie ihn vor der Annahme.",yesDay="Neuen Tag annehmen";
 const yesTurn=$('yes').textContent;
 const pick="Abholung",shift="Termin",alt="Alternative",choose="Wählen Sie ein Hotel aus der Liste.",badDate="Datum nicht verfügbar. Anderes Datum wählen oder per WhatsApp anfragen.",again="Status aktualisieren oder mit denselben Daten erneut versuchen.";
 const money=n=>'US$'+Number(n).toLocaleString('en-US');
 const methods=Object.fromEntries(Array.from($('method').options,o=>[o.value,o.text]));
 const qtyInputs=[0,1,2,3,4].map(i=>$('q'+i)),names=qtyInputs.map(i=>i.labels[0].firstChild.textContent);
 const clock=t=>{const [h,m]=String(t).split(':');return (h%12||12)+':'+m+(h<12?' AM':' PM')};
 const pickupTime=([time])=>pick+' '+clock(time);
 const slotName=n=>n==='B'?"Einziger Termin":shift+' '+n;
 const routeOrigin=r=>r?.zone==='Bayahibe'?'Bayahibe':'Punta Cana';
 const tokenRE=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
 let track=new URLSearchParams(location.hash.slice(1)).get('solicitud'),last,locked=false;
 async function follow(action='track',offer=null){
  if(locked)return;
  locked=true;$('shop').hidden=true;$('follow').hidden=false;$('reload').disabled=true;
  for(const id of ['yes','no','pay'])$(id).hidden=true;
  $('df-state').textContent='…';
  try{
   const r=await api({action,track,rev:offer?.rev,slot:offer?.offer}),d=r.details;
   const turn=n=>slotName(n)+' · '+pickupTime(d.route.slots[n]);
   $('df-state').textContent=r.reference+' · '+(d.state==='proposed'&&d.offer_date?(r.paid?paidDay:newDay):r.paid?paidLabels[d.state]:d.method==='cash'?cashLabels[d.state]:d.state==='requested'?unpaid:labels[d.state]);
   $('df-details').textContent=[r.date.split('-').reverse().join('/'),r.hotel+' · '+d.route.meeting,
    turn(d.final||d.requested),d.route.schedule_review&&d.state!=='confirmed'&&"Bisherige Abholzeit muss mit dem neuen Plan abgeglichen werden; Bestätigung vor der Zahlung.",d.offer&&[alt,d.offer_date&&d.offer_date.split('-').reverse().join('/'),turn(d.offer)].filter(Boolean).join(' · '),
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
 const gallery=document.querySelector('.gallery');
 for(const id of ['prev','next'])$(id).onclick=()=>{
  const i=(Math.round(gallery.scrollLeft/gallery.clientWidth)+(id==='next'?1:9))%10;
  gallery.scrollTo({left:i*gallery.clientWidth,behavior:'smooth'});
 };
 gallery.onscroll=()=>$('photo').textContent=(1+Math.round(gallery.scrollLeft/gallery.clientWidth))+' / 10';
 const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\bhotel\b/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 let routes={},selected='',current='',sending=false;
 function showHotel(){
  const query=clean(hotel.value),names=Object.keys(routes),name=names.find(h=>[h,...(routes[h].aliases||[])].some(a=>clean(a)===query));
  $('matches').replaceChildren();hotel.setCustomValidity(name?'':choose);
  if(!name&&query)for(const h of names.filter(h=>query.split(' ').every(k=>clean(h+' '+routes[h].zone).includes(k))).slice(0,6)){
   const b=document.createElement('button');b.type='button';b.textContent=h+' · '+routes[h].zone;
   b.onclick=()=>{hotel.value=h;showHotel()};$('matches').append(b);
  }
  if(name===current)return;
  current=name;selected='';$('slots').replaceChildren();
  $('meeting').textContent=name?routes[name].zone+' · '+routes[name].meeting:choose;
  $('route-notice').textContent=name?(routes[name].zone==='Bayahibe'?"Bayahibe: Montag und Donnerstag. Zuschlag im Gesamtpreis enthalten.":routes[name].schedule_review?"Bisherige Abholzeit muss mit dem neuen Plan abgeglichen werden; Bestätigung vor der Zahlung.":''):'';
  if(!name){$('slots').textContent=choose;checkDay();price();return}
  for(const [n,pair] of Object.entries(routes[name].slots)){
   const label=document.createElement('label'),input=document.createElement('input'),txt=document.createElement('div'),hint=document.createElement('small');
   input.type='radio';input.name='turn';input.value=n;input.required=true;
   input.onchange=()=>{selected=n};txt.textContent=slotName(n);hint.textContent=pickupTime(pair);
   txt.append(hint);label.append(input,txt);$('slots').append(label);
  }
  checkDay();price();
 }
 hotel.oninput=showHotel;
 const qty=()=>qtyInputs.map(el=>el.valueAsNumber||0);
 const unitRates=()=>{const t=routes[current]?.supplement||0;return [120+t,120+t,200+t,35+t,0]};
 const totalQuote=()=>qty().reduce((sum,n,i)=>sum+n*unitRates()[i],0);
 function price(){
  const q=qty(),n=q.reduce((a,b)=>a+b,0),unit=unitRates(),total=totalQuote();
  for(let i=0;i<4;i++)$('q'+i).labels[0].querySelector('small').textContent=money(unit[i]);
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
 function checkDay(){
  const [day,clock]=rd.format(new Date()).split(' ');
  date.min=new Date(Date.parse(day+'T00:00Z')+(clock>='23:59'?2:1)*86400000).toISOString().slice(0,10);
  const weekdays=routes[current]?.days;
  const invalid=!!date.value&&(date.value<date.min||/(12-25|01-01)$/.test(date.value)||Array.isArray(weekdays)&&!weekdays.includes(new Date(date.value+'T00:00:00Z').getUTCDay()));
  for(const input of $('slots').querySelectorAll('input')){input.disabled=invalid;if(invalid)input.checked=false}
  if(invalid)selected='';
  date.setCustomValidity(invalid?badDate:'');$('error').textContent=invalid?badDate:'';
 }
 date.oninput=date.onchange=checkDay;checkDay();price();
 form.onsubmit=async event=>{
  event.preventDefault();if(sending)return;
  checkDay();showHotel();if(!form.reportValidity())return;
  if(!price()){$('error').textContent="Mindestens einen kostenpflichtigen Eintritt wählen und Anzahl prüfen.";qtyInputs[0].focus();return}
  if(!current||!routes[current].slots[selected]){hotel.focus();return}
  const phone=window.beditoursPhone?.()||'';
  if(!phone||$('name').value.trim().split(/\s+/).length<2){$('error').textContent="Vor- und Nachnamen und WhatsApp-Nummer prüfen.";return}
  const body={origin:routeOrigin(routes[current]),quote_version:'dolphin-2026-12-21-v3',expected_total:totalQuote(),excursion_date:date.value,pickup:current,slot:selected,qty:qty(),payment_method:$('method').value,
   customer_name:$('name').value.trim(),whatsapp:phone,email:$('email').value.trim(),whatsapp_opt_in:$('wa').checked,contact:$('wa').checked?'whatsapp':'email',notes:'Idioma: '+lang,website:$('site').value};
  const signature=JSON.stringify(body);
  if(last?.signature!==signature)last={signature,id:crypto.randomUUID()};
  sending=true;$('fields').disabled=true;$('error').textContent='…';
  try{
   const result=await api({...body,...window.beditoursFound?.(),request_id:last.id});
   if(!tokenRE.test(result.tracking)||!result.reference)throw Error();
   track=result.tracking;
   window.dispatchEvent(new CustomEvent('bt-registered',{detail:{proof:last.id,ref:result.reference}}));
   history.replaceState(null,'',location.pathname+'#solicitud='+track);
   $('df-details').textContent=result.reference+' · '+money(result.total_usd);
   await follow();
   if(!$('pay').hidden)location.assign($('pay').href);
  }catch(err){$('fields').disabled=false;$('error').textContent=err.message==='NO_AVAILABILITY'?badDate:again}
  finally{sending=false}
 };
 fetch('/assets/delfines/hoteles.json?v=3',{cache:'no-store'}).then(r=>r.json()).then(data=>{
  routes=data;
  $('fields').disabled=false;showHotel();
 }).catch(()=>{$('error').textContent=again});
})();
