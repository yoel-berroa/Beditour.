// Página del guía: enlace privado por reserva (/foto#uuid). Toma la foto de ese cliente y la sube, sin marcar a nadie.
(()=>{
 const endpoint="https://hgiiutdstgqdorvdoyww.supabase.co/functions/v1/excursion-checkin",key="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhnaWl1dGRzdGdxZG9ydmRveXd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NjgyOTksImV4cCI6MjExMzE0NDI5OX0.-J0Ci45Z8U0Q6fyJoRl8EfWAQ3srT_QG5S38OkfE9GY";
 const $=id=>document.getElementById(id),guide=location.hash.slice(1),tell=s=>{$("message").textContent=s},auth={apikey:key,Authorization:"Bearer "+key};
 let blob=null,url="",busy=false;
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
 const who=d=>d.customer+(d.people?" ("+d.people+(d.people===1?" persona":" personas")+")":"");
 function show(d,done){
  if(!d){$("form").hidden=true;return tell("Este enlace no es válido. Pide a Beditours el enlace de hoy.")}
  $("trip").hidden=false;$("customer").textContent=d.customer?who(d):d.tour;$("detail").textContent=(d.customer?d.tour+" · ":"")+d.day.split("-").reverse().join("/");
  $("form").hidden=!d.open;
  if(!d.open)return tell(d.early?"Podrás subir la foto el día de la excursión.":"Este enlace ya no está activo.");
  if(d.photos)$("pick").textContent="📸 Tomar otra foto";
  tell(done?"¡Listo! La foto quedó guardada. Gracias.":d.photos?"La foto de este cliente ya está guardada.":"Tómale la foto a este cliente y su grupo en el lugar de la excursión, donde se les vea bien.");
 }
 $("pick").onclick=()=>$("camera").click();
 $("camera").onchange=async()=>{
  const f=$("camera").files[0];$("camera").value="";if(!f||busy)return;
  try{blob=await shrink(f);if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);$("preview").src=url;$("preview").hidden=false;$("pick").textContent="Cambiar la foto";$("send").hidden=false;tell("Si se les ve bien, toca Subir foto.")}
  catch{tell("No se pudo abrir esa foto. Prueba con otra.")}
 };
 $("send").onclick=async()=>{
    if(busy||!blob)return;
  busy=true;$("send").disabled=true;tell("Subiendo la foto…");
  let sent=false;
  try{
   const r=await fetch(endpoint,{method:"POST",headers:{...auth,"Content-Type":"image/jpeg","x-guide":guide},body:blob,signal:AbortSignal.timeout(60000)});
   if(!r.ok)throw Error();sent=true;blob=null;$("preview").hidden=$("send").hidden=true;show(await read(),true);
  }catch{tell(sent?"¡Foto guardada!":"No se pudo subir. Revisa tu señal y vuelve a tocar Subir foto; la foto sigue aquí.")}
  finally{busy=false;$("send").disabled=false}
 };
 if(!/^[0-9a-f-]{36}$/i.test(guide))tell("Abre el enlace que te mandó Beditours.");
 else{tell("Abriendo la excursión…");read().then(d=>show(d)).catch(()=>tell("No hay conexión. Recarga la página."))}
})();
