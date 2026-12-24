import assert from "node:assert/strict";
import {guideNotice} from "../.github/beditours-notifications/guia.ts";
const a=guideNotice({title:"Mejor época",path:"/guia-mejor-epoca",reason:"Se busca mucho."});
assert.ok(a.includes("Salió una guía nueva")&&a.includes("https://beditours.com/guia-mejor-epoca")&&!a.includes("❓"));
const b=guideNotice({title:"Sin tema",path:null,reason:"Faltan datos.",questions:"1. ¿Hay fundas?"});
assert.ok(b.includes("Hoy no salió")&&!b.includes("https://")&&b.includes("¿Hay fundas?"));
console.log("Aviso de guía correcto");
