import assert from "node:assert/strict";
import vm from "node:vm";
import {readFileSync} from "node:fs";
class Element{
 constructor(tag="div"){this.tagName=tag.toUpperCase();this.children=[];this.handlers={};this.textContent="";this.style={};this.dataset={};this.attributes={};this.value="";this.checked=false}
 append(...xs){this.children.push(...xs)}
 replaceChildren(){this.children=[]}
 addEventListener(k,fn){this.handlers[k]=fn}
 setAttribute(k,v){this.attributes[k]=v}
 scrollIntoView(){}
}
const ids=["control","cc-content","cc-status","cc-period","cc-days","cc-end","cc-refresh","cc-auto"];
const nodes=Object.fromEntries(ids.map(id=>[id,new Element()]));nodes["cc-days"].value="30";
const calls=[],resolvers=[];
const ctx={window:{},document:{getElementById:id=>nodes[id],createElement:tag=>new Element(tag),querySelectorAll:()=>[],hidden:false},location:{hash:"#control"},session:null,api:async(...args)=>{calls.push(args);return new Promise(r=>resolvers.push(r))},Date,Intl,Number,Math,console,setInterval,clearInterval};
vm.runInNewContext(readFileSync(new URL("../control.js",import.meta.url),"utf8"),ctx);
ctx.window.openControl();assert.equal(calls.length,0);
ctx.session="test";ctx.window.openControl();assert.equal(calls.length,1);assert.equal(calls[0][0],"/rest/v1/rpc/beditour_control_admin");assert.equal(calls[0][1].body.p_days,30);
ctx.session=null;ctx.window.clearControl();resolvers.shift()({});await new Promise(r=>setImmediate(r));assert.equal(nodes["cc-content"].children.length,0);
const fixture={measured_at:"2026-12-20T08:00:00Z",period:{from:"2026-11-21",to:"2026-12-20",previous_from:"2026-10-22",previous_to:"2026-11-20",today_partial:true,own_full:false},commercial:{current:{reservations:2,recorded_received:0},prior:{reservations:1},net_income:null},web:{current:{sessions:0,converted:0}},series:[{date:"2026-12-20",reservations:2,sessions:0,received:0,booked_value:65}],seo:{index:{indexed:1,inspected:2,pending:1}},social:{config:{mode:"autonomous",authorized:true}},ai:{last_run:{state:"ok"}},infrastructure:{cron:[]}};
ctx.session="next";ctx.window.openControl();resolvers.shift()(fixture);await new Promise(r=>setImmediate(r));
const flatten=e=>[e.textContent,...e.children.flatMap(flatten)];
let labels=flatten(nodes["cc-content"]).join(" ");
assert.match(labels,/Comercial y pagos/);assert.match(labels,/No disponible/);assert.match(labels,/Indexadas confirmadas/);assert.match(labels,/Modo: Autónomo/);assert.match(labels,/\$0\.00/);
nodes["cc-days"].value="7";nodes["cc-days"].handlers.change();assert.equal(calls.at(-1)[1].body.p_days,7);resolvers.shift()(fixture);await new Promise(r=>setImmediate(r));ctx.window.clearControl();
assert.equal(nodes["cc-content"].children.length,0);
console.log("Control UI: access gate, auth RPC, stale response suppression, missing vs zero, period change and logout OK");
