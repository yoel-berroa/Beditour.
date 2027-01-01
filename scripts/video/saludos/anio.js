// Saludo de Año Nuevo de Bedi: noche en la playa, fuegos artificiales y fotos reales. Cada fotograma depende solo del tiempo.
const ORO=['#fff6c9','#ffd75e','#f3a52b'],COL=['#ffd75e','#ff7ac6','#7fe3ff','#9dff9a','#ff8f5a','#c9a2ff'];
const E0=i=>spec.escenas.slice(0,i).reduce((a,e)=>a+e.dur,0),FUEGOS=[];
function prepara(){FUEGOS.length=0;const n=spec.escenas.length,fin=E0(n),uf=E0(n-1);
 for(let a=0,t=.05;t<fin-.3;a++){const g=t<4||t>uf,X=130+rnd(a*3.7)*820,Y=(g?230:170)+rnd(a*5.3+2)*(g?620:330);FUEGOS.push([t,X,Y,COL[Math.floor(rnd(a*9.1+5)*6)],(g?1.15:.7)+rnd(a+40)*.45,a]);t+=t>uf?.3+rnd(a)*.22:g?.5+rnd(a)*.35:1.15+rnd(a)*.7}}
function fuego(t,f){const [t0,X,Y,col,s,k]=f,s0=.42,u=t-t0;if(u<-s0||u>1.9)return;x.save();x.globalCompositeOperation='lighter';
 if(u<0){const q=1+u/s0,y=lerp(1180,Y,out(q));for(let a=0;a<9;a++){x.globalAlpha=(1-a/9)*.8;fill(col,()=>el(X+sin(y*.02+a)*3,y+a*17,5-a*.4,9))}}
 else{const R=250*s*(1-Math.exp(-u*3.4)),al=clamp(1.15-u/1.75);if(u<.25){x.globalAlpha=(1-u/.25)*.55;const g=x.createRadialGradient(X,Y,0,X,Y,330*s);g.addColorStop(0,'#fff');g.addColorStop(.3,col);g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(X-340*s,Y-340*s,680*s,680*s)}
  for(let c0=0;c0<2;c0++){const N=c0?16:34,r=R*(c0?.5:1);for(let a=0;a<N;a++){const an=a/N*PI*2+k+c0*.2,v=.86+rnd(a*3.3+k)*.2,g=95*u*u;const px=q=>X+Math.cos(an)*r*v*q,py=q=>Y+sin(an)*r*v*q+g*q;
   x.globalAlpha=al*.95;line(c0?'#ffe9a8':col,6.5*s,()=>{x.moveTo(px(.72),py(.72)-g*.2);x.lineTo(px(1),py(1))});
   const ti=u>.8?.35+.65*Math.abs(sin(t*17+a*2.3)):1;x.globalAlpha=al*ti;fill(c0?'#ffe9a8':col,()=>el(px(1),py(1),9*s,9*s));fill('#fffdf0',()=>el(px(1),py(1),3.6*s,3.6*s))}}}
 x.restore()}
