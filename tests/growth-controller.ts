import {excursionPages,excursionRegex} from "../supabase/functions/growth-cycle/optimizer.ts";
import { cycle } from "../supabase/functions/growth-cycle/controller.ts";
const local = async (url: any, init?: RequestInit) => {
  const path = new URL(url).pathname;
  if (path.startsWith("/assets/")) return new Response(null, { status: 200 });
  try {
    const file = path.endsWith("/") ? path.slice(1) + "index.html" : path.slice(1) + (path.includes(".") ? "" : ".html");
    // Las pruebas editoriales parten de un sitio que aún no publica las fechas de ballenas.
    const html = (await Deno.readTextFile(file)).replace(/15 de enero.{0,30}30 de marzo/g, "");
    return new Response(html, { status: 200 });
  } catch {
    return new Response(null, { status: 404 });
  }
};
const sample = {
  slot: "2026-12-19T01:00:00Z",
  date: "2026-12-19",
  daily: true,
  weekly: true,
  monthly: true,
  metrics: { windows: [{ n: 30, visits: 0, bookings: 0 }], pages: [] },
};
Deno.test("Site inventory and daily schedule", async () => {
  const a = await cycle(sample, local);
  console.log(a.issues, a.audit.length, a.calls, a.unsized, a.coverage, a.schemas, a.links);
  if (
    a.state !== "ok" || a.audit.length !== excursionPages.length+10+Math.min(2,a.guideInventory-5) || a.locs !== (excursionPages.length+2+a.guideInventory)*6 || a.calls > 100 || a.unsized || !a.monthly ||
    a.gsc !== null
  ) throw Error("audit");
  const b = await cycle({
    ...sample,
    previous: a,
    daily: false,
    weekly: false,
    monthly: false,
    slot: "2026-12-19T02:00:00Z",
  }, local);
  if (b.changes.length || b.daily.at !== a.daily.at) throw Error("repeated");
});
Deno.test("404 alert and A/B threshold", async () => {
  const broken = async (url: any, init?: RequestInit) =>
    String(url).endsWith("/samana") ? new Response(null, { status: 404 }) : local(url, init);
  const a = await cycle(sample, broken);
  if (!a.issues.includes("/samana · HTTP 404") || a.experiment !== "wait") throw Error("404");
  const b = await cycle({
    ...sample,
    metrics: { ...sample.metrics, pages: [{ page: "/guias", visits: 401 }] },
  }, local);
  if (b.experiment !== "start") throw Error("threshold");
  const c = await cycle({
    ...sample,
    experiment: "2020-01-01",
    metrics: {
      ...sample.metrics,
      ab: [{ arm: "A", sample: 500, clicks: 28 }, { arm: "B", sample: 520, clicks: 80 }],
    },
  }, local);
  if (!c.decision.includes("variante B") || c.experiment !== "stop") throw Error("ab");
});

