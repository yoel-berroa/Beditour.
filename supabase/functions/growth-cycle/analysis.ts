import { tourism, verifySeason } from "./sources.ts";
type Data = Record<string, any>;
type Send = (url: string, init?: RequestInit) => Promise<Response>;
const day = 86400000;
const clean = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
export function demand(rows: Data[]) {
  return rows.filter((x) => x.previous_n >= 30 && x.current_n >= 30).map((x) => {
    const change = Math.round((x.current_n / x.previous_n - 1) * 100);
    const forms = Math.round(1000 * (x.current_forms / x.current_n - x.previous_forms / x.previous_n)) / 10;
    return {
      page: x.page,
      change,
      forms,
      was: x.previous_n,
      now: x.current_n,
      advice: x.previous_n >= 100 && x.current_n >= 100 && forms <= -3
        ? "Revisar embudo"
        : change >= 25
        ? "Revisar demanda"
        : change <= -25
        ? "Comprobar caída"
        : "Mantener seguimiento",
    };
  });
}
export function intelligence(inputs: Data[], today: string) {
  const age = (x: Data) => (Date.parse(today) - Date.parse(x.observed)) / day;
  const entries = inputs.filter((x) => age(x) >= 0 && age(x) <= 30);
  const count = (k: string) =>
    new Set(entries.filter((x) => x.kind === k).map((x) => new URL(x.url).hostname)).size;
  const offers = entries.filter((x) => x.kind === "offer").slice(0, 10).map((x) => ({
    host: new URL(x.url).hostname,
    topic: x.topic,
    observed: x.observed,
    usd: age(x) <= 7
      ? Number(x.note.match(/^USD ([0-9]{1,5}(?:\.[0-9]{1,2})?) por adulto\b/)?.[1]) || null
      : null,
    pickup: /recogida aparte/i.test(x.note)
      ? "Separada"
      : /recogida incluida/i.test(x.note)
      ? "Incluida"
      : "Por verificar",
  }));
  return {
    organic: count("organic"),
    sponsored: count("sponsored"),
    unknown: count("unclassified"),
    offers,
    old: inputs.filter((x) => age(x) > 30).length,
  };
}
export async function editorial(c: Data, site: Map<string, string>, issues: string[], send: Send) {
  const page = "/guia-samana-o-santo-domingo", topic = "¿Cuándo es la temporada de ballenas en Samaná?";
  const prior = c.previous?.editorial, now = Date.parse(c.slot);
  const next = c.lastEdit ? new Date(Date.parse(c.lastEdit) + 7 * day).toISOString() : null;
  const base = { topic, page, source: tourism, next };
  const fits = (x: Data) =>
    x.url === tourism && (Date.parse(c.date) - Date.parse(x.observed)) / day <= 30 && x.observed <= c.date;
  if (
    !c.inputs?.some((x: Data) => x.kind === "official" && fits(x)) ||
    !c.inputs.some((x: Data) => x.kind === "question" && fits(x) && clean(x.topic) === clean(topic))
  ) {
    return { ...base, quality: "missing", reason: "Falta una fuente y una pregunta vigentes" };
  }
  const current = clean(site.get(page) || ""), tour = clean(site.get("/samana") || "");
  if (
    !current.includes("ballenas") || !/avistamiento.{0,20}sujeto a la(?:s condiciones| temporada)/.test(tour) || issues.length
  ) {
    return { ...base, quality: "hold", reason: "Revisar catálogo y auditoría antes de editar" };
  }
  if (
    [...site.values()].some((s) => /15 de enero.{0,30}30 de marzo/.test(clean(s))) ||
    current.includes(clean(topic))
  ) {
    return { ...base, quality: "covered", reason: "Cobertura existente. Evitar repetición" };
  }
  const due = !prior?.checked || now - Date.parse(prior.checked) >= (prior.verified ? 3 * day : day);
  let verified = prior?.verified === true;
  if (due) {
    if (c.storageBytes >= 350000000) return { ...base, quality: "hold", reason: "Ahorro de recursos" };
    try {
      verified = await verifySeason(send);
    } catch {
      verified = false;
    }
  }
  const fact = { ...base, checked: due ? c.slot : prior.checked, verified };
  if (!verified) {
    return { ...fact, quality: "hold", reason: "La referencia oficial requiere una nueva comprobación" };
  }
  const draft =
    "Si el motivo de tu viaje es ver ballenas, toma como referencia del 15 de enero al 30 de marzo, el periodo que indica Turismo para la bahía de Samaná. Antes de elegir el día, confirma que la salida desde Punta Cana incluya la observación. El mar y el comportamiento de las ballenas influyen en la experiencia. Fuera de esas fechas, compara la visita a Cayo Levantado y El Limón con el recorrido histórico por Santo Domingo.";
  if (next && Date.parse(next) > now) {
    return { ...fact, quality: "cooldown", draft, reason: "En espera del intervalo semanal" };
  }
  return {
    ...fact,
    quality: "review",
    draft,
    reason: "Verificar de nuevo la referencia y sustituir la respuesta existente sin duplicar la pregunta",
  };
}
export function decideAB(a: Data, b: Data) {
  if (![a, b].every((x) => x?.sample >= 400 && x.clicks >= 10 && x.sample - x.clicks >= 10)) {
    return { decision: "Sin conclusión por tamaño muestral", z: null };
  }
  const p = (a.clicks + b.clicks) / (a.sample + b.sample);
  const z = (a.clicks / a.sample - b.clicks / b.sample) /
    Math.sqrt(p * (1 - p) * (1 / a.sample + 1 / b.sample));
  return {
    z,
    decision: Math.abs(z) > 2.576
      ? "Revisar variante " + (z > 0 ? "A" : "B") + " con mayor tasa de clics"
      : "Diferencia no concluyente",
  };
}