function luz(t){let r=0;for(const f of FUEGOS){const u=t-f[0];if(u>0&&u<.7)r+=(1-u/.7)*f[4]*.5}return Math.min(1,r)}
function fondo(t){const L=luz(t);x.fillStyle=grad(0,1200,'#0a1038','#2a1a62','#7a2f7e','#f0785f');x.fillRect(0,0,W,1210);
 for(let i=0;i<120;i++){x.globalAlpha=.25+.6*Math.abs(sin(t*(.7+rnd(i))+i));fill('#fff',()=>el(rnd(i*2.1)*W,rnd(i*3.7+1)*850,1.2+rnd(i+8)*2.2,1.2+rnd(i+8)*2.2))}x.globalAlpha=1;
 for(const f of FUEGOS)fuego(t,f);
 x.fillStyle=grad(1180,1560,'#b0527a','#3b2a72','#14204f');x.fillRect(0,1180,W,400);
 x.save();x.globalCompositeOperation='lighter';for(const f of FUEGOS){const u=t-f[0];if(u<0||u>1.4)continue;for(let a=0;a<9;a++){x.globalAlpha=(1-u/1.4)*.3*(1-a/11);fill(f[3],()=>el(f[1]+sin(t*5+a*1.7)*26,1200+a*30,90-a*4,5))}}x.restore();
 for(let k=0;k<6;k++){const y=1205+k*k*7+k*26;x.globalAlpha=.16;line('#ffe3b8',4,()=>{for(let i=-20;i<=W+20;i+=24)x[i<0?'moveTo':'lineTo'](i,y+sin(i*.014+t*1.5+k*1.8)*(5+k))})}x.globalAlpha=1;
 const a=i=>1520+sin(i*.006+t*.9)*14;fill('#fff5e0aa',()=>{x.moveTo(0,a(0)-14);for(let i=0;i<=W;i+=30)x.lineTo(i,a(i)-14);x.lineTo(W,H);x.lineTo(0,H)});x.fillStyle=grad(1500,H,'#e8bd86','#a8704f','#5c3a4a');x.beginPath();x.moveTo(0,a(0));for(let i=0;i<=W;i+=30)x.lineTo(i,a(i));x.lineTo(W,H);x.lineTo(0,H);x.fill();
 for(let i=0;i<70;i++){x.globalAlpha=.25;fill(i%2?'#fff0cf':'#6b4038',()=>el(rnd(i*4.1)*W,1560+rnd(i*2.3)*350,3,2))}x.globalAlpha=1;
 x.fillStyle='rgba(255,225,170,'+L*.10+')';x.fillRect(0,0,W,H)}
