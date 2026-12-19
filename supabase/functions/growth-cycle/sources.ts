// Only fixed, read-only endpoints. No credentials, user identifiers or raw responses in reports.
type Data = Record<string, any>;
type Send = (url: string, init?: RequestInit) => Promise<Response>;
type Env = (k: string) => string;
const number = (v: unknown) => {
  if (
    (typeof v !== "number" && (typeof v !== "string" || !/^\d+$/.test(v))) ||
    !Number.isSafeInteger(Number(v)) || Number(v) < 0
  ) throw Error("data");
  return Number(v);
};
async function json(r: Response) {
  if (!r.ok) {
    await r.body?.cancel();
    throw Error("provider");
  }
  return r.json();
}
export const tourism = "https://es.godominicanrepublic.com/que-hacer/santuario-de-mamiferos-marinos";
async function smallText(r: Response, max: number) {
  if (!r.ok || !r.body || Number(r.headers.get("content-length")) > max) {
    await r.body?.cancel();
    throw Error("response");
  }
  const reader = r.body.getReader(), decoder = new TextDecoder();
  let s = "", n = 0;
  try {
    for (;;) {
      const a = await reader.read();
      if (a.done) break;
      n += a.value.byteLength;
      if (n > max) throw Error("size");
      s += decoder.decode(a.value, { stream: true });
    }
    return s + decoder.decode();
  } finally {
    await reader.cancel();
  }
}
export async function verifySeason(send: Send) {
  const headers = { "User-Agent": "Beditours-Health/2.1 (+https://beditours.com/)" };
  const robots = await smallText(
    await send("https://es.godominicanrepublic.com/robots.txt", { headers }),
    32768,
  );
  // Fail closed on a policy change. Do not visit unknown URLs or follow redirects.
  if (
    robots.split(/\r?\n/).map((s) => s.trim().toLowerCase()).filter((s) => s && !s.startsWith("sitemap:"))
      .join("|") !==
      "user-agent: *|allow: /|disallow: /admin|disallow: /api/"
  ) throw Error("policy");
  const html = await smallText(await send(tourism, { headers }), 2100000);
  const text = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]*>/g, " ").replace(
    /\s+/g,
    " ",
  );
  return /ballenas jorobadas/i.test(text) && /15 de enero al 30 de marzo/i.test(text) && /Samaná/i.test(text);
}
export async function providers(day: string, send: Send, env: Env): Promise<Data> {
  const out: Data = {};
  const iso = (n: number) => new Date(Date.parse(day) - n * 86400000).toISOString();
  async function collect(k: string, available: boolean, fn: () => Promise<Data>) {
    if (!available) {
      out[k] = { status: "missing" };
      return;
    }
    try {
      out[k] = { status: "ok", ...await fn() };
    } catch {
      out[k] = { status: "error" };
    }
  }
  const zone = env("CF_ZONE_ID");
  await collect("cf", /^[a-f0-9]{32}$/.test(zone) && !!env("CF_ANALYTICS_TOKEN"), async () => {
    const start = iso(1), end = iso(0);
    const query =
      'query Network($zone: String!, $from: Time!, $to: Time!) { viewer { zones(filter:{zoneTag:$zone}) { httpRequestsAdaptiveGroups(limit:1,filter:{datetime_geq:$from,datetime_lt:$to,requestSource:"eyeball"}) { count sum { edgeResponseBytes visits } } } } }';
    const report = await json(
      await send("https://api.cloudflare.com/client/v4/graphql", {
        method: "POST",
        headers: { Authorization: "Bearer " + env("CF_ANALYTICS_TOKEN"), "Content-Type": "application/json" },
        body: JSON.stringify({ query, variables: { zone, from: start, to: end } }),
      }),
    );
    if (report.errors?.length) throw Error();
    const r = report.data.viewer.zones[0].httpRequestsAdaptiveGroups[0];
    return {
      start,
      end,
      requests: number(r.count),
      bytes: number(r.sum.edgeResponseBytes),
      visits: number(r.sum.visits),
    };
  });
  const property = env("GA4_PROPERTY_ID");
  await collect(
    "ga4",
    /^\d{1,15}$/.test(property) &&
      ["GA4_CLIENT_ID", "GA4_CLIENT_SECRET", "GA4_REFRESH_TOKEN"].every((k) => env(k)),
    async () => {
      const t = await json(
        await send("https://oauth2.googleapis.com/token", {
          method: "POST",
          body: new URLSearchParams({
            client_id: env("GA4_CLIENT_ID"),
            client_secret: env("GA4_CLIENT_SECRET"),
            refresh_token: env("GA4_REFRESH_TOKEN"),
            grant_type: "refresh_token",
          }),
        }),
      );
      if (!t.access_token) throw Error();
      const startDate = iso(30).slice(0, 10), endDate = iso(3).slice(0, 10);
      const report = await json(
        await send("https://analyticsdata.googleapis.com/v1beta/properties/" + property + ":runReport", {
          method: "POST",
          headers: { Authorization: "Bearer " + t.access_token, "Content-Type": "application/json" },
          body: JSON.stringify({
            dateRanges: [{ startDate, endDate }],
            metrics: [{ name: "activeUsers" }, { name: "sessions" }],
            dimensionFilter: {
              filter: { fieldName: "hostName", stringFilter: { matchType: "EXACT", value: "beditours.com" } },
            },
          }),
        }),
      );
      const row = report.rows?.[0]?.metricValues;
      return row
        ? { startDate, endDate, users: number(row[0].value), sessions: number(row[1].value) }
        : { status: "empty" };
    },
  );
  await collect(
    "bing",
    ["BING_CLIENT_ID", "BING_CLIENT_SECRET", "BING_REFRESH_TOKEN"].every((k) => env(k)),
    async () => {
      const t = await json(
        await send("https://www.bing.com/webmasters/oauth/token", {
          method: "POST",
          body: new URLSearchParams({
            client_id: env("BING_CLIENT_ID"),
            client_secret: env("BING_CLIENT_SECRET"),
            refresh_token: env("BING_REFRESH_TOKEN"),
            grant_type: "refresh_token",
          }),
        }),
      );
      if (!t.access_token) throw Error();
      const report = await json(
        await send(
          "https://ssl.bing.com/webmaster/api.svc/json/GetRankAndTrafficStats?siteUrl=https%3A%2F%2Fbeditours.com%2F",
          { headers: { Authorization: "Bearer " + t.access_token } },
        ),
      );
      const rows = report.d.map((r: Data) => ({
        day: new Date(Number(String(r.Date).match(/Date\((\d+)/)?.[1])).toISOString().slice(0, 10),
        impressions: number(r.Impressions),
        clicks: number(r.Clicks),
      })).sort((a: Data, b: Data) => b.day.localeCompare(a.day));
      return rows.length ? rows[0] : { status: "empty" };
    },
  );
  return { ...out, checked: day };
}

// Review only an explicitly selected public page. Store numbers, provenance and dates only.
export async function compareOffer(send: Send, slot: string) {
  const url = "https://canoa.tours/samana";
  const headers = { "User-Agent": "Beditours-Health/2.1 (+https://beditours.com/)" };
  const rules = await smallText(await send("https://canoa.tours/robots.txt", { headers }), 32768);
  const policy = rules.toLowerCase().split("user-agent: *");
  if (
    policy.length !== 2 || policy[0].includes("beditours") ||
    policy[1].split(/\r?\n/).map((x) => x.trim()).filter((x) => x && !x.startsWith("sitemap:")).join("|") !==
      "allow: /|disallow: /account|disallow: /booking|disallow: /api"
  ) throw Error("policy");
  const html = await smallText(await send(url, { headers }), 400000);
  const text = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]*>/g, " ").replace(
    /\s+/g,
    " ",
  );
  const hits = Array.from(
    text.matchAll(/Cayo Levantado y cascada El Limón US\$(\d{1,4}) por adulto/gi),
    (m) => Number(m[1]),
  );
  if (hits.length < 2 || !hits.every((x) => x > 0 && x === hits[0])) throw Error("verify");
  return {
    url,
    checked: slot,
    status: "ok",
    usd: hits[0],
    separate: /recogida se paga aparte/i.test(text) ? true : null,
  };
}
