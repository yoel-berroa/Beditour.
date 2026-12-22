// Reseñas de 5 estrellas elegidas por el propietario en Google Maps. Texto original del cliente; «[…]» marca un recorte.
(()=>{
 const box=document.querySelector(".bt-carousel");if(!box)return;
 const list=[
  ["Eunice","Excelente servicio, la persona que atiende para coordinar las excursiones es sumamente amable, lista, proporciona la información necesaria y responde rápido. La coordinación entre los que ejecutan las excursiones estuvo muy bien. Isla Catalina es una isla paradisiaca qué no debes perderte."],
  ["Collin","It's definitely a 5 stars excursion. The sea is so beautiful and the staffs are caring. I have seen the most beautiful sea in my life. It’s a bit far and costs 1 day but I can say to people who plan to come Worth it!","en"],
  ["Alex","El tour a la Isla Saona estuvo muy bonito , la pasamos genial con mis amigos. El tiempo se pasa volando, es muy buena experiencia."],
  ["Wilma","Hoy hice una excursión a Samana me encantó el personal muy amable"],
  ["Carmen","Genial¡¡ tripulación magnifica....se pasa muy bien.. Muy bien precio...he ido a Saona con ellos 3 veces..."],
  ["Nestor","Muy buena experiencia, buena planificación escogiendo los sitios turísticos, ya que son los más relevantes de la ciudad"],
  ["Erlyn","Una experiencia súper bonita, y si es tu museo por primera vez y recomendable 100 × 100 tanto la atención de los chicos como la experiencia como las playas que visitas es un lugar muy bonito"],
  ["Alberto","Muy buen servicio. Amables y puntuales. Gracias. BIDI TOUR"],
  ["EtHiOgTz","Es una agencia de viajes muy profesionales, puntuales y atentos a todos las.dudas que tuvimos, los recomiendo mucho […]"],
  ["Aguacate verde","Hemos hecho una excursión a Isla Catalina con Bedi Tour y ha sido fantástico en sus atenciones y trato del personal . […]"],
  ["Norma","Excelente servizio i cuidado para los turistas,recomiendo a cualquier familia e elegirlos para un buen tour tranquilo i  amable […]"]
 ];
 const add=(parent,tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;parent.append(e);return e};
 const track=box.querySelector(".bt-track");
 for(const [name,text,lang] of list){
  const card=add(track,"figure","","bt-review");
  add(card,"div","★★★★★","bt-stars").setAttribute("aria-label","5/5");
  add(card,"blockquote",text).lang=lang||"es";
  add(card,"figcaption",name+" · Google");
 }
 let paused=false;
 const step=d=>{
  const w=track.firstElementChild.offsetWidth+14,end=track.scrollWidth-track.clientWidth;
  let x=track.scrollLeft+d*w;
  if(d>0&&track.scrollLeft>=end-5)x=0;
  if(d<0&&track.scrollLeft<=5)x=end;
  track.scrollTo({left:x,behavior:"smooth"});
 };
 box.querySelectorAll("button").forEach(b=>b.onclick=()=>{paused=true;step(Number(b.dataset.step))});
 // Se detiene mientras el visitante lee o navega, y no rota si pidió reducir animaciones.
 for(const [on,off] of [["pointerenter","pointerleave"],["focusin","focusout"],["touchstart","touchend"]]){
  box.addEventListener(on,()=>paused=true,{passive:true});box.addEventListener(off,()=>setTimeout(()=>paused=false,on==="touchstart"?8000:0),{passive:true});
 }
 let visible=false;new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(box);
 if(!matchMedia("(prefers-reduced-motion: reduce)").matches)setInterval(()=>{if(visible&&!paused&&!document.hidden)step(1)},6000);
})();
