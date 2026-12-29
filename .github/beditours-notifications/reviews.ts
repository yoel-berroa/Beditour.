// Solicitud de reseñas en Google. Se pide igual a todos: Google prohíbe elegir solo a los clientes contentos o premiar la reseña.
export const reviewLink="https://search.google.com/local/writereview?placeid=ChIJG_21FvOTqI4RLLQpUzdIixo";
const T={
 es:["Hola, {n}. Gracias por vivir la excursión {t} con Beditours. ¿Nos cuentas cómo te fue? Tu opinión sincera en Google nos ayuda mucho:","¿Cómo te fue con Beditours?","Dejar mi reseña"],
 en:["Hi {n}, thank you for joining the {t} excursion with Beditours. How did it go? Your honest review on Google helps us a lot:","How was your Beditours experience?","Write my review"],
 fr:["Bonjour {n}, merci d’avoir participé à l’excursion {t} avec Beditours. Comment cela s’est-il passé ? Votre avis sincère sur Google nous aide beaucoup :","Comment s’est passée votre excursion ?","Laisser mon avis"],
 pt:["Olá, {n}. Obrigado por fazer o passeio {t} com a Beditours. Como foi? A sua opinião sincera no Google nos ajuda muito:","Como foi a sua experiência com a Beditours?","Deixar minha avaliação"],
 it:["Ciao {n}, grazie per aver partecipato all’escursione {t} con Beditours. Com’è andata? La tua opinione sincera su Google ci aiuta molto:","Com’è andata con Beditours?","Lascia la mia recensione"],
 de:["Hallo {n}, danke, dass Sie mit Beditours den Ausflug {t} erlebt haben. Wie war es? Ihre ehrliche Bewertung bei Google hilft uns sehr:","Wie war Ihr Erlebnis mit Beditours?","Bewertung schreiben"]
};
const clean=v=>String(v||"").replace(/[\u0000-\u001f\u007f]/g," ").trim().slice(0,120);
const esc=v=>clean(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const words=x=>T[x.lang]||T.es;
export const message=x=>words(x)[0].replace("{n}",()=>clean(x.customer)).replace("{t}",()=>clean(x.tour));
export const phoneDigits=x=>{const d=String(x.phone||"").replace(/\D/g,"");return x.consent&&d.length>=8&&d.length<=15?d:""};
export const whatsappLink=x=>phoneDigits(x)?"https://wa.me/"+phoneDigits(x)+"?text="+encodeURIComponent(message(x)+"\n"+reviewLink):null;
// Video o foto del cliente para las redes, con su permiso por escrito en el mismo chat.
const V={
 es:"Hola, {n}. ¿Tienes algún video o foto de la excursión {t} que nos quieras compartir? Si nos lo envías por aquí y nos respondes «Sí, autorizo», lo publicaremos en las redes de Beditours. Si salen otras personas, asegúrate de que estén de acuerdo; si salen menores, debe autorizarlo su padre, madre o tutor. ¡Gracias!",
 en:"Hi {n}, do you have a video or photo from the {t} excursion that you would like to share? If you send it here and reply “Yes, I authorize it”, we will post it on Beditours' social media. If other people appear in it, please make sure they agree; if minors appear, a parent or guardian must authorize it. Thank you!",
 fr:"Bonjour {n}, avez-vous une vidéo ou une photo de l’excursion {t} à partager ? Si vous nous l’envoyez ici en répondant « Oui, j’autorise », nous la publierons sur les réseaux sociaux de Beditours. Si d’autres personnes y apparaissent, assurez-vous de leur accord ; pour les mineurs, un parent ou tuteur doit l’autoriser. Merci !",
 pt:"Olá, {n}. Você tem algum vídeo ou foto do passeio {t} que queira compartilhar? Se enviar por aqui e responder “Sim, autorizo”, publicaremos nas redes da Beditours. Se outras pessoas aparecerem, confirme que elas concordam; se aparecerem menores, o pai, a mãe ou o responsável deve autorizar. Obrigado!",
 it:"Ciao {n}, hai un video o una foto dell’escursione {t} da condividere? Se ce lo invii qui e rispondi «Sì, autorizzo», lo pubblicheremo sui social di Beditours. Se compaiono altre persone, assicurati che siano d’accordo; se compaiono minori, deve autorizzarlo un genitore o tutore. Grazie!",
 de:"Hallo {n}, haben Sie ein Video oder Foto vom Ausflug {t}, das Sie teilen möchten? Wenn Sie es uns hier schicken und mit „Ja, ich erlaube es“ antworten, veröffentlichen wir es in den sozialen Netzwerken von Beditours. Falls andere Personen zu sehen sind, müssen sie einverstanden sein; bei Minderjährigen muss ein Elternteil oder Vormund zustimmen. Danke!"
};
export const videoLink=x=>phoneDigits(x)?"https://wa.me/"+phoneDigits(x)+"?text="+encodeURIComponent((V[x.lang]||V.es).replace("{n}",()=>clean(x.customer)).replace("{t}",()=>clean(x.tour))):null;
export const email=(x,from)=>({from,to:[x.email],subject:"Beditours · "+words(x)[1],text:message(x)+"\n\n"+reviewLink,
 html:'<div style="font:16px/1.5 Arial,sans-serif;color:#143c42;max-width:560px;margin:auto"><h2>Beditours</h2><p>'+esc(message(x))+'</p><p><a href="'+reviewLink+'" style="display:inline-block;background:#087567;color:white;border-radius:10px;padding:14px 20px;text-decoration:none">★ '+words(x)[2]+'</a></p></div>'});
export function question(x){
 const day=String(x.date).split("-").reverse().join("/");
 const row=[];if(/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(x.email||""))row.push({text:"✉️ Por correo",callback_data:"rv:"+x.reference+":mail"});
 if(phoneDigits(x))row.push({text:"💬 Por WhatsApp",callback_data:"rv:"+x.reference+":wa"});
 return {text:"⭐ ¿Deseas pedirle una reseña a este cliente?\n\n"+clean(x.customer)+"\n"+clean(x.tour)+" · "+day+"\n"+x.reference+"\n\nResponde «No» si al final no hizo la excursión.",
  reply_markup:{inline_keyboard:[row,[{text:"No",callback_data:"rv:"+x.reference+":no"}]].filter(r=>r.length)}};
}
