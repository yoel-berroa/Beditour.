import assert from "node:assert/strict";
import fs from "node:fs";
const live=fs.readFileSync('dispatcher.ts','utf8');
const t=live.slice(live.indexOf('const site='),live.indexOf('async function sendOne'));
const {whatsapp,details,envelope,buttons,dictionaries}=new Function('const sender="test@example.com";'+t+';return {whatsapp,details,envelope,buttons,dictionaries}')();
for(const lang of Object.keys(dictionaries)){
 for(const tour of ['Isla Saona','Isla Catalina','Santo Domingo','Samaná','Buggy','Lancha privada','Barco privado']){
  const x={lang,tour,reference:'BED-AAAAAAAAAAAA',customer:'Juan <script>',phone:'+18095550127',email:'test@example.com',date:'2026-12-28',method:'cash',status:'confirmed',total:175,received:0,paid:'pending',created:new Date(),people:3,origin:'Punta Cana',adults:2,children:1,infants:0,pickup:'Hotel & Spa',notes:'<img src=a>',deposit:0};
  if(tour==='Buggy')Object.assign(x,{shift:2,size:3,double:2,family:0});
  if(tour.includes('privad'))Object.assign(x,{size:3,method:'online',status:'pending',availability:'requested'});
  const url=new URL(whatsapp(x)),markup=buttons(x).inline_keyboard;
  assert.equal(url.hostname,'wa.me');assert.equal(url.pathname,'/18095550127');assert.match(url.searchParams.get('text'),/Juan <script>/);assert.match(url.searchParams.get('text'),/28\/12\/2026/);
  assert.equal(markup[0][0].url,url.href);assert.equal(new URL(markup[1][0].url).searchParams.get('reserva'),x.reference);
  const msg=envelope(x,false,x.email),admin=envelope(x,true,'admin@example.com');
  assert(!msg.html.includes('<script>'));assert(!admin.html.includes('<img'));assert(!msg.text.includes('undefined'));assert(msg.text.includes(dictionaries[lang][19]));
  if(x.availability)assert(msg.text.includes(dictionaries[lang][14]));
  if(x.shift)assert(msg.text.includes(dictionaries[lang][6]+': 2'));
  if(lang==='es')assert.equal(url.searchParams.get('text').replace(/\.$/,''),'Hola, Juan <script>. Te contactamos de Beditours con relación a tu reserva para '+tour+' del día 28/12/2026. Queremos coordinar la hora exacta de recogida desde tu hotel o punto de encuentro');
  assert.equal(whatsapp({...x,phone:'invalid'}),null);
 }
}
const source=fs.readFileSync('operations.ts','utf8');
const allowed=new Function("chat",source.slice(source.indexOf('function allowed('),source.indexOf('// Social AI: shares the existing authenticated private-chat'))+';return allowed')('123');
const message={chat:{id:123,type:'private'},from:{id:123,is_bot:false}};
assert(allowed({message}));assert(!allowed({message:{...message,chat:{type:"group",id:123}}}));assert(!allowed({message:{...message,from:{id:124}}}));
assert(!allowed({callback_query:{message:{...message,from:{is_bot:true}},from:{id:125}}}));
console.log('42 formularios multilingües, borradores, escape y acceso del bot OK');