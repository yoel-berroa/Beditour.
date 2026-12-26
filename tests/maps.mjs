import assert from "node:assert/strict";
import fs from "node:fs";
import {posts,pick,messages} from "../.github/beditours-notifications/maps.ts";
const at=n=>Date.UTC(2026,11,21,14)+n*604800000,seen=new Set();
for(let n=0;n<posts.length*3;n++){
 const p=pick(at(n)),m=messages(p);seen.add(p.photo);
 assert(fs.existsSync(new URL(p.photo.replace("https://beditours.com",".."),import.meta.url)),p.photo);
 assert(fs.existsSync(new URL("../"+p.link.split("/").pop()+".html",import.meta.url)),p.link);
 assert(p.text.length<=1500&&m.caption.length<=1024&&m.text.length<=4000);
 assert(!/US\$|\$\s?\d|\+?1?[ -]?829|https?:/.test(p.text),p.title);
}
assert.equal(seen.size,posts.length*3);assert.equal(pick(at(0)).title,"Isla Saona");assert.equal(pick(at(0)).title,pick(at(posts.length)).title);assert.notEqual(pick(at(0)).photo,pick(at(posts.length)).photo);
assert.equal(pick(Date.UTC(2026,11,28,3)).title,"Isla Saona");assert.equal(pick(Date.UTC(2026,11,28,13)).title,"Samaná");
console.log("Google Maps semanal: "+posts.length*3+" semanas sin repetir foto, sin precios ni teléfono, enlaces y límites OK");
