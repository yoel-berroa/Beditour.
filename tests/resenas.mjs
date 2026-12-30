import assert from "node:assert/strict";
import {question,email,whatsappLink,videoLink,message,reviewLink} from "../.github/beditours-notifications/reviews.ts";
const x={reference:"BED-AAAAAAAAAAAA",customer:"Ana <b>",tour:"Samaná",date:"2026-12-23",email:"qa@example.invalid",phone:"+1 809 555 0101",consent:true,lang:"es"};
for(const lang of ["es","en","fr","pt","it","de"]){
 const m=email({...x,lang},"a@example.invalid");
 assert(m.text.includes(reviewLink)&&!m.html.includes("<b>")&&!m.text.includes("{")&&m.text.includes("Samaná"));
}
assert.equal(question(x).reply_markup.inline_keyboard.flat().length,4);
assert(question({...x,email:"",consent:false}).reply_markup.inline_keyboard.flat().some(b=>b.callback_data==="rv:"+x.reference+":done"));
assert(!JSON.stringify(question({...x,consent:false})).includes(":wa"));
assert.equal(whatsappLink({...x,consent:false}),null);
assert(whatsappLink(x).startsWith("https://wa.me/18095550101?text="));
assert(question(x).reply_markup.inline_keyboard.flat().every(b=>b.callback_data.length<=64));
for(const lang of ["es","en","fr","pt","it","de"]){const u=decodeURIComponent(videoLink({...x,lang}));assert(u.startsWith("https://wa.me/18095550101?text=")&&u.includes("Ana <b>")&&u.includes("Samaná")&&!u.includes("{"))}
assert.equal(videoLink({...x,consent:false}),null);
console.log("Reseñas: seis idiomas, consentimiento de WhatsApp y botones OK");