import { decideAB, demand, editorial, intelligence } from "../supabase/functions/growth-cycle/analysis.ts";
import { providers, tourism, verifySeason } from "../supabase/functions/growth-cycle/sources.ts";
const assert = (v: unknown, msg: string) => {
  if (!v) throw Error(msg);
};
const inputs = [{ kind: "official", observed: sample.date, url: tourism, topic: "Temporada" }, {
  kind: "question",
  observed: sample.date,
  url: tourism,
  topic: "¿Cuándo es la temporada de ballenas en Samaná?",
}];
const fact = async (url: any, init?: RequestInit) => {
  if (String(url) === tourism) return new Response("Samaná, ballenas jorobadas, 15 de enero al 30 de marzo");
  if (String(url) === "https://es.godominicanrepublic.com/robots.txt") {
    return new Response("User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/");
  }
  return await local(url, init);
};
Deno.test("Market, competition, confidence and stale prices", () => {
  const base = {
    url: "https://example.org/route",
    observed: sample.date,
    topic: "Paseo",
    note: "USD 99 por adulto, recogida aparte.",
  };
  const r = intelligence(
    ["offer", "sponsored", "unclassified"].map((kind) => ({ ...base, kind })),
    sample.date,
  );
  assert(r.offers[0].usd === 99 && r.organic === 0 && r.sponsored === 1 && r.unknown === 1, "separation");
  assert(intelligence([{ ...base, kind: "offer" }], "2026-12-30").offers[0].usd === null, "expired");
  assert(demand([{ previous_n: 29, current_n: 200 }]).length === 0, "small sample");
  assert(
    demand([{ page: "/samana", previous_n: 110, current_n: 200, previous_forms: 30, current_forms: 2 }])[0]
      .advice === "Revisar embudo",
    "adaptation",
  );
});
Deno.test("One official source, editorial gate, freshness, no duplicates", async () => {
  const first = await cycle({ ...sample, inputs, lastEdit: sample.slot }, fact);
  assert(
    first.editorial.quality === "cooldown" && first.articleCount >= 5 && first.calls <= 100,
    "weekly limit",
  );
  const next = await cycle({
    ...sample,
    inputs,
    lastEdit: sample.slot,
    previous: first,
    slot: "2026-12-19T02:00:00Z",
    daily: false,
  }, local);
  assert(next.editorial.quality === "cooldown" && next.calls < first.calls, "cadence");
  const active = await cycle({ ...sample, inputs }, fact);
  assert(active.editorial.quality === "review", "eligible");
  assert(
    !(await verifySeason(async () => new Response("User-agent: *\nDisallow: /")).catch(() => false)),
    "robots",
  );
  const duplicate = new Map([["/samana", "Avistamiento sujeto a la temporada"], [
    "/guia-samana-o-santo-domingo",
    "Ballenas del 15 de enero al 30 de marzo",
  ]]);
  assert((await editorial({ ...sample, inputs }, duplicate, [], fact)).quality === "covered", "dedup");
  const expired = await cycle({ ...sample, inputs, date: "2027-01-28" }, fact);
  assert(expired.editorial.quality === "missing", "fresh evidence required");
});
Deno.test("Stop experiment on adverse result, reduce load, force previously failed resource", async () => {
  const page = "/assets/samana/cayo-levantado-playa.webp";
  const a = await cycle({
    ...sample,
    experiment: new Date().toISOString(),
    watch: ["tech:" + page + " · HTTP 404"],
    metrics: {
      ...sample.metrics,
      ab: [{ arm: "A", sample: 500, clicks: 120 }, { arm: "B", sample: 500, clicks: 12 }],
    },
  }, local);
  assert(
    a.experiment === "stop" && a.decision.includes("protección") && a.verified.includes(page),
    "safeguards",
  );
  assert(decideAB({ sample: 399 }, { sample: 401 }).z === null, "no early winner");
  const b = await cycle({
    ...sample,
    storageBytes: 351000000,
    metrics: { ...sample.metrics, pages: [{ page: "/guias", visits: 500 }] },
  }, local);
  assert(b.interval === 6 && b.experiment !== "start", "resource threshold");
});
Deno.test("Optional providers send nothing without authorization, validate mock replies", async () => {
  const empty = await providers(sample.date, async () => {
    throw Error("unexpected");
  }, () => "");
  assert(
    empty.cf.status === "missing" && empty.ga4.status === "missing" && empty.bing.status === "missing",
    "missing",
  );
  const env = (k: string) =>
    k === "CF_ZONE_ID" ? "f".repeat(32) : k === "GA4_PROPERTY_ID" ? "100" : "fake-noncredential";
  const test = await providers(sample.date, (url) =>
    Promise.resolve(Response.json(
      url.includes("/token") ? { access_token: "dummy" } : url.includes("graphql")
        ? {
          data: {
            viewer: {
              zones: [{
                httpRequestsAdaptiveGroups: [{ count: 9, sum: { edgeResponseBytes: 80, visits: 1 } }],
              }],
            },
          },
        }
        : url.includes("runReport")
        ? { rows: [{ metricValues: [{ value: "2" }, { value: "4" }] }] }
        : { d: [{ Date: "/Date(1316156400000-0700)/", Clicks: 1, Impressions: 4 }] },
    )), env);
  assert(
    test.bing.impressions === 4 && test.ga4.users === 2 && test.cf.requests === 9 &&
      !JSON.stringify(test).includes("dummy"),
    "validated fields",
  );
  const bad = await providers(sample.date, async () => Response.json({}), env);
  assert(
    bad.ga4.status === "error" && bad.cf.status === "error" && bad.bing.status === "error",
    "malformed input",
  );
});

