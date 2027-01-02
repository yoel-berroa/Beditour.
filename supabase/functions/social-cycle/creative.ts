// Beditours original graphics. No network or paid model. Artwork is illustrative, never a fake destination photo.
import { encode } from "./vendor/jpeg-encoder.mjs";
import { decode } from "./vendor/jpeg-decoder.mjs";
import { atlasData,atlasSize,glyphs } from "./font-atlas.ts";
export type Design={title:string;tips:string[];label:string;language:"es"|"en";accent?:number};
type Color=[number,number,number];
export type Raster={width:number;height:number;data:Uint8Array};
type Glyph=[number,number,number,number,number,number];
let atlas:Uint8Array|null=null;
async function getAtlas(){if(!atlas){const b=Uint8Array.from(atob(atlasData),c=>c.charCodeAt(0));atlas=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer())}return atlas}
const C={deep:[11,50,55] as Color,teal:[15,100,97] as Color,mint:[173,232,214] as Color,ivory:[250,249,240] as Color,ink:[17,57,60] as Color,gold:[253,193,109] as Color,coral:[255,107,87] as Color,white:[255,255,255] as Color};
const clamp=(x:number,min:number,max:number)=>Math.max(min,Math.min(max,x));
function rect(r:Raster,x:number,y:number,w:number,h:number,c:Color){x=Math.max(0,Math.round(x));y=Math.max(0,Math.round(y));const right=Math.min(r.width,Math.round(x+w)),bottom=Math.min(r.height,Math.round(y+h));for(let j=y;j<bottom;j++){let i=(j*r.width+x)*4;for(let k=x;k<right;k++,i+=4){r.data[i]=c[0];r.data[i+1]=c[1];r.data[i+2]=c[2];r.data[i+3]=255}}}
function blend(r:Raster,x:number,y:number,c:Color,k:number){const i=(y*r.width+x)*4;for(let v=0;v<3;v++)r.data[i+v]=Math.round(r.data[i+v]*(1-k)+c[v]*k);r.data[i+3]=255}
function circle(r:Raster,cx:number,cy:number,rad:number,col:Color){for(let y=Math.max(0,Math.floor(cy-rad-1));y<Math.min(r.height,cy+rad+1);y++)for(let x=Math.max(0,Math.floor(cx-rad-1));x<Math.min(r.width,cx+rad+1);x++){const k=clamp(rad+.5-Math.hypot(x+.5-cx,y+.5-cy),0,1);if(k)blend(r,x,y,col,k)}}
// Rectángulo redondeado con bordes suavizados (sin dientes de sierra).
function rounded(r:Raster,x:number,y:number,w:number,h:number,rad:number,col:Color){for(let py=Math.max(0,Math.floor(y));py<Math.min(r.height,Math.ceil(y+h));py++)for(let px=Math.max(0,Math.floor(x));px<Math.min(r.width,Math.ceil(x+w));px++){const cx=clamp(px+.5,x+rad,x+w-rad),cy=clamp(py+.5,y+rad,y+h-rad),k=clamp(rad+.5-Math.hypot(px+.5-cx,py+.5-cy),0,1);if(k)blend(r,px,py,col,k)}}
function canvas(w:number,h:number):Raster{const data=new Uint8Array(w*h*4);for(let y=0;y<h;y++){const f=y/h;const rc=Math.round(C.deep[0]*(1-f)+C.teal[0]*f),gc=Math.round(C.deep[1]*(1-f)+C.teal[1]*f),bc=Math.round(C.deep[2]*(1-f)+C.teal[2]*f);for(let x=0,i=y*w*4;x<w;x++,i+=4){data[i]=rc;data[i+1]=gc;data[i+2]=bc;data[i+3]=255}}return {width:w,height:h,data}}
const glyph=(ch:string,weight:"regular"|"bold"):Glyph=>((glyphs[weight] as any)[ch]||(glyphs[weight] as any)["?"]) as Glyph;
function measure(s:string,size:number,weight:"regular"|"bold"){return [...s].reduce((total,ch)=>total+glyph(ch,weight)[5]*size/atlasSize,0)}
function wrap(s:string,max:number,size:number,weight:"regular"|"bold"){const lines:string[]=[];let row="";for(const w of s.trim().split(/\s+/)){const next=row?row+" "+w:w;if(row&&measure(next,size,weight)>max){lines.push(row);row=w}else row=next}if(row)lines.push(row);return lines}
// Cada píxel promedia 4x4 muestras interpoladas del atlas y respeta posiciones fraccionarias.
function write(r:Raster,a:Uint8Array,s:string,x:number,baseline:number,size:number,weight:"regular"|"bold",col:Color){
 const scale=size/atlasSize;let pen=x;
 for(const ch of s){
  const [off,w,h,left,top,adv]=glyph(ch,weight),x0=pen+left*scale,y0=baseline+top*scale;
  const at=(i:number,j:number)=>i<0||j<0||i>=w||j>=h?0:a[off+j*w+i];
  for(let py=Math.max(0,Math.floor(y0));py<Math.min(r.height,Math.ceil(y0+h*scale));py++)for(let px=Math.max(0,Math.floor(x0));px<Math.min(r.width,Math.ceil(x0+w*scale));px++){
   let sum=0;
   for(let sy=0;sy<4;sy++){const v=(py+(sy+.5)/4-y0)/scale-.5,j=Math.floor(v),fv=v-j;
    for(let sx=0;sx<4;sx++){const u=(px+(sx+.5)/4-x0)/scale-.5,i=Math.floor(u),fu=u-i;
     sum+=(at(i,j)*(1-fu)+at(i+1,j)*fu)*(1-fv)+(at(i,j+1)*(1-fu)+at(i+1,j+1)*fu)*fv}}
   if(sum>0)blend(r,px,py,col,sum/4080);
  }
  pen+=adv*scale;
 }
}
function fitText(r:Raster,a:Uint8Array,s:string,x:number,y:number,maxWidth:number,maxLines:number,sz:number,weight:"regular"|"bold",c:Color){let lines=wrap(s,maxWidth,sz,weight);while((lines.length>maxLines||lines.some(t=>measure(t,sz,weight)>maxWidth))&&sz>18){sz-=2;lines=wrap(s,maxWidth,sz,weight)}if(lines.length>maxLines)throw Error("typography_overflow");let baseline=y+sz;for(const line of lines){write(r,a,line,x,baseline,sz,weight,c);baseline+=Math.round(sz*1.2)}return baseline-sz}
type Photo={width:number;height:number;data:Uint8Array};
function photoDecode(photo:Uint8Array):Photo{
 if(photo.length>6_000_000)throw Error("photo_too_large_for_transform");
 return decode(photo,{useTArray:true,formatAsRGBA:true,maxResolutionInMP:12,maxMemoryUsageInMB:104,tolerantDecoding:false}) as Photo;
}
function photoCrop(r:Raster,d:Photo,x:number,y:number,w:number,h:number){
 const scale=Math.max(w/d.width,h/d.height),ox=(d.width-w/scale)/2,oy=(d.height-h/scale)/2,src=d.data;
 // Interpolación bilineal (2x2 muestras al reducir mucho) para no producir dientes de sierra.
 const n=scale<0.6?2:1,cols=new Int32Array(w*n*2),frac=new Float64Array(w*n);
 for(let i=0;i<w;i++)for(let s=0;s<n;s++){const u=clamp(ox+(i+(s+.5)/n)/scale-.5,0,d.width-1),a=Math.floor(u),k=i*n+s;cols[k*2]=a*4;cols[k*2+1]=Math.min(a+1,d.width-1)*4;frac[k]=u-a}
 const px=[0,0,0];
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  px[0]=px[1]=px[2]=0;
  for(let t=0;t<n;t++){const v=clamp(oy+(j+(t+.5)/n)/scale-.5,0,d.height-1),b=Math.floor(v),fv=v-b,r0=b*d.width*4,r1=Math.min(b+1,d.height-1)*d.width*4;
   for(let s=0;s<n;s++){const k=i*n+s,c0=cols[k*2],c1=cols[k*2+1],fu=frac[k];
    for(let ch=0;ch<3;ch++){const top=src[r0+c0+ch]+(src[r0+c1+ch]-src[r0+c0+ch])*fu,low=src[r1+c0+ch]+(src[r1+c1+ch]-src[r1+c0+ch])*fu;px[ch]+=top+(low-top)*fv}}}
  // Conservative color correction and central crop; no alteration of people, objects or destination.
  const p=((y+j)*r.width+x+i)*4,m=n*n,l=(0.213*px[0]+0.715*px[1]+0.072*px[2])/m;
  for(let ch=0;ch<3;ch++)r.data[p+ch]=clamp(Math.round((l+(px[ch]/m-l)*1.035-128)*1.025+129),0,255);r.data[p+3]=255;
 }
}
// Degradado oscuro para que el texto se lea sobre la fotografía.
function shade(r:Raster,from:number,to:number,a0:number,a1:number){for(let y=from;y<to;y++){const k=a0+(a1-a0)*(y-from)/(to-from);for(let x=0,i=y*r.width*4;x<r.width;x++,i+=4)for(let v=0;v<3;v++)r.data[i+v]=Math.round(r.data[i+v]*(1-k)+C.deep[v]*k)}}
// Tarjetas ya compuestas en scripts/social/photos.py: foto ENTERA en el marco de su estilo, marca, Bedi y franja libre para el texto.
export const tarjetas=new WeakSet<Uint8Array>();
// Publicación con foto real completa, sin recortes (decisión del propietario). Sin precios.
function photoDesign(r:Raster,a:Uint8Array,design:Design,photo:Uint8Array,vertical:boolean,slide:number){
 const W=r.width,H=r.height,es=design.language==="es";
 // La composición se define a 720 px de ancho y se escala. La franja del texto empieza en top; en vertical deja libre lo que tapa la interfaz de las redes.
 const k=W/720,z=(v:number)=>Math.round(v*k),top=z(vertical?693:573),d=photoDecode(photo),lista=tarjetas.has(photo);
 photoCrop(r,d,0,0,W,H);
 if(!lista){
  // Foto del propietario: entera y centrada; la misma foto oscurecida llena el fondo.
  shade(r,0,H,0.7,0.7);
  const y0=z(vertical?196:96),mh=top-z(18)-y0,mw=W-z(48),q=Math.min(mw/d.width,mh/d.height),w=Math.round(d.width*q),h=Math.round(d.height*q),x=Math.round((W-w)/2),y=y0+Math.round((mh-h)/2);
  rounded(r,x-z(7),y-z(7),w+z(14),h+z(14),z(14),C.white);photoCrop(r,d,x,y,w,h);
  shade(r,top,H,0.85,0.95);const o=vertical?z(100):0;rect(r,z(40),z(30)+o,z(86),z(6),C.coral);write(r,a,"BEDITOURS",z(40),z(74)+o,z(30),"bold",C.white);
 }
 else rounded(r,z(40),z(vertical?693:573)-z(5),z(100),z(10),z(5),C.coral);
 let y=fitText(r,a,design.title,z(40),top+z(22),W-z(80),2,z(46),"bold",C.white)+z(14);
 // Una sola frase corta: la foto manda y lo demás va en la descripción (decisión del propietario).
 // Bedi está a la derecha de la franja: el resto del texto no pasa de ahí.
 const line=design.tips[slide%design.tips.length];
 y=fitText(r,a,line,z(40),y,z(470),2,z(28),"regular",C.white)+z(20);
 const cta=es?"Reserva en beditours.com":"Book at beditours.com",cw=Math.round(measure(cta,z(28),"bold"))+z(48);
 // El cierre va siempre en el coral de la marca, el mismo del botón de reservar de la web.
 rounded(r,z(40),y,cw,z(62),z(18),C.coral);write(r,a,cta,z(64),y+z(41),z(28),"bold",C.ink);
 if(y+z(112)<H)write(r,a,"WhatsApp +1 829 977 2410",z(42),y+z(100),z(25),"regular",C.mint);
}
export async function renderDesign(design:Design,vertical=false,photo?:Uint8Array,slide=0):Promise<Raster>{
 // El video queda en 720x1280 (H.264 sin compresión); la publicación con foto sale en 1080x1350.
 const a=await getAtlas(),big=!!photo&&!vertical,W=big?1080:720,H=vertical?1280:big?1350:900,r=canvas(W,H);
 if(photo){photoDesign(r,a,design,photo,vertical,slide);return r}
 // Restrained abstract graphic, not a photorealistic tourism image.
 circle(r,675,85,168,[23,116,108]);circle(r,705,50,105,[33,145,130]);rect(r,48,42,86,7,C.gold);
 write(r,a,"BEDITOURS",48,101,31,"bold",C.white);
 write(r,a,design.language==="es"?"GUÍA DE VIAJE":"TRAVEL GUIDE",48,137,19,"regular",C.mint);
 const x=48,w=624,footer=H-72;
   const top=172,hh=footer-top-22;rounded(r,x,top,w,hh,23,C.ivory);
   write(r,a,design.label.toUpperCase().slice(0,35),x+30,top+47,19,"bold",C.teal);
   let y=fitText(r,a,design.title,x+30,top+65,w-60,3,vertical?64:50,"bold",C.ink)+23;
   rect(r,x+30,y,62,5,C.gold);y+=29;
   const tips=vertical?[design.tips[slide%design.tips.length]]:design.tips.slice(0,3);
   let idx=vertical?slide+1:1;
   for(const tip of tips){circle(r,x+45,y+21,14,C.teal);write(r,a,String(idx++),x+40,y+27,17,"bold",C.white);y=fitText(r,a,tip,x+72,y,w-100,3,vertical?40:27,"regular",C.ink)+19}
   if(vertical&&y+70<footer-50){const sub=design.language==="es"?"Planifica tu próxima aventura":"Plan your next adventure";fitText(r,a,sub,x+30,footer-140,w-60,2,32,"bold",C.teal)}
 write(r,a,"beditours.com",48,H-34,30,"bold",C.white);
 const note=design.language==="es"?"DISEÑO ORIGINAL":"ORIGINAL DESIGN";write(r,a,note,720-48-measure(note,15,"regular"),H-36,15,"regular",C.mint);
 return r;
}
export async function makeGraphic(design:Design,photo?:Uint8Array){const r=await renderDesign(design,false,photo);return new Uint8Array(encode(r,photo?90:83).data)}
// Historia de Instagram y Facebook, y estado de WhatsApp: 1080x1920.
export async function makeStory(design:Design,photo?:Uint8Array){
 if(!photo)return new Uint8Array(encode(await renderDesign(design,true),88).data);
 const r=canvas(1080,1920);photoDesign(r,await getAtlas(),design,photo,true,0);return new Uint8Array(encode(r,88).data);
}
