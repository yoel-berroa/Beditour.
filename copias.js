// Copia de seguridad: la clave se crea en este aparato y la parte privada nunca sale de él.
(()=>{
const $=id=>document.getElementById(id),say=t=>{$('cp-estado').textContent=t};
const llamar=p=>api('/rest/v1/rpc/beditour_backup_admin',{method:'POST',body:{p},token:session});
const b64=b=>{let s='';new Uint8Array(b).forEach(x=>s+=String.fromCharCode(x));return btoa(s)},bytes=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
const RSA={name:'RSA-OAEP',modulusLength:3072,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'};
const fecha=t=>new Date(t).toLocaleString('es-DO',{dateStyle:'long',timeStyle:'short',timeZone:'America/Santo_Domingo'});
function bajar(nombre,texto){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([texto],{type:'application/json'}));a.download=nombre;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
let tiene=false;
function pintar(x){tiene=!!x.key_created;$('cp-crear').textContent=tiene?'Cambiar mi clave de copias':'Crear mi clave de copias';$('cp-enviar').hidden=!tiene;
 say(!tiene?'Todavía no se envían copias: falta crear tu clave.':'Clave creada el '+fecha(x.key_created)+'. '+(x.sent?'Última copia enviada: '+fecha(x.sent)+'.':'La primera copia va camino a tu correo.'))}
async function ver(){try{pintar(await llamar({op:'status'}))}catch{say('No se pudo consultar. Cierra y vuelve a abrir este apartado.')}}
$('copias').addEventListener('toggle',()=>{if($('copias').open&&session)ver()});
$('cp-crear').addEventListener('click',async()=>{
 if(tiene&&!confirm('Las copias anteriores solo se abren con la clave anterior. Guárdala. ¿Crear una clave nueva?'))return;
 $('cp-crear').disabled=true;say('Creando la clave…');
 try{const k=await crypto.subtle.generateKey(RSA,true,['encrypt','decrypt']);
  bajar('clave-copias-beditours.json',JSON.stringify(await crypto.subtle.exportKey('jwk',k.privateKey)));
  pintar(await llamar({op:'set_key',public_key:b64(await crypto.subtle.exportKey('spki',k.publicKey))}));
  say($('cp-estado').textContent+' Guarda el archivo que se descargó: clave-copias-beditours.json.')}
 catch{say('No se pudo crear la clave. Inténtalo otra vez.')}
 $('cp-crear').disabled=false;
});
$('cp-enviar').addEventListener('click',async()=>{try{await llamar({op:'send'});say('Enviando una copia a tu correo…');setTimeout(ver,8000)}catch{say('No se pudo pedir la copia.')}});
$('cp-abrir').addEventListener('click',async()=>{
 const c=$('cp-copia').files[0],k=$('cp-clave').files[0];
 if(!c||!k)return say('Elige la copia del correo y tu archivo de clave.');
 try{const x=JSON.parse(await c.text()),priv=await crypto.subtle.importKey('jwk',JSON.parse(await k.text()),{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']);
  const aes=await crypto.subtle.importKey('raw',await crypto.subtle.decrypt({name:'RSA-OAEP'},priv,bytes(x.llave)),'AES-GCM',false,['decrypt']);
  const gz=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(x.iv)},aes,bytes(x.datos));
  const t=await new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  bajar(c.name.replace(/\.json$/,'')+'-abierta.json',t);say('Copia abierta. Reservas dentro: '+JSON.parse(t).datos['public.beditour_reservations'].length+'.')}
 catch{say('No se pudo abrir: revisa que la clave sea la que corresponde a esa copia.')}
});
})();