// Private drafts for a new URL require a separate review. Choose from verified sections,
// never rewrite a booking rule or interpolate text from a third-party page.
export function featureDraft(pages: Map<string, string>, issues: string[], metrics: Data) {
  const title = "¿Buggy o Isla Catalina desde Punta Cana? Dos formas de pasar el día en el agua";
  const a = "/buggy", b = "/isla-catalina", sources = [a, b];
  if (issues.length || !sources.every((p) => pages.has(p))) return null;
  const texts = sources.map((path) =>
    clean(
      (pages.get(path) || "").replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ").replace(
        /<[^>]+>/g,
        " ",
      ),
    )
  );
  const checks = [["playa macao", "cenote taino", "rancho", "por vehiculo", "punta cana"], [
    "la romana",
    "snorkeling",
    "embarcacion",
    "por adulto",
    "punta cana",
  ]];
  if (!checks.every((facts, i) => facts.every((f) => texts[i].includes(f)))) return null;
  const sections = [
    {
      head: "Si quieres estar en movimiento",
      link: a,
      body:
        "En la ruta de buggy, el agua llega después del camino de tierra. Puedes darte un chapuzón en Playa Macao y volver a mojarte en el cenote Taíno. El recorrido termina de nuevo en el rancho. Si te atrae más el trayecto que pasar varias horas junto al mar, empieza por revisar esta opción.",
    },
    {
      head: "Si prefieres explorar bajo el agua",
      link: b,
      body:
        "Para ir a Catalina, distingue la recogida en Punta Cana del embarque en La Romana. El traslado por carretera te lleva hasta el puerto. Una vez en el mar, el snorkeling y el tiempo en la playa ocupan el centro de la experiencia. Pregunta cómo puede cambiar el recorrido si varían las condiciones del mar.",
    },
  ];
  const interest = (link: string) => Number(metrics.pages?.find((p: Data) => p.page === link)?.visits || 0);
  if (interest(b) >= 100 && interest(b) > interest(a) * 1.25) sections.reverse();
  const intro =
    "Piensa en la foto que te gustaría llevarte de las vacaciones. ¿Te imaginas al volante, con barro en la ropa y camino de la playa, o mirando el fondo del mar con una máscara? Aunque las dos salidas permiten bañarse, el viaje hasta el agua es bien distinto.";
  const closing =
    "Antes de decidir, calcula el total para las mismas personas. En Buggy elige los vehículos que necesita tu grupo y comprueba el turno. En Catalina selecciona la zona de recogida y las edades de quienes viajan. Compara los dos totales y revisa las paradas de cada ficha para elegir la que mejor encaje con tu día.";
  const parts = [intro, ...sections.map((x) => x.body), closing];
  const words = (s: string) => new Set(clean(s).split(" ").filter((x) => x.length >= 5));
  const own = words(parts.join(" "));
  for (const [path, h] of pages) {
    if (path.startsWith("/guia-")) {
      const other = clean(h.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " "));
      if (
        other.includes(clean(title)) || parts.some((p) => other.includes(clean(p).slice(0, 90)))
      ) return null;
      const set = words(other),
        overlap = [...own].filter((w) => set.has(w)).length / Math.max(1, new Set([...own, ...set]).size);
      if (overlap >= 0.45) return null;
    }
  }
  if (
    !['id="turno"', 'id="precios"'].every((id) => pages.get(a)?.includes(id)) ||
    !['id="origin"', 'id="precios"', 'id="adult"'].every((id) => pages.get(b)?.includes(id))
  ) return null;
  return { title, intro, sections, closing, sources, status: "private", facts: checks.flat().length };
}
