// Visitas únicas: cada teléfono o computadora suma una vez al día gracias a una marca local anónima (medicion.js).
// No se envía ningún identificador, así que en varios días la misma persona suma una vez por cada día que entra.
const channels={direct:"Directo",google:"Google",bing:"Bing",search:"Otros buscadores",social:"Redes sociales",paid:"Anuncios",chatgpt:"ChatGPT",perplexity:"Perplexity",claude:"Claude",gemini:"Gemini",copilot:"Copilot",metaai:"Meta AI",grok:"Grok",deepseek:"DeepSeek",other:"Otras webs"};
const list=a=>Array.isArray(a)?a:[];
const day=d=>String(d).slice(0,10).split("-").reverse().slice(0,2).join("/");
const people=n=>n+(n===1?" persona":" personas");
export function uniqueLines(d,days=1){
 const n=Number(d?.people)||0,mobile=Number(d?.mobile)||0,loose=Number(d?.loose)||0,out=[people(n)];
 if(n){
  out.push("   Teléfono "+mobile+" · Computadora "+(n-mobile));
  for(const x of list(d.channels).slice(0,6))out.push("   • "+x.people+" por "+(channels[x.channel]||"Otras webs"));
 }
 if(days>1)for(const x of list(d.days).slice(0,7))out.push("   "+day(x.day)+" · "+x.people);
 if(loose)out.push("Sin poder saber si se repiten: "+loose+(loose===1?" visita":" visitas"));
 out.push("Cada dispositivo cuenta una vez al día"+(days>1?"; quien entra dos días cuenta dos":"")+". Medido desde el 26/12.");
 return out;
}
