// Reservas empezadas y no enviadas, por excursión. Solo sumas anónimas de bt_growth.hits:
// no hay nombre, teléfono, hora ni recorrido de una persona concreta.
const names={"/isla-saona":"Isla Saona","/saona-vip-4-playas":"Saona Vip 4 playas","/isla-catalina":"Isla Catalina","/santo-domingo":"Santo Domingo","/samana":"Samaná","/buggy":"Buggy","/delfines-punta-cana":"Delfines","/barco-privado":"Barco privado","/lancha-privada":"Lancha privada"};
const channels={direct:"directo",google:"Google",bing:"Bing",search:"otro buscador",social:"redes sociales",paid:"publicidad",chatgpt:"ChatGPT",perplexity:"Perplexity",claude:"Claude",gemini:"Gemini",copilot:"Copilot",other:"otra web"};
const langs={es:"español",en:"inglés",fr:"francés",pt:"portugués",it:"italiano",de:"alemán",other:"otro idioma"};
const list=a=>Array.isArray(a)?a:[];
const name=p=>names[p]||String(p).slice(0,60);
const people=n=>(n||0)+(n===1?" persona":" personas"),times=n=>n+(n===1?" vez":" veces");
const day=d=>String(d).slice(0,10).split("-").reverse().slice(0,2).join("/");

export function bookingLines(d){
 const t=d?.total||{};
 if(!(t.starts>0)&&!(t.submits>0))return ["Nadie abrió el formulario de reserva."];
 const out=[];
 if(t.people>0){
  out.push("Abrieron el formulario · "+people(t.people),"Lo enviaron · "+people(t.people_sent),"Se quedaron a medias · "+people(t.people_left));
  const tours=list(d.tours).filter(x=>x.people_left>0);
  if(tours.length)out.push("","Dónde se quedaron a medias",...tours.slice(0,9).map(x=>"• "+name(x.page)+" · "+x.people_left+" de "+people(x.people)));
 }
 if(t.loose>0){
  if(out.length)out.push("");
  out.push("Sin poder contar personas · "+times(t.loose)+" abierto, "+t.loose_sent+" enviado");
  for(const x of list(d.tours).filter(x=>x.loose_left>0).slice(0,9))out.push("• "+name(x.page)+" · "+times(x.loose_left)+" a medias");
 }
 return out;
}
export function bookingReport(yesterday,week){
 const out=["📝 Reservas a medias · beditours.com","","AYER ("+day(yesterday.to)+")",...bookingLines(yesterday),"","ÚLTIMOS 7 DÍAS (con hoy)",...bookingLines(week)];
 const cases=list(week.cases).slice(0,6);
 if(cases.length)out.push("","Para revisar",...cases.map(x=>"• "+day(x.day)+" · "+name(x.page)+" · "+(x.mobile?"móvil":"computadora")+" · "+(langs[x.lang]||x.lang)+" · desde "+(channels[x.channel]||x.channel)+(x.people_left>0?" · "+people(x.people_left):" · "+times(x.loose_left))+(x.contacts>0?" · hubo clic en WhatsApp":"")+"\n  https://beditours.com"+x.page));
 out.push("","Cada teléfono o computadora cuenta como una persona, una vez al día por excursión. «Sin poder contar personas»: antes del 23/12 o visitantes de Europa que no aceptaron la marca. No se guarda quién fue.");
 return out.join("\n");
}
