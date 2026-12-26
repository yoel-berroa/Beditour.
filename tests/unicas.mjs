import assert from "node:assert/strict";
import {uniqueLines} from "../.github/beditours-notifications/unicas.ts";
import {aiLines} from "../.github/beditours-notifications/ia.ts";
const t=uniqueLines({people:7,mobile:5,loose:2,channels:[{channel:"google",people:4},{channel:"chatgpt",people:3}],days:[{day:"2026-12-27",people:4},{day:"2026-12-26",people:3}]},7).join("\n");
for(const x of ["7 personas","Teléfono 5 · Computadora 2","4 por Google","3 por ChatGPT","27/12 · 4","2 visitas","cuenta dos"])assert(t.includes(x),x);
assert.equal(uniqueLines(null)[0],"0 personas");assert(!/undefined|NaN/.test(uniqueLines({people:1},1).join()));
assert.equal(aiLines([{channel:"chatgpt",page:"/buggy",visits:5,people:4}])[1],"ChatGPT · 5 visitas de 4 personas");assert.equal(aiLines([{channel:"chatgpt",page:"/buggy",visits:5,people:5}])[1],"ChatGPT · 5");
console.log(t);
