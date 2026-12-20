// Original silent H.264/MP4 slideshow encoder. Baseline I_PCM keyframes + skip frames;
// no external encoder, no music or copyrighted stock. Designed for small 720x1280 reels.
import type { Raster } from "./creative.ts";
class Bits {
  a:number[]=[]; cur=0; n=0;
  bit(x:number){this.cur=(this.cur<<1)|(x&1);if(++this.n===8){this.a.push(this.cur);this.cur=0;this.n=0}}
  bits(x:number,n:number){for(let i=n-1;i>=0;i--)this.bit((x>>>i)&1)}
  ue(x:number){const v=x+1,m=Math.floor(Math.log2(v));for(let i=0;i<m;i++)this.bit(0);this.bits(v,m+1)}
  se(x:number){this.ue(x<=0?-2*x:2*x-1)}
  align(){while(this.n)this.bit(0)}
  byte(x:number){if(this.n)throw Error("not_aligned");this.a.push(x&255)}
  end(){this.bit(1);this.align();return Uint8Array.from(this.a)}
}
function nal(header:number,rbsp:Uint8Array){const a=[header];let z=0;for(const x of rbsp){if(z>=2&&x<=3){a.push(3);z=0}a.push(x);z=x===0?z+1:0}return Uint8Array.from(a)}
function sps(w:number,h:number){const b=new Bits();b.bits(66,8);b.bits(0x80,8);b.bits(31,8);b.ue(0);b.ue(0);b.ue(2);b.ue(1);b.bit(0);b.ue(w/16-1);b.ue(h/16-1);b.bit(1);b.bit(1);b.bit(0);b.bit(0);return nal(0x67,b.end())}
function pps(){const b=new Bits();b.ue(0);b.ue(0);b.bit(0);b.bit(0);b.ue(0);b.ue(0);b.ue(0);b.bit(0);b.bits(0,2);b.se(0);b.se(0);b.se(0);b.bit(1);b.bit(0);b.bit(0);return nal(0x68,b.end())}
const clip=(x:number)=>Math.max(0,Math.min(255,Math.round(x)));
function idr(r:Raster,idx:number){
 const {width:w,height:h,data}=r,y=new Uint8Array(w*h),u=new Uint8Array(w*h/4),v=new Uint8Array(w*h/4);
 for(let j=0;j<h;j+=2)for(let i=0;i<w;i+=2){let cb=0,cr=0;for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){const p=(j+dy)*w+i+dx,q=p*4,R=data[q],G=data[q+1],B=data[q+2];y[p]=clip(16+0.257*R+0.504*G+0.098*B);cb+=128-0.148*R-0.291*G+0.439*B;cr+=128+0.439*R-0.368*G-0.071*B}const c=(j/2)*(w/2)+i/2;u[c]=clip(cb/4);v[c]=clip(cr/4)}
 const b=new Bits();b.ue(0);b.ue(2);b.ue(0);b.bits(0,4);b.ue(idx%2);b.bit(0);b.bit(0);b.se(0);b.ue(1);
 for(let my=0;my<h;my+=16)for(let mx=0;mx<w;mx+=16){b.ue(25);b.align();for(let j=0;j<16;j++)for(let i=0;i<16;i++)b.byte(y[(my+j)*w+mx+i]);for(const plane of [u,v])for(let j=0;j<8;j++)for(let i=0;i<8;i++)b.byte(plane[(my/2+j)*(w/2)+mx/2+i])}
 return nal(0x65,b.end());
}
function skip(frame:number,nmb:number){const b=new Bits();b.ue(0);b.ue(0);b.ue(0);b.bits(frame%16,4);b.bit(0);b.bit(0);b.bit(0);b.se(0);b.ue(1);b.ue(nmb);return nal(0x41,b.end())}
const u8=(...a:number[])=>Uint8Array.from(a);
const u16=(n:number)=>u8(n>>>8,n);
const u32=(n:number)=>u8(n>>>24,n>>>16,n>>>8,n);
const ascii=(s:string)=>new TextEncoder().encode(s);
const zeros=(n:number)=>new Uint8Array(n);
function cat(...a:Uint8Array[]){const n=a.reduce((s,x)=>s+x.length,0),out=new Uint8Array(n);let i=0;for(const x of a){out.set(x,i);i+=x.length}return out}
const box=(t:string,...d:Uint8Array[])=>{const a=cat(...d);return cat(u32(a.length+8),ascii(t),a)};
const full=(t:string,flags:number,...d:Uint8Array[])=>box(t,u32(flags),...d);
const matrix=cat(u32(0x10000),zeros(12),u32(0x10000),zeros(12),u32(0x40000000));
function moov(w:number,h:number,samples:Uint8Array[],keys:number[],sp:Uint8Array,pp:Uint8Array,offset:number,fps:number){
 const timescale=90000,dur=timescale/fps,n=samples.length,ms=Math.round(n*1000/fps);
 const mvhd=full("mvhd",0,zeros(8),u32(1000),u32(ms),u32(0x10000),u16(0x100),zeros(10),matrix,zeros(24),u32(2));
 const tkhd=full("tkhd",7,zeros(8),u32(1),zeros(4),u32(ms),zeros(8),zeros(8),matrix,u32(w*65536),u32(h*65536));
 const mdhd=full("mdhd",0,zeros(8),u32(timescale),u32(n*dur),u16(0x55c4),u16(0));
 const hdlr=full("hdlr",0,u32(0),ascii("vide"),zeros(12),ascii("Beditours\0"));
 const avcC=box("avcC",u8(1,sp[1],sp[2],sp[3],0xff,0xe1),u16(sp.length),sp,u8(1),u16(pp.length),pp);
 const avc1=box("avc1",zeros(6),u16(1),zeros(16),u16(w),u16(h),u32(0x00480000),u32(0x00480000),u32(0),u16(1),zeros(32),u16(0x18),u16(0xffff),avcC);
 const stsd=full("stsd",0,u32(1),avc1),stts=full("stts",0,u32(1),u32(n),u32(dur)),stsc=full("stsc",0,u32(1),u32(1),u32(n),u32(1)),stsz=full("stsz",0,u32(0),u32(n),...samples.map(x=>u32(x.length))),stco=full("stco",0,u32(1),u32(offset)),stss=full("stss",0,u32(keys.length),...keys.map(u32));
 const stbl=box("stbl",stsd,stts,stsc,stsz,stco,stss),dinf=box("dinf",full("dref",0,u32(1),full("url ",1))),vmhd=full("vmhd",1,zeros(8)),minf=box("minf",vmhd,dinf,stbl);
 return box("moov",mvhd,box("trak",tkhd,box("mdia",mdhd,hdlr,minf)));
}
export function makeReel(slides:Raster[],secondsPerSlide=3){if(!slides.length||slides.length>3)throw Error("slides");const w=slides[0].width,h=slides[0].height;if(w!==720||h!==1280||slides.some(x=>x.width!==w||x.height!==h))throw Error("resolution");const fps=24,nmb=w*h/256,sp=sps(w,h),pp=pps(),samples:Uint8Array[]=[],keys:number[]=[];for(let j=0;j<slides.length;j++){keys.push(samples.length+1);let a=idr(slides[j],j);samples.push(cat(u32(a.length),a));for(let i=1;i<fps*secondsPerSlide;i++){a=skip(i,nmb);samples.push(cat(u32(a.length),a))}}const ftyp=box("ftyp",ascii("isom"),u32(512),ascii("isomiso2avc1mp41")),m0=moov(w,h,samples,keys,sp,pp,0,fps),m=moov(w,h,samples,keys,sp,pp,ftyp.length+m0.length+8,fps);return cat(ftyp,m,box("mdat",...samples))}
