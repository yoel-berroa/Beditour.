// Ejecutar: node --import ./tests/deno-shim.mjs --experimental-strip-types tests/growth-controller.ts
import fs from "node:fs/promises";
const T=[];globalThis.Deno={test:(n,f)=>T.push(typeof n==='string'?[n,f]:[n.name,n.fn]),env:{get:k=>process.env[k],set:(k,v)=>{process.env[k]=v},delete:k=>{delete process.env[k]}},readTextFile:f=>fs.readFile(f,"utf8"),serve(){}};
setTimeout(async()=>{let bad=0;for(const [n,f] of T){try{await f({step:async(a,b)=>b()});console.log('ok',n)}catch(e){bad++;console.log('FALLA',n,'\n',(e.stack||e).toString().slice(0,900))}}console.log(T.length,'pruebas',bad,'fallos');process.exitCode=bad?1:0},300);