// Palmeras a contraluz con una guirnalda de luces.
const KP=document.createElement('canvas');KP.width=W;KP.height=H;
function palmeras(t){const a=x,k=KP.getContext('2d');k.setTransform(1,0,0,1,0,0);k.globalCompositeOperation='source-over';k.clearRect(0,0,W,H);x=k;palm(-30,1640,2.05,t*.7,1,1);palm(1110,1640,1.8,t*.7,-1,3);k.globalCompositeOperation='source-atop';k.fillStyle='rgba(20,14,48,.80)';k.fillRect(0,0,W,H);x=a;x.drawImage(KP,0,0);}
const oro=(s,X,Y,z,f='Poppins',al='center')=>{x.font='800 '+z+'px '+f;x.textAlign=al;x.lineJoin='round';x.save();x.shadowColor='rgba(0,0,20,.55)';x.shadowBlur=26;x.shadowOffsetY=9;x.strokeStyle='#4a1550';x.lineWidth=z*.17;x.strokeText(s,X,Y);x.restore();x.fillStyle=grad(Y-z*.8,Y+z*.1,...ORO);x.fillText(s,X,Y);x.save();x.globalAlpha=.55;x.strokeStyle='#fffbe6';x.lineWidth=2;x.strokeText(s,X,Y);x.restore()};
const blanco=(s,X,Y,z,col='#fff')=>{x.font='800 '+z+'px Poppins';x.textAlign='center';x.lineJoin='round';x.save();x.shadowColor='rgba(0,0,20,.5)';x.shadowBlur=18;x.shadowOffsetY=6;x.strokeStyle='#2a1452';x.lineWidth=z*.2;x.strokeText(s,X,Y);x.restore();x.fillStyle=col;x.fillText(s,X,Y)};
const brillo=(X,Y,r,t,k)=>{const q=Math.max(0,sin(t*2.6+k*2.1));if(q<.1)return;at(X,Y,q,t*.5+k,()=>{x.globalAlpha=q;fill('#fffbe0',()=>{for(let i=0;i<8;i++){const a=i*PI/4,R=i%2?r*.16:r;x[i?'lineTo':'moveTo'](Math.cos(a)*R,sin(a)*R)}x.closePath()});x.globalAlpha=1})};
function polaroid(k,X,Y,w,r,u,t,txt){if(u<=0)return;const i=IMG[k],h=w*.72;at(X,Y+(1-out(u))*1100+sin(t*1.3+X)*5,1,r+(1-out(u))*.5+sin(t*1.1+Y)*.012,()=>{x.save();x.shadowColor='rgba(0,0,25,.6)';x.shadowBlur=34;x.shadowOffsetY=16;fill('#fffdf6',()=>rr(-w/2-20,-h/2-20,w+40,h+(txt?104:44),14));x.restore();x.save();x.beginPath();x.roundRect(-w/2,-h/2,w,h,6);x.clip();const q=Math.max(w/i.width,h/i.height)*(1.03+.03*sin(t*.5));x.drawImage(i,-i.width*q/2,-i.height*q/2,i.width*q,i.height*q);x.restore();if(txt){x.fillStyle='#4a1550';x.font='800 52px Poppins';x.textAlign='center';x.fillText(txt,0,h/2+62)}})}
const corazon=(X,Y,s,col,a=1)=>at(X,Y,s,0,()=>{x.globalAlpha=a;fill(col,()=>{x.moveTo(0,34);x.bezierCurveTo(-62,-8,-38,-52,0,-22);x.bezierCurveTo(38,-52,62,-8,0,34)});x.globalAlpha=1});
function corazones(t,n,X0,Y0){for(let i=0;i<n;i++){const q=(t*(.2+rnd(i)*.13)+rnd(i+3))%1;corazon(X0+(rnd(i+7)-.5)*620+sin(t*2+i)*26,Y0-q*900,.5+rnd(i+2)*.7,['#ff5f86','#ff9ab5','#ffd75e'][i%3],sin(q*PI)*.9)}}
function confeti(t,n){for(let i=0;i<n;i++){const v=.22+rnd(i)*.2,q=(t*v+rnd(i+5))%1,X=rnd(i*3.1)*W+sin(t*2+i)*40,Y=-40+q*(H+80);at(X,Y,1,t*(2+rnd(i)*3)+i,()=>{x.scale(1,Math.abs(sin(t*5+i))+.15);fill(COL[i%6],()=>x.rect(-9,-15,18,30))})}}
// Momento en que Bedi dice una palabra (por letras, dentro de su frase).
const cuando=(e,p)=>{const s=e.voz.toLowerCase(),i=s.indexOf(p.toLowerCase());return .5+(e.dv||e.dur-1)*Math.max(0,i)/s.length};
const suelo=(X,s,t,o)=>{const Y=1735-152*s;x.save();x.globalAlpha=.3;fill('#2a1020',()=>el(X,1735,105*s,16*s));x.restore();bird(X,Y,s,t,o)};
const VER={
 hola(e,t){oro('¡Feliz',540,350,190);at(540,0,1+.02*sin(t*3),0,()=>{oro('Año Nuevo!',0,540,148)});for(let i=0;i<7;i++)brillo([120,930,250,820,540,90,1000][i],[250,270,600,620,150,520,480][i],46,t,i);
  const u=pop((t-cuando(e,'Soy Bedi'))/.5);suelo(500,2.3,t,{wave:t>.3,hop:t<1.6});if(u>0)at(845,800,u,.05,()=>{fill('#fffdf6',()=>{rr(-180,-62,360,124,62)});fill('#fffdf6',()=>{x.moveTo(-110,45);x.lineTo(-120,150);x.lineTo(-30,58)});x.fillStyle='#b3245f';x.font='800 62px Poppins';x.textAlign='center';x.fillText('Soy Bedi',0,22)})},
 gracias(e,t){const u=pop(t/.5);at(540,300,u,0,()=>{oro('Gracias',0,0,180);blanco('por confiar en nosotros',0,110,68)});
  polaroid(e.fotos[0],300,700,430,-.1,(t-.35)/.7,t);polaroid(e.fotos[1],775,745,430,.09,(t-.95)/.7,t);polaroid(e.fotos[2],360,1060,450,-.03,(t-1.55)/.7,t);corazones(t,9,540,1500);suelo(805,1.6,t,{flip:true,tilt:.05})},
 deseos(e,t){blanco('Que este año te traiga',540,290,76);[['salud','Salud'],['paz','Paz'],['amor','Mucho amor']].forEach(([p,s],i)=>{const u=pop((t-cuando(e,p)+.12)/.5);if(u>0)at(540,470+i*185,u,0,()=>oro(s,0,0,i===2?150:160))});
  for(let i=0;i<5;i++)brillo([150,930,190,900,960][i],[420,560,780,400,860][i],40,t,i);corazones(t,t>cuando(e,'amor')?16:5,540,1500);suelo(540,2.15,t,{wave:t>cuando(e,'amor')})},
 falten(e,t){blanco('Que nunca te falten',540,270,80);const P=[['sol','El sol'],['mar','El mar'],['gente','La gente que quieres']];P.forEach(([p,s],i)=>{polaroid(e.fotos[i],540+[-24,26,0][i],700+i*14,800,[-.06,.05,-.015][i],(t-cuando(e,p)+.45)/.55,t,s)});suelo(285,1.5,t,{})},
 aventura(e,t){const u=pop(t/.5);at(540,290,u,0,()=>{blanco('Que cada día sea',0,0,80);oro('una aventura',0,140,142)});polaroid(e.fotos[0],310,690,450,-.08,(t-.3)/.6,t);polaroid(e.fotos[1],775,745,430,.1,(t-.75)/.6,t);polaroid(e.fotos[2],700,1070,470,.02,(t-1.2)/.6,t);suelo(275,1.6,t,{hop:true})},
 final(e,t){confeti(t,70);const v=t-cuando(e,'feliz'),u=pop((v+.1)/.6),c0=t<cuando(e,'feliz')-.1;if(c0){blanco('De parte de toda',540,420,82);blanco('la familia Beditours',540,530,82,'#ffd75e')}
  else{at(540,0,u,0,()=>{oro('¡Feliz',0,330,150);oro('2027!',0,620,330)});for(let i=0;i<8;i++)brillo([110,960,200,860,540,70,1010,330][i],[280,300,690,700,170,520,560,420][i],54,t,i);const w=pop((v-1)/.5);if(w>0)at(540,850,w,0,()=>{blanco('Con cariño, tu equipo de',0,-62,50);fill('#ff5f6d',()=>rr(-330,-30,660,120,60));x.fillStyle='#fff';x.font='800 64px Poppins';x.textAlign='center';x.fillText('beditours.com',0,52)})}
  suelo(540,1.95,t,{wave:!c0,hop:!c0})}};
function cuadro(t){const f=[...'x'];let i=0,a=0;while(i<spec.escenas.length-1&&t>=a+spec.escenas[i].dur){a+=spec.escenas[i].dur;i++}
 window.BOCA=spec.boca?spec.boca[Math.min(spec.boca.length-1,Math.round(t*30))]||0:Math.abs(sin(t*9))*.7;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';fondo(t);palmeras(t);
 const e=spec.escenas[i],v=t-a;VER[e.escena](e,v,e.dur);
 // Destello suave entre escenas.
 const d=Math.min(i?v:9,i<spec.escenas.length-1?e.dur-v:9);if(d<.16){x.fillStyle='rgba(255,240,205,'+(1-d/.16)*.75+')';x.fillRect(0,0,W,H)}
 const T=spec.total||E0(spec.escenas.length);if(T-t<.5){x.fillStyle='rgba(5,5,25,'+(1-(T-t)/.5)+')';x.fillRect(0,0,W,H)}
 return c.toDataURL('image/jpeg',.94).split(',')[1]}
