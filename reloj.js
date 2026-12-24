// Cuenta regresiva hasta la fecha límite, con la hora del servidor para no depender del reloj del teléfono.
(()=>{
 'use strict';
 const T={
  es:["Fecha límite (hora dominicana)","Tiempo restante",["día","días"],["hora","horas"],["minuto","minutos"],["segundo","segundos"],"El plazo terminó"],
  en:["Deadline (Dominican time)","Time left",["day","days"],["hour","hours"],["minute","minutes"],["second","seconds"],"The deadline has passed"],
  fr:["Date limite (heure dominicaine)","Temps restant",["jour","jours"],["heure","heures"],["minute","minutes"],["seconde","secondes"],"Le délai est dépassé"],
  pt:["Prazo (horário dominicano)","Tempo restante",["dia","dias"],["hora","horas"],["minuto","minutos"],["segundo","segundos"],"O prazo terminou"],
  it:["Scadenza (ora dominicana)","Tempo rimasto",["giorno","giorni"],["ora","ore"],["minuto","minuti"],["secondo","secondi"],"Il termine è scaduto"],
  de:["Frist (dominikanische Zeit)","Verbleibende Zeit",["Tag","Tage"],["Stunde","Stunden"],["Minute","Minuten"],["Sekunde","Sekunden"],"Die Frist ist abgelaufen"]};
 const make=(tag,style,text)=>{const e=document.createElement(tag);e.style.cssText=style;if(text!=null)e.textContent=text;return e};
 let timer,later;
 window.btClock=(box,until,now,done)=>{
  clearInterval(timer);clearTimeout(later);box.replaceChildren();
  const end=Date.parse(until);box.hidden=!Number.isFinite(end);if(box.hidden)return;
  const lang=document.documentElement.lang.slice(0,2),w=T[lang]||T.es,skew=Number.isFinite(now)?now-Date.now():0;
  box.style.cssText="border:2px solid #ffcf48;background:#fffaf0;border-radius:14px;padding:14px;margin:0 0 16px;text-align:center;color:#143b40";
  const date=new Date(end).toLocaleString(lang==="es"?"es-DO":lang==="en"?"en-US":lang,{timeZone:"America/Santo_Domingo",weekday:"long",day:"numeric",month:"long",year:"numeric",hour:"numeric",minute:"2-digit"});
  const row=make("div","display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:6px");row.setAttribute("role","timer");
  const cells=[0,1,2,3].map(()=>{const c=make("div","background:#075c57;color:#fff;border-radius:10px;padding:8px 2px"),n=make("div","font-weight:800;font-size:26px;line-height:1.1;font-variant-numeric:tabular-nums"),l=make("div","font-size:12px;line-height:1.3");c.append(n,l);row.append(c);return [n,l]});
  const label=make("div","font-size:14px;margin-top:10px",w[1]);
  box.append(make("div","font-size:14px",w[0]),make("div","font-weight:700;font-size:17px",date),label,row);
  // Si ya estaba vencido, el servidor lo cierra en menos de un minuto: se consulta con calma.
  const late=end-Date.now()-skew<=0;
  const tick=()=>{
   const left=Math.max(0,Math.ceil((end-Date.now()-skew)/1000));
   [Math.floor(left/86400),Math.floor(left/3600)%24,Math.floor(left/60)%60,left%60].forEach((v,i)=>{cells[i][0].textContent=v;cells[i][1].textContent=w[i+2][v===1?0:1]});
   if(!left){clearInterval(timer);label.textContent=w[6];if(done)later=setTimeout(done,late?20000:1500)}
  };
  timer=setInterval(tick,1000);tick();
 };
 window.btClockStop=box=>{clearInterval(timer);clearTimeout(later);box.hidden=true};
})();
