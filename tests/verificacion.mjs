import assert from "node:assert/strict";
import {checkinMail,checkinWhatsapp,checkinLink,morning,status,confirmed,proof,counts,steps,photoNote,guideButtons} from "../.github/beditours-notifications/verificacion.ts";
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
// Fotos de asistencia: pasos, enlace del guía por excursión y PDF con las imágenes.
import {evidencePdf,jpegSize} from "../.github/beditours-notifications/disputas.ts";
import {readFileSync,writeFileSync} from "node:fs";
const g=(tour,n,extra={})=>({...x,tour,customer:n,reference:"BED-"+n.toUpperCase().padEnd(12,"0"),guide:"22222222-2222-4222-8222-22222222222"+tour.length,...extra}),dia=[g("Saona","Aa",{confirmed:done.confirmed,selfie:done.confirmed}),g("Saona","Bb"),g("Buggy","Cc",{group:done.confirmed})];
assert(steps(dia[0]).includes("✅ Check-in · 8:12")&&steps(dia[0]).includes("✅ Selfie del cliente · 8:12")&&steps(dia[0]).includes("⏳ Foto del guía"));
const gb=guideButtons(dia).flat();assert(gb.length===2&&gb[0].text.includes("Aa")&&new URL(gb[0].url).searchParams.get("text").includes("Cliente: Aa (5 personas)")&&new URL(gb[0].url).searchParams.get("text").endsWith("/foto#"+dia[0].guide),"solo las reservas que faltan");
assert(guideButtons([x]).length===0);
const st=status(x.date,dia);assert(st.length===2&&st[0].text.includes("Selfies: 1 de 3 · Con foto del guía: 1 de 3")&&st[1].text.includes("⏳ Bb (5 personas) · Saona")&&!st[1].text.includes("Cc"));
for(const m of morning(x.date,many,many.map(r=>({...r,guide:x.link,customer:"Ñandú ".repeat(20),tour:"Excursión á".repeat(9)}))))assert(m.text.length<4000&&JSON.stringify(m.reply_markup).length<9000);
const s1=photoNote({kind:"selfie",tour:"Saona",day:x.date,refs:[dia[0].reference],rows:dia}),s2=photoNote({kind:"grupo",tour:"Saona",day:x.date,refs:[dia[0].reference],rows:dia.map((r,i)=>i?r:{...r,group:done.confirmed})});
assert(s1.caption.includes("Selfie del cliente · 8:12")&&s1.reply_markup.inline_keyboard.length===3&&s2.caption.includes("Prueba completa")&&!s2.caption.includes("Bb")&&s2.reply_markup.inline_keyboard.length===2);
const jpg=new Uint8Array(readFileSync("assets/compartir/barco-privado.jpg")),z=jpegSize(jpg);assert(z.w>50&&z.h>50&&!jpegSize(new Uint8Array(20)));
const ph=[{id:dia[0].guide,kind:"selfie",taken:done.confirmed,sha:"a".repeat(64),ip:"203.0.113.5"},{id:x.link,kind:"grupo",taken:done.confirmed,sha:"b".repeat(64)}],pdf=evidencePdf({...p,payers:[],consents:[],photos:ph},ph.map(f=>({...f,...z,bytes:jpg})));
const txt=Buffer.from(pdf).toString("latin1"),kids=txt.match(/\/Kids \[([^\]]*)\]/)[1].match(/\d+ 0 R/g);assert(kids.length===Number(txt.match(/\/Count (\d+)/)[1])&&(txt.match(/DCTDecode/g)||[]).length===2);
if(process.env.PDF)writeFileSync(process.env.PDF,pdf);
assert(proof({...p,photos:ph}).includes("SELFIE DEL CLIENTE")&&proof(p).includes("Sin fotos de asistencia"));
// En efectivo solo hay check-in: ni selfie ni foto del guía.
{const e={...dia[0],photos:false,selfie:null,group:null},o={...dia[1],photos:true};
assert(steps(e).includes("Check-in")&&steps(e).includes("no hacen falta fotos")&&!steps(e).includes("Selfie"));
const m=JSON.stringify(status(x.date,[e]));assert(!m.includes("Al guía")&&!m.includes("FALTA LA FOTO")&&m.includes("Todos pagan en efectivo"));
const m2=JSON.stringify(status(x.date,[e,o]));assert(m2.includes("Selfies: 0 de 1")||m2.includes("Selfies: 1 de 1"));}
console.log("Verificación: seis idiomas, WhatsApp con permiso, conteos, avisos y prueba OK");
