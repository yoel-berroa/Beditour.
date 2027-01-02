import assert from "node:assert/strict";
import fs from "node:fs";
import {jetMeeting,taxiStop} from './jetski.ts';
import {day} from './fecha.ts';
import * as K from './carta.ts';
import {parkName,parkRows,parkPickup,waHello} from './parque.ts';
const live=fs.readFileSync('dispatcher.ts','utf8');
const t=live.slice(live.indexOf('const site='),live.indexOf('async function sendOne'));
const {whatsapp,details,envelope,buttons,dictionaries,reservaTelegram}=new Function('jetMeeting','taxiStop','parkName','parkRows','parkPickup','waHello','day','K','const {INI,FIN,titulo,parrafos,boton,bloque,recuadro,pal,semana,aviso}=K;const sender="test@example.com";'+t+';return {whatsapp,details,envelope,buttons,dictionaries,reservaTelegram}')(jetMeeting,taxiStop,parkName,parkRows,parkPickup,waHello,day,K);
for(const lang of Object.keys(dictionaries)){
 for(const tour of ['Isla Saona','Isla Catalina','Santo Domingo','Samaná','Buggy','Lancha privada','Barco privado','Adventure Park · Polaris de noche']){
  const x={lang,tour,reference:'BED-AAAAAAAAAAAA',customer:'Juan <script>',consent:true,phone:'+18095550127',email:'test@example.com',date:'2026-12-28',method:'cash',status:'confirmed',total:175,received:0,paid:'pending',created:new Date(),people:3,origin:'Punta Cana',adults:2,children:1,infants:0,pickup:'Hotel & Spa',notes:'<img src=a>',deposit:0};
  if(tour==='Buggy')Object.assign(x,{shift:2,size:3,double:2,family:0,atv:1});
  if(tour.includes('privad'))Object.assign(x,{size:3,method:'online',status:'pending',availability:'requested'});
  const url=new URL(whatsapp(x)),all=buttons(x).inline_keyboard,markup=x.availability?all.slice(2):all;
  if(x.availability)assert.deepEqual(all[0].map(b=>b.callback_data),['pv:BED-AAAAAAAAAAAA:approve','pv:BED-AAAAAAAAAAAA:reject']);else assert(!JSON.stringify(all).includes('pv:'));
  assert.equal(url.hostname,'wa.me');assert.equal(url.pathname,'/18095550127');assert.match(url.searchParams.get('text'),/Juan <script>/);assert.match(url.searchParams.get('text'),lang==='en'?/Dec 28, 2026/:/28\/12\/2026/);
  assert.equal(markup[0][0].url,url.href);assert.equal(new URL(markup[1][0].url).searchParams.get('reserva'),x.reference);
  const msg=envelope(x,false,x.email),admin=envelope(x,true,'admin@example.com');
  assert(!msg.html.includes('<script>'));assert(!admin.html.includes('<img'));assert(!msg.text.includes('undefined'));assert(msg.text.includes(dictionaries[lang][19]));
  if(x.availability)assert(msg.text.includes(dictionaries[lang][14]));
  if(x.shift)assert(msg.text.includes(dictionaries[lang][6]+': 2 · 10:10 – 11:10 AM')&&/ATV[^:]*: 1/.test(msg.text)&&!msg.text.includes('Kayo'));
  {const t=url.searchParams.get('text'),bloques=t.split('\n\n');assert(bloques.length>=5&&bloques.every(b=>b.length<330)&&!/undefined|\{n\}/.test(t),t);if(lang==='es')assert(t.startsWith('Hola, Juan <script> 👋\n\nTe escribimos de *Beditours* por tu reserva:\n\n🏝️ *'+tour+'*\n📅 lunes 28/12/2026\n'),t)}
  {const g=reservaTelegram(x);assert(g.length<4000&&/<b>👤 CLIENTE<\/b>/.test(g)&&/<b>💵 PAGO<\/b>/.test(g)&&g.includes('Juan &lt;script&gt;')&&!g.includes('<script>')&&!/undefined/.test(g),g)}
  // Ningún dato de la reserva se pierde al repartirlo en bloques.
  for(const [k,v] of details(x,false).rows)if(![dictionaries[lang][8],dictionaries[lang][9]].includes(k)&&v!==0)assert(msg.text.includes(String(v)),lang+tour+k);
  assert.equal(whatsapp({...x,phone:'invalid'}),null);
  {const spot='United Petroleum · https://maps.app.goo.gl/yWowsPHGBg8uKm9B6',y={...x,pickup:spot},m=envelope(y,false,x.email);
   assert(new URL(whatsapp(y)).searchParams.get('text').includes(spot)&&m.text.includes(spot)&&m.html.includes('href="https://maps.app.goo.gl/yWowsPHGBg8uKm9B6"')&&!msg.text.includes('maps.app'));const later=jetMeeting(y).later;{const q=new URL(whatsapp(y)).searchParams.get("text")+m.text;assert(!/h[oô]tel/i.test(q),q)}const mail=jetMeeting(y).mail;assert(m.text.includes(mail)&&m.html.includes(mail)&&whatsapp(y).includes(encodeURIComponent(later))&&!msg.text.includes(later)&&!envelope(y,true,x.email).text.includes(later))}
  {const y={...x,origin:'Bayahibe'},url=taxiStop(y)?.url,m=envelope(y,false,x.email),w=new URL(whatsapp(y)).searchParams.get('text'),yes=['Isla Catalina','Santo Domingo'].includes(tour);
   assert.equal(!!url,yes);assert.equal(!!taxiStop(y),yes||['Isla Saona','Samaná'].includes(tour));if(tour==='Samaná')assert(m.text.includes(taxiStop(y).line)&&w.includes(taxiStop(y).line)&&!m.text.includes('maps.app')&&!m.text.includes('Benerito'));if(tour==='Isla Saona')assert(m.text.includes(taxiStop(y).line)&&w.includes(taxiStop(y).line)&&!m.text.includes('maps.app'));if(yes)assert(m.text.includes(url)&&m.text.includes('Hotel & Spa')&&w.includes(url)&&m.html.includes('href="'+url+'"'));assert.equal(taxiStop({...y,pickup:'Muelle · punto de encuentro'}),null);assert.equal(taxiStop(x),null)}
  const quiet={...x,consent:false},soft=envelope(quiet,false,x.email).text;assert(!JSON.stringify(buttons(quiet)).includes('wa.me/18095550127')&&envelope(quiet,true,'a@example.com').text.includes('no usa WhatsApp')&&!soft.includes(dictionaries[lang][19])&&!soft.includes('undefined'));
 }
}
for(const lang of Object.keys(dictionaries)){
 const x={lang,tour:'Lancha privada',reference:'BED-AAAAAAAAAAAA',customer:'QA',consent:true,phone:'+18095550127',email:'t@example.com',date:'2027-02-01',method:'online',status:'pending',availability:'approved',instant:true,link:'11111111-1111-4111-8111-111111111111',total:1050,received:0,deposit:0,paid:'pending',created:new Date(),people:3,size:3,pickup:'Hotel',origin:'Bayahibe'};
 const msg=envelope(x,false,x.email);assert(msg.text.includes('/pago#11111111')&&(lang==='es'||msg.text.includes('/'+lang+'/pago#'))&&!msg.text.includes('undefined')&&!msg.text.includes('Sin asignar'));
 const own=envelope({...x,link:null,availability:'secured'},true,'a@example.com').text;assert(own.includes('Sin asignar')&&!own.includes('/pago#'));
 assert(JSON.stringify(buttons({...x,availability:'secured'})).includes(':assign')&&!JSON.stringify(buttons({...x,vessel:'L1'})).includes(':assign'));
}
const source=fs.readFileSync('operations.ts','utf8');
const allowed=new Function("chat",source.slice(source.indexOf('function allowed('),source.indexOf('// Social AI: shares the existing authenticated private-chat'))+';return allowed')('123');
const message={chat:{id:123,type:'private'},from:{id:123,is_bot:false}};
assert(allowed({message}));assert(!allowed({message:{...message,chat:{type:"group",id:123}}}));assert(!allowed({message:{...message,from:{id:124}}}));
assert(!allowed({callback_query:{message:{...message,from:{is_bot:true}},from:{id:125}}}));
console.log('42 formularios multilingües, borradores, escape y acceso del bot OK');
for(const lang of Object.keys(dictionaries)){
 for(const state of ['requested','proposed','confirmed','rejected','paid']){
  const x={lang,reference:'BED-AAAAAAAAAAAA',tour:'Delfines en Punta Cana',pickup:'Aqua',date:'2090-04-10',phone:'+18095550101',consent:true,email:'test@example.invalid',customer:'QA <script>',people:6,total:454,track:'test-private',paid:state==='paid'?'paid':'pending',
   dolphin:{state:state==='paid'?'confirmed':state,requested:'3',rev:0,offer:state==='proposed'?'5':null,cost:123,qty:[1,1,1,1,2],route:{meeting:'Recepción',slots:{3:['09:30','10:40'],5:['12:00','13:10']}},method:'card'}};
  const msg=envelope(x,false,x.email),admin=envelope(x,true,'admin@example.invalid');
  assert(!/undefined|<script>|Costo del proveedor|Beneficio bruto|123/.test(msg.html));
  assert(msg.text.includes('#solicitud=test-private')&&admin.text.includes('Costo del proveedor')&&admin.text.includes('Beneficio bruto')&&!admin.text.includes('test-private'));
  const pickup=state==='proposed'?'12:00 PM':'9:30 AM';
  for(const body of [msg.text,msg.html,admin.text,admin.html,JSON.stringify(details(x,true).rows)]){
   assert(body.includes(pickup)&&!body.includes('10:40')&&!body.includes('13:10'));
  }
  if(state==='requested')assert.equal(buttons(x).inline_keyboard.flat().length,6);
  assert(!JSON.stringify(buttons({...x,consent:false})).includes('wa.me'));
 }
}
for(const lang of Object.keys(dictionaries)){
 const x={lang,reference:'BED-AAAAAAAAAAAA',tour:'Delfines en Punta Cana',pickup:'Viva',date:'2090-04-10',phone:'+18095550101',consent:true,email:'t@example.invalid',customer:'QA',people:2,total:270,track:'t',paid:'pending',dolphin:{state:'proposed',requested:'B',offer:'B',offer_date:'2090-04-13',rev:1,cost:1,qty:[0,2,0,0,0],route:{meeting:'Lobby',slots:{B:['08:45']}},method:'card'}};
 const msg=envelope(x,false,x.email).text;assert(msg.includes(day('2090-04-13',lang))&&msg.includes(day('2090-04-10',lang))&&msg.includes('8:45 AM')&&!msg.includes('undefined'));assert(JSON.stringify(buttons(x)).includes('list.1'));
}
console.log('Delfines · 30 pares de plantillas, separación de importes y botones OK');

