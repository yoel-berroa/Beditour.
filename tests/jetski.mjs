// Jet ski: tarifas y límites del servidor, botones del bot y mensajes al cliente. Sin red.
import assert from "node:assert/strict";import {readFileSync,writeFileSync,mkdtempSync} from "node:fs";import {tmpdir} from "node:os";import {join} from "node:path";import {stripTypeScriptTypes} from "node:module";
const src=readFileSync("supabase/functions/create-reservation/index.ts","utf8"),dir=mkdtempSync(join(tmpdir(),"jet-"));
writeFileSync(join(dir,"q.mjs"),stripTypeScriptTypes(src.slice(0,src.indexOf("const result=(r")))+"\nexport {quote};");
const {quote}=await import(join(dir,"q.mjs")),b=(s,a,c,o="Punta Cana")=>quote({tour:"jet-ski-punta-cana",origin:o,jetski_shift:s,jetski_single:a,jetski_double:c});
assert.equal(b(1,1,0).extra_usd,190);assert.equal(b(2,0,1).extra_usd,220);assert.deepEqual([b(1,0,5).extra_usd,b(1,0,5).group_size],[1100,10]);assert.deepEqual([b(1,2,3).extra_usd,b(1,2,3).group_size],[1040,8]);
for(const bad of [b(1,3,3),b(1,0,0),b(3,1,0),b(1,6,0),b(1,-1,2),b(1,1,0,"Bayahibe"),b(1,1.5,0)])assert.equal(bad,null);
writeFileSync(join(dir,"fecha.ts"),readFileSync(".github/beditours-notifications/fecha.ts","utf8"));
writeFileSync(join(dir,"parque.ts"),readFileSync(".github/beditours-notifications/parque.ts","utf8"));
writeFileSync(join(dir,"carta.ts"),readFileSync(".github/beditours-notifications/carta.ts","utf8"));
writeFileSync(join(dir,"j.mjs"),stripTypeScriptTypes(readFileSync(".github/beditours-notifications/jetski.ts","utf8")));
const {jetMeeting,jetAction,jetMail,jetWhatsapp,jetNote,jetName}=await import(join(dir,"j.mjs"));
const x={reference:"BED-0123456789AB",customer:"Ana Pérez",date:"2027-02-10",shift:1,single:1,double:2,people:5,phone:"+18095550100",email:"a@example.com",lang:"es",consent:true,total:630,method:"online",link:"11111111-1111-4111-8111-111111111111",state:"pending",free:5};
const run=async(op,patch={})=>{const seen=[];const m=await jetAction(x.reference,op,async p=>{seen.push(p.op);return {...x,...patch}});return {...m,seen,data:JSON.stringify(m.keys)}};
let m=await run("ask");assert.deepEqual(m.seen,["read"]);assert.match(m.data,/:yes/);assert.match(m.text,/Libres en ese turno: 5 de 5/);
m=await run("askno");assert.deepEqual(m.seen,["read"]);assert.match(m.data,/:no"/);
m=await run("yes",{done:true,state:"confirmed"});assert.deepEqual(m.seen,["yes"]);assert.match(m.text,/Quedan 2 de 5/);assert.match(m.data,/time:BED/);assert.match(decodeURIComponent(m.data),/pago#1111/);
m=await run("yes",{state:"full",free:1});assert.match(m.text,/ocupados 4 de 5/);assert.doesNotMatch(m.data,/wa\.me/);
m=await run("no",{done:true,state:"cancelled"});assert.match(m.text,/no se cobró nada/);assert.doesNotMatch(decodeURIComponent(m.data),/pago#/);
m=await run("yes",{state:"confirmed"});assert.match(m.text,/Ya estaba aceptada/);
for(const lang of ["es","en","fr","pt","it","de"]){
 const ok=jetMail({...x,lang,kind:"jet_ok"},"B"),no=jetMail({...x,lang,kind:"jet_no"},"B"),cash=jetMail({...x,lang,method:"cash",link:null,kind:"jet_ok"},"B");
 assert.match(ok.html,/pago#1111/);assert.doesNotMatch(no.text+cash.text,/pago#/);assert.ok(!/\{[ndha]\}|undefined/.test(ok.text+no.text+cash.text+jetWhatsapp({...x,lang},true)));assert.ok(jetNote[lang]&&jetName[lang]);
 assert.match(jetMail({...x,lang,customer:"<b>x</b>",kind:"jet_no"},"B").html,/&lt;b&gt;/);
}
const spot="Sunix gas station, near Coco Bongo · https://maps.app.goo.gl/hbzVThdJgLcX7adG8";
for(const lang of ["es","en","fr","pt","it","de"]){const y={...x,lang,pickup:spot,kind:"jet_ok"};for(const s of [jetMail(y,"B").text,jetMail(y,"B").html.replace(/<[^>]+>/g,""),decodeURIComponent(jetWhatsapp(y,true))])assert.ok(s.includes(spot)&&!s.includes("undefined"));assert.ok(!jetWhatsapp({...y},false).includes("maps.app"))}
assert.equal(jetMeeting({...x,pickup:"Riu Bambu"}),null);assert.match(jetMeeting({pickup:"Estación de combustible United Petroleum · https://maps.app.goo.gl/yWowsPHGBg8uKm9B6",lang:"es"}).button[1],/yWows/);assert.match(jetMail({...x,pickup:"Riu Bambu",kind:"jet_ok"},"B").text,/el lugar y la hora exacta/);
assert.equal(jetWhatsapp({...x,consent:false},true),null);console.log("jetski ok");
