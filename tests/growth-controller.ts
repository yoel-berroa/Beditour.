import {cycle} from "../supabase/functions/growth-cycle/controller.ts";
const local=async (url:any,init?:RequestInit)=>{
 const path=new URL(url).pathname;
 if(path.startsWith("/assets/"))return new Response(null,{status:200});
 try{
  const file=path==="/"?"index.html":path.slice(1)+(path.includes(".")?"":".html");
  return new Response(await Deno.readTextFile(file),{status:200});
 }catch{return new Response(null,{status:404})}
};
const sample={slot:"2026-12-19T01:00:00Z",date:"2026-12-19",daily:true,weekly:true,monthly:true,metrics:{windows:[{n:30,visits:0,bookings:0}],pages:[]}};
Deno.test("Site inventory and daily schedule",async()=>{
 const a=await cycle(sample,local);
 console.log(a.issues,a.audit.length,a.calls,a.unsized,a.coverage,a.schemas,a.links);
 if(a.state!=="ok"||a.audit.length!==14||a.locs!==14||a.calls>65||a.unsized||!a.monthly||a.gsc!==null)throw Error("audit");
 const b=await cycle({...sample,previous:a,daily:false,weekly:false,monthly:false,slot:"2026-12-19T02:00:00Z"},local);
 if(b.changes.length||b.daily.at!==a.daily.at)throw Error("repeated");
});
Deno.test("404 alert and A/B threshold",async()=>{
 const broken=async(url:any,init?:RequestInit)=>String(url).endsWith('/samana')?new Response(null,{status:404}):local(url,init);
 const a=await cycle(sample,broken);
 if(!a.issues.includes("/samana · HTTP 404")||a.experiment!=="wait")throw Error("404");
 const b=await cycle({...sample,metrics:{...sample.metrics,pages:[{page:"/guias",visits:401}]}},local);
 if(b.experiment!=="start")throw Error("threshold");
 const c=await cycle({...sample,experiment:"2020-01-01",metrics:{...sample.metrics,ab:[{arm:"A",sample:500,clicks:28},{arm:"B",sample:520,clicks:80}]}},local);
 if(!c.decision.includes("variante B")||c.experiment!=="stop")throw Error("ab");
});
