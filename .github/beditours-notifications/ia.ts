// Personas que llegaron tocando un enlace dentro de la respuesta de una inteligencia artificial.
// Sumas anónimas de bt_growth.hits. Los robots de las IAs no cuentan aquí. Lo que la persona preguntó no se puede saber:
// la página a la que entró es la única pista.
const ias={chatgpt:"ChatGPT",perplexity:"Perplexity",claude:"Claude",gemini:"Gemini",copilot:"Copilot",metaai:"Meta AI",grok:"Grok",deepseek:"DeepSeek"};
const pages={"/":"la página principal","/guias":"la lista de guías","/isla-saona":"Isla Saona","/saona-vip-4-playas":"Saona VIP 4 playas","/isla-catalina":"Isla Catalina","/santo-domingo":"Santo Domingo","/samana":"Samaná","/buggy":"Buggy","/jet-ski-punta-cana":"Jet ski","/buggy-vip-punta-cana":"Buggy VIP","/polaris-punta-cana":"Polaris","/zip-line-punta-cana":"Zip line","/paseo-a-caballo-punta-cana":"Paseo a caballo","/sacred-river-punta-cana":"Sacred River","/polaris-de-noche-punta-cana":"Polaris de noche","/sacred-river-de-noche-punta-cana":"Sacred River de noche","/catamaran-privado-punta-cana":"Catamarán privado","/bavaro-adventure-park-punta-cana":"Adventure Park","/isla-saona-desde-santo-domingo":"Saona desde Santo Domingo","/isla-saona-desde-bayahibe":"Saona desde Bayahíbe","/isla-catalina-desde-bayahibe":"Catalina desde Bayahíbe","/isla-catalina-desde-santo-domingo":"Catalina desde Santo Domingo","/saona-vip-desde-bayahibe":"Saona VIP desde Bayahíbe","/saona-vip-desde-santo-domingo":"Saona VIP desde Santo Domingo","/santo-domingo-desde-bayahibe":"Santo Domingo desde Bayahíbe","/samana-desde-bayahibe":"Samaná desde Bayahíbe","/delfines-funtastic-punta-cana":"Delfines · Funtastic","/delfines-explorer-punta-cana":"Delfines · Explorer","/delfines-royal-excellence-punta-cana":"Delfines · Royal Excellence","/delfines-punta-cana":"Delfines","/barco-privado":"Barco privado","/lancha-privada":"Lancha privada"};
const name=p=>{const g=String(p).replace(/^\/guia-/,"");return pages[p]||(g!==p?"Guía: "+g.replaceAll("-"," ").slice(0,60):String(p).slice(0,60))};
export function aiLines(rows){
 const list=(Array.isArray(rows)?rows:[]).filter(x=>ias[x?.channel]&&Number(x.visits)>0);
 if(!list.length)return ["Total: 0"];
 const by=new Map();
 for(const x of list)by.set(x.channel,[...(by.get(x.channel)||[]),x]);
 const sum=(l,k="visits")=>l.reduce((n,x)=>n+(Number(x[k])||0),0);
 return ["Total: "+sum(list),...[...by].sort((a,b)=>sum(b[1])-sum(a[1])).flatMap(([k,l])=>[ias[k]+" · "+sum(l)+(sum(l,"people")>0&&!sum(l,"loose")&&sum(l,"people")<sum(l)?" visitas de "+sum(l,"people")+(sum(l,"people")===1?" persona":" personas"):""),
  ...l.sort((a,b)=>b.visits-a.visits).slice(0,6).map(x=>"   • "+x.visits+" a "+name(x.page)+(x.submits>0?" · envió una reserva":x.starts>0?" · abrió la reserva":x.contacts>0?" · tocó WhatsApp":""))])];
}