import { compareOffer } from "../supabase/functions/growth-cycle/sources.ts";
Deno.test("Commercial monitor checks the policy and rejects conflicting prices", async () => {
  const rules = "User-agent: *\nAllow: /\nDisallow: /account\nDisallow: /booking\nDisallow: /api\n";
  const offer = (n: number) => "Cayo Levantado y cascada El Limón US$" + n + " por adulto ";
  const stub = (n: number) => async (url: string) =>
    new Response(url.endsWith("robots.txt") ? rules : offer(n) + offer(99));
  assert((await compareOffer(stub(99), sample.slot)).usd === 99, "amount");
  assert(await compareOffer(stub(104), sample.slot).catch(() => null) === null, "conflict");
  let calls = 0;
  await compareOffer(async () => {
    calls++;
    return new Response("User-agent: *\nDisallow: /");
  }, sample.slot).catch(() => null);
  assert(calls === 1, "robots");
});
Deno.test("GSC closed dates, safe queries, countries and inspection with synthetic responses", async () => {
  const vars = ["GSC_PROPERTY", "GSC_CLIENT_ID", "GSC_CLIENT_SECRET", "GSC_REFRESH_TOKEN"];
  const prior = vars.map((k) => Deno.env.get(k));
  try {
    vars.forEach((k, i) => Deno.env.set(k, i ? "fixture" : "sc-domain:beditours.com"));
    const reply = async (url: any, init?: RequestInit) => {
      if (String(url).includes("oauth2.")) return Response.json({ access_token: "sample-value" });
      if (String(url).includes("searchconsole.")) {
        return Response.json({ inspectionResult: { indexStatusResult: { verdict: "PASS" } } });
      }
      if (String(url).includes("www.googleapis.")) {
        const request = JSON.parse(String(init?.body));
        const dims = request.dimensions;
        if(request.dimensionFilterGroups)assert(request.dimensionFilterGroups[0].filters[0].expression===excursionRegex&&request.rowLimit===250,"all catalogue filter");
        return Response.json({
          rows: dims[0] === "country"
            ? [{ keys: ["dom"], impressions: 28, clicks: 4 }]
            : dims.length
            ? [{ keys: ["persona@example.invalid", "https://beditours.com/"] }, {keys:["Saona island tour","https://beditours.com/en/isla-saona"], impressions:12,clicks:1}]
            : [{ impressions: 30, clicks: 4 }],
        });
      }
      return local(url, init);
    };
    const a = await cycle(sample, reply);
    const localeCoverage=new Set<string>();
    const firsts=new Set<string>();
    for(let i=0;i<Math.ceil(excursionPages.length*5/2);i++){
      const date=new Date(Date.parse(sample.date)+i*86400000).toISOString().slice(0,10);
      const v=await cycle({...sample,date,slot:date+"T04:00:00Z"},reply);
      assert(v.gsc.inspectionComplete&&v.gsc.priorityIndex.length===2&&v.calls<=100,"daily inspection with reserve");
      for(const r of v.gsc.priorityIndex)localeCoverage.add(r.page);
      firsts.add(v.gsc.index[0].page);
    }
    assert(localeCoverage.size===excursionPages.length*5&&firsts.size===excursionPages.length,"full localized and rotated priority coverage");
    assert(
      a.gsc.index.length === excursionPages.length+7 && a.gsc.countries[0].country === "dom" && a.gsc.queries.length === 1 && a.gsc.queries[0].keys[1].includes("/en/"),
      "query filters",
    );
    assert(
      a.gsc.endDate === "2026-12-16" && a.gsc.priorityQueries.length===1 && excursionPages.includes(a.gsc.index[0].page)&&excursionPages.every(p=>a.gsc.index.some((r:any)=>r.page===p)) && a.calls <= 100 && !JSON.stringify(a).includes("sample-value"),
      "gsc limits",
    );
  } finally {
    vars.forEach((k, i) => {
      const v = prior[i];
      if (v == null) Deno.env.delete(k);
      else Deno.env.set(k, v);
    });
  }
});

