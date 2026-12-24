// Prueba privada del botón en videos de Facebook: video normal y reel, siempre sin publicar y borrados al terminar.
const ROOT="https://graph.facebook.com/v26.0";
const wait=(ms:number)=>new Promise(r=>setTimeout(r,ms));
export async function videoButtonTests(token:string,page:string,normal:string,vertical:string,cta:string){
 const auth={Authorization:"Bearer "+token};
 const call=async(path:string,params?:Record<string,string>,method="POST")=>{
  const u=new URL(ROOT+path);if(!params||method==="GET")for(const [k,v] of Object.entries(params||{}))u.searchParams.set(k,v);
  const r=await fetch(u,{method,headers:auth,body:method==="POST"&&params?new URLSearchParams(params):undefined,redirect:"error",signal:AbortSignal.timeout(45000)});
  const d=await r.json().catch(()=>null);
  if(!r.ok||d?.error)throw {http:r.status,code:d?.error?.code??null,sub:d?.error?.error_subcode??null,msg:String(d?.error?.message||"").slice(0,160)};
  return d;
 };
 const tryGet=async(path:string,fields:string)=>{try{return await call(path,{fields},"GET")}catch(e){return {error:e}}};
 const one=async(test:string,make:()=>Promise<string>)=>{
  let vid="",failure:any=null,clean=false,ready="",read:any={};
  try{
   vid=await make();
   for(let i=0;i<10;i++){const s=await tryGet("/"+vid,"status");ready=s?.status?.video_status||"";if(["ready","error"].includes(ready))break;await wait(4000)}
   read.video=await tryGet("/"+vid,"id,published,post_id,permalink_url,length");
   const post=read.video?.post_id;
   if(/^\d+$/.test(post||"")){read.post=await tryGet("/"+page+"_"+post,"id,is_published,call_to_action");read.attach=await tryGet("/"+page+"_"+post,"attachments{media_type,type,url,target}")}
  }catch(e){failure=e&&typeof e==="object"&&"http" in e?e:{error:"network_or_timeout"}}
  finally{if(vid)for(let i=0;i<3&&!clean;i++){try{clean=(await call("/"+vid,undefined,"DELETE")).success===true}catch{await wait(1500)}}}
  return {test,status:!clean?"failed":read.post?.call_to_action?.type==="BOOK_TRAVEL"?"passed":"unsupported",public:false,video_id:vid,cleaned:clean,ready,read:JSON.stringify(read).slice(0,1800),failure};
 };
 const upload=(url:string,extra:Record<string,string>)=>async()=>{const r=await call("/"+page+"/videos",{file_url:url,published:"false",description:"BEDITOURS QA - NO PUBLICAR",...extra});if(!/^\d+$/.test(r.id))throw {http:0};return r.id};
 const reel=(extra:Record<string,string>)=>async()=>{
  const a=await call("/"+page+"/video_reels",{upload_phase:"start"});const vid=String(a.video_id);if(!/^\d+$/.test(vid))throw {http:0};
  try{
   const u=await fetch("https://rupload.facebook.com/video-upload/v26.0/"+vid,{method:"POST",headers:{Authorization:"OAuth "+token,file_url:vertical},signal:AbortSignal.timeout(45000)});
   if(!u.ok)throw {http:u.status,msg:"upload"};
   await call("/"+page+"/video_reels",{upload_phase:"finish",video_id:vid,video_state:"DRAFT",description:"BEDITOURS QA - NO PUBLICAR",...extra});
   return vid;
  }catch(e){try{await call("/"+vid,undefined,"DELETE")}catch{}throw e}
 };
 return await Promise.all([
  one("facebook_button_normal_video",upload(normal,{call_to_action:cta})),
  one("facebook_button_vertical_video",upload(vertical,{call_to_action:cta})),
  one("facebook_button_reel",reel({call_to_action:cta})),
 ]);
}
