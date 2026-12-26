import {parkName} from "./parque.ts";
// Mensaje al cliente con la hora exacta de recogida, nueva o cambiada, en su idioma.
const clean=(s,n=120)=>String(s??"").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g," ").trim().slice(0,n);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const boats={"Jet ski en Cañitas":{es:"Jet ski en Cañitas",en:"Jet ski in Cañitas",fr:"Jet ski à Cañitas",pt:"Jet ski em Cañitas",it:"Moto d’acqua a Cañitas",de:"Jetski in Cañitas"},"Lancha privada":{en:"Private speedboat",fr:"Bateau rapide privé",pt:"Lancha privativa",it:"Motoscafo privato",de:"Privates Schnellboot"},"Barco privado":{en:"Private boat",fr:"Bateau privé",pt:"Barco privativo",it:"Barca privata",de:"Privates Boot"}};
// [asunto, hora nueva, asunto del cambio, hora cambiada, lugar]
const T={
 es:["Tu hora de recogida","Hola, {n}. Te escribimos de Beditours. Tu recogida para {t} del {d} es a las {h}.","Cambió tu hora de recogida","Hola, {n}. Te escribimos de Beditours. Cambió la hora de tu recogida para {t} del {d}: la nueva hora es a las {h}, en lugar de las {o}.","Lugar: {p}. Por favor, espéranos unos minutos antes."],
 en:["Your pickup time","Hi {n}, this is Beditours. Your pickup for {t} on {d} is at {h}.","Your pickup time has changed","Hi {n}, this is Beditours. Your pickup time for {t} on {d} has changed: the new time is {h} instead of {o}.","Place: {p}. Please be ready a few minutes early."],
 fr:["Votre heure de prise en charge","Bonjour {n}, ici Beditours. Votre prise en charge pour {t} le {d} est à {h}.","Votre heure de prise en charge a changé","Bonjour {n}, ici Beditours. L’heure de prise en charge pour {t} le {d} a changé : la nouvelle heure est {h} au lieu de {o}.","Lieu : {p}. Merci d’être prêt quelques minutes avant."],
 pt:["Seu horário de saída do hotel","Olá, {n}. Aqui é a Beditours. Vamos buscar você para {t} no dia {d} às {h}.","Seu horário de saída mudou","Olá, {n}. Aqui é a Beditours. O horário em que vamos buscar você para {t} no dia {d} mudou: o novo horário é {h}, em vez de {o}.","Local: {p}. Por favor, esteja pronto alguns minutos antes."],
 it:["Il tuo orario di prelievo","Ciao {n}, siamo Beditours. Il prelievo per {t} del {d} è alle {h}.","Il tuo orario di prelievo è cambiato","Ciao {n}, siamo Beditours. L’orario del prelievo per {t} del {d} è cambiato: il nuovo orario è {h} invece di {o}.","Luogo: {p}. Ti chiediamo di essere pronto qualche minuto prima."],
 de:["Ihre Abholzeit","Hallo {n}, hier ist Beditours. Ihre Abholung für {t} am {d} ist um {h}.","Ihre Abholzeit hat sich geändert","Hallo {n}, hier ist Beditours. Die Abholzeit für {t} am {d} hat sich geändert: Die neue Zeit ist {h} statt {o}.","Ort: {p}. Bitte seien Sie ein paar Minuten früher bereit."]};
const spots={lobby:{es:"en el lobby",en:"in the lobby",fr:"dans le lobby",pt:"no lobby",it:"nella lobby",de:"in der Lobby"},entrance:{es:"en la entrada principal",en:"at the main entrance",fr:"à l’entrée principale",pt:"na entrada principal",it:"all’ingresso principale",de:"am Haupteingang"}};
const lang=x=>Object.hasOwn(T,x.lang||"")?x.lang:"es";
export const clock=t=>{const [h,m]=String(t).split(":");return (h%12||12)+":"+m+(h<12?" AM":" PM")};
const changed=x=>!!x.old&&x.old.slice(0,5)!==x.time.slice(0,5);
export const pickupText=x=>{const w=T[lang(x)];return (w[changed(x)?3:1]+(x.place?" "+w[4]:"")).replace(/\{([ntdhop])\}/g,(_,k)=>({n:clean(x.customer,80),t:(parkName(x.tour,lang(x))||boats[x.tour]?.[lang(x)])||clean(x.tour),d:x.date.split("-").reverse().join("/"),h:clock(x.time),o:x.old?clock(x.old):"",p:clean(x.place,200)+(spots[x.spot]?", "+spots[x.spot][lang(x)]:"")})[k])};
export function pickupWhatsapp(x){
 const d=String(x.phone||"").replace(/\D/g,"");
 return x.consent&&d.length>=8&&d.length<=15?"https://wa.me/"+d+"?text="+encodeURIComponent(pickupText(x)):null;
}
export function pickupMail(x,from){
 const w=T[lang(x)],title=w[changed(x)?2:0],body=pickupText(x);
 return {from,to:[x.email],subject:"Beditours · "+title+" · "+x.reference,text:title+"\n\n"+body+"\n\n"+x.reference,
  html:'<div style="font:16px/1.5 Arial,sans-serif;color:#143c42;max-width:560px;margin:auto"><h2>Beditours</h2><h3>'+esc(title)+"</h3><p>"+esc(body)+"</p><p>"+esc(x.reference)+"</p></div>"};
}
