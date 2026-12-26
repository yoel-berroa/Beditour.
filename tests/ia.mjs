import assert from "node:assert/strict";
import {aiLines} from "../.github/beditours-notifications/ia.ts";
const t=aiLines([{channel:"claude",page:"/guia-que-hacer-en-punta-cana",visits:1},{channel:"chatgpt",page:"/buggy",visits:3,starts:1},{channel:"chatgpt",page:"/",visits:2},{channel:"google",page:"/",visits:9}]).join("\n");
assert.equal(t,"ChatGPT · 5\n   • 3 a Buggy · abrió la reserva\n   • 2 a la página principal\nClaude · 1\n   • 1 a Guía: que hacer en punta cana");
assert.deepEqual(aiLines([]),["Nadie llegó desde una IA."]);assert.deepEqual(aiLines(null),["Nadie llegó desde una IA."]);
console.log(t);
