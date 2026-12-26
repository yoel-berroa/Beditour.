// Tarjeta completa para publicación (1080x1350) o vertical (1080x1920): la foto entera en el marco de su estilo, y abajo la franja donde social-cycle escribe el texto.
window.tarjeta=(est,figs,k,n,vertical)=>{const H2=vertical?1920:1350,centro=(vertical?690:462)-(/collage|trazo|show/.test(est)?14:0),franja=vertical?1040:792,e={escena:'tarjeta',foto:k,fig:figs,titulo:''},t=2.6,C={pegatinas:790,collage:880,show:855,trazo:870,liquido:795,cristal:795}[est];
 limpia(cA);x=cA;x.setLineDash([]);VE={e,t,d:6,foto:k,antes:null,u:1};x.save();EST[est](e,t,6,n);x.restore();x.save();x.beginPath();x.rect(0,0,W,1500);x.clip();x.translate(0,centro-C);EST[est](e,t,6,n);x.restore();VE=null;x.setLineDash([]);x.globalAlpha=1;
 const y=vertical?205:46;fill('#062a33d9',()=>rr(40,y,372,74,37));letra('BEDITOURS',226,y+53,46,'#fff');
 const g=x.createLinearGradient(0,franja,0,H2);g.addColorStop(0,'#0b4a55');g.addColorStop(1,'#062a33');sombra(26,-6,()=>{x.fillStyle=g;x.beginPath();x.roundRect(0,franja,W,H2-franja+60,[52,52,0,0]);x.fill()});fill('#f9bd63',()=>rr(60,franja-7,150,14,7));
 window.BOCA=.3;pegada(925,franja+385,.86,[.4,1.9,3.3][n-1],{wave:n!==2});
 const s=document.createElement('canvas');s.width=W;s.height=H2;s.getContext('2d').drawImage(cA.canvas,0,0);return s.toDataURL('image/png').split(',')[1]};
// Formato 1080x1440 para la versión del publicador que escribe el texto encima de la foto: la foto entera queda en la zona libre (entre la marca y el título).
window.libre=(k,n)=>{limpia(cA);x=cA;x.setLineDash([]);const r=IMG['b:'+k],q=Math.max(W/r.width,1440/r.height)*1.1;x.drawImage(r,(W-r.width*q)/2,(1440-r.height*q)/2,r.width*q,r.height*q);x.fillStyle='rgba(6,42,51,.22)';x.fillRect(0,0,W,1440);
 const [w,h]=forma(k,790,385),y=471;sombra(30,12,()=>fill('#fff',()=>rr(540-w/2-11,y-h/2-11,w+22,h+22,34)));x.save();x.translate(540,y);x.beginPath();x.roundRect(-w/2,-h/2,w,h,25);x.clip();marco(k,w,h,1);x.restore();window.BOCA=.3;pegada(Math.min(870,540+w/2+45),205,.5,[.4,1.9,3.3][n-1],{wave:n!==2});
 const s=document.createElement('canvas');s.width=W;s.height=1440;s.getContext('2d').drawImage(cA.canvas,0,0);return s.toDataURL('image/png').split(',')[1]};
