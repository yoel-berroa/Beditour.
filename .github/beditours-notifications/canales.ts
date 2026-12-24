// Resumen de «¿Cómo nos encontraste?»: reservas, pagos y dinero recibido por canal. Solo sumas, sin datos de clientes.
export const channels={facebook:"Facebook",instagram:"Instagram",tiktok:"TikTok",friend:"Recomendación de un amigo",google:"Búsqueda en Google",maps:"Google Maps",chatgpt:"ChatGPT",claude:"Claude",perplexity:"Perplexity",gemini:"Gemini",copilot:"Copilot",grok:"Grok",metaai:"Meta AI",other:"Otra opción",none:"Sin respuesta"};
export const spans={7:"Últimos 7 días",30:"Últimos 30 días",0:"Desde el inicio"};
const money=n=>"US$"+Number(n||0).toLocaleString("en-US");
const plural=(n,one,many)=>n+" "+(n===1?one:many);
const clean=s=>String(s??"").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g," ").trim().slice(0,120);
export function channelReport(d,days){
 const rows=Array.isArray(d?.rows)?d.rows:[],out=["📣 De dónde vienen los clientes",spans[days]||spans[30]];
 const sum=k=>rows.reduce((t,x)=>t+Number(x[k]||0),0);
 if(!rows.length)return out.concat("","Todavía no hay reservas en este periodo.","","La pregunta está en la web desde el 24/12/2026.").join("\n");
 out.push("","Total: "+plural(sum("bookings"),"reserva","reservas")+" · "+plural(sum("paid"),"pagada","pagadas")+" · "+money(sum("received")),"");
 for(const x of rows)out.push("• "+(channels[x.channel]||clean(x.channel))+"\n   "+plural(x.bookings,"reserva","reservas")+" · "+plural(x.paid,"pagada","pagadas")+" · "+money(x.received)+(x.cancelled>0?" · "+plural(x.cancelled,"cancelada","canceladas"):""));
 const notes=(Array.isArray(d.notes)?d.notes:[]).map(clean).filter(Boolean).slice(0,8);
 if(notes.length)out.push("","Lo que escribieron en «Otra opción»",...notes.map(n=>"• "+n));
 out.push("","«Pagadas» son las que ya tienen dinero recibido, incluido el anticipo de las privadas. El efectivo cuenta cuando lo confirmas. Las canceladas no entran en «reservas». Datos desde el 24/12/2026.");
 return out.join("\n");
}
