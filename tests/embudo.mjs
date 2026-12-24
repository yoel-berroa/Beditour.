import assert from "node:assert/strict";
import {bookingLines,bookingReport,stops} from "../.github/beditours-notifications/embudo.ts";
const st=(page,person,...n)=>n.map((v,i)=>({page,person,part:i+1,n:v}));
const d={from:"2026-12-18",to:"2026-12-24",total:{starts:14,submits:3,people:10,people_sent:2,people_left:8,loose:4,loose_sent:1},cases:[],
 tours:[{page:"/isla-saona",people:7,people_sent:2,m_people:7,m_people_sent:2,people_left:5,loose:0,loose_sent:0,loose_left:0},{page:"/lancha-privada",people:3,people_sent:0,m_people:3,m_people_sent:0,m_loose:4,m_loose_sent:1,people_left:3,loose:4,loose_sent:1,loose_left:3}],
 steps:[...st("/isla-saona",true,5,4,3,3),...st("/lancha-privada",true,1,1,0,0),...st("/lancha-privada",false,2,2,1,1)]};
assert.deepEqual(stops(d,d.tours[0],true),{only:2,at:[1,1,0,1]});assert.deepEqual(stops(d,d.tours[1],false),{only:2,at:[0,1,0,0]});
const t=bookingLines(d).join("\n");
for(const x of ["sin llenar nada · 4 personas","Empezaron a llenarlo y no lo enviaron · 4 personas","Solo abrieron, sin llenar nada: 2\n   Llenaron hasta: la fecha 1 · nombre y contacto 1 · forma de pago 1","Llenaron hasta: personas 1"])assert(t.includes(x),x+"\n"+t);
assert(!/undefined|NaN/.test(bookingReport(d,{...d,steps:undefined})));assert(bookingReport(d,d).length<4000);assert.equal(bookingLines({total:{}}).length,1);
console.log(t);
