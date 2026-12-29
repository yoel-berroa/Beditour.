// Lo último publicado en redes, para beditours.com/hoy. Público y de solo lectura: rutas de páginas que ya son públicas, sin parámetros ni datos de nadie.
const env=(k:string)=>(Deno.env.get(k)||"").trim();
const cab={"Content-Type":"application/json; charset=utf-8","Access-Control-Allow-Origin":"https://beditours.com","Cache-Control":"public, max-age=300","X-Content-Type-Options":"nosniff"};
let guardado="[]",hasta=0;
export async function handle(req:Request){
 if(req.method!=="GET")return new Response(null,{status:405});
 if(Date.now()>hasta)try{
  const k=env("SUPABASE_SERVICE_ROLE_KEY"),r=await fetch(env("SUPABASE_URL")+"/rest/v1/rpc/beditour_hoy",{method:"POST",headers:{apikey:k,Authorization:"Bearer "+k,"Content-Type":"application/json"},body:"{}",signal:AbortSignal.timeout(5000)});
  const x=r.ok?await r.json():null;
  if(Array.isArray(x)){guardado=JSON.stringify(x.filter((y:any)=>/^\/[a-z0-9-]+$/.test(y?.ruta)).slice(0,3).map((y:any)=>({ruta:y.ruta,video:y.video===true})));hasta=Date.now()+300000}
 }catch{}
 return new Response(guardado,{headers:cab});
}
Deno.serve(handle);