Deno.test("Prepublication checks require two intact tour sources and a distinct draft", async () => {
  const one = await cycle(sample, local);
  assert(one.feature?.status === "private" && one.feature.facts === 10, "private");
  const missing = async (url: any, init?: RequestInit) => {
    const raw = await local(url, init);
    if (!String(url).endsWith("/buggy")) return raw;
    return new Response(
      (await raw.text()).replaceAll("Cenote Taíno", "Origen").replaceAll("cenote Taíno", "origen"),
    );
  };
  const two = await cycle({ ...sample, previous: one }, missing);
  assert(two.feature === null, "withdraw");
});

Deno.test("4.0: private plans, rotation, source withdrawal, storage, search evidence",async()=>{
 let previous:any;
 const seen=new Set();
 for(let i=0;i<10;i++){
  const date="2026-12-"+(20+i);
  const a:any=await cycle({...sample,date,slot:date+"T10:00:00Z",previous},local);
  assert(a.engineVersion==="4.0"&&a.calls<=100&&a.studio.queue.length<=9,"queue");
  if(i<9){
   assert(!seen.has(a.studio.draft.page)&&a.studio.draft.alternatives.length===6,"rotation");
   seen.add(a.studio.draft.page);
   const again=await cycle({...sample,date,slot:date+"T11:00:00Z",previous:a},local);
   assert(again.studio.draft?.page===a.studio.draft.page,"same day");
  }else assert(a.studio.draft===null,"no repeats");
  previous=a;
 }
 const paused=await cycle({...sample,storageBytes:360000000},local);
 assert(!paused.studio.draft&&!paused.studio.archive.length,"pressure");
 const evidence={kind:"question",observed:sample.date,topic:"¿Qué incluye Saona VIP?",url:"https://example.org/saona"};
 const a=await cycle({...sample,inputs:[evidence,{...evidence,observed:"2025-01-01"}]},local);
 assert(a.studio.leads.length===1&&a.studio.draft?.page==="/saona-vip-4-playas","observed priority");
 const missing=async(url:any,init?:RequestInit)=>String(url).endsWith("/saona-vip-4-playas")?new Response(null,{status:404}):local(url,init);
 const b=await cycle({...sample,previous:a},missing);
 assert(!b.studio.draft&&!b.studio.queue.some(x=>x.page==="/saona-vip-4-playas"),"withdraw");
});

Deno.test("Authorized guide: discover all six versions, flag a missing alternate, preserve budget",async()=>{
 const slug="/guia-prueba-autorizada",site="https://beditours.com";
 const fixture=(missing:boolean)=>async(url:any,init?:RequestInit)=>{
  const p=new URL(url).pathname;
  if(p==="/guias")return new Response((await (await local(url,init)).text()).replace("</main>",'<a href="'+slug+'">Tema de prueba</a></main>'));
  if(p==="/sitemap.xml"){
   const additions=["","/en","/fr","/it","/pt","/de"].filter(x=>!missing||x!=="/pt").map(x=>"<url><loc>"+site+x+slug+"</loc></url>").join("");
   return new Response((await (await local(url,init)).text()).replace("</urlset>",additions+"</urlset>"));
  }
  if(p.endsWith(slug)){
   const lang=p.split("/").length===3?p.split("/")[1]:"es";
   const alt=["es","en","fr","pt","it","de","x-default"].map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+site+(['es','x-default'].includes(l)?'':'/'+l)+slug+'">').join("");
   return new Response('<html lang="'+lang+'"><title>Prueba editorial integrada</title><meta name="description" content="Descripción de prueba de una guía de viaje."><link rel="canonical" href="'+site+p+'">'+alt+'<script type="application/ld+json">'+JSON.stringify({"@context":"https://schema.org","@type":"Article",headline:"Guía de prueba",description:"Descripción",mainEntityOfPage:site+p})+'</script><main><h1>Guía de prueba</h1></main></html>');
  }
  return local(url,init);
 };
 const base=await cycle(sample,local),a=await cycle(sample,fixture(false)),b=await cycle(sample,fixture(true));
 assert(a.locs===base.locs+6&&a.guideInventory===base.guideInventory+1&&a.calls<=100&&a.state==="ok","six routes");
 assert(b.issues.includes("sitemap.xml · inventario"),"missing language");
});
