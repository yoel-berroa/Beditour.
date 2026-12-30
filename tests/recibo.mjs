import assert from "node:assert/strict";
import {receiptMail,receiptCopy,receiptTelegram,receiptWhatsapp,cashButton,cashQuestion} from "../.github/beditours-notifications/recibo.ts";
const x={kind:"receipt",reference:"BED-AAAAAAAAAAAA",customer:"Ana <b>",tour:"Isla Saona",date:"2026-12-28",pickup:"Riu",people:2,phone:"+18095550101",email:"a@example.invalid",consent:true,lang:"es",total:130,amount:130,method:"cash",at:"2026-12-25T02:30:00Z"};
for(const lang of ["es","en","fr","pt","it","de","xx"])for(const v of [{},{method:"card",capture:"CAP"},{tour:"Lancha privada",amount:52,method:"paypal",part:"deposit"},{tour:"Barco privado",amount:78,prior:52,part:"full"}]){
 const m=receiptMail({...x,...v,lang},"b");assert(!/undefined|null|NaN|[{}]/.test(m.text+m.subject)&&!m.html.includes("<b>"));assert(m.text.includes("24/12/2026")&&m.text.includes("US$"+(v.amount||130)));}
assert.match(receiptMail({...x,tour:"Lancha privada",amount:52,lang:"en"},"b").text,/Balance due: US\$78/);
assert.match(receiptMail({...x,amount:78,prior:52,part:"full"},"b").text,/completo[\s\S]*Pagado: US\$78[\s\S]*Abono pagado antes: US\$52[\s\S]*Pendiente de pago: US\$0/);
assert.match(receiptMail(x,"b").text,/Número de recibo: REC-AAAAAAAAAAAA\nCódigo: BED-AAAAAAAAAAAA/);assert.match(receiptMail({...x,part:"full",prior:52,amount:78},"b").text,/REC-AAAAAAAAAAAA-2/);
const t=receiptTelegram(x);assert.match(t.text,/PAGO RECIBIDO · US\$130[\s\S]*Efectivo[\s\S]*Pendiente: US\$0/);assert(t.reply_markup.inline_keyboard[0][0].url.length<2000);
assert.match(receiptTelegram({...x,email:null}).text,/No dejó correo/);assert.equal(receiptWhatsapp({...x,consent:false}),null);
{const c=receiptCopy(x,"b","o@example.invalid");assert.deepEqual(c.to,["o@example.invalid"]);assert(c.text.includes("a@example.invalid")&&c.html.includes("Recibo de pago")&&!c.html.includes("<b>"))}
assert(cashButton(x).callback_data.length<=64);assert.match(cashQuestion(x),/US\$130/);{const m=receiptMail({...x,pickup:"United Petroleum · https://maps.app.goo.gl/yWowsPHGBg8uKm9B6"},"b").text;assert(m.includes("Punto de encuentro: United")&&!/hotel/i.test(m))}for(const lang of ["es","en","fr","pt","it","de"]){const m=receiptMail({...x,lang,tour:"Lancha privada",amount:52,part:"deposit",restLink:"https://beditours.com/pago#abc"},"b");assert(m.html.includes('href="https://beditours.com/pago#abc"')&&m.text.includes("https://beditours.com/pago#abc"))}
assert(!receiptMail({...x,restLink:"https://beditours.com/pago#abc"},"b").html.includes("pago#abc"));
assert(receiptMail({...x,part:"deposit",restLink:"https://beditours.com/pago#abc"},"b").text.includes("Pagar el resto: https"));
console.log("Recibos correctos");
