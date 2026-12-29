// Página del guía: enlace privado por excursión y día (/foto#uuid). Toma la foto, marca quién sale y la sube.
(()=>{
 const endpoint="https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/excursion-checkin",key="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhnaWl1dGRzdGdxZG9ydmRveXd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NjgyOTksImV4cCI6MjExMzE0NDI5OX0.-J0Ci45Z8U0Q6fyJoRl8EfWAQ3srT_QG5S38OkfE9GY";
 const $=id=>document.getElementById(id),guide=location.hash.slice(1),tell=s=>{$("message").textContent=s},auth={apikey:key,Authorization:"Bearer "+key};
 let blob=null,url="",busy=false;
 const boxes=()=>[...document.querySelectorAll("#who input[data-ref]")];
 async function shrink(file){
  const url=URL.createObjectURL(file);
  try{const img=new Image();img.src=url;await img.decode();
   for(const [side,q] of [[1600,.82],[1200,.7]]){const k=Math.min(1,side/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);c.getContext("2d").drawImage(img,0,0,c.width,c.height);
    const b=await new Promise(done=>c.toBlob(done,"image/jpeg",q));if(b&&b.size<3500000)return b}
   throw Error()}finally{URL.revokeObjectURL(url)}
 }
 async function read(){
  const r=await fetch(endpoint,{method:"POST",headers:{...auth,"Content-Type":"application/json"},body:JSON.stringify({action:"guide",guide}),cache:"no-store",signal:AbortSignal.timeout(15000)});
  if(r.status===404||r.status===400)return null;const d=await r.json();if(!r.ok||!d.ok)throw Error();return d;
 }
 function option(text,note,cls){const l=document.createElement("label"),i=document.createElement("input"),s=document.createElement("span");i.type="checkbox";s.textContent=text;l.append(i,s);if(note){const e=document.createElement("em");e.textContent=note;l.append(e)}if(cls)l.className=cls;$("who").append(l);return i}
 function show(d,done){
  if(!d){$("form").hidden=true;return tell("Este enlace no es válido. Pide a Beditours el enlace de hoy.")}
  $("trip").hidden=false;$("tour").textContent=d.tour;$("detail").textContent=d.day.split("-").reverse().join("/");
  $("form").hidden=!d.open||!d.rows.length;
  if(!d.open)return tell(d.early?"Podrás subir la foto el día de la excursión.":"Este enlace ya venció.");
  if(!d.rows.length)return tell("Todavía no hay clientes confirmados en esta excursión.");
  document.querySelectorAll("#who label").forEach(l=>l.remove());
  const all=option("Todos","","all");
  for(const x of d.rows){const i=option(x.name,(x.people?x.people+(x.people===1?" persona":" personas"):"")+(x.done?" ✅":""));i.dataset.ref=x.ref;i.onchange=()=>{all.checked=boxes().every(b=>b.checked)}}
  all.onchange=()=>boxes().forEach(b=>{b.checked=all.checked});
  const left=d.rows.filter(x=>!x.done).length;
  tell((done?"¡Foto guardada! ":"")+(left?(done||d.photos?"Falta"+(left===1?" 1 cliente":"n "+left+" clientes")+" por salir en una foto.":"Toma una foto donde se vean los clientes, en el barco, la playa o el lugar de la excursión."):"Ya están todos los clientes de esta excursión. Gracias."));
 }
 $("pick").onclick=()=>$("camera").click();
 $("camera").onchange=async()=>{
  const f=$("camera").files[0];$("camera").value="";if(!f||busy)return;
  try{blob=await shrink(f);if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);$("preview").src=url;$("preview").hidden=false;$("pick").textContent="Cambiar la foto";tell("Ahora marca quiénes salen y toca Subir foto.")}
  catch{tell("No se pudo abrir esa foto. Prueba con otra.")}
 };
 $("send").onclick=async()=>{
  if(busy)return;const who=boxes().filter(b=>b.checked).map(b=>b.dataset.ref);
  if(!blob)return tell("Primero toma la foto.");if(!who.length)return tell("Marca quiénes salen en la foto.");
  busy=true;$("send").disabled=true;tell("Subiendo la foto…");
  let sent=false;
  try{
   const r=await fetch(endpoint,{method:"POST",headers:{...auth,"Content-Type":"image/jpeg","x-guide":guide,"x-who":who.join(",")},body:blob,signal:AbortSignal.timeout(60000)});
   if(!r.ok)throw Error();sent=true;blob=null;$("preview").hidden=true;$("pick").textContent="📸 Tomar otra foto";show(await read(),true);
  }catch{tell(sent?"¡Foto guardada!":"No se pudo subir. Revisa tu señal y vuelve a tocar Subir foto; la foto sigue aquí.")}
  finally{busy=false;$("send").disabled=false}
 };
 if(!/^[0-9a-f-]{36}$/i.test(guide))tell("Abre el enlace que te mandó Beditours.");
 else{tell("Abriendo la excursión…");read().then(d=>show(d)).catch(()=>tell("No hay conexión. Recarga la página."))}
})();
