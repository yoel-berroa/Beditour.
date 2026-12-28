// Lienzo horizontal 1920x1080. El motor de Beditours dibuja en vertical (c); aquí se compone.
const cv=document.getElementById('v'),m=cv.getContext('2d',{alpha:false}),off=x,VW=1920,VH=1080,NAVY='#001A3F',TQ='#19B5C9';
const I={},B={};let MUDA=false;const _bird=bird;bird=function(...a){if(!MUDA)_bird(...a)};
// Taxi en lugar del vehículo de Beditours: esta salida usa un taxi del hotel al muelle.
const _van=van;van=function(px,py,s,t,v=1){at(px,py+sin(t*22)*2*v,s,0,()=>{fill('#0002',()=>el(0,98,230,18));
 fill('#fffdf7',()=>{x.moveTo(-222,64);x.lineTo(-222,4);x.quadraticCurveTo(-218,-22,-176,-26);x.lineTo(-138,-30);x.quadraticCurveTo(-104,-104,-56,-106);x.lineTo(44,-106);x.quadraticCurveTo(82,-104,122,-32);x.quadraticCurveTo(206,-24,222,8);x.lineTo(226,64)});
 fill('#ffcf48',()=>x.rect(-222,22,447,20));fill('#22343a',()=>{for(let i=0;i<22;i++)if(i%2)x.rect(-222+i*20.3,22,20.3,10);else x.rect(-222+i*20.3,32,20.3,10)});
 fill('#bfeef0',()=>{x.moveTo(-112,-32);x.quadraticCurveTo(-88,-88,-52,-90);x.lineTo(-14,-90);x.lineTo(-14,-32);x.moveTo(0,-90);x.lineTo(40,-90);x.quadraticCurveTo(68,-86,98,-32);x.lineTo(0,-32)});
 [[-52,'#f2b98a','#4a2a1a'],[36,'#8d5a3a','#1d1512']].forEach(q=>{fill(q[2],()=>el(q[0],-60,20,20));fill(q[1],()=>el(q[0],-53,17,19));fill('#0b2b2e',()=>{el(q[0]-6,-55,3,4);el(q[0]+6,-55,3,4)})});
 fill('#ffcf48',()=>rr(-52,-140,96,36,9));if(!window.SINLETRA){x.fillStyle='#22343a';x.font='800 28px Poppins';x.textAlign='center';x.fillText('TAXI',-4,-112)}
 for(const X of [-136,136]){fill('#22343a',()=>el(X,66,40,40));at(X,66,1,t*13*v,()=>{fill('#c9d6d8',()=>el(0,0,20,20));line('#7e9196',5,()=>{for(let i=0;i<5;i++){x.moveTo(0,0);x.lineTo(18*Math.cos(i*1.257),18*sin(i*1.257))}})})}fill('#ffe58a',()=>el(214,6,10,12))})};
