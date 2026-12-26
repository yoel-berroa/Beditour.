import {growthPlan,mergeSearchQueries,priorityPages,excursionPages,excursionRegex} from "../supabase/functions/growth-cycle/optimizer.ts";
const assert=(v:unknown,m:string)=>{if(!v)throw Error(m)};
const date="2026-12-21",slot=date+"T12:00:00Z";
const page="/isla-saona",vip="/saona-vip-4-playas",en="/en/isla-saona";
const routes=[...priorityPages,"/guias","/samana"];
const row={keys:["excursión isla saona desde punta cana","https://beditours.com"+page],impressions:100,clicks:2,position:8};
const current={checked:date,endDate:"2026-12-18",queries:[row],priorityQueries:[row],priorityQueryState:"ok",index:[{page,verdict:"NEUTRAL",coverage:"Discovered - currently not indexed"}],priorityIndex:[{page:en,verdict:"PASS"}]};
const metrics={windows:[{n:30,visits:600,converted:12,bookings:13}],pages:[{page,visits:200,starts:150,submits:30,forms:25},{page:vip,visits:10,starts:1,submits:0,forms:0},{page:"/samana",visits:2,starts:5,submits:0,forms:0}],vitals:[{mobile:true,lcp:3200,nlcp:35,cls:0.3,ncls:4,inp:300,ninp:32}]};
Deno.test("4.0 deduplicates search rows and prevents unknown external URLs or sensitive queries",()=>{
 const invalid={queries:[row,{...row,keys:["abc@example.org",row.keys[1]]},{...row,keys:["tour","https://example.org/isla-saona"]},{...row,clicks:120}]};
 assert(mergeSearchQueries({...invalid,priorityQueries:[row]},routes).length===1,"deduplicated and validated");
});
Deno.test("4.0 keeps index evidence, business priority, consented stages and confirmed sales separate",()=>{
 const x=growthPlan(date,slot,routes,[{page,canonical:true}],metrics,current,[],false);
 assert(x.checks.length===excursionPages.length*6&&x.checks.find(v=>v.page===page)?.status==="unconfirmed","real individual verdict");
 assert(x.checks.find(v=>v.page===en)?.status==="indexed"&&x.checks.find(v=>v.page===vip)?.status==="not_checked","no invented indexation");
 assert(x.wins.length===1&&x.wins[0].intent==="commercial"&&x.wins[0].ctr===2,"commercial observed queries");
 assert(x.funnels.length===2&&x.funnels[0].bottleneck==="Formulario"&&x.funnels[0].loss===120&&!x.funnels[1].adequate,"stage-specific valid sample");
 assert(x.sales.rate===2&&x.sales.bookings===13&&x.sales.converted===12,"confirmed sessions not reservation counts");
 assert(x.vitals[0].problems.join(",")==="LCP,Interacción","minimum measured sample");
});
Deno.test("4.0 does not treat missing, stale or pressure as traffic or indexation",()=>{
 const a=growthPlan(date,slot,routes,[],{windows:[{n:30,visits:0,converted:0,bookings:0}]},{...current,checked:"2026-12-20"},[],false);
 assert(a.search.state==="stale"&&a.wins.length===0&&a.checks.every(r=>r.status==="not_checked")&&a.sales.rate===null,"stale and empty");
 const b=growthPlan(date,slot,routes,[],metrics,current,["/isla-saona · HTTP 503"],true);
 assert(b.status==="pressure"&&b.wins.length===0&&b.checks.find(r=>r.page===page)?.technical==="issue","guard");
});

Deno.test("All excursions in six languages: equal search score, one opportunity each, no invented status",()=>{
 const same=excursionPages.map(page=>({keys:["excursion tour","https://beditours.com"+page],clicks:1,impressions:100,position:8}));
 const gsc={checked:date,queries:same,priorityQueries:same};
 const p=growthPlan(date,slot,priorityPages,[],{pages:excursionPages.map(page=>({page,visits:100,starts:30,submits:20,forms:10}))},gsc,[],false);
 assert(priorityPages.length===excursionPages.length*6&&priorityPages.every(p=>new RegExp(excursionRegex).test("https://beditours.com"+p)),"catalog regex");
 assert(p.wins.length===excursionPages.length&&new Set(p.wins.map(w=>w.score)).size===1,"same evidence same priority");
 assert(excursionPages.every(x=>p.wins.some(w=>w.page===x)&&p.funnels.some(f=>f.page===x)),"coverage");
 assert(p.checks.every(x=>x.status==="not_checked"),"no invented verdict");
});
