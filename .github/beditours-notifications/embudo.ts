// Reservas empezadas y no enviadas, por excursión. Solo sumas anónimas de bt_growth.hits:
// no hay nombre, teléfono, hora ni recorrido de una persona concreta.
const names={"/isla-saona":"Isla Saona","/saona-vip-4-playas":"Saona Vip 4 playas","/isla-catalina":"Isla Catalina","/santo-domingo":"Santo Domingo","/samana":"Samaná","/buggy":"Buggy","/jet-ski-punta-cana":"Jet ski","/buggy-vip-punta-cana":"Buggy VIP","/polaris-punta-cana":"Polaris","/zip-line-punta-cana":"Zip line","/paseo-a-caballo-punta-cana":"Paseo a caballo","/sacred-river-punta-cana":"Sacred River","/polaris-de-noche-punta-cana":"Polaris de noche","/sacred-river-de-noche-punta-cana":"Sacred River de noche","/catamaran-privado-punta-cana":"Catamarán privado","/bavaro-adventure-park-punta-cana":"Adventure Park","/isla-saona-desde-santo-domingo":"Saona desde Santo Domingo","/isla-saona-desde-bayahibe":"Saona desde Bayahíbe","/isla-catalina-desde-bayahibe":"Catalina desde Bayahíbe","/isla-catalina-desde-santo-domingo":"Catalina desde Santo Domingo","/saona-vip-desde-bayahibe":"Saona VIP desde Bayahíbe","/saona-vip-desde-santo-domingo":"Saona VIP desde Santo Domingo","/santo-domingo-desde-bayahibe":"Santo Domingo desde Bayahíbe","/samana-desde-bayahibe":"Samaná desde Bayahíbe","/delfines-funtastic-punta-cana":"Delfines · Funtastic","/delfines-explorer-punta-cana":"Delfines · Explorer","/delfines-royal-excellence-punta-cana":"Delfines · Royal Excellence","/delfines-punta-cana":"Delfines","/barco-privado":"Barco privado","/lancha-privada":"Lancha privada"};
const channels={direct:"directo",google:"Google",bing:"Bing",search:"otro buscador",social:"redes sociales",paid:"publicidad",chatgpt:"ChatGPT",perplexity:"Perplexity",claude:"Claude",gemini:"Gemini",copilot:"Copilot",metaai:"Meta AI",grok:"Grok",deepseek:"DeepSeek",other:"otra web"};
const langs={es:"español",en:"inglés",fr:"francés",pt:"portugués",it:"italiano",de:"alemán",other:"otro idioma"};
const list=a=>Array.isArray(a)?a:[];
const name=p=>names[p]||String(p).slice(0,60);
const people=n=>(n||0)+(n===1?" persona":" personas"),times=n=>n+(n===1?" vez":" veces");
const day=d=>String(d).slice(0,10).split("-").reverse().slice(0,2).join("/");

// Parte más avanzada que se llenó, en el orden del formulario (medicion.js).
const parts=p=>["el hotel","la fecha","nombre y contacto",/^\/(barco|lancha)-privad/.test(p)?"la política":"forma de pago"];
export function stops(d,x,person){
 const reach=[1,2,3,4].map(n=>Number(list(d.steps).find(s=>s.page===x.page&&s.person===person&&s.part===n)?.n)||0);
 const opened=Number(person?x.m_people:x.m_loose)||0,sent=Number(person?x.m_people_sent:x.m_loose_sent)||0;
 return {only:Math.max(0,opened-reach[0]),at:reach.map((n,i)=>Math.max(0,n-(i<3?reach[i+1]:sent)))};
}
function detail(d,x,person){
 const s=stops(d,x,person),filled=parts(x.page).map((name,i)=>s.at[i]?name+" "+s.at[i]:"").filter(Boolean),out=[];
 if(s.only)out.push("   Solo abrieron, sin llenar nada: "+s.only);
 if(filled.length)out.push("   Llenaron hasta: "+filled.join(" · "));
 return out;
}
export function bookingLines(d){
 const t=d?.total||{};
 if(!(t.starts>0)&&!(t.submits>0))return ["Nadie abrió el formulario de reserva."];
 const out=[];
 if(t.people>0){
  out.push("Abrieron el formulario · "+people(t.people),"Lo enviaron · "+people(t.people_sent),"Se quedaron a medias · "+people(t.people_left));
  const all=list(d.tours).map(x=>stops(d,x,true)),only=all.reduce((n,s)=>n+s.only,0),began=all.reduce((n,s)=>n+s.at.reduce((a,b)=>a+b,0),0);
  if(only+began)out.push("   Solo lo abrieron, sin llenar nada · "+people(only),"   Empezaron a llenarlo y no lo enviaron · "+people(began));
  const tours=list(d.tours).filter(x=>x.people_left>0);
  if(tours.length)out.push("","Dónde se quedaron a medias",...tours.slice(0,9).flatMap(x=>["• "+name(x.page)+" · "+x.people_left+" de "+people(x.people),...detail(d,x,true)]));
 }
 if(t.loose>0){
  if(out.length)out.push("");
  out.push("Sin poder contar personas · "+times(t.loose)+" abierto, "+t.loose_sent+" enviado");
  for(const x of list(d.tours).filter(x=>x.loose_left>0).slice(0,9))out.push("• "+name(x.page)+" · "+times(x.loose_left)+" a medias",...detail(d,x,false));
 }
 return out;
}
export function bookingReport(yesterday,week){
 const out=["📝 Reservas a medias · beditours.com","","AYER ("+day(yesterday.to)+")",...bookingLines(yesterday),"","ÚLTIMOS 7 DÍAS (con hoy)",...bookingLines(week)];
 const cases=list(week.cases).slice(0,6);
 if(cases.length)out.push("","Para revisar",...cases.map(x=>"• "+day(x.day)+" · "+name(x.page)+" · "+(x.mobile?"móvil":"computadora")+" · "+(langs[x.lang]||x.lang)+" · desde "+(channels[x.channel]||x.channel)+(x.people_left>0?" · "+people(x.people_left):" · "+times(x.loose_left))+(x.contacts>0?" · hubo clic en WhatsApp":"")+"\n  https://beditours.com"+x.page));
 out.push("","Cada teléfono o computadora cuenta como una persona, una vez al día por excursión. «Sin poder contar personas»: antes del 23/12 o visitantes de Europa que no aceptaron la marca. «Llenaron hasta» es la última parte que tocaron, medida desde el 24/12. No se guarda quién fue ni lo que escribió.");
 return out.join("\n");
}
