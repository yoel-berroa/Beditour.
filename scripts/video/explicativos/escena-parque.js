// Lienzo horizontal 1920x1080. El motor de Beditours dibuja en vertical (c); aquí se compone.
const cv=document.getElementById('v'),m=cv.getContext('2d',{alpha:false}),off=x,VW=1920,VH=1080,NAVY='#001A3F',TQ='#19B5C9';
// Entrada con un rebote suave (el pop del motor empieza al doble de tamaño y destella en las listas anchas).
const brinca=t=>{t=clamp(t);return t===0?0:1+2.3*Math.pow(t-1,3)+1.3*Math.pow(t-1,2)};
const I={},B={};let MUDA=false;const _bird=bird;bird=function(...a){if(!MUDA)_bird(...a)};
const ease=t=>{t=clamp(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
async function carga(k,u){const i=new Image();i.src=u;await i.decode();I[k]=i;if(!/^p\d+$/.test(k)||k==='p1'){const b=document.createElement('canvas');b.width=480;b.height=270;const g=b.getContext('2d');g.filter='blur(9px) saturate(1.15)';const q=Math.max(520/i.width,310/i.height);g.drawImage(i,240-i.width*q/2,135-i.height*q/2,i.width*q,i.height*q);B[k]=b}}
const key=v=>v.startsWith('assets')?v.split('/').pop().replace('.webp',''):v;
const FM={x:690,y:64,w:1170,h:850};
function txt(s,X,Y,z,col,al='left',w=700){x.font=`${w} ${z}px Poppins`;x.textAlign=al;x.fillStyle=col;x.fillText(s,X,Y)}
function lineas(s,max,z){x.font=`700 ${z}px Poppins`;return wrap(s,max)}
const bz=(p,t)=>{const u=1-t;return [0,1].map(i=>u*u*u*p[0][i]+3*u*u*t*p[1][i]+3*u*t*t*p[2][i]+t*t*t*p[3][i])};
// Tramo por carretera entre el hotel y el parque
const PS={HT:[175,520,'Tu hotel'],PQ:[930,330,'Bávaro Adventure Park']};
function carretera(v,t,d){const a=v.split(':')[1],osc=v.endsWith(':N'),mar=(spec.v||{}).mar,w=FM.w,h=FM.h;x.fillStyle=grad(0,h,'#5fd3dc','#1fa9c0');x.fillRect(0,0,w,h);
 x.globalAlpha=.3;for(let k=0;k<3;k++)line('#fff',5,()=>{for(let i=-20;i<=w+20;i+=26)x[i>-20?'lineTo':'moveTo'](i,760+k*40+sin(i*.02+t*1.5+k*2)*7)});x.globalAlpha=1;
 const T=o=>{x.moveTo(-30,-30);x.lineTo(w+30,-30);x.lineTo(w+30,640+o);x.quadraticCurveTo(1000,720+o,800,690+o);x.quadraticCurveTo(600,650+o,420,690+o);x.quadraticCurveTo(200,730+o,-30,670+o)};
 x.globalAlpha=.55;fill('#a9efe9',()=>T(40));x.globalAlpha=1;fill('#f6dfb0',()=>T(16));fill('#7cc68d',()=>T(-8));
 for(const [X,Y,s] of [[430,250,.2],[560,560,.2],[660,170,.18],[330,140,.17],[1110,520,.2],[1090,150,.18],[760,560,.18]])if(!mar||Y<500)palm(X,Y,s,t,X%4?1:-1,X);
 fill('#ffe9cf',()=>rr(90,320,170,150,8));fill('#f7a072',()=>{x.moveTo(74,324);x.lineTo(175,272);x.lineTo(276,324)});fill('#5fb7c9',()=>{for(let r=0;r<3;r++)for(let k=0;k<4;k++)x.rect(106+k*38,338+r*42,24,26)});
 if(mar){fill('#8d5a34',()=>x.rect(900,610,26,130));if(mar==='delfines'){fill('#c08a55',()=>rr(842,716,250,16,6));fill('#c08a55',()=>rr(842,816,250,16,6));for(const X of [842,1076])fill('#8d5a34',()=>rr(X,716,16,116,6));dolphin(972,768+sin(t*2)*5,.42,-.08)}else motomaran(1020,768,.3,t,false)}else{ // parque: torres con cable y laguna
 fill('#2fa866',()=>el(930,190,190,92));fill('#19B5C9',()=>el(960,215,70,26));for(const [X,Y,H] of [[830,95,110],[1040,140,80]]){line('#8d5a34',10,()=>{x.moveTo(X,Y);x.lineTo(X,Y+H)});fill('#a5703f',()=>x.rect(X-26,Y-6,52,12))}line('#22343a',4,()=>{x.moveTo(830,92);x.quadraticCurveTo(940,150,1040,136)})}
 if(osc){x.fillStyle='rgba(0,14,48,.62)';x.fillRect(0,0,w,h);fill('#ffdf7a',()=>{for(let r=0;r<3;r++)for(let k=0;k<4;k++)if((r+k)%3)x.rect(106+k*38,338+r*42,24,26)});fill('#fff6d0',()=>el(560,90,40,40));fill('#1c4a53',()=>el(543,80,36,36))}
 const PQ=mar?[912,600]:PS.PQ.slice(0,2),G=[PS.HT.slice(0,2),[400,470],mar?[700,470]:[640,330],PQ],R=a==='HT'?G:[...G].reverse(),p=ease((t-.5)/Math.max(1.5,d-1.5));
 x.setLineDash([4,22]);line('#fff',11,()=>{for(let i=0;i<=60;i++)x[i?'lineTo':'moveTo'](...bz(R,i/60))});x.setLineDash([]);if(p>0)line('#ff6b57',13,()=>{for(let i=0;i<=60;i++)x[i?'lineTo':'moveTo'](...bz(R,p*i/60))});
 for(const k of ['HT','PQ']){const q=k==='PQ'?[...PQ,mar==='delfines'?'Dolphin Explorer':mar?'Catamarán':PS.PQ[2]]:PS.HT;fill('#fff',()=>el(q[0],q[1],18,18));fill('#ff6b57',()=>el(q[0],q[1],12,12));x.font='700 34px Poppins';const L=x.measureText(q[2]).width+48,cy=q[1]+(k==='HT'?74:mar?-172:76),cx=k==='HT'?q[0]:q[0]-6;fill(NAVY,()=>rr(cx-L/2,cy-31,L,62,31));txt(q[2],cx,cy+12,34,'#fff','center')}
 const P=bz(R,p),P2=bz(R,Math.min(1,p+.02)),P1=bz(R,Math.max(0,p-.02)),f=P2[0]>P1[0]?1:-1;x.save();x.translate(P[0],P[1]-52);x.scale(f,1);const ft=x.fillText;x.fillText=()=>{};van(0,0,.5,t,p>0&&p<1?1:0);x.fillText=ft;x.restore();
 at(mar?420:600,mar?790:772,brinca((t-.3)/.5),0,()=>{x.shadowColor='rgba(0,26,63,.35)';x.shadowBlur=24;x.shadowOffsetY=8;fill('#fff',()=>rr(-215,-48,430,96,30));x.shadowColor='transparent';txt('Transporte incluido',0,13,36,NAVY,'center')});
 x.globalAlpha=.8;txt('Mapa ilustrativo',mar==='delfines'?24:w-24,h-22,20,'#fff',mar==='delfines'?'left':'right');x.globalAlpha=1}
// Circuito de zip line: seis líneas, puente colgante, cenote y aterrizaje en el agua
const ZP=[[110,150],[520,210],[170,330],[600,390],[860,390],[1085,470],[560,610],[215,775]];
function circuito(t,d){const w=FM.w,h=FM.h;x.fillStyle=grad(0,h,'#8fdcf5','#e9f9ee');x.fillRect(0,0,w,h);
 x.globalAlpha=.85;for(const [X,Y,s] of [[250,70,1],[760,110,1.2],[1050,70,.9]]){const o=sin(t*.4+X)*10;fill('#fff',()=>{el(X+o,Y,60*s,22*s);el(X+38*s+o,Y-14*s,38*s,24*s);el(X-34*s+o,Y-8*s,34*s,20*s)})}x.globalAlpha=1;
 const col=(c,Y,A,k)=>fill(c,()=>{x.moveTo(-20,h+20);for(let i=-20;i<=w+20;i+=30)x.lineTo(i,Y+A*sin(i*.012+k)+7*sin(i*.09+k));x.lineTo(w+20,h+20)});
 col('#9ed9a4',330,34,1);col('#74c285',470,30,3);col('#4fae6d',610,22,5);
 for(const [X,Y,s] of [[60,470,.17],[380,470,.18],[1130,650,.2],[1010,640,.17]])palm(X,Y,s,t,X%4?1:-1,X);
 fill('#d9c39a',()=>el(830,690,190,72));fill('#8a7a5a',()=>el(830,684,170,60));fill('#19B5C9',()=>el(830,694,152,46));x.globalAlpha=.5;fill('#a9f3f0',()=>el(800+6*sin(t*2),688,70,14));x.globalAlpha=1;txt('Cenote',830,705,28,'#fff','center');
 fill('#e8d5a8',()=>rr(40,748,310,92,44));fill('#25b9d6',()=>rr(54,758,282,72,36));x.globalAlpha=.5;for(let k=0;k<2;k++)line('#fff',4,()=>{for(let i=70;i<=320;i+=18)x[i>70?'lineTo':'moveTo'](i,785+k*22+sin(i*.05+t*3+k)*4)});x.globalAlpha=1;
 const seg=[0,1,2,3,4,5,6],W=[1,1,1,.9,.9,1.2,1.2],tot=7.2,q=clamp((t-.4)/Math.max(2,d-1.3))*tot;let s=0,ac=0;while(s<6&&q>ac+W[s]){ac+=W[s];s++}const u=clamp((q-ac)/W[s]);
 const pt=(k,u)=>{const A=ZP[k],B=ZP[k+1],c=k===3?14:26;return [A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u+Math.sin(Math.PI*u)*c]};
 for(const k of [0,1,2,3,4,5,6]){const [X,Y]=ZP[k],H=k<6?[150,150,130,120,120,110,0][k]:110;line('#7a4c2b',12,()=>{x.moveTo(X-14,Y+6);x.lineTo(X-20,Y+H);x.moveTo(X+14,Y+6);x.lineTo(X+20,Y+H)})}
 for(const k of seg){const hecho=k<s||(k===s&&u>=1);const tr=(a,b)=>{for(let i=0;i<=24;i++)x[i?'lineTo':'moveTo'](...pt(k,a+(b-a)*i/24))};
  if(k===3){line('#6b4a2f',5,()=>{for(let i=0;i<=12;i++){const p=pt(3,i/12);x.moveTo(p[0],p[1]);x.lineTo(p[0],p[1]-44)}});line('#fff',5,()=>{for(let i=0;i<=24;i++){const p=pt(3,i/24);x[i?'lineTo':'moveTo'](p[0],p[1]-44)}});line('#a5703f',14,()=>tr(0,1))}else line('#22343a',5,()=>tr(0,1));
  if(k<=s)line('#ff6b57',k===3?6:8,()=>tr(0,k<s?1:u))}
 for(const k of [0,1,2,3,4,5,6]){const [X,Y]=ZP[k];fill('#a5703f',()=>rr(X-36,Y-3,72,14,5))}
 let nn=0;for(const k of seg){if(k===3)continue;nn++;const p=pt(k,k===5?.3:.5),on=k<=s;fill(on?'#ff6b57':'#fff',()=>el(p[0],p[1]-30,24,24));txt(String(nn),p[0],p[1]-19,30,on?'#fff':NAVY,'center')}
 {const p=pt(3,.5),L=250;fill(NAVY,()=>rr(p[0]-L/2,p[1]+34,L,48,24));txt('Puente colgante',p[0],p[1]+67,27,'#fff','center')}
 fill(NAVY,()=>rr(366,762,232,54,27));txt('Mega Splash',482,799,30,'#fff','center');
 // Persona con casco y arnés
 const p=pt(s,u),dir=ZP[s+1][0]>ZP[s][0]?1:-1,fin=s===6&&u>=1;x.save();x.translate(p[0],p[1]);x.scale(dir,1);
 const pie=s===3;if(!pie){fill('#22343a',()=>el(0,-2,11,9));line('#22343a',4,()=>{x.moveTo(0,0);x.lineTo(0,34)})}
 x.translate(0,pie?-62:44);x.rotate(pie?0:.1*sin(t*4));line('#f2b98a',9,()=>{x.moveTo(0,14);x.lineTo(pie?-20:0,pie?2:-22);x.moveTo(0,14);x.lineTo(pie?20:26,pie?2:6)});line('#19B5C9',22,()=>{x.moveTo(0,16);x.lineTo(-3,36)});line('#f2b98a',10,()=>{if(pie){const m=sin(t*9)*8;x.moveTo(-4,40);x.lineTo(-6-m,62);x.moveTo(-2,40);x.lineTo(4+m,62)}else{x.moveTo(-3,38);x.lineTo(22,44);x.lineTo(30,60);x.moveTo(-3,38);x.lineTo(16,52);x.lineTo(20,70)}});
 fill('#f2b98a',()=>el(0,0,13,14));fill('#ffcf48',()=>{x.arc(0,-3,15,Math.PI,0);x.rect(-15,-5,34,5)});x.restore();
 if(s===6&&u>.86){const k=clamp((u-.86)/.14);x.globalAlpha=.9;for(let i=0;i<14;i++){const a=-Math.PI*(i+.5)/14,R=k*(70+18*sin(i*3+t*6));fill('#fff',()=>el(215+Math.cos(a)*R*1.2,790+Math.sin(a)*R,8,11))}x.globalAlpha=1}
 x.globalAlpha=.85;txt('Dibujo ilustrativo',w-24,h-22,20,'#fff','right');x.globalAlpha=1}
// --- marco con una foto entera, un dibujo, un mapa o el video
function medida(v){if(v.startsWith('r:')||v.startsWith('z:'))return [FM.w,FM.h];if(v==='d:camino'||v==='d:guia')return [946,850];if(v.startsWith('d:'))return [1010,850];const i=I[key(v)],q=Math.min(FM.w/i.width,FM.h/i.height,1.75);return [i.width*q,i.height*q]}
function dibujo(n0,t,d){const n=n0==='guia'?'camino':n0;const g=x;x=off;MUDA=true;x.save();const FT=x.fillText;x.fillText=function(q,...r){FT.call(this,q==='Punta Cana'?'Santo Domingo':q,...r)};S[n](t,d,{destino:''});delete x.fillText;x.restore();MUDA=false;x=g;const h=n==='hotel';x.drawImage(c,0,h?720:618,1080,h?909:970,0,0,h?1010:946,850);
 if(n0==='guia'){const u=brinca((t-.4)/.6);at(473,330,u,0,()=>{sombra(()=>fill('#fff',()=>{rr(-400,-125,800,250,40);x.moveTo(10,124);x.lineTo(90,124);x.lineTo(60,190);x.closePath()}));
  x.save();x.beginPath();x.roundRect(-376,-101,202,202,28);x.clip();x.fillStyle='#bfeef0';x.fillRect(-376,-101,202,202);person(-275,62,1.5,t,{skin:'#a86b45',shirt:TQ,hair:'#201512',v:3,legs:false});
  line('#22343a',12,()=>{x.moveTo(-262,40);x.lineTo(-250,2)});fill('#22343a',()=>el(-248,-8,13,15));x.restore();
  txt('Tu guía te explica',-145,-22,44,NAVY);txt('el recorrido',-145,34,44,NAVY);for(let i=0;i<5;i++){const h=10+22*Math.abs(sin(t*7+i*1.1));fill('#ff6b57',()=>rr(-145+i*24,82-h/2,13,h,6))}})}}
function marco(v,t,d,u,sale){const [w,h]=medida(v),X=FM.x+(FM.w-w)/2,Y=FM.y+(FM.h-h)/2;x.save();x.globalAlpha=sale?1-u:clamp(u*1.6);x.translate(sale?-90*u:120*(1-u),0);
 sombra(()=>fill('#fff',()=>rr(X-12,Y-12,w+24,h+24,38)));x.beginPath();x.roundRect(X,Y,w,h,28);x.clip();x.translate(X,Y);
 if(v.startsWith('z:'))dibuja(v,t,d);else if(v.startsWith('r:'))carretera(v,t,d);else if(v.startsWith('d:'))dibujo(v.slice(2),t,d);
 else{const z=1+.022*t/d;x.drawImage(I[key(v)],-w*(z-1)/2,-h*(z-1)/2,w*z,h*z)}
 x.restore()}
const sombra=f=>{x.save();x.shadowColor='rgba(0,20,45,.45)';x.shadowBlur=36;x.shadowOffsetY=14;f();x.restore()};
function fondo(v){const k=v.length>2&&v.startsWith('l:')?v.slice(2):v==='c:'?(spec.v||{}).fondoc||'zipline-altura':/^(z:|r:|d:|l:)/.test(v)?(spec.v||{}).fondo||'cenote-aereo':key(v);return B[k]}
function lista(e,t,d){const n=e.l.length,dos=n>5,cw=dos?565:1000,rh=dos?(n>6?170:215):n>3?150:200,fil=dos?Math.ceil(n/2):n,Y0=490-(fil-1)*rh/2,d0=d*(e.k==='incluye'||e.k==='llevar'?.8:.72)/n;
 e.l.forEach((s,i)=>{const q=brinca((t-(e.k==='comida'?.6+i*2.6:.35+i*d0))/.5);if(q<=0)return;const cx=dos?690+cw/2+(i%2)*(cw+40):1275,cy=Y0+(dos?Math.floor(i/2):i)*rh;at(cx,cy,q,0,()=>{sombra(()=>fill('#fff',()=>rr(-cw/2,-62,cw,124,34)));const cx0=-cw/2+66;const no=e.k==='guardar'||e.k==='noinc'||s.startsWith('No apto')||e.k==='comida'&&i===1;fill(no?'#ff6b57':'#1f9d61',()=>el(cx0,0,34,34));line('#fff',9,()=>{if(no){x.moveTo(cx0-13,-13);x.lineTo(cx0+13,13);x.moveTo(cx0+13,-13);x.lineTo(cx0-13,13)}else{x.moveTo(cx0-15,1);x.lineTo(cx0-3,13);x.lineTo(cx0+17,-12)}});let z=38;x.font=`700 ${z}px Poppins`;while(x.measureText(s).width>cw-150&&z>24){z--;x.font=`700 ${z}px Poppins`}txt(s,cx0+58,z*.36,z,NAVY)})})}
function pista(T){const P=(spec.v||{}).pista||['Hotel','Parque','Zip line','Cenote','Pueblo','Almuerzo','Hotel'],U=P.length-1,Y=1002,X=i=>190+i*1542/U;let r=0;const es=spec.esc,i=es.findIndex(e=>T<e.b),e=es[i<0?es.length-1:i];
 const pr=i>0?es[i-1].r:i<0?e.r:0;r=lerp(pr,e.r,ease((T-e.a)/1.4));const av=q=>ease((T-q.a-.5)/Math.max(1.5,q.b-q.a-1.5));if(e.k==='camino')r=av(e.p[0]);else if(e.k==='regreso')r=U-1+av(e.p[0]);
 fill('rgba(0,26,63,.78)',()=>x.rect(0,946,VW,134));line('#ffffff44',8,()=>{x.moveTo(X(0),Y);x.lineTo(X(U),Y)});line(TQ,8,()=>{x.moveTo(X(0),Y);x.lineTo(X(r),Y)});
 P.forEach((s,k)=>{const on=r>=k-.02;fill(on?'#fff':'#7f93ad',()=>el(X(k),Y,13,13));txt(s,X(k),Y+50,26,on?'#fff':'#a9b8cc','center')});fill('#ffcf48',()=>el(X(r),Y,17,17))}
function cuadro(T){x=m;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;const es=spec.esc;let i=es.findIndex(e=>T<e.b);if(i<0)i=es.length-1;const e=es[i],t=T-e.a,d=e.b-e.a;window.BOCA=spec.boca[Math.round(T*30)]||0;
 // lista plana de tomas
 const V=TOMAS;let j=V.findIndex(q=>T<q.b);if(j<0)j=V.length-1;const q=V[j],w=V[j-1],u=j?out((T-q.a)/.5):1;window.TP=T-PISC;
 x.imageSmoothingQuality='high';if(w&&u<1){x.drawImage(fondo(w.v),-20,-20,1960,1120)}x.globalAlpha=w?u:1;x.drawImage(fondo(q.v),-20,-20,1960,1120);x.globalAlpha=1;x.fillStyle='rgba(0,26,63,.42)';x.fillRect(0,0,VW,VH);
 if(q.v==='c:'){ // cierre
  const g=x.createLinearGradient(0,0,0,VH);g.addColorStop(0,'rgba(0,26,63,.35)');g.addColorStop(1,'rgba(0,26,63,.8)');x.fillStyle=g;x.fillRect(0,0,VW,VH);
  at(1180,330,brinca((t-.1)/.6),0,()=>txt((spec.v||{}).cierre||'¡Nos vemos en las alturas!',50,0,82,'#fff','center'));at(1180,470,brinca((t-.4)/.6),0,()=>{fill(TQ,()=>rr(-330,-52,660,104,52));txt(e.c,0,17,48,NAVY,'center')});at(1180,660,brinca((t-.9)/.6),0,()=>{fill('#ff6b57',()=>rr(-430,-84,860,168,84));txt('beditours.com',0,30,88,'#fff','center')});at(1180,810,brinca((t-1.3)/.6),0,()=>txt('Excursiones en República Dominicana',0,0,42,'#fff','center'));
  _bird(370,690,2,T,{wave:true,hop:t<1.3});return}
 if(q.v.startsWith('l:'))lista(e,T-q.a,q.b-q.a);else{if(w&&u<1&&!w.v.startsWith('l:'))marco(w.v,w.b-w.a,w.b-w.a,u,true);marco(q.v,T-q.a,q.b-q.a,u)}
 // título
 const g1=e.k==='gancho',k=out(t/.45);x.save();x.globalAlpha=k;x.translate((1-k)*-70,0);let y=150;if(e.n){fill('#ff6b57',()=>rr(70,72,176,64,32));txt('PASO '+e.n,158,116,34,'#fff','center');y=232}
 const pi=Math.max(0,e.p.findIndex(q=>T<q.b));let tt=e.t,cc=e.c;if(e.k==='saber'){tt=['¿Y si cambias de planes?','¿Y si hace mal tiempo?'][pi];cc=['Avisa 24 horas antes','Otra fecha o tu dinero'][pi]}if(e.k==='camino'&&pi===1)cc='La hora varía según tu hotel';if(e.k==='turnos'&&pi)cc='Solo primer turno';if(e.k==='combo'&&pi){tt='Zip line + '+['','buggy','Polaris','buggy o Polaris','caballo','ríos'][pi];cc=['','Ruta privada y pista','Ruta de la selva y pista','Mayor de 18 y con licencia','Senderos del parque','Sacred River y Jungle River'][pi]}if(e.k==='full'&&pi)cc='Primer o segundo turno';if(e.k==='regreso'&&pi)cc='Desde 3 horas y media';if(e.k==='circuito'&&pi===2)cc='Sobre el cenote Blue Lagoon';if(e.k==='pueblo'&&pi)cc='El laberinto';if(e.k==='comida'&&pi)cc='Piscina con cascada';
 const hh=(e.h||[])[pi];if(hh)[tt,cc]=hh;
 let z=g1?88:80,L;for(;;z-=2){L=lineas(tt,590,z);if(L.length<=(g1?4:z>66?2:3)&&L.every(l=>x.measureText(l).width<=590)||z<50)break}
 x.shadowColor='rgba(0,20,45,.6)';x.shadowBlur=18;L.forEach((l,n)=>txt(l,70,y+(n*1.1)*z,z,'#fff'));x.shadowColor='transparent';y+=(L.length-1)*1.1*z+56;
 if(cc){let zc=34;x.font=`700 ${zc}px Poppins`;while(x.measureText(cc).width>500){zc--;x.font=`700 ${zc}px Poppins`}const cw=x.measureText(cc).width+56;fill(TQ,()=>rr(70,y-16,cw,66,33));txt(cc,98,y+16+zc*.38,zc,NAVY)}x.restore();
 _bird(330,745,1.12,T,{wave:t<1.5,hop:e.k==='splash'&&t<2||g1&&t<1});pista(T)}
function prepara(){window.TOMAS=[];for(const e of spec.esc)for(const p of e.p){const n=p.v.length;p.v.forEach((v,i)=>TOMAS.push({v,a:p.a+(p.b-p.a)*i/n,b:p.a+(p.b-p.a)*(i+1)/n}))}window.PISC=0}
