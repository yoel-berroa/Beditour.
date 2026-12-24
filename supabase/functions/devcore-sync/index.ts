// Copia la memoria DEV CORE del repositorio público al panel y al bot después de cada cambio en main.
// La llamada no aporta datos: todo se lee de la rama main de GitHub, así que solo puede dejar la copia al día.
const repo="yoel-berroa/Beditour.";
const get=async(url:string)=>{
 const r=await fetch(url,{headers:{"User-Agent":"beditours-devcore"},signal:AbortSignal.timeout(9000)});
 if(!r.ok)throw Error("github_"+r.status);
 return await r.text();
};
const plain=(s:string)=>s.replaceAll("&lt;","<").replaceAll("&gt;",">").replaceAll("&quot;",'"').replaceAll("&#39;","'").replaceAll("&amp;","&").replace(/\s+/g," ").trim().slice(0,200);
export function commitsOf(atom:string){
 return [...atom.matchAll(/<entry>[\s\S]*?Commit\/([0-9a-f]{40})<[\s\S]*?<title>([\s\S]*?)<\/title>[\s\S]*?<updated>([^<]+)</g)].map(m=>({sha:m[1],title:plain(m[2]),at:m[3]}));
}
// Una entrada por línea y la más reciente arriba. Mismo formato que scripts/devcore.py.
export function entriesOf(md:string){
 return [...md.matchAll(/^- (\d{4}-\d\d-\d\d(?:T[\d:+-]+)?)\s*[·—:]\s*(.+)$/gm)].map(m=>({fecha:m[1],resumen:m[2].trim()}));
}
// Cambios guardados en GitHub sin nota: los posteriores al commit que lleva la memoria (el siguiente a la base).
export function pendingOf(commits:{sha:string,title:string,at:string}[],baseline:string){
 const i=commits.findIndex(c=>c.sha===baseline);
 return i<0?[]:commits.slice(0,Math.max(0,i-1));
}
export function build(sha:string,f:Record<string,any>,commits:{sha:string,title:string,at:string}[]){
 const s=f.PROJECT_STATE,tasks=f.TASKS,entries=entriesOf(f.CHANGELOG),loose=pendingOf(commits,s.baseline_commit);
 const extra=loose.map(c=>({fecha:c.at,resumen:"Guardado en GitHub, sin nota en la memoria: "+c.title}));
 return {available:true,commit:sha,updated_at:loose[0]?.at||s.updated_at,state:s.estado,last_completed:extra[0]?.resumen||entries[0]?.resumen||s.ultimo_avance,deployment:s.despliegue,
  active:tasks.find((t:any)=>t.id===s.tarea_activa)||null,next:tasks.find((t:any)=>t.id===s.tarea_siguiente)||null,
  blockers:tasks.filter((t:any)=>t.bloqueos.length).map((t:any)=>t.id+": "+t.bloqueos.join(", ")),tasks,modules:f.PROJECT_MAP.modules,tests:f.TEST_STATUS.tests,issues:f.KNOWN_ISSUES.issues,history:[...extra,...entries].slice(0,15),metrics:f.METRICS};
}
async function run(){
 const key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),root=Deno.env.get("SUPABASE_URL");
 const rpc=async(name:string,body:unknown)=>{
  const r=await fetch(root+"/rest/v1/rpc/"+name,{method:"POST",headers:{apikey:key!,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify(body),signal:AbortSignal.timeout(8000)});
  if(!r.ok)throw Error("rpc_"+r.status);
  return await r.json();
 };
 const refs=await get("https://github.com/"+repo+"/info/refs?service=git-upload-pack");
 const sha=refs.match(/([0-9a-f]{40}) refs\/heads\/main\n/)?.[1];
 if(!sha)throw Error("github_ref");
 if((await rpc("beditour_devcore_bot",{}))?.commit===sha)return {synced:true,changed:false,commit:sha};
 const names=["PROJECT_STATE","TASKS","PROJECT_MAP","TEST_STATUS","KNOWN_ISSUES","METRICS"],raw="https://raw.githubusercontent.com/"+repo+"/"+sha+"/.devcore/";
 const [atom,log,...json]=await Promise.all([get("https://github.com/"+repo+"/commits/main.atom").catch(()=>""),get(raw+"CHANGELOG.md"),...names.map(n=>get(raw+n+".json"))]);
 const files:Record<string,any>={CHANGELOG:log};names.forEach((n,i)=>files[n]=JSON.parse(json[i]));
 const r=await rpc("beditour_devcore_publish",{p_snapshot:build(sha,files,commitsOf(atom))});
 return {synced:r.synced===true,changed:true,commit:sha};
}
Deno.serve(async(req:Request)=>{
 const json=(b:unknown,status=200)=>new Response(JSON.stringify(b),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}});
 if(req.method!=="POST")return json({synced:false},405);
 try{return json(await run())}
 catch(e){console.error("devcore-sync",String((e as Error)?.message).slice(0,60));return json({synced:false},502)}
});
