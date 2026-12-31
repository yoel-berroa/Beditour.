import assert from "node:assert/strict";
import {aiLines} from "../.github/beditours-notifications/ia.ts";
const t=aiLines([{channel:"claude",page:"/guia-que-hacer-en-punta-cana",visits:1},{channel:"chatgpt",page:"/buggy",visits:3,starts:1},{channel:"chatgpt",page:"/",visits:2},{channel:"google",page:"/",visits:9}]).join("\n");
assert.equal(t,"Total: 6\nChatGPT · 5\n   • 3 a Buggy · abrió la reserva\n   • 2 a la página principal\nClaude · 1\n   • 1 a Guía: que hacer en punta cana");
assert.deepEqual(aiLines([]),["Total: 0"]);assert.deepEqual(aiLines(null),["Total: 0"]);
assert.equal(aiLines([{channel:"metaai",page:"/samana",visits:2},{channel:"grok",page:"/",visits:1},{channel:"deepseek",page:"/buggy",visits:1}])[0],"Total: 4");
console.log(t);
