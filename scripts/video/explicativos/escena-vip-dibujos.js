// Isla Saona VIP: mapa de la isla con sus paradas y ruta de once puntos. Esquema ilustrativo, sin escala.
const IP={BY:[130,150,'Bayahíbe',335,104],PN:[235,322,'Piscina natural',480,285],MG:[455,392,'Manglares',620,358],CA:[318,492,'Catuano',470,524],AB:[392,640,'Playa Abanico',185,785],TO:[560,692,'Playa El Toro',590,812],MJ:[770,700,'Mano Juan',842,790],CP:[1010,610,'Canto de la Playa',950,450]};
const IR={'BY-CA':[[130,150],[90,300],[170,450],[318,492]],'CA-CP':[[318,492],[60,930],[1010,940],[1010,610]],'CP-MJ':[[1010,610],[1060,810],[860,800],[770,700]],'MJ-TO':[[770,700],[730,790],[610,790],[560,692]],'TO-AB':[[560,692],[520,790],[400,770],[392,640]],'AB-MG':[[392,640],[90,640],[230,400],[455,392]],'MG-PN':[[455,392],[380,420],[270,410],[235,322]],'PN-BY':[[235,322],[190,280],[130,250],[130,150]]};
function lisa(P){for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(!i)x.moveTo((P[P.length-1][0]+a[0])/2,(P[P.length-1][1]+a[1])/2);x.quadraticCurveTo(a[0],a[1],mx,my)}}
function costa(P,anchos){for(const [c,w] of anchos){x.lineJoin='round';line(c,w,()=>{lisa(P);x.closePath()})}fill('#7cc68d',()=>lisa(P))}
function islaVip(v,t,d){const [,a,b]=v.split(':'),w=FM.w,h=FM.h;x.fillStyle=grad(0,h,'#5fd3dc','#1fa9c0');x.fillRect(0,0,w,h);
 x.globalAlpha=.28;for(let k=0;k<8;k++)line('#fff',4,()=>{for(let i=-20;i<=w+20;i+=26)x[i>-20?'lineTo':'moveTo'](i,250+k*80+sin(i*.02+t*1.5+k*2)*6)});x.globalAlpha=1;
 const TI=[[-200,-200],[1400,-200],[1400,330],[1120,350],[900,330],[720,320],[560,330],[500,240],[330,235],[230,170],[90,130],[-200,170]],IS=[[290,470],[420,452],[600,448],[820,462],[960,520],[1050,600],[1000,660],[880,690],[770,720],[660,700],[560,715],[440,690],[370,650],[330,560]];
 costa(TI,[['#a9efe9',54],['#f6dfb0',24]]);costa(IS,[['#a9efe9',54],['#f6dfb0',24]]);
 for(const [X,Y,s] of [[430,150,.22],[640,220,.2],[860,190,.22],[1080,240,.2],[470,610,.2],[660,600,.22],[700,520,.16],[850,620,.2],[930,600,.16],[560,560,.15]])palm(X,Y,s,t,X%4?1:-1,X);
 for(const [X,Y] of [[420,400],[500,420],[540,372],[480,352]])fill('#2d8f5a',()=>{el(X,Y,24,14);el(X+16,Y-8,18,13)});
 at(235,330,1,0,()=>{x.globalAlpha=.8;fill('#c8fbf3',()=>el(0,0,70+3*sin(t*2),30));x.globalAlpha=1});
 const hu=[['#ffb08a',730,650],['#ffe9cf',775,640],['#a8d8ea',818,652]];for(const [q,X,Y] of hu){fill(q,()=>rr(X-15,Y-10,30,24,3));fill('#c96f4a',()=>{x.moveTo(X-20,Y-9);x.lineTo(X,Y-25);x.lineTo(X+20,Y-9)})}
 const R=IR[a+'-'+b],p=ease((t-.35)/Math.max(1.2,d-1));x.setLineDash([4,22]);line('#fff',10,()=>{for(let i=0;i<=60;i++)x[i?'lineTo':'moveTo'](...bz(R,i/60))});x.setLineDash([]);if(p>0)line('#ff6b57',12,()=>{for(let i=0;i<=60;i++)x[i?'lineTo':'moveTo'](...bz(R,p*i/60))});
 for(const k of Object.keys(IP)){const q=IP[k],on=k===a||k===b,s=on?1:.7;fill('#fff',()=>el(q[0],q[1],17*s,17*s));fill(on?'#ff6b57':NAVY,()=>el(q[0],q[1],11*s,11*s));if(!on)continue;x.font='700 34px Poppins';const L=x.measureText(q[2]).width+44;let cx=clamp(q[3],L/2+14,w-L/2-14);fill(NAVY,()=>rr(cx-L/2,q[4]-29,L,58,29));txt(q[2],cx,q[4]+12,34,'#fff','center')}
 const P=bz(R,p),P2=bz(R,Math.min(1,p+.02)),P1=bz(R,Math.max(0,p-.02)),f=P2[0]>=P1[0]?1:-1;x.save();x.translate(P[0],P[1]-22);x.scale(f,1);MUDA=true;motomaran(0,0,.3,t);MUDA=false;x.restore();
 x.globalAlpha=.8;txt('Mapa ilustrativo',w-24,40,20,'#fff','right');x.globalAlpha=1}
function pista(T){const P=spec.v.pista,N=P.length-1,Y=1002,X=i=>150+i*1620/N,es=spec.esc,i=es.findIndex(e=>T<e.b),j=i<0?es.length-1:i,e=es[j],pr=j?es[j-1].r:0,av=q=>ease((T-q.a-.5)/Math.max(1.2,(q.b-q.a)/q.v.length-1));let r=lerp(pr,e.r,ease((T-e.a)/1.4));
 if(e.k==='llegada')r=T<e.p[1].a?8+av(e.p[0]):9+av(e.p[1]);else{const m=e.p.find(q=>/^[imst]:/.test(q.v[0]));if(m)r=lerp(pr,e.r,av(m))}
 if(e.k==='embarque')r=1+av(e.p[0]);
 fill('rgba(0,26,63,.78)',()=>x.rect(0,946,VW,134));line('#ffffff44',8,()=>{x.moveTo(X(0),Y);x.lineTo(X(N),Y)});line(TQ,8,()=>{x.moveTo(X(0),Y);x.lineTo(lerp(X(0),X(N),r/N),Y)});
 P.forEach((s,k)=>{const on=r>=k-.02;fill(on?'#fff':'#7f93ad',()=>el(X(k),Y,12,12));txt(s,X(k),Y+48,23,on?'#fff':'#a9b8cc','center')});fill('#ffcf48',()=>el(lerp(X(0),X(N),r/N),Y,17,17))}