const shortcut=live.slice(live.indexOf('async function visitShortcut()'),live.indexOf('async function health('));
const installShortcut=new Function('tg','chat',shortcut+';return visitShortcut');
let chatCommands=[{command:"menu",description:"Menú"},{command:"especial",description:"Acceso anterior"}],writes=0;
const owner=installShortcut(async(op,body)=>{
 assert.deepEqual(body.scope,{type:'chat',chat_id:'owner'});
 if(op==='getMyCommands')return {ok:true,data:{result:chatCommands}};
 assert.equal(op,'setMyCommands');
 chatCommands=body.commands;writes++;return {ok:true,data:{result:true}};
},'owner');
assert(await owner());assert(await owner());assert.equal(writes,1);
assert.deepEqual(chatCommands.map(c=>c.command),['menu','visitas','especial']);
chatCommands=[];assert(await owner());assert(chatCommands.some(c=>c.command==='hoy'));
assert.equal(await installShortcut(async op=>{assert.equal(op,'getMyCommands');return {ok:false}},'owner')(),false);
console.log('Atajo /visitas solo en el chat titular, registro idempotente y conservación de comandos OK');
// Buggy directo al rancho: sin hotel ni horario de recogida para el cliente y con el mapa del rancho.
for(const lang of ['es','en','fr','pt','it','de']){
 const x={lang,tour:'Buggy',reference:'BED-AAAAAAAAAAAA',customer:'QA',consent:true,phone:'+18095550127',email:'t@example.invalid',date:'2026-12-28',method:'cash',status:'confirmed',total:55,received:0,paid:'pending',created:new Date(),people:2,size:2,origin:'Punta Cana',adults:0,children:0,infants:0,pickup:'Rancho de los buggies · https://maps.google.com/?q=18.735775,-68.547382',notes:'',deposit:0,shift:1,atv:1},m=envelope(x,false,x.email),w=new URL(whatsapp(x)).searchParams.get('text');
 assert(!/h[oô]tel/i.test(m.text+w)&&!m.text.includes('7:10')&&!/undefined|null/.test(m.html+m.text+w)&&m.text.includes(jetMeeting(x).place)&&w.includes(jetMeeting(x).later)&&w.includes('https://maps.google.com/?q=18.735775,-68.547382')&&m.html.includes('href="https://maps.google.com/?q=18.735775,-68.547382"'));
 for(const [s,h] of [[1,'8:30 AM'],[2,'11:30 AM'],[3,'2:30 PM']]){const y={...x,shift:s},a=envelope(y,true,x.email).text;assert(envelope(y,false,x.email).text.includes(h)&&decodeURIComponent(whatsapp(y)).includes(h)&&a.includes('Rancho de los buggies')&&a.includes(h))}
 assert(envelope({...x,consent:false},false,x.email).text.includes('8:30 AM'));if(lang==='es')console.log(w+'\n---\n'+m.text);
}
// Adventure Park con hora de la hoja: correo y WhatsApp la dicen y no prometen darla después. Sin hora, todo sigue igual.
for(const lang of ['es','en','fr','pt','it','de'])for(const [h,want] of [['8:10','8:10 AM'],['12:10','12:10 PM'],['13:10','1:10 PM'],['17:30','5:30 PM']]){
 const x={lang,tour:'Adventure Park · Zip Line',reference:'BED-AAAAAAAAAAAA',customer:'QA',consent:true,phone:'+18095550127',email:'t@example.invalid',date:'2026-12-28',method:'cash',status:'confirmed',total:198,received:0,paid:'pending',created:new Date(),people:2,size:2,origin:'Punta Cana',adults:0,children:0,infants:0,pickup:'Barceló Bávaro Palace',notes:'Idioma: '+lang+'\nHora de recogida según el parque: '+h,deposit:0,park:{shift:1,solo:0}};
 const text=y=>new URL(whatsapp(y)).searchParams.get('text'),line=parkPickup(x).line,m=envelope(x,false,x.email);
 assert(line.includes(want)&&line.includes('Barceló Bávaro Palace')&&m.text.includes(line)&&m.html.includes(line)&&text(x).includes(line)&&!/[{}]|undefined/.test(text(x)));
 assert(!m.text.includes(dictionaries[lang][19])&&envelope({...x,consent:false},false,x.email).text.includes(line));
 for(const y of [{...x,notes:'Hora de recogida: hotel fuera de la lista del parque, hay que consultarla.'},{...x,tour:'Buggy'}])assert(parkPickup(y)===null&&envelope(y,false,y.email).text.includes(dictionaries[lang][19])&&!text(y).includes(line));
 if(h==='8:10')console.log(text(x));
}
// Directo al parque: correo y WhatsApp dicen a qué hora llegar y a qué hora empieza, sin hablar de recogida.
for(const lang of ['es','en','fr','pt','it','de'])for(const [shift,h,s] of [[1,'8:30 AM','9:00 AM'],[2,'11:30 AM','12:00 PM'],[3,'1:30 PM','2:00 PM'],[4,'5:30 PM','6:00 PM']]){
 const x={lang,tour:'Adventure Park · Zip Line',reference:'BED-AAAAAAAAAAAA',customer:'QA',consent:true,phone:'+18095550127',email:'t@example.invalid',date:'2027-02-10',method:'cash',status:'confirmed',total:198,received:0,paid:'pending',created:new Date(),people:2,size:2,origin:'Punta Cana',adults:0,children:0,infants:0,pickup:'Bávaro Adventure Park (llegada '+h+') · https://maps.google.com/?q=18.608065,-68.386690',notes:'',deposit:0,park:{shift,solo:0}};
 const wa=new URL(whatsapp(x)).searchParams.get('text');
 for(const m of [wa,envelope(x,false,x.email).text,envelope({...x,consent:false},false,x.email).text])assert(m.includes(h)&&m.includes(s)&&m.includes('?q=18.608065,-68.386690')&&!/[{}]|undefined/.test(m),m);
 assert(envelope(x,true,'a@example.com').text.includes(h));if(lang==='es'&&shift===3)console.log(wa);
}
console.log('Directo al parque OK');
// Delfines: el WhatsApp dice la hora del turno confirmado, pedido o propuesto; cerrado, no promete ninguna.
for(const lang of ['es','en','fr','pt','it','de']){
 const x=(state,more={})=>({lang,reference:'BED-AAAAAAAAAAAA',tour:'Delfines en Punta Cana',pickup:'Majestic Mirage',date:'2027-01-10',phone:'+18095550101',consent:true,email:'t@example.invalid',customer:'Juan',people:2,total:240,track:'t',paid:'pending',dolphin:{state,requested:'1',offer:null,final:null,rev:0,cost:1,qty:[2,0,0,0,0],route:{meeting:'Recepción',slots:{1:['07:50'],3:['09:50'],5:['12:20']}},method:'cash',...more}});
 const text=y=>new URL(whatsapp(y)).searchParams.get('text');
 for(const [y,h] of [[x('requested'),'7:50 AM'],[x('confirmed',{final:'5'}),'12:20 PM'],[x('proposed',{offer:'3',offer_date:'2027-01-12'}),'9:50 AM']]){
  const t=text(y);assert(t.includes(h)&&t.includes('Majestic Mirage, Recepción')&&!/[{}]|undefined|null/.test(t),t);assert(envelope(y,false,y.email).text.includes(h));if(y.dolphin.state==='proposed')assert(t.includes(day('2027-01-12',lang)));if(lang==='es')console.log(t+'\n');
 }
 assert(!/\d (AM|PM)/.test(text(x('rejected'))));
}
// Delfines por su cuenta: hora del programa y de llegada, punto en el mapa, sin recogida ni número de turno.
for(const lang of Object.keys(dictionaries))for(const state of ['requested','proposed','confirmed']){
 const x={lang,reference:'BED-AAAAAAAAAAAA',tour:'Delfines en Punta Cana',pickup:'Dolphin Explorer (va por su cuenta)',date:'2027-01-10',phone:'+18095550101',consent:true,email:'t@example.invalid',customer:'Juan',people:2,total:240,track:'t',paid:'pending',dolphin:{state,requested:'5',offer:state==='proposed'?'1':null,final:state==='confirmed'?'5':undefined,rev:0,cost:180,qty:[2,0,0,0,0],method:'cash',route:{own:true,meeting:'Cabeza de Toro, Punta Cana',slots:{1:['08:30'],3:['10:30'],5:['13:10']},starts:{1:'09:30',3:'11:30',5:'14:10'}}}};
 const wa=new URL(whatsapp(x)).searchParams.get('text'),mail=envelope(x,false,x.email).text,[a,s]=state==='proposed'?['8:30 AM','9:30 AM']:['1:10 PM','2:10 PM'];
 for(const m of [wa,mail])assert(m.includes(a)&&!m.includes(s)&&m.includes('?q=18.648560,-68.355780')&&!m.includes('por su cuenta')&&!/[{}]|undefined|null/.test(m),m);
 if(lang==='es'){console.log(wa+'\n');if(state==='confirmed')console.log(mail)}
 assert(envelope(x,true,'a@example.com').text.includes('Va por su cuenta'));
}
console.log('Delfines por su cuenta OK');
// Quien llega por su cuenta no lee «Salida: Punta Cana»: ve su punto de encuentro. Con recogida sí sale.
for(const lang of ['es','en','fr','pt','it','de'])for(const [tour,pickup] of [['Isla Saona','Muelle de Bayahíbe · punto exacto y hora por confirmar'],['Isla Catalina','Muelle de La Romana · punto exacto y hora por confirmar'],['Santo Domingo','Por su cuenta · Parque Nacional Los Tres Ojos, 10:20 a. m.'],['Samaná','Por su cuenta · punto y hora de encuentro por confirmar'],['Isla Saona','Majestic Mirage']]){
 const x={lang,tour,reference:'BED-AAAAAAAAAAAA',customer:'QA Prueba',consent:true,phone:'+18095550127',email:'t@example.invalid',date:'2027-02-01',method:'cash',status:'confirmed',total:130,received:0,paid:'pending',created:new Date(),people:2,origin:'Punta Cana',adults:2,children:0,infants:0,pickup,notes:'',deposit:0},hotel=pickup==='Majestic Mirage';
 for(const admin of [false,true]){const m=JSON.stringify(envelope(x,admin,x.email));if(!hotel&&/recogida|pickup|prise en charge|prelievo|abholung/i.test(m.replace(/hora exacta de recogida/g,'')))throw Error('recogida '+lang+' '+tour+' '+admin);if(m.includes('Punta Cana')!==hotel)throw Error('salida '+lang+' '+tour+' '+admin)}
}
console.log('Correo de quien llega por su cuenta OK');
{const x={lang:'es',tour:'Isla Saona',reference:'BED-AAAAAAAAAAAA',customer:'QA Prueba',consent:true,phone:'+18095550127',email:'t@example.invalid',date:'2027-02-01',method:'cash',status:'pending',total:390,received:0,paid:'pending',created:new Date(),people:6,origin:'Punta Cana',adults:6,children:0,infants:0,pickup:'Juan Dolio, Emotions',transfer:'pending',notes:'Idioma: es\nTransporte: recogida por coordinar (hotel o dirección fuera de la lista).\nSalida elegida: Santo Domingo. El total no incluye el transporte desde allí.',deposit:0};
 assert(envelope(x,false,x.email).text.includes('Salida: Santo Domingo'));assert(reservaTelegram(x).includes('Santo Domingo'));assert(new URL(whatsapp(x)).searchParams.get('text').includes('precio del traslado'));console.log('Recogida por coordinar: salida y traslado OK');}
