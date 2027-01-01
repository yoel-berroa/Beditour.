// Freno contra reservas falsas: solo cuando entran demasiadas de golpe, el servidor pide comprobar que quien reserva es una persona.
// Comprobación de Cloudflare Turnstile. La clave de aquí es pública; la secreta está en Cloudflare.
const KEY='0x4AAAAAAHMvoLuuFBhgt5dG';
const W={
 es:['Están entrando muchas reservas a la vez. Marca la casilla para confirmar que eres una persona y seguimos con la tuya.','No pudimos hacer la comprobación. Vuelve a intentarlo o escríbenos y reservamos por ti.','Escribir por WhatsApp','Hola, Beditours. Quiero reservar y la página no me deja terminar.'],
 en:['Many bookings are coming in at once. Tick the box to confirm you are a person and we will continue with yours.','We could not complete the check. Try again or message us and we will book for you.','Message us on WhatsApp','Hello, Beditours. I want to book and the page will not let me finish.'],
 fr:['Beaucoup de réservations arrivent en même temps. Cochez la case pour confirmer que vous êtes une personne et nous continuons avec la vôtre.','La vérification n’a pas abouti. Réessayez ou écrivez-nous et nous réservons pour vous.','Écrire sur WhatsApp','Bonjour, Beditours. Je veux réserver et la page ne me laisse pas terminer.'],
 pt:['Muitas reservas estão chegando ao mesmo tempo. Marque a caixa para confirmar que você é uma pessoa e continuamos com a sua.','Não conseguimos fazer a verificação. Tente de novo ou escreva para nós e reservamos por você.','Escrever no WhatsApp','Olá, Beditours. Quero reservar e a página não me deixa terminar.'],
 it:['Stanno arrivando molte prenotazioni insieme. Spunta la casella per confermare che sei una persona e continuiamo con la tua.','Non siamo riusciti a completare la verifica. Riprova o scrivici e prenotiamo per te.','Scrivici su WhatsApp','Ciao, Beditours. Voglio prenotare e la pagina non mi lascia finire.'],
 de:['Gerade gehen viele Buchungen gleichzeitig ein. Bitte das Kästchen anklicken, um zu bestätigen, dass Sie ein Mensch sind. Danach geht es mit Ihrer Buchung weiter.','Die Prüfung hat nicht geklappt. Bitte noch einmal versuchen oder uns schreiben, dann buchen wir für Sie.','Per WhatsApp schreiben','Hallo, Beditours. Ich möchte buchen und komme auf der Seite nicht weiter.']};
const lang=W[document.documentElement.lang]?document.documentElement.lang:'es',w=W[lang];
let ready;
const load=()=>ready??=new Promise((ok,no)=>{
 if(window.turnstile)return ok();
 const s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.async=true;
 s.onload=()=>ok();s.onerror=()=>{ready=null;s.remove();no(Error('carga'))};document.head.append(s);
});
// Pone la casilla debajo de «after» y devuelve el comprobante; si no se puede, deja el aviso con WhatsApp y falla.
export async function humano(after){
 document.getElementById('bt-humano')?.remove();
 const box=document.createElement('div'),say=document.createElement('p'),spot=document.createElement('div');
 box.id='bt-humano';box.setAttribute('role','status');box.style.cssText='background:#e7f4ee;color:#143b40;border-radius:12px;padding:14px;margin:12px 0;font-size:16px;line-height:1.5';
 say.style.margin='0 0 10px';say.textContent=w[0];box.append(say,spot);after.after(box);box.scrollIntoView({block:'center'});
 let id;
 try{
  await load();
  const token=await new Promise((ok,no)=>{
   const end=setTimeout(()=>no(Error('tiempo')),300000);
   id=window.turnstile.render(spot,{sitekey:KEY,action:'reserva',language:lang,theme:'light',size:'flexible','refresh-expired':'auto',
    callback:t=>{clearTimeout(end);ok(t)},'error-callback':()=>{clearTimeout(end);no(Error('error'));return true}});
  });
  window.turnstile.remove(id);box.remove();return token;
 }catch(e){
  try{if(id)window.turnstile.remove(id)}catch{}
  const a=document.createElement('a');a.href='https://wa.me/18299772410?text='+encodeURIComponent(w[3]);a.target='_blank';a.rel='noopener noreferrer';a.textContent=w[2];a.style.cssText='display:inline-block;min-height:44px;line-height:44px;font-weight:650;color:#075c57';
  say.textContent=w[1];spot.replaceChildren(a);throw e;
 }
}
