// Informe de visitas del bot: si Cloudflare contesta vacío, se repite la consulta y no se dice que no hubo visitas cuando sí las hubo.
import assert from "node:assert/strict";
import {read,report} from "../.github/beditours-notifications/visitas.ts";
const fila={count:3,avg:{sampleInterval:1},sum:{visits:2},dimensions:{refererHost:"",requestPath:"/buggy",countryName:"US",deviceType:"mobile"}};
let n=0,vacias=0;globalThis.fetch=async()=>{n++;return Response.json({data:{viewer:{accounts:[{r0:n<=vacias?[]:[fila]}]}}})};
vacias=1;assert.equal((await read("QA","1",Date.now(),1)).length,1);assert.equal(n,2);
n=0;vacias=9;assert.equal((await read("QA","1",Date.now(),1)).length,0);assert.equal(n,3);
n=0;await read("QA","now",Date.now(),1);assert.equal(n,1,"ahora mismo puede no haber nadie");
assert.match(report([],"1",Date.now(),39),/Cloudflare no está dando sus datos/);assert.match(report([],"1",Date.now(),0),/Sin visitas registradas/);assert.match(report([fila],"1",Date.now(),39),/Visitas: 2/);
await assert.rejects(read("","1"));
console.log("Visitas de Cloudflare: repite si contesta vacío y lo dice claro OK");
