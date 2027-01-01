// Bávaro Adventure Park: personas, paquete, persona sola en su vehículo, zona del hotel y turnos.
// calc() lo lee reservar.js. La base vuelve a comprobar paquete, turno e importe.
const el=id=>document.getElementById(id);
const money=n=>'US$'+n.toLocaleString('en-US');
const limit=el('pq-people').dataset,low=Number(limit.min),high=Number(limit.max);
let people=Math.max(2,low);
const chosen=()=>document.querySelector('input[name="paquete"]:checked');
const alone=el('pq-alone');
// Bayahibe y Miches: transporte con suplemento por cada 10 personas, solo en el primer turno.
const fare={Bayahibe:100,Miches:180};
const zone=()=>{
 // Quien va directo al parque no usa transporte: sin suplemento y con todos los turnos, esté o no su hotel en la lista.
 if(window.btTransport?.()==='own')return 'Punta Cana';
 // Sitio fuera de la lista: precio sin transporte; el traslado se fija al coordinar la recogida (el catamarán privado no pasa por ahí).
 if(el('bt-panel').dataset.tour!=='adventure-park-privado'&&window.beditoursFree?.())return 'Punta Cana';
 const v=el('bt-pickup').value,known=window.beditoursHotelZone?.(v);
 if(known)return fare[known]?known:'Punta Cana';
 return /miches|esmeralda/i.test(v.normalize('NFD').replace(/[\u0300-\u036f]/g,''))&&!/leyend|pr[ií]ncipe/i.test(v)?'Miches':/bayah[ií]be|dominicus|la romana|viva (palace|beach)|iberostar hacienda/i.test(v)?'Bayahibe':'Punta Cana';
};
// Miches o Bayahibe escritos a mano: su suplemento ya es conocido y se cobra como siempre.
window.btZoneKnown=()=>zone()!=='Punta Cana';
function calc(){
 const p=chosen().dataset,solo=Number(p.solo),origin=zone(),usd=Number(p.usd);
 const single=solo?riding():0,trip=(fare[origin]||0)*Math.ceil(people/10);
 const turno=document.querySelector('input[name="turno"]:checked')?.value||'';
 const total=people*usd+single*solo+trip;
 el('pq-people').textContent=people;
 document.querySelector('.qty-btn[data-delta="-1"]').disabled=people<=low;
 document.querySelector('.qty-btn[data-delta="1"]').disabled=people>=high;
 el('total').textContent="Totale: "+money(total);
 el('units').textContent=people+(people===1?" persona":" persone")+' × '+money(usd)+(single?' + '+money(single*solo)+" per guidare da soli":'')+(trip?' + '+money(trip)+" di trasporto":'');
 return {ok:true,valid:true,name:p.name,label:p.name,total,turno,origin,people,single,code:chosen().value,trip};
}
// Si solo queda una persona para compartir, también va sola: paga el suplemento y se le avisa.
const riding=()=>{const n=people===1?1:own()?Number(alone.value):0;return people-n===1?people:n};
const own=()=>document.querySelector('input[name="pq-own"]:checked').value==='si';
function vehicles(){
 const p=chosen().dataset,solo=Number(p.solo),kept=Number(alone.value);
 el('pq-solo').hidden=!solo;
 // Quien viaja sin compañía va solo en su unidad: no hace falta preguntarle.
 el('pq-ask').hidden=people===1;el('pq-many').hidden=people===1||!own();
 const list=Array.from({length:people},(_,i)=>i+1);
 alone.replaceChildren(...list.map(n=>new Option(n===1?"1 persona":n+" persone",n)));
 alone.value=String(Math.min(kept||1,people));
 el('pq-alone-note').textContent=!solo?'':(chosen().value.includes('b')?"Se qualcuno vuole guidare un buggy da solo, quella persona paga ":"Se qualcuno vuole guidare un Polaris da solo, quella persona paga ")+money(solo)+" in più. Il prezzo normale è condividendo il veicolo tra 2, 3 o 4 persone.";
 extra();
}
function extra(){
 const n=Number(alone.value),solo=Number(chosen().dataset.solo),left=people>1&&own()&&people-n===1,note=el('pq-left');
 note.hidden=!solo||people>1&&!left;
 note.textContent=people===1?"Guidi da solo, quindi il supplemento è già incluso nel totale.":left?"Resta una persona senza nessuno con cui condividere il veicolo, quindi guida da sola anche lei. Il supplemento si applica a tutte le "+people+" persone.":'';
}
// Fotos de cada actividad del paquete elegido (solo en combos y Full Access).
function photos(){
 const box=el('pq-fotos');if(!box)return;
 const code=chosen().value;box.hidden=code.length<2;
 box.querySelectorAll('[data-act]').forEach(f=>{f.hidden=!code.includes(f.dataset.act)});
}
// Quien va directo al parque: [llegada, inicio] de cada turno; el 4 es el de noche (propietario, 1/1/2027).
window.btParkOwn={1:['8:30 AM','9:00 AM'],2:['11:30 AM','12:00 PM'],3:['1:30 PM','2:00 PM'],4:['5:30 PM','6:00 PM']};
const luego=({"es":"La hora de recogida te la damos por WhatsApp","en":"We will send you the pickup time on WhatsApp","fr":"L’heure de prise en charge vous sera envoyée par WhatsApp","pt":"O horário da busca será enviado pelo WhatsApp","it":"L’orario del prelievo te lo inviamo su WhatsApp","de":"Die Abholzeit schicken wir per WhatsApp"})[document.documentElement.lang];
const sinHora=()=>{const h=window.beditoursHotel?.(el('bt-pickup').value);return h?!h.turnos:!!window.beditoursOutside?.()||!!window.beditoursFree?.()};
function shifts(){
 const max=Number(chosen().dataset.turnos),far=zone()!=='Punta Cana',times=window.beditoursHotel?.(el('bt-pickup').value)?.turnos;
 let open=0,exact='';
 // Quien va por su cuenta no tiene hora de recogida: ve la de estar en el parque, media hora antes de que empiece su turno.
 const solo=window.btTransport?.()==='own',llega=({"es":"Llega a las {h} · empieza a las {s}","en":"Arrive at {h} · starts at {s}","fr":"Arrivée à {h} · début à {s}","pt":"Chegue às {h} · começa às {s}","it":"Arriva alle {h} · inizia alle {s}","de":"Ankunft um {h} · Beginn um {s}"})[document.documentElement.lang];
 document.querySelectorAll('input[name="turno"]').forEach(r=>{
  const n=Number(r.value),ok=max===4?!far:n<=(far?1:max);
  r.closest('label').hidden=!ok;r.disabled=!ok;if(!ok)r.checked=false;else open++;
  const text=r.closest('label').querySelector('[data-hora]');
  text.dataset.rango??=text.textContent;
  const t=times?.[n-1],[h,m]=(t||'').split(':');
  const hour=t?(h%12||12)+':'+m+(h<12?' AM':' PM'):'';
  // Hotel sin hora en la hoja del parque, o fuera de la lista: elige el turno y la hora se le da después (propietario, 1/1/2027).
  text.textContent=solo?llega.replace('{h}',btParkOwn[n][0]).replace('{s}',btParkOwn[n][1]):t?"Prelievo dal tuo hotel: "+hour:sinHora()?luego:text.dataset.rango;
  if(r.checked)exact=hour;
 });
 // Hotel en la lista del parque: la hora ya se sabe y se dice, igual que en delfines. Si no, se confirma por WhatsApp.
 const later=el('pq-recogida');later.dataset.aviso??=later.textContent;later.hidden=solo;
 later.textContent=exact?"Ti veniamo a prendere alle "+exact+' · '+el('bt-pickup').value.trim():later.dataset.aviso;
 el('pq-turno').textContent=max===4?'':far?"Dal tuo hotel il prelievo è previsto solo per il primo turno.":max===1?"Il catamarano parte solo nel primo turno.":max===2?"Il Full Access richiede più tempo: solo primo o secondo turno.":'';
 const note=el('pq-zona'),trip=(fare[zone()]||0)*Math.ceil(people/10);
 note.hidden=!far;
 note.textContent=!far?'':max===4?"Da quella zona non è previsto il prelievo per l’esperienza notturna. Scrivici su WhatsApp.":"Il trasporto dalla tua zona aggiunge "+money(trip)+" per il gruppo.";
 el('bt-pickup').setCustomValidity(open?window.beditoursHotelError?.()||'':"Da quella zona non è previsto il prelievo per l’esperienza notturna. Scrivici su WhatsApp.");
}
// Cierre de reservas (salidas.js): desde Bayahibe o Miches y en el catamarán privado cierra la noche anterior; el resto, por turno.
window.btDayBefore=()=>zone()!=='Punta Cana'||el('bt-panel').dataset.tour==='adventure-park-privado';
window.btMaxShift=()=>Number(chosen().dataset.turnos);
function refresh(){vehicles();photos();shifts();calc();window.btCheckDay?.()}
document.querySelectorAll('.qty-btn').forEach(b=>b.addEventListener('click',()=>{people=Math.min(high,Math.max(low,people+Number(b.dataset.delta)));refresh()}));
document.querySelectorAll('input[name="paquete"],input[name="turno"],input[name="pq-own"]').forEach(r=>r.addEventListener('change',refresh));
alone.addEventListener('change',()=>{extra();calc()});
for(const type of ['input','change'])el('bt-pickup').addEventListener(type,refresh);
// La hora del parque para ese hotel queda en la reserva, para el propietario.
window.btTransportNote=()=>{
 const n=Number(document.querySelector('input[name="turno"]:checked')?.value),t=window.beditoursHotel?.(el('bt-pickup').value)?.turnos?.[n-1];
 return t?'\nHora de recogida según el parque: '+t:'\nHora de recogida: hotel fuera de la lista del parque, hay que consultarla.';
};
refresh();
