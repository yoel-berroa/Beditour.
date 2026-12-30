// Estilo común de lo que lee la gente: correos por bloques, WhatsApp en renglones cortos y avisos de Telegram con títulos.
// Orden del propietario (29-dic-2026): nada de información amontonada; fácil de leer de un vistazo.
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// Los enlaces dentro de un dato se pueden tocar.
const toca=s=>esc(s).replace(/https:\/\/[^\s<]+/g,u=>'<a href="'+u+'" style="color:#075c57">'+u+"</a>");
// Marco de todos los correos: INI + contenido + FIN.
export const INI='<div style="background:#eef6f3;padding:16px 10px;font:17px/1.55 Arial,Helvetica,sans-serif;color:#0d2b2f"><div style="max-width:560px;margin:auto;background:#ffffff;border-radius:18px;overflow:hidden"><div style="background:#075c57;color:#ffffff;padding:18px 22px;font-weight:bold;font-size:24px">Beditours</div><div style="padding:22px">';
export const FIN='</div></div></div>';
export const parrafos=s=>String(s).split(/\n{2,}/).map(p=>'<p style="margin:0 0 14px">'+toca(p).replace(/\n/g,"<br>")+"</p>").join("");
export const titulo=s=>'<h1 style="margin:0 0 14px;font-size:24px;line-height:1.25;color:#0d2b2f">'+esc(s)+"</h1>";
export const boton=(texto,url,primero=true)=>'<a href="'+esc(url)+'" style="display:block;margin:0 0 10px;padding:15px 18px;border-radius:14px;border:2px solid '+(primero?"#ff6b57":"#075c57")+';background:'+(primero?"#ff6b57":"#ffffff")+";color:"+(primero?"#0d2b2f":"#075c57")+';font-size:17px;font-weight:bold;text-align:center;text-decoration:none">'+esc(texto)+"</a>";
export const bloque=(icono,nombre,filas)=>filas.length?'<div style="margin:0 0 14px;border:1px solid #d5e4e0;border-radius:14px;overflow:hidden"><div style="background:#e4f2ed;padding:10px 16px;font-size:17px;font-weight:bold;color:#075c57">'+icono+" "+esc(nombre)+'</div><div style="padding:4px 16px 10px">'+filas.map(([k,v])=>'<div style="padding:8px 0 0">'+(k?'<div style="font-size:14px;line-height:1.3;color:#486765">'+esc(k)+"</div>":"")+'<div style="font-size:17px;line-height:1.35;font-weight:bold;overflow-wrap:anywhere">'+toca(v)+"</div></div>").join("")+"</div></div>":"";
export const recuadro=(nombre,texto)=>'<div style="margin:0 0 16px;padding:14px 16px;border-radius:14px;background:#fff6dc"><div style="font-weight:bold;margin:0 0 4px">👉 '+esc(nombre)+"</div>"+toca(texto).replace(/\n/g,"<br>")+"</div>";
// Un renglón por idea: separa las frases de un texto fijo antes de poner nombres o cifras.
export const aire=s=>String(s).replace(/([.!?:;])\s+(?=[A-ZÁÉÍÓÚÀÂÇÈÊÎÔÛÄÖÜÑ¡¿«“])/g,"$1\n\n");
// [excursión, recogida, pago, qué sigue, saludo, motivo, hora por coordinar, cierre, anticipo por pagar]
export const PAL={
 es:["Tu excursión","Recogida","Pago","Qué sigue","Hola, {n} 👋","Te escribimos de *Beditours* por tu reserva:","Queremos acordar contigo la hora exacta de recogida.","¿Está todo bien? Respóndenos por aquí.","Anticipo del 40 %"],
 en:["Your tour","Pickup","Payment","What happens next","Hi {n} 👋","This is *Beditours*, about your booking:","We would like to arrange your exact pickup time.","Is everything correct? Just reply here.","40% deposit"],
 fr:["Votre excursion","Prise en charge","Paiement","La suite","Bonjour {n} 👋","Ici *Beditours*, au sujet de votre réservation :","Nous souhaitons convenir avec vous de l’heure exacte de prise en charge.","Tout est correct ? Répondez-nous ici.","Acompte de 40 %"],
 pt:["Seu passeio","Embarque","Pagamento","O que acontece agora","Olá, {n} 👋","Aqui é a *Beditours*, sobre sua reserva:","Queremos combinar com você o horário exato de saída.","Está tudo certo? Responda por aqui.","Sinal de 40%"],
 it:["La tua escursione","Prelievo","Pagamento","Cosa succede ora","Ciao {n} 👋","Siamo *Beditours*, per la tua prenotazione:","Vorremmo concordare con te l’orario esatto del prelievo.","È tutto corretto? Rispondici qui.","Acconto del 40%"],
 de:["Ihr Ausflug","Abholung","Zahlung","Wie es weitergeht","Hallo {n} 👋","Hier ist *Beditours* zu Ihrer Buchung:","Wir möchten die genaue Abholzeit mit Ihnen vereinbaren.","Ist alles richtig? Antworten Sie uns einfach hier.","Anzahlung von 40 %"]};
export const pal=l=>PAL[Object.hasOwn(PAL,l||"")?l:"es"];
// Día con el nombre de la semana, sin tocar el formato de fecha de cada idioma.
export const semana=(iso,l="es")=>{const d=String(iso||"").slice(0,10);return /^\d{4}-\d\d-\d\d$/.test(d)?new Date(d+"T12:00:00Z").toLocaleDateString({es:"es-DO",en:"en-US",fr:"fr-FR",pt:"pt-BR",it:"it-IT",de:"de-DE"}[l]||"es-DO",{timeZone:"UTC",weekday:"long"}):""};
// Avisos de Telegram: título, bloques con encabezado y una línea en blanco entre ellos. Con parse_mode HTML.
export const aviso=(cabeza,bloques)=>["<b>"+esc(cabeza)+"</b>",...bloques.filter(b=>b[1].length).map(([t,f])=>"<b>"+esc(t)+"</b>\n"+f.map(([k,v])=>k?esc(k)+": "+esc(v):esc(v)).join("\n"))].join("\n\n");
