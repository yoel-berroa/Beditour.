import assert from "node:assert/strict";
import {checkinMail,checkinWhatsapp,checkinLink,morning,status,confirmed,proof,counts} from "../.github/beditours-notifications/verificacion.ts";
const x={reference:"BED-AAAAAAAAAAAA",customer:"Ana <b>",tour:"Lancha privada",date:"2026-12-24",email:"qa@example.invalid",phone:"+1 809 555 0101",consent:true,mail:true,people:5,hotel:"Hotel Riu República",lang:"es",link:"11111111-1111-4111-8111-111111111111",confirmed:null,lat:null,lng:null};
for(const lang of ["es","en","fr","pt","it","de"]){
 const m=checkinMail({...x,lang},"a@example.invalid"),wa=new URL(checkinWhatsapp({...x,lang}));
 assert(m.text.includes("/confirmar?l="+lang+"#"+x.link)&&!m.html.includes("<b>Ana")&&!/\{|undefined/.test(m.text)&&m.html.includes("&lt;b&gt;"));
 assert(wa.pathname==="/18095550101"&&wa.searchParams.get("text").endsWith(checkinLink({...x,lang})));
}
assert.equal(checkinWhatsapp({...x,consent:false}),null);
const many=Array.from({length:19},(_,i)=>({...x,lang:"fr",customer:"Cliente con nombre largo número "+i})),done={...x,confirmed:"2026-12-24T12:12:00Z",lat:18.36,lng:-68.83};
for(const list of [morning(x.date,many,many),status(x.date,[...many,done]),status(x.date,[...many,done],true)]){
 assert.equal(list.length,3);
 for(const m of list)assert(m.text.length<4000&&JSON.stringify(m.reply_markup).length<9000);
 assert.equal(list.flatMap(m=>m.reply_markup.inline_keyboard.flat()).filter(b=>b.url).length,19);
}
assert(counts([done,x,x]).includes("1 de 3 · Faltan: 2 (10 personas)")&&counts([done]).includes("No falta ninguno"));
assert(status(x.date,[])[0].text.includes("no hay clientes")&&status(x.date,[done]).length===1);
const note=confirmed(done,[done,x]);assert(note.text.includes("8:12")&&note.text.includes("18.36,-68.83")&&note.text.includes("Faltan: 1 (5 personas)")&&note.text.includes("🏨 Hotel Riu República"));
const list=status(x.date,[done,{...x,customer:"Luis",people:1}])[0].text;assert(list.includes("⏳ Luis · 1 persona\n🏨 Hotel Riu República")&&confirmed(done,Array(30).fill({...x,hotel:"H".repeat(200)})).text.length<4000&&!/undefined|null/.test(status(x.date,[{...x,people:null,hotel:null}])[0].text));
const p={...x,people:3,pickup:"Hotel",created:done.confirmed,total:195,received:195,received_at:done.confirmed,capture:"CAP1",checks:[{day:x.date,confirmed:done.confirmed,lat:18.36,lng:-68.83,accuracy:9,ip:"203.0.113.5",agent:"QA",statement:"Sí"}]};
assert(proof(p).includes("CAP1")&&proof(p).includes("203.0.113.5")&&proof({...p,checks:[]}).includes("no confirmó")&&!/undefined|null/.test(proof(p)));
console.log("Verificación: seis idiomas, WhatsApp con permiso, conteos, avisos y prueba OK");
