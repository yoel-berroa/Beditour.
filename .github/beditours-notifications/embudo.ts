// Reservas empezadas y no enviadas, por excursión. Solo sumas anónimas de bt_growth.hits:
// no hay nombre, teléfono, hora ni recorrido de una persona concreta.
const names={"/isla-saona":"Isla Saona","/saona-vip-4-playas":"Saona Vip 4 playas","/isla-catalina":"Isla Catalina","/santo-domingo":"Santo Domingo","/samana":"Samaná","/buggy":"Buggy","/delfines-punta-cana":"Delfines","/barco-privado":"Barco privado","/lancha-privada":"Lancha privada"};
const channels={direct:"directo",google:"Google",bing:"Bing",search:"otro buscador",social:"redes sociales",paid:"publicidad",chatgpt:"ChatGPT",perplexity:"Perplexity",claude:"Claude",gemini:"Gemini",copilot:"Copilot",other:"otra web"};
const langs={es:"español",en:"inglés",fr:"francés",pt:"portugués",it:"italiano",de:"alemán",other:"otro idioma"};
const list=a=>Array.isArray(a)?a:[];
const name=p=>names[p]||String(p).slice(0,60);
const day=d=>String(d).slice(0,10).split("-").reverse().slice(0,2).join("/");

export function bookingLines(d){
 const t=d?.total||{};
 if(!(t.starts>0)&&!(t.submits>0))return ["Nadie abrió el formulario de reserva."];
 const out=["Abrieron el formulario · "+t.starts,"Lo enviaron · "+t.submits,"Se quedaron a medias · "+t.left];
 const tours=list(d.tours).filter(x=>x.left>0);
 if(tours.length)out.push("","Dónde se quedaron a medias",...tours.slice(0,9).map(x=>"• "+name(x.page)+" · "+x.left+" de "+x.starts));
 return out;
}
export function bookingReport(yesterday,week){
 const out=["📝 Reservas a medias · beditours.com","","AYER ("+day(yesterday.to)+")",...bookingLines(yesterday),"","ÚLTIMOS 7 DÍAS (con hoy)",...bookingLines(week)];
 const cases=list(week.cases).slice(0,6);
 if(cases.length)out.push("","Para revisar",...cases.map(x=>"• "+day(x.day)+" · "+name(x.page)+" · "+(x.mobile?"móvil":"computadora")+" · "+(langs[x.lang]||x.lang)+" · desde "+(channels[x.channel]||x.channel)+(x.left>1?" · "+x.left+" veces":"")+(x.contacts>0?" · hubo clic en WhatsApp":"")+"\n  https://beditours.com"+x.page));
 out.push("","Son veces, no personas. No se guarda quién fue. Tus dispositivos excluidos no cuentan.");
 return out.join("\n");
}
