// Verificación en dos pasos del panel (TOTP de Supabase Auth). El servidor la exige en beditour_private.is_admin().
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const auth=(path,token,method='GET',body=null)=>api('/auth/v1/'+path,{method,token,body});
 const clean=v=>v.replace(/\D/g,'').slice(0,6);
 const verified=list=>(list||[]).filter(f=>f.factor_type==='totp'&&f.status==='verified');
 async function confirmCode(token,factor,code){
  const c=await auth('factors/'+factor+'/challenge',token,'POST',{});
  const r=await auth('factors/'+factor+'/verify',token,'POST',{challenge_id:c.id,code});
  if(!r?.access_token)throw new Error('Respuesta inválida');
  return r.access_token;
 }
 const why=err=>err.status===429?'Demasiados intentos. Espera un minuto y prueba de nuevo.':err.status>=400&&err.status<500?'Código incorrecto o vencido. Escribe el que muestra la aplicación ahora mismo.':'No se pudo comprobar el código. Revisa tu conexión y prueba de nuevo.';

 // Paso 2 del inicio de sesión. Devuelve false si la cuenta aún no lo tiene activado.
 window.secondStep=async(data,next=enter)=>{
  const user=data.user?.factors?data.user:await auth('user',data.access_token);
  const factor=verified(user.factors)[0];
  if(!factor)return false;
  $('login-password').value='';
  $('login-form').hidden=true;$('code-form').hidden=false;$('login-code').value='';notice('login-status','');$('login-code').focus();
  $('code-form').onsubmit=async ev=>{
   ev.preventDefault();const code=clean($('login-code').value);
   if(code.length!==6){notice('login-status','Escribe los 6 números de tu aplicación.',true);return}
   $('code-button').disabled=true;notice('login-status','Comprobando código…');
   try{
    let token;
    try{token=await confirmCode(data.access_token,factor.id,code)}catch(err){$('login-code').value='';$('login-code').focus();throw new Error(why(err))}
    await next(token);closeCode();notice('login-status','');
   }catch(err){notice('login-status',err.message,true)}
   finally{$('code-button').disabled=false}
  };
  return true;
 };
 function closeCode(){$('code-form').hidden=true;$('code-form').onsubmit=null;$('login-code').value='';$('login-form').hidden=false}
 $('code-back').addEventListener('click',()=>{closeCode();notice('login-status','')});

 // Contraseña olvidada: Supabase envía un enlace al correo; al volver, se elige una nueva.
 $('forgot-button').addEventListener('click',async()=>{
  const field=$('login-email');if(!field.value.trim()||!field.reportValidity()){notice('login-status','Escribe tu correo arriba y toca de nuevo «Olvidé mi contraseña».',true);return}
  $('forgot-button').disabled=true;notice('login-status','Enviando correo…');
  try{
   await api('/functions/v1/panel-recovery',{method:'POST',body:{email:field.value.trim()}});
   notice('login-status','Si el correo está registrado, recibirás un correo de reservas@beditours.com con un enlace para elegir una contraseña nueva. Revisa también la carpeta de spam. Usa el correo más reciente y espera 2 minutos antes de pedir otro.');
  }catch(err){notice('login-status',err.status===429?'Ya se envió un correo hace poco. Revísalo o espera un rato antes de pedir otro.':'No se pudo enviar el correo. Prueba de nuevo en unos minutos.',true)}
  finally{setTimeout(()=>{$('forgot-button').disabled=false},60000)}
 });
 function chooseNew(token){
  $('login-form').hidden=true;$('code-form').hidden=true;$('reset-form').hidden=false;notice('login-status','Elige una contraseña larga que no uses en ningún otro sitio.');
  $('reset-form').onsubmit=async ev=>{
   ev.preventDefault();const a=$('reset-password').value,b=$('reset-repeat').value;
   if(a.length<12){notice('login-status','Usa al menos 12 caracteres.',true);return}
   if(a!==b){notice('login-status','Las dos contraseñas no coinciden.',true);return}
   $('reset-button').disabled=true;notice('login-status','Guardando…');
   try{
    try{await auth('user',token,'PUT',{password:a})}
    catch(err){throw new Error(err.status===401||err.status===403?'El enlace venció. Pide uno nuevo con «Olvidé mi contraseña».':/different/i.test(err.message)?'Esa es la contraseña que ya tenías. Elige otra.':'No se pudo guardar. Prueba con una contraseña más larga, con letras y números.')}
    $('reset-password').value=$('reset-repeat').value='';$('reset-form').hidden=true;$('reset-form').onsubmit=null;$('login-form').hidden=false;
    notice('login-status','Contraseña cambiada.');await enter(token);
   }catch(err){notice('login-status',err.message,true)}
   finally{$('reset-button').disabled=false}
  };
 }
 (async()=>{
  const back=new URLSearchParams(location.hash.slice(1));
  if(back.get('error')&&!back.get('access_token')){history.replaceState(null,'',location.pathname);notice('login-status','El enlace venció o ya se usó. Pide uno nuevo con «Olvidé mi contraseña».',true);return}
  const once=back.get('recuperar');
  if(once){
   // El enlace se gasta al tocar el botón, no al abrir la página.
   history.replaceState(null,'',location.pathname);$('login-form').hidden=true;$('reset-start').hidden=false;notice('login-status','Toca el botón para elegir tu contraseña nueva.');
   $('reset-start').onclick=async()=>{
    $('reset-start').disabled=true;notice('login-status','Comprobando el enlace…');
    try{
     const r=await api('/auth/v1/verify',{method:'POST',body:{type:'recovery',token_hash:once}});if(!r?.access_token)throw Error();
     $('reset-start').hidden=true;
     if(!await window.secondStep({access_token:r.access_token},async t=>{setTimeout(()=>chooseNew(t))}))chooseNew(r.access_token);
    }catch{$('reset-start').hidden=true;$('login-form').hidden=false;notice('login-status','El enlace venció o ya se usó. Pide uno nuevo con «Olvidé mi contraseña».',true)}
    finally{$('reset-start').disabled=false}
   };
   return;
  }
  if(back.get('type')!=='recovery'||!back.get('access_token'))return;
  const token=back.get('access_token');history.replaceState(null,'',location.pathname);
  try{if(!await window.secondStep({access_token:token},async t=>{setTimeout(()=>chooseNew(t))}))chooseNew(token)}
  catch{notice('login-status','El enlace venció o ya se usó. Pide uno nuevo con «Olvidé mi contraseña».',true)}
 })();

 let pending=null;
 const say=(m,bad=false)=>notice('access-status',m,bad);
 function reset(){pending=null;$('access-setup').hidden=true;$('access-qr').removeAttribute('src');$('access-link').removeAttribute('href');$('access-key').value='';$('access-code').value=''}
 window.clearAccess=()=>{reset();closeCode();$('access').open=false;$('access-state').textContent='';$('access-on').hidden=$('access-off').hidden=true;say('')};
 window.openAccess=async()=>{
  const token=session;
  try{
   const user=await auth('user',token);if(session!==token)return;
   const on=verified(user.factors).length>0;
   $('access-state').textContent=on?'✅ Activada. Cada inicio de sesión pide tu contraseña y un código de tu celular.':'⚠️ Desactivada. Ahora mismo basta con la contraseña para entrar.';
   $('access-on').hidden=on;$('access-off').hidden=!on;
  }catch{if(session===token)$('access-state').textContent='No se pudo consultar el estado.'}
 };
 $('access-on').addEventListener('click',async()=>{
  const token=session;$('access-on').disabled=true;say('Preparando…');
  try{
   const user=await auth('user',token);
   for(const f of user.factors||[])if(f.status!=='verified')await auth('factors/'+f.id,token,'DELETE');
   const f=await auth('factors',token,'POST',{factor_type:'totp',friendly_name:'Celular '+Date.now(),issuer:'Beditours'});
   if(session!==token)return;
   pending=f.id;const qr=f.totp.qr_code;
   $('access-qr').src=qr.startsWith('data:')?qr:'data:image/svg+xml;utf-8,'+encodeURIComponent(qr);
   if(/^otpauth:\/\/totp\//.test(f.totp.uri))$('access-link').href=f.totp.uri;
   $('access-key').value=f.totp.secret;$('access-setup').hidden=false;$('access-on').hidden=true;say('');
  }catch{say('No se pudo preparar la verificación. No ha cambiado nada en tu acceso.',true)}
  finally{$('access-on').disabled=false}
 });
 $('access-copy').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText($('access-key').value);say('Clave copiada.')}catch{$('access-key').select();say('Mantén pulsada la clave para copiarla.')}
 });
 $('access-form').addEventListener('submit',async ev=>{
  ev.preventDefault();const code=clean($('access-code').value);
  if(!pending||code.length!==6){say('Escribe los 6 números de tu aplicación.',true);return}
  $('access-confirm').disabled=true;say('Comprobando código…');
  try{session=await confirmCode(session,pending,code);reset();await openAccess();say('Verificación en dos pasos activada.')}
  catch(err){$('access-code').value='';say(why(err),true)}
  finally{$('access-confirm').disabled=false}
 });
 $('access-cancel').addEventListener('click',()=>{reset();$('access-on').hidden=false;say('No se activó. Tu acceso sigue igual.')});
 $('access-off').addEventListener('click',async()=>{
  if(!confirm('¿Quitar la verificación en dos pasos? Para entrar bastará con la contraseña.'))return;
  $('access-off').disabled=true;
  try{
   const user=await auth('user',session);
   for(const f of verified(user.factors))await auth('factors/'+f.id,session,'DELETE');
   await openAccess();say('Verificación en dos pasos desactivada.');
  }catch{say('No se pudo quitar. Cierra sesión, entra de nuevo y repite.',true)}
  finally{$('access-off').disabled=false}
 });
})();