const ease=t=>{t=clamp(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
async function carga(k,u){const i=new Image();i.src=u;await i.decode();I[k]=i;if(!/^p\d+$/.test(k)||k==='p1'){const b=document.createElement('canvas');b.width=480;b.height=270;const g=b.getContext('2d');g.filter='blur(9px) saturate(1.15)';const q=Math.max(520/i.width,310/i.height);g.drawImage(i,240-i.width*q/2,135-i.height*q/2,i.width*q,i.height*q);B[k]=b}}
const key=v=>v.startsWith('assets')?v.split('/').pop().replace('.webp',''):v;
const FM={x:690,y:64,w:1170,h:850};
function txt(s,X,Y,z,col,al='left',w=700){x.font=`${w} ${z}px Poppins`;x.textAlign=al;x.fillStyle=col;x.fillText(s,X,Y)}
function lineas(s,max,z){x.font=`700 ${z}px Poppins`;return wrap(s,max)}
// --- mapa esquemático del este dominicano
const PT={PC:[985,120,'Tu hotel','Punta Cana'],BY:[262,400,'Bayahíbe','Embarque'],PN:[352,640,'Piscina natural',''],SA:[560,700,'Isla Saona','']};
const RUTA={'PC-BY':[[985,120],[760,150],[520,300],[262,400]],'BY-PN':[[262,400],[170,470],[180,600],[352,640]],'PN-SA':[[352,640],[400,715],[450,640],[560,700]],'SA-BY':[[560,700],[330,830],[90,640],[262,400]]};
RUTA['BY-PC']=[...RUTA['PC-BY']].reverse();
const bz=(p,t)=>{const u=1-t;return [0,1].map(i=>u*u*u*p[0][i]+3*u*u*t*p[1][i]+3*u*t*t*p[2][i]+t*t*t*p[3][i])};
function mapa(v,t,d){const [,veh,a,b]=v.split(':'),w=FM.w,h=FM.h;x.fillStyle=grad(0,h,'#5fd3dc','#1fa9c0');x.fillRect(0,0,w,h);
 x.globalAlpha=.28;for(let k=0;k<8;k++)line('#fff',4,()=>{for(let i=-20;i<=w+20;i+=26)x[i>-20?'lineTo':'moveTo'](i,470+k*52+sin(i*.02+t*1.5+k*2)*6)});x.globalAlpha=1;
 const tierra=(o)=>{x.moveTo(-20-o,-20-o);x.lineTo(1010,-20-o);x.quadraticCurveTo(1085+o,40,1075+o,130);x.quadraticCurveTo(1010+o,250+o,850+o,310+o);x.quadraticCurveTo(720+o,360+o,700+o,440);x.quadraticCurveTo(690+o,560+o,575,590+o);x.quadraticCurveTo(450-o,600+o,420-o,520);x.quadraticCurveTo(390,440+o,275,415+o);x.quadraticCurveTo(120,390+o,-20-o,430+o)};
 const isla=o=>{x.moveTo(470-o,735);x.quadraticCurveTo(500,675-o,620,690-o);x.quadraticCurveTo(780,690-o,830+o,755);x.quadraticCurveTo(740,810+o,610,795+o);x.quadraticCurveTo(500,790+o,470-o,735)};
 x.globalAlpha=.55;fill('#a9efe9',()=>{tierra(20)});fill('#a9efe9',()=>isla(20));x.globalAlpha=1;fill('#f6dfb0',()=>tierra(7));fill('#f6dfb0',()=>isla(7));fill('#7cc68d',()=>tierra(-3));fill('#7cc68d',()=>isla(-5));
 for(const [X,Y,s] of [[90,150,.13],[330,250,.16],[560,150,.13],[560,430,.16],[900,240,.12],[150,310,.12],[700,770,.13],[760,765,.1],[540,765,.11]])palm(X,Y,s*1.5,t,X%4?1:-1,X);
 at(352,652,1,0,()=>{x.globalAlpha=.8;fill('#c8fbf3',()=>el(0,0,72+3*sin(t*2),30));x.globalAlpha=1});
 const R=RUTA[a+'-'+b],p=ease((t-.5)/Math.max(1.5,d-1.5));
 x.setLineDash([4,22]);line('#fff',10,()=>{for(let i=0;i<=60;i++)x[i?'lineTo':'moveTo'](...bz(R,i/60))});x.setLineDash([]);
 if(p>0)line('#ff6b57',12,()=>{for(let i=0;i<=60;i++)x[i?'lineTo':'moveTo'](...bz(R,p*i/60))});
 for(const k of ['BY','PN','SA']){const q=PT[k],on=k===a||k===b,s=on?1:.72;x.globalAlpha=on?1:.75;
  fill('#fff',()=>el(q[0],q[1],17*s,17*s));fill(on?'#ff6b57':NAVY,()=>el(q[0],q[1],11*s,11*s));
  const z=on?34:26;x.font=`700 ${z}px Poppins`;const L=x.measureText(q[2]).width+44,H=z+24,dx={PC:-L/2-30,BY:-L/2+30,PN:0,SA:110}[k],dy={PC:-68,BY:-66,PN:70,SA:-10}[k];
  let cx=clamp(q[0]+dx,L/2+16,w-L/2-16),cy=q[1]+dy;if(k==='PN'){cx=250;cy=715}if(k==='BY'){cx=450;cy=445}if(k==='SA'){cx=690;cy=752}if(k==='PC'){cx=990;cy=196}
  fill(on?NAVY:'#0b3b40cc',()=>rr(cx-L/2,cy-H/2,L,H,H/2));txt(q[2],cx,cy+z*.36,z,'#fff','center');x.globalAlpha=1}
 const P=bz(R,p),P2=bz(R,Math.min(1,p+.02)),f=(P2[0]>=P[0]&&p<.98)||(p>=.98&&R[3][0]>R[2][0])?1:-1,mv=p>0&&p<1?1:0;
 x.save();x.translate(P[0],P[1]-(veh==='van'?46:26));x.scale(f,1);
 const vk=veh==='van'?'v':veh;if(vk==='v'){// sin letrero espejado
  const ft=x.fillText;x.fillText=()=>{};van(0,0,.42,t,mv);x.fillText=ft}else{MUDA=true;(vk==='moto'?motomaran:catamaran)(0,0,vk==='moto'?.34:.34,t);MUDA=false}
 x.restore();
 const D={van:['Por carretera','1 hora aprox.'],moto:['Por mar','en motomarán'],cata:['Por mar','en catamarán']}[veh],u=pop((t-.3)/.5);
 const mx=veh==='van'?905:960,my=veh==='van'?455:480;at(mx,my,u,0,()=>{x.shadowColor='rgba(0,26,63,.35)';x.shadowBlur=24;x.shadowOffsetY=8;fill('#fff',()=>rr(-185,-74,370,148,30));x.shadowColor='transparent';txt(D[0],0,-18,30,'#3b6b80','center');let zd=44;x.font=`700 ${zd}px Poppins`;while(x.measureText(D[1]).width>330){zd--;x.font=`700 ${zd}px Poppins`}txt(D[1],0,40,zd,NAVY,'center')});
 x.globalAlpha=.8;txt('Mapa ilustrativo',w-24,h-22,20,'#fff','right');x.globalAlpha=1}
const PL={HT:[230,235,'Tu hotel'],MU:[790,560,'Muelle']};
function local(v,t,d){const [,a,b]=v.split(':'),w=FM.w,h=FM.h;x.fillStyle=grad(0,h,'#5fd3dc','#1fa9c0');x.fillRect(0,0,w,h);
 x.globalAlpha=.3;for(let k=0;k<6;k++)line('#fff',5,()=>{for(let i=-20;i<=w+20;i+=26)x[i>-20?'lineTo':'moveTo'](i,640+k*46+sin(i*.02+t*1.5+k*2)*7)});x.globalAlpha=1;
 const T=o=>{x.moveTo(-30,-30);x.lineTo(w+30,-30);x.lineTo(w+30,430+o);x.quadraticCurveTo(1000,470+o,860,560+o);x.quadraticCurveTo(620,660+o,380,610+o);x.quadraticCurveTo(160,570+o,-30,690+o)};
 x.globalAlpha=.55;fill('#a9efe9',()=>T(44));x.globalAlpha=1;fill('#f6dfb0',()=>T(18));fill('#7cc68d',()=>T(-14));
 line('#ffffff66',16,()=>{x.moveTo(-20,330);x.quadraticCurveTo(500,250,1200,300);x.moveTo(560,-20);x.quadraticCurveTo(520,250,600,560);x.moveTo(960,-20);x.quadraticCurveTo(930,240,950,440)});
 for(const [X,Y,c] of [[420,130,'#ffb08a'],[690,120,'#ffe9cf'],[1040,130,'#ffd27d'],[70,470,'#ffe9cf'],[330,470,'#a8d8ea']]){fill('#0001',()=>rr(X-36,Y-18,84,66,8));fill(c,()=>rr(X-40,Y-26,80,62,6));fill('#c96f4a',()=>{x.moveTo(X-50,Y-24);x.lineTo(X,Y-62);x.lineTo(X+50,Y-24)});fill('#fff',()=>{x.rect(X-24,Y-8,16,18);x.rect(X+8,Y-8,16,18)})}
 for(const [X,Y,s] of [[110,120,.2],[1110,250,.22],[480,440,.2],[180,570,.19],[1000,330,.19]])palm(X,Y,s,t,X%4?1:-1,X);
 // hotel
 fill('#ffe9cf',()=>rr(160,90,150,130,8));fill('#f7a072',()=>{x.moveTo(146,94);x.lineTo(235,50);x.lineTo(324,94)});fill('#5fb7c9',()=>{for(let r=0;r<2;r++)for(let k=0;k<4;k++)x.rect(172+k*33,106+r*38,22,24)});
 // muelle con los barcos
 fill('#a5703f',()=>{x.rect(770,560,40,190);x.rect(700,730,180,30)});fill('#8d5a34',()=>{for(let i=0;i<9;i++)x.rect(770,572+i*20,40,4)});MUDA=true;catamaran(985,780,.42,t);motomaran(560,785,.36,t);MUDA=false;
 const G=[PL.HT.slice(0,2),[420,360],[640,250],PL.MU.slice(0,2)],R=a==='HT'?G:[...G].reverse(),p=ease((t-.4)/Math.max(1.5,Math.min(d-1.2,4.2)));
 x.setLineDash([4,22]);line('#fff',11,()=>{for(let i=0;i<=60;i++)x[i?'lineTo':'moveTo'](...bz(R,i/60))});x.setLineDash([]);if(p>0)line('#ff6b57',13,()=>{for(let i=0;i<=60;i++)x[i?'lineTo':'moveTo'](...bz(R,p*i/60))});
 for(const k of ['HT','MU']){const q=PL[k];fill('#fff',()=>el(q[0],q[1],18,18));fill('#ff6b57',()=>el(q[0],q[1],12,12));x.font='700 36px Poppins';const L=x.measureText(q[2]).width+48,cx=k==='HT'?q[0]-60:q[0]-150,cy=k==='HT'?q[1]+72:q[1]+40;fill(NAVY,()=>rr(cx-L/2,cy-31,L,62,31));txt(q[2],cx,cy+13,36,'#fff','center')}
 const P=bz(R,p),P2=bz(R,Math.min(1,p+.02)),P1=bz(R,Math.max(0,p-.02)),f=P2[0]>P1[0]?1:-1;x.save();x.translate(P[0],P[1]-44);x.scale(f,1);window.SINLETRA=f<0;van(0,0,.52,t,p>0&&p<1?1:0);window.SINLETRA=false;x.restore();
 at(960,110,pop((t-.3)/.5),0,()=>{x.shadowColor='rgba(0,26,63,.35)';x.shadowBlur=24;x.shadowOffsetY=8;fill('#fff',()=>rr(-180,-74,360,148,30));x.shadowColor='transparent';txt('En taxi',0,-18,30,'#3b6b80','center');txt('10 min aprox.',0,40,44,NAVY,'center')});
 x.globalAlpha=.8;txt('Mapa ilustrativo',24,h-22,20,'#fff');x.globalAlpha=1}
// --- marco con una foto entera, un dibujo, un mapa o el video
function medida(v){if(v==='v:piscina')return [FM.w,FM.w*408/720];if(v.startsWith('i:')||v.startsWith('m:')||v.startsWith('t:')||v==='3:')return [FM.w,FM.h];if(v==='d:camino'||v==='d:guia')return [946,850];if(v.startsWith('d:'))return [1010,850];const i=I[key(v)],q=Math.min(FM.w/i.width,FM.h/i.height);return [i.width*q,i.height*q]}
function dibujo(n0,t,d){const n=n0==='guia'?'camino':n0;const g=x;x=off;MUDA=true;x.save();S[n](t,d,{destino:''});x.restore();MUDA=false;x=g;const h=n==='hotel';x.drawImage(c,0,h?720:618,1080,h?909:970,0,0,h?1010:946,850);
 if(n0==='guia'){const u=pop((t-.4)/.6);at(473,330,u,0,()=>{sombra(()=>fill('#fff',()=>{rr(-400,-125,800,250,40);x.moveTo(10,124);x.lineTo(90,124);x.lineTo(60,190);x.closePath()}));
  x.save();x.beginPath();x.roundRect(-376,-101,202,202,28);x.clip();x.fillStyle='#bfeef0';x.fillRect(-376,-101,202,202);person(-275,62,1.5,t,{skin:'#a86b45',shirt:TQ,hair:'#201512',v:3,legs:false});
  line('#22343a',12,()=>{x.moveTo(-262,40);x.lineTo(-250,2)});fill('#22343a',()=>el(-248,-8,13,15));x.restore();
  txt('Tu guía te explica',-145,-22,44,NAVY);txt('el recorrido',-145,34,44,NAVY);for(let i=0;i<5;i++){const h=10+22*Math.abs(sin(t*7+i*1.1));fill('#ff6b57',()=>rr(-145+i*24,82-h/2,13,h,6))}})}}
function marco(v,t,d,u,sale){const [w,h]=medida(v),X=FM.x+(FM.w-w)/2,Y=FM.y+(FM.h-h)/2;x.save();x.globalAlpha=sale?1-u:clamp(u*1.6);x.translate(sale?-90*u:120*(1-u),0);
 if(v==='3:'){['buffet-arroz','buffet-pasta','buffet-ensalada','buffet-frutas'].forEach((k,i)=>{const q=out((t-i*.55)/.5);if(q<=0)return;const im=I[k],hh=430-14,ww=hh*im.width/im.height;const cx=FM.x+FM.w*(i%2?.67:.33),cy=FM.y+(i<2?210:640)+(1-q)*70;x.save();x.globalAlpha*=q;x.translate(cx,cy);x.rotate([-.025,.02,.02,-.02][i]);sombra(()=>fill('#fff',()=>rr(-ww/2-12,-hh/2-12,ww+24,hh+24,26)));x.beginPath();x.roundRect(-ww/2,-hh/2,ww,hh,18);x.clip();x.drawImage(im,-ww/2,-hh/2,ww,hh);x.restore()});x.restore();return}
 sombra(()=>fill('#fff',()=>rr(X-12,Y-12,w+24,h+24,38)));x.beginPath();x.roundRect(X,Y,w,h,28);x.clip();x.translate(X,Y);
 if(v.startsWith('i:'))islaVip(v,t,d);else if(v.startsWith('m:'))mapa(v,t,d);else if(v.startsWith('t:'))local(v,t,d);else if(v.startsWith('d:'))dibujo(v.slice(2),t,d);
 else if(v==='v:piscina'){const f=1+Math.floor(window.TP*30)%NP;x.drawImage(I['p'+f],0,0,w,h)}
 else{const z=1+.022*t/d;x.drawImage(I[key(v)],-w*(z-1)/2,-h*(z-1)/2,w*z,h*z)}
 x.restore()}
const sombra=f=>{x.save();x.shadowColor='rgba(0,20,45,.45)';x.shadowBlur=36;x.shadowOffsetY=14;f();x.restore()};
function fondo(v){const k=v.length>2&&v.startsWith('l:')?v.slice(2):v.startsWith('i:')||v.startsWith('t:')||v.startsWith('m:')||v.startsWith('d:')||v.startsWith('l:')?'costa-caribe':v==='v:piscina'?'p1':v==='3:'?'buffet-variedad':v==='c:'?'aerea':key(v);return B[k]}
function lista(e,t,d){const n=e.l.length,dos=n>5,cw=dos?565:1000,rh=dos?(n>6?170:215):n>3?150:200,fil=dos?Math.ceil(n/2):n,Y0=490-(fil-1)*rh/2,d0=d*(e.k==='incluye'||e.k==='llevar'?.8:.72)/n;
 e.l.forEach((s,i)=>{const q=pop((t-(e.k==='almuerzo'?2.2+i*.6:.35+i*d0))/.5);if(q<=0)return;const cx=dos?690+cw/2+(i%2)*(cw+40):1275,cy=Y0+(dos?Math.floor(i/2):i)*rh;at(cx,cy,q,0,()=>{sombra(()=>fill('#fff',()=>rr(-cw/2,-62,cw,124,34)));const cx0=-cw/2+66;fill('#1f9d61',()=>el(cx0,0,34,34));line('#fff',9,()=>{x.moveTo(cx0-15,1);x.lineTo(cx0-3,13);x.lineTo(cx0+17,-12)});let z=38;x.font=`700 ${z}px Poppins`;while(x.measureText(s).width>cw-150&&z>24){z--;x.font=`700 ${z}px Poppins`}txt(s,cx0+58,z*.36,z,NAVY)})})}
function pista(T){const P=['Hotel','Muelle','Piscina natural','Isla Saona','Muelle','Hotel'],Y=1002,X=i=>200+i*304;let r=0;const es=spec.esc,i=es.findIndex(e=>T<e.b),e=es[i<0?es.length-1:i];
 const pr=i>0?es[i-1].r:0;r=lerp(pr,e.r,ease((T-e.a)/1.4));
 // en los traslados el punto avanza con el vehículo
 const av=q=>ease((T-q.a-.5)/Math.max(1.5,q.b-q.a-1.5));if(e.k==='camino')r=av(e.p[0]);else if(e.k==='mar')r=1+av(e.p[0]);else if(e.k==='llegada')r=T<e.p[1].a?3+av(e.p[0]):4+av(e.p[1]);else if(e.k==='saona')r=lerp(2,3,av(e.p[0]));else if(e.k==='regreso')r=3;
 fill('rgba(0,26,63,.78)',()=>x.rect(0,946,VW,134));line('#ffffff44',8,()=>{x.moveTo(X(0),Y);x.lineTo(X(5),Y)});line(TQ,8,()=>{x.moveTo(X(0),Y);x.lineTo(X(0)+(X(5)-X(0))*r/5,Y)});
 P.forEach((s,k)=>{const on=r>=k-.02;fill(on?'#fff':'#7f93ad',()=>el(X(k),Y,13,13));txt(s,X(k),Y+50,26,on?'#fff':'#a9b8cc','center')});fill('#ffcf48',()=>el(X(0)+(X(5)-X(0))*r/5,Y,17,17))}
function cuadro(T){x=m;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;const es=spec.esc;let i=es.findIndex(e=>T<e.b);if(i<0)i=es.length-1;const e=es[i],t=T-e.a,d=e.b-e.a;window.BOCA=spec.boca[Math.round(T*30)]||0;
 // lista plana de tomas
 const V=TOMAS;let j=V.findIndex(q=>T<q.b);if(j<0)j=V.length-1;const q=V[j],w=V[j-1],u=j?out((T-q.a)/.5):1;window.TP=T-PISC;
 x.imageSmoothingQuality='high';if(w&&u<1){x.drawImage(fondo(w.v),-20,-20,1960,1120)}x.globalAlpha=w?u:1;x.drawImage(fondo(q.v),-20,-20,1960,1120);x.globalAlpha=1;x.fillStyle='rgba(0,26,63,.42)';x.fillRect(0,0,VW,VH);
 if(q.v==='c:'){ // cierre
  const g=x.createLinearGradient(0,0,0,VH);g.addColorStop(0,'rgba(0,26,63,.35)');g.addColorStop(1,'rgba(0,26,63,.8)');x.fillStyle=g;x.fillRect(0,0,VW,VH);
  at(1180,330,pop((t-.1)/.6),0,()=>txt((spec.v||{}).cierre||'¡Te espero en Saona!',0,0,104,'#fff','center'));at(1180,470,pop((t-.4)/.6),0,()=>{fill(TQ,()=>rr(-330,-52,660,104,52));txt((spec.v||{}).dias||'Salimos todos los días',0,17,48,NAVY,'center')});at(1180,660,pop((t-.9)/.6),0,()=>{fill('#ff6b57',()=>rr(-430,-84,860,168,84));txt('beditours.com',0,30,88,'#fff','center')});at(1180,810,pop((t-1.3)/.6),0,()=>txt('Excursiones en República Dominicana',0,0,42,'#fff','center'));
  _bird(370,690,2,T,{wave:true,hop:t<1.3});return}
 if(q.v.startsWith('l:'))lista(e,T-q.a,q.b-q.a);else{if(w&&u<1&&!w.v.startsWith('l:')&&!(w.v==='v:piscina'&&q.v===w.v))marco(w.v,w.b-w.a,w.b-w.a,u,true);marco(q.v,T-q.a,q.b-q.a,q.v==='v:piscina'&&w&&w.v===q.v?1:u)}
 // título
 const g1=e.k==='gancho',k=out(t/.45);x.save();x.globalAlpha=k;x.translate((1-k)*-70,0);let y=150;if(e.n){fill('#ff6b57',()=>rr(70,72,176,64,32));txt('PASO '+e.n,158,116,34,'#fff','center');y=232}
 const pi=Math.max(0,e.p.findIndex(q=>T<q.b));let tt=e.t,cc=e.c;if(e.k==='saber'){tt=['¿Y si cambias de planes?','¿Y si hace mal tiempo?','Si estás embarazada'][pi];cc=['Avisa 24 horas antes','Otra fecha o tu dinero','Por tu seguridad'][pi]}if(e.k==='camino'&&pi===1)cc='Taxi de ida y vuelta';if(e.k==='llegada'&&pi)cc='10 minutos aprox. en taxi';
 let z=g1?88:80,L;for(;;z-=2){L=lineas(tt,590,z);if(L.length<=(g1?4:z>66?2:3)&&L.every(l=>x.measureText(l).width<=590)||z<50)break}
 x.shadowColor='rgba(0,20,45,.6)';x.shadowBlur=18;L.forEach((l,n)=>txt(l,70,y+(n*1.1)*z,z,'#fff'));x.shadowColor='transparent';y+=(L.length-1)*1.1*z+56;
 if(cc){let zc=34;x.font=`700 ${zc}px Poppins`;while(x.measureText(cc).width>500){zc--;x.font=`700 ${zc}px Poppins`}const cw=x.measureText(cc).width+56;fill(TQ,()=>rr(70,y-16,cw,66,33));txt(cc,98,y+16+zc*.38,zc,NAVY)}x.restore();
 _bird(330,745,1.12,T,{wave:t<1.5,hop:e.k==='regreso'&&T>e.p[1].a||g1&&t<1});pista(T)}
function prepara(){window.TOMAS=[];for(const e of spec.esc)for(const p of e.p){const n=p.v.length;p.v.forEach((v,i)=>TOMAS.push({v,a:p.a+(p.b-p.a)*i/n,b:p.a+(p.b-p.a)*(i+1)/n}))}window.PISC=spec.esc.find(e=>e.k==='piscina').a}
