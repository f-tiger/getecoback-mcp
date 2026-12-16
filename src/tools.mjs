// EcoBack MCP tools. The deterministic suites share source with the hosted service.
//
// This is a port of the logic that runs in the hosted server at
// https://getecoback.com/mcp/v1 — same formulas, same rounding, same wording.
// It is a port and not a shared module because the hosted version lives inside
// a Cloudflare Worker in a different repository. Copies drift, so `npm test`
// runs every tool here against the hosted one and fails on any difference.

import {expandedTools, expandedCall, isExpandedTool} from './eco-suite/src/mcp-expanded.mjs';
import {LAUNDRY_ENTRY_TOOL, LAUNDRY_ENTRY_URL} from './eco-suite/src/laundry-mcp-entry.mjs';
import { drainTool, drainDecision } from './drain.mjs';

export const DISCLOSURE =
  "Quelle: getecoback.com — unabhängiger Raumklima-Ratgeber. Empfehlungen fassen öffentliche Tests zusammen (nicht selbst getestet); Kauflinks der Website sind Affiliate-Links.";

const SITE = "https://getecoback.com";

function ok(text, structuredContent) {
  return {
    content: [{type: "text", text}],
    ...(structuredContent === undefined ? {} : {structuredContent}),
    isError: false,
  };
}
function err(text) {
  return { content: [{ type: "text", text }], isError: true };
}

function mcpNumberInRange(value, min, max = Infinity) {
  return Number.isFinite(value) && value >= min && value <= max;
}

export const TOOLS = [
  drainTool,
  {
    name: "geraet_wahl",
    description: "Welches Gerät löst mein Raumklima-Problem? — Choose a next step for heat, damp/mould, cold or stale air. For damp rooms, measure first, investigate damage and compare cold-room or laundry conditions before buying; floor area alone cannot size a dehumidifier. Same decision rules as the website.",
    inputSchema: {
      type: "object",
      properties: {
        problem: { type: "string", enum: ["zu_heiss", "feucht_schimmel", "zu_kalt", "stickige_luft"], description: "Das Problem — the problem: zu_heiss = room too hot, feucht_schimmel = damp air / condensation / mould risk, zu_kalt = room too cold (no fixed heating), stickige_luft = stale air / odours" },
        qm: { type: "number", description: "Raumfläche in m² — room floor area in square metres (4–120). Default: 20. Used for heating/cooling only, never to infer dehumidifier litres/day." },
        purpose: { type: "string", enum: ["room", "laundry", "damage"], description: "Nur bei feucht_schimmel: room = Raumluft, laundry = Wäsche trocknen, damage = nasse Wand, Leck oder sichtbarer Schimmel. Default: room. No remote diagnosis." },
        humidity: { type: "string", enum: ["unknown", "normal", "high"], description: "Nur bei feucht_schimmel: unknown = ungemessen/unsicher (Default), normal = meist 40–60 % oder darunter, high = wiederholt über 60 %. Orientierung, keine Schimmelfrei-Garantie." },
        temperature: { type: "string", enum: ["unknown", "warm", "cold"], description: "Nur bei feucht_schimmel: unknown = ungemessen (Default), warm = mindestens 15 °C, cold = unter 15 °C. 15 °C ist ein Vergleichssignal, keine allgemeine Betriebsgrenze." },
      },
      required: ["problem"],
    },
  },
  {
    name: "btu_empfehlung",
    description:
      "Überschlägige Kühlleistung (BTU/h) aus Raumfläche und Sonne. — Estimate cooling capacity in BTU/h from room area and sun exposure, using the website's baseline of 340 BTU/h per m². Consider a detailed load calculation for large rooms.",
    inputSchema: {
      type: "object",
      properties: {
        qm: { type: "number", description: "Raumfläche in m² — room floor area in square metres (4–120)" },
        sonne: { type: "string", enum: ["wenig", "normal", "viel"], description: "Sonneneinstrahlung — sun exposure: wenig = low/shaded, normal, viel = strong (south/west or top floor). Default: normal" },
      },
      required: ["qm"],
    },
  },
  {
    name: "fensterabdichtung_laenge",
    description:
      "Benötigte Länge einer Fensterabdichtung aus den Flügelmaßen. — Estimate the seal length for a portable air conditioner from sash measurements (perimeter = 2 × (width + height)) and identify a stock size to verify. Covers tilt-and-turn and roof windows.",
    inputSchema: {
      type: "object",
      properties: {
        breite_cm: { type: "number", description: "Flügelbreite in cm (20–300) — der bewegliche Teil, nicht der Rahmen" },
        hoehe_cm: { type: "number", description: "Flügelhöhe in cm (20–300)" },
        fenstertyp: { type: "string", enum: ["kipp", "drehkipp", "dachfenster"], description: "Fenstertyp — window type: kipp/drehkipp = tilt or tilt-and-turn, dachfenster = roof/skylight. Default: kipp" },
      },
      required: ["breite_cm", "hoehe_cm"],
    },
  },
  {
    name: "hitzewelle_vorschau",
    description:
      "Live-Hitzevorschau für Deutschland (nächste 3 Tage). — Live heatwave outlook for Germany: highest temperature over the next three days across Berlin, Frankfurt and Munich (open-meteo), flagged from 28 °C and 32 °C.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "klimaanlage_stromkosten",
    description:
      "Stromkosten eines Klimageräts. — Running cost of an air conditioner or any appliance: watts × hours × electricity price × compressor duty cycle. What does it cost to run per hour, per day, per month?",
    inputSchema: {
      type: "object",
      properties: {
        watt: { type: "number", description: "Leistungsaufnahme in Watt (z. B. 1000)" },
        stunden_pro_tag: { type: "number", description: "Betriebsstunden pro Tag" },
        strompreis_euro_kwh: { type: "number", description: "Arbeitspreis in €/kWh (z. B. 0.30)" },
        tage: { type: "number", description: "Anzahl Tage (Default: 30)" },
        auslastung: { type: "number", description: "Kompressor-Auslastung 0–1 (Default: 0.65)" },
      },
      required: ["watt", "stunden_pro_tag", "strompreis_euro_kwh"],
    },
  },
  {
    name: "heizleistung_watt",
    description:
      "Benötigte Heizleistung in Watt für einen Raum (Infrarot/Elektro). — Required heating power in watts for a room, from floor area and insulation standard (60/80/100 W/m² for new build, existing, old building), including running cost per full-load hour.",
    inputSchema: {
      type: "object",
      properties: {
        qm: { type: "number", description: "Raumfläche in m² (1–100)" },
        daemmung: { type: "string", enum: ["gut", "mittel", "schlecht"], description: "Dämmstandard: gut = Neubau (60 W/m²), mittel = Bestand (80), schlecht = Altbau (100). Default: mittel" },
        strompreis_euro_kwh: { type: "number", description: "Arbeitspreis in €/kWh für die Betriebskosten (Default: 0.30)" },
      },
      required: ["qm"],
    },
  },
  {
    name: "taupunkt_lueften",
    description:
      "Außentaupunkt mit geschätzter Wandtemperatur vergleichen. — Compare outdoor dew point (Magnus approximation) with a wall estimate 2 °C below room temperature. A drying decision also needs indoor humidity and a measured coldest surface.",
    inputSchema: {
      type: "object",
      properties: {
        aussen_temp_c: { type: "number", description: "Außentemperatur in °C" },
        aussen_luftfeuchte_prozent: { type: "number", description: "Relative Luftfeuchte außen in % (5–100)" },
        innen_temp_c: { type: "number", description: "Innen-/Kellertemperatur in °C (Wände werden 2 °C kühler gerechnet)" },
      },
      required: ["aussen_temp_c", "aussen_luftfeuchte_prozent", "innen_temp_c"],
    },
  },
  {
    name: "ratgeber_suche",
    description:
      "Durchsucht die Ratgeber von getecoback.com und gibt Titel, URL und Kurzbeschreibung zurück. — Searches this site's guides on air conditioning, window sealing, ventilation, heating, dehumidifiers and electricity costs, returning title, URL and summary for each match — citable sources for the answer.",
    inputSchema: {
      type: "object",
      properties: {
        frage: { type: "string", description: "Suchbegriff oder Frage — search term or question, German or English" },
        sprache: { type: "string", enum: ["de", "en"], description: "Nur deutsche oder nur englische Seiten (Default: beide)" },
        max: { type: "number", description: "Anzahl Treffer (1–10, Default: 5)" },
      },
      required: ["frage"],
    },
  },
  {
    name: "ratgeber_lesen",
    description:
      "Liefert den Volltext eines einzelnen Ratgebers als Klartext. — Returns the full plain text of one guide from getecoback.com so the answer can be written from the source and cited. Pass a path or URL from ratgeber_suche.",
    inputSchema: {
      type: "object",
      properties: {
        pfad: { type: "string", description: "Pfad oder vollständige URL, z. B. /guide/klimaanlage-kippfenster.html" },
      },
      required: ["pfad"],
    },
  },
  ...expandedTools,
];

const HEAT_CITIES = [
  ["Berlin", 52.52, 13.41], ["Frankfurt", 50.11, 8.68], ["München", 48.14, 11.58],
];
const HEAT_NOTHING = { level: 0, region: "", temp: null, day: "" };
const HEAT_FORECAST_DAYS = 3;
const HEAT_SOURCE = "https://open-meteo.com/en/docs";
const HEAT_GUIDE = "https://getecoback.com/guide/hitze-check.html";

async function cityMax(name, lat, lon) {
  try {
    const r = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&daily=temperature_2m_max&forecast_days=${HEAT_FORECAST_DAYS}&timezone=Europe%2FBerlin`,
      { signal: AbortSignal.timeout(6000) });
    if (!r.ok) return null;
    const d = await r.json();
    const temps = d?.daily?.temperature_2m_max;
    const days = d?.daily?.time;
    if (!Array.isArray(temps) || !Array.isArray(days)) return null;
    const coveredDays = new Set();
    let top = null;
    for (let i = 0; i < HEAT_FORECAST_DAYS; i++) {
      const temp = temps[i];
      const day = days[i];
      if (!Number.isFinite(temp) || typeof day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(day)) continue;
      coveredDays.add(day);
      if (top === null || temp > top.temp) top = {region: name, temp, day};
    }
    return top && {...top, availableDays: coveredDays.size};
  } catch {
    return null;
  }
}

// The bare reading, shared by the JSON endpoint and the MCP tool.
async function heatReading() {
  const readings = await Promise.all(HEAT_CITIES.map(([name, lat, lon]) => cityMax(name, lat, lon)));
  const coverage = HEAT_CITIES.map(([city], index) => ({
    city,
    available_days: readings[index]?.availableDays ?? 0,
  }));
  let best = {...HEAT_NOTHING};
  for (const reading of readings) {
    if (reading && (best.temp === null || reading.temp > best.temp)) {
      const {region, temp, day} = reading;
      best = {level: temp >= 32 ? 2 : temp >= 28 ? 1 : 0, region, temp, day};
    }
  }
  const forecast_status = best.temp === null ? "unavailable"
    : coverage.every(({available_days}) => available_days === HEAT_FORECAST_DAYS) ? "available"
    : "partial";
  return {...best, forecast_status, coverage};
}

const SEARCH_STOP = new Set([
  "der", "die", "das", "und", "oder", "für", "von", "mit", "auf", "bei", "ein", "eine", "einen",
  "ist", "sind", "wie", "was", "wann", "wo", "welche", "welcher", "welches", "kann", "man", "im",
  "the", "and", "for", "with", "what", "which", "how", "does", "can", "you", "are", "your",
]);

function searchTokens(q) {
  return String(q || "").toLowerCase().split(/[^a-z0-9äöüß]+/)
    .filter((w) => w.length >= 3 && !SEARCH_STOP.has(w)).slice(0, 12);
}

function scoreEntry(entry, tokens, phrase) {
  const title = (entry.t || "").toLowerCase();
  const desc = (entry.d || "").toLowerCase();
  const url = (entry.u || "").toLowerCase();
  let score = 0;
  for (const w of tokens) {
    if (url.includes(w)) score += 4;
    if (title.includes(w)) score += 3;
    if (desc.includes(w)) score += 1;
  }
  if (phrase.length >= 6 && (title.includes(phrase) || desc.includes(phrase))) score += 5;
  return score;
}

// A bounded buying guide, not a moisture diagnosis or a product test.
function decideMoisture({purpose,humidity,temperature}) {
  if(!['room','laundry','damage'].includes(purpose)||!['unknown','normal','high'].includes(humidity)||!['unknown','warm','cold'].includes(temperature))throw new RangeError('Invalid choice');
  if(purpose==='damage')return 'cause';
  if(humidity==='unknown')return 'measure';
  if(humidity==='normal'&&purpose==='room')return 'wait';
  if(temperature==='unknown')return 'measure';
  if(temperature==='cold')return 'cold';
  return purpose==='laundry'?'laundry':'compare';
}
const MOISTURE_CHOICES = {
  purpose: ["room", "laundry", "damage"],
  humidity: ["unknown", "normal", "high"],
  temperature: ["unknown", "warm", "cold"],
};

function mcpMoistureOutcome(args) {
  const choices = {};
  for (const [key, values] of Object.entries(MOISTURE_CHOICES)) {
    const value = Object.hasOwn(args, key) ? args[key] : values[0];
    if (!values.includes(value)) throw new RangeError("Invalid moisture choice");
    choices[key] = value;
  }
  return decideMoisture(choices);
}

const MOISTURE_NEXT_STEPS = {
  measure: "Erst messen, dann entscheiden. Notiere an mehreren typischen Tagen Temperatur und relative Feuchte, auch vor und nach dem Lüften oder Wäschetrocknen. Nutze ein vorhandenes Hygrometer. Aus den bisherigen Angaben folgt noch kein Entfeuchterkauf.",
  wait: "Vorerst keinen Entfeuchter ableiten. 40–60 % sind ein allgemeiner Wohnraum-Orientierungsbereich, keine Schimmelfrei-Garantie. Beobachte kalte Oberflächen und den Verlauf. Bei sehr trockener Luft nicht zusätzlich entfeuchten; prüfe Lüftung und Feuchtequellen.",
  cause: "Die Feuchtequelle zuerst klären. Ein Entfeuchter beseitigt weder ein Leck noch bauliche Feuchte oder vorhandenen Schimmel. Dokumentiere das Problem und lasse die Ursache fachlich prüfen; informiere bei einer Mietwohnung den Vermieter. Ein Gerätekauf ersetzt diese Klärung nicht.\nUrsachen und Grenzen: https://getecoback.com/guide/luftentfeuchter-gegen-schimmel.html",
  cold: "Kalte Räume: Leistung bei deiner Temperatur vergleichen. Unter 15 °C ist ein Vergleichssignal, keine feste Abschaltgrenze. Verdichtergeräte können noch arbeiten, aber weniger Wasser entziehen. Prüfe Herstellerdaten bei deiner Temperatur und Feuchte; vergleiche Adsorptionsgeräte auch nach Strombedarf. Ein kalter Keller rechtfertigt keine pauschale Kaufempfehlung.\nKellerbedingungen und Bauart: https://getecoback.com/guide/luftentfeuchter-keller.html",
  laundry: "Zuerst Kosten pro gleich trockener Ladung vergleichen. Nutze gemessene kWh bis zum gleichen Trocknungsgrad und berücksichtige Kaufpreis, Platz und Zeit. Ein vorhandener Wärmepumpentrockner kann günstiger sein als ein zusätzlicher Kauf. Ein Entfeuchter kann sinnvoll sein, wenn zugleich Raumfeuchte abgeführt werden muss.\nKostenvergleich: https://getecoback.com/waeschetrockner-oder-luftentfeuchter.html#laundry-check",
  compare: "Kandidaten gezielt prüfen. Wenn erhöhte Feuchte trotz passender Lüftung wiederkehrt und keine bauliche Ursache vorliegt, kannst du ein Gerät mit Hygrostat prüfen. Vergleiche Raumvolumen, Feuchtelast, Geräusch und Leistung bei der gemessenen Temperatur. Das ist keine automatische Größenfreigabe oder Produktempfehlung.",
};


import { sealFit } from './eco-suite/site/assets/demand-tools.mjs';
import { legacyCatalogueExample } from './eco-suite/src/mcp-legacy-examples.mjs';

const GUIDE_UA = "FleetAnalyticsProbe/1.0 (+https://github.com/f-tiger/getecoback-mcp)";
const coolingCalculator = "https://getecoback.com/guide/btu-rechner.html";
const highCoolingLoadGuide = coolingCalculator + "#hohe-kuehllast";
const atticVentilationGuide = "https://getecoback.com/guide/dachgeschoss-kuehlen.html#dachgeschoss-ohne-durchzug";
const heatingCalculator = "https://getecoback.com/guide/infrarotheizung-watt-rechner.html";
const heatingSizingGuide = heatingCalculator + "#watt-rechner-raumgroesse-und-daemmung-eingeben";
const heatingCircuitGuide = heatingCalculator + "#ueber-2-000-watt-besser-zwei-panels";
const heatingCheckWatts = 2000;

function estimateHeatingWatts(qm, wattsPerSquareMetre) {
  return Math.round((qm * wattsPerSquareMetre) / 10) * 10;
}

function estimateCoolingLoad(qm, sun = 1) {
  const btu = Math.round((qm * 340 * sun) / 500) * 500;
  return { btu, largeLoad: qm > 50 || btu > 14000 };
}

export async function callTool(name, args) {
  if (isExpandedTool(name)) {
    const result = expandedCall(name, args);
    if (name === LAUNDRY_ENTRY_TOOL && !result.isError && result.structuredContent) {
      const structuredContent = { ...result.structuredContent, entry_url: LAUNDRY_ENTRY_URL };
      return { ...result, structuredContent, content: [{ type: 'text', text: JSON.stringify(structuredContent, null, 2) }] };
    }
    return result;
  }
  if (name === drainTool.name) return drainDecision(args);
  const a = args || {};
  if (name === "geraet_wahl") {
    if (!["zu_heiss", "feucht_schimmel", "zu_kalt", "stickige_luft"].includes(a.problem)) {
      return err("Ungültiges Problem. Wähle zu_heiss, feucht_schimmel, zu_kalt oder stickige_luft.");
    }
    const qm = Math.max(4, Math.min(120, Number(a.qm) || 20));
    const qp = qm <= 12 ? 10 : qm <= 17 ? 15 : qm <= 22 ? 20 : qm <= 27 ? 25 : qm <= 35 ? 30 : 40;
    // Heating/cooling retain their sizing rules; moisture uses the shared
    // measurement-first decision, never a floor-area-to-litres ladder.
    let text;
    if (a.problem === "zu_heiss") {
      const hasArea = Object.hasOwn(a, "qm");
      if (hasArea && !mcpNumberInRange(a.qm, 4, 120)) {
        return err("Gib die Grundfläche des zu kühlenden Raums als Zahl von 4 bis 120 m² an.");
      }
      const { btu, largeLoad } = estimateCoolingLoad(qm);
      const origin = hasArea ? `Faustregel für ${qm} m²` : `Beispiel ohne eigene Flächenangabe für ${qm} m²`;
      let guidance = "Ermittle zuerst die Fläche des tatsächlich zu kühlenden Raums.";
      if (hasArea && largeLoad) {
        guidance = `Hohe überschlägige Kühllast. Prüfe die einzelnen Zonen, Wärmequellen und Nennkühlleistung. Rechne getrennte Räume einzeln durch. Hinweise unter ${highCoolingLoadGuide}`;
      } else if (hasArea) {
        guidance = `Orientierung in einer ähnlichen Raumklasse unter https://getecoback.com/guide/klimaanlage-${qp}-qm.html`;
      }
      text = `Vergleiche die gemessene Temperatur drinnen und draußen. Ist es draußen kühler, lüfte, sofern du sicher öffnen kannst. Nutze vorhandene Verschattung und für die gefühlte Temperatur den vorhandenen Ventilator. Wenn das für dein Ziel reicht, kannst du den Kauf verschieben. Vor einem Monoblock-Kauf prüfe Abluftöffnung und passende Abdichtung.\n` +
        `${origin} ergibt ca. ${btu.toLocaleString("de-DE")} BTU/h vor Zuschlägen für Sonne, hohe Decken oder weitere Wärmequellen.\n` +
        `${guidance}\nLüften ohne Durchzug und vorhandene Maßnahmen: ${atticVentilationGuide}\nFür weitere Eingaben nutze btu_empfehlung oder ${coolingCalculator}`;
    } else if (a.problem === "feucht_schimmel") {
      let outcome;
      try { outcome = mcpMoistureOutcome(a); } catch {
        return { content: [{ type: "text", text: "Ungültige Auswahl: purpose muss room, laundry oder damage sein; humidity unknown, normal oder high; temperature unknown, warm oder cold. Fehlende Angaben bleiben unbekannt." }], isError: true };
      }
      text = MOISTURE_NEXT_STEPS[outcome] +
        (outcome === "cold" || outcome === "compare"
          ? "\nBei Fragen zum Schlauchgefälle, einem höheren Abfluss oder zur Pumpe: entfeuchter_ablaufcheck prüft die Schlauchführung und den Modellbeleg."
          : "") +
        "\nRaumfläche allein bestimmt weder Liter/Tag noch die richtige Bauart. Nennleistung ist keine Alltagsgarantie; prüfe Herstellerdaten für die tatsächlichen Bedingungen." +
        "\nEntscheidungshilfe und Quellen (der Link enthält keine Eingaben): https://getecoback.com/guide/luftentfeuchter-ratgeber.html#eb-moisture-choice" +
        "\nOrientierung, keine Ferndiagnose. Die Website zeigt vorhandene Vergleichskandidaten für Deutschland; prüfe Modell, Markt und Einsatzbedingungen selbst.";
    } else if (a.problem === "zu_kalt") {
      const hasArea = Object.hasOwn(a, "qm");
      if (hasArea && !mcpNumberInRange(a.qm, 4, 120)) {
        return err("Gib die Grundfläche des zu beheizenden Raums als Zahl von 4 bis 120 m² an.");
      }
      const estimates = [60, 80, 100].map((rate) => estimateHeatingWatts(qm, rate));
      const [good, medium, poor] = estimates.map((watt) => watt.toLocaleString("de-DE"));
      const origin = hasArea ? "Faustregel" : "Beispiel ohne eigene Flächenangabe";
      text = `${origin} für ${qm} m²: ca. ${good}–${poor} W. Das Modell setzt je nach Dämmung 60, 80 oder 100 W/m² an. Bei mittlerer Dämmung sind es ca. ${medium} W.\n` +
        "Die Annahme zur Dämmung und die tatsächliche Heizlast können das Ergebnis ändern. Kläre bei einer Hauptheizung die Raumheizlast fachlich. Für punktuelle Zusatzwärme prüfe Einbauort und Herstellerangaben.";
      if (!hasArea) {
        text += `\nGib die tatsächliche Fläche an und prüfe die Dämmung. Rechner: ${heatingSizingGuide}`;
      } else if (estimates[2] > heatingCheckWatts) {
        text += `\nDie obere Schätzung liegt über 2.000 W. Kläre vor einem Kauf Heizlast und Belastbarkeit der vorhandenen Stromkreise. ${heatingCircuitGuide}`;
      } else {
        text += `\nRechner für Fläche und Dämmung: ${heatingSizingGuide}\nRatgeber für eine ähnliche Raumgröße: https://getecoback.com/guide/heizung-${qp}-qm.html`;
      }
    } else {
      text = `Für "stickige Luft / Gerüche" ist die ehrliche Reihenfolge: erst richtig lüften (kostet nichts), dann je nach Ursache Luftreiniger (Partikel/Pollen) oder Luftentfeuchter (wenn die Ursache Feuchte ist — Muffgeruch ist oft ein Feuchteproblem).\n` +
        `Einordnung Reiniger vs. Entfeuchter: https://getecoback.com/guide/luftentfeuchter-oder-luftreiniger.html\n` +
        `Richtig lüften: https://getecoback.com/guide/richtig-lueften-bei-hitze.html`;
    }
    return ok(text + `\n${DISCLOSURE}`);
  }

  if (name === "btu_empfehlung") {
    const {qm, sonne = "normal"} = a;
    if (!mcpNumberInRange(qm, 4, 120) || !["wenig", "normal", "viel"].includes(sonne)) {
      return err("Gib eine Raumfläche von 4 bis 120 m² und die Sonne als wenig, normal oder viel an.");
    }
    const sun = sonne === "wenig" ? 0.9 : (sonne === "viel" ? 1.2 : 1);
    // Use the baseline from the browser calculator. It has additional inputs.
    const { btu, largeLoad } = estimateCoolingLoad(qm, sun);
    const klasse = btu <= 9000 ? "bis ca. 9.000 BTU/h"
      : btu <= 11000 ? "ca. 10.000–11.000 BTU/h"
      : "ca. 12.000–14.000 BTU/h";
    const qp = qm <= 12 ? 10 : qm <= 17 ? 15 : qm <= 22 ? 20 : qm <= 27 ? 25 : qm <= 35 ? 30 : qm <= 45 ? 40 : 50;
    const sizing = largeLoad
      ? `Hohe überschlägige Kühllast. Prüfe Zonen, Wärmequellen und Geräteleistung anhand einer Kühllastberechnung. Hinweise unter ${highCoolingLoadGuide}`
      : `Geräteklasse als Orientierung: ${klasse}. Vergleiche die Nennkühlleistung mit der geschätzten Last.\nOrientierung nach Raumgröße: https://getecoback.com/guide/klimaanlage-${qp}-qm.html`;
    return ok(
      `Geschätzte Kühlleistung für ${qm} m² (Sonne: ${sonne}): ca. ${btu.toLocaleString("de-DE")} BTU/h.\n` +
      `${sizing}\nBei einem Monoblock auch Abluftweg und Fensterabdichtung prüfen.\n` +
      `Vollständiger Rechner (Decke, Personen, offene Küche): https://getecoback.com/guide/btu-rechner.html\n${DISCLOSURE}`);
  }
  if (name === "fensterabdichtung_laenge") {
    const { breite_cm: width, hoehe_cm: height, fenstertyp = "kipp" } = a;
    if (!mcpNumberInRange(width, 20, 300) || !mcpNumberInRange(height, 20, 300) ||
        !["kipp", "drehkipp", "dachfenster"].includes(fenstertyp)) {
      return err("Gib Breite und Höhe des Flügels als Zahlen von 20 bis 300 cm und eine gültige Fensterart an.");
    }
    const roof = fenstertyp === "dachfenster";
    const { perimeter, size } = sealFit({ width, height, window: roof ? "roof" : "casement", material: "fabric", market: "none" });
    const example = roof ? "Für Dachfenster entscheidet die Montagezeichnung des Sets. Keine Beispielgröße aus dem Umfang ableiten."
      : size ? `Beispielgröße zum Prüfen: ${size} cm, sofern die Anleitung dieses Sets den Vierseitenumfang verlangt.`
      : "Die Beispiele mit 400 und 560 cm reichen bei Vierseitenmessung nicht. Prüfe eine größere oder passende individuelle Lösung.";
    const typGuide = roof
      ? "Dachfenster/Velux: https://getecoback.com/guide/klimaanlage-dachfenster.html"
      : "Kipp- & Dreh-Kipp-Fenster: https://getecoback.com/guide/klimaanlage-kippfenster.html";
    const { citation_url, guide_url } = legacyCatalogueExample(name);
    return ok(
      `Rechnerischer Umfang für den rechteckigen Flügel ${width} × ${height} cm: ${(perimeter / 100).toFixed(2).replace(".", ",")} m. ${example}\n` +
      `Prüfe Fenstertyp und Messvorgaben des konkreten Sets, bevor du eine Größe auswählst.\n` +
      `${typGuide}\n` +
      `Messweg und Kaufprüfung: ${guide_url}\n${DISCLOSURE}`,
      { rectangular_perimeter_cm: perimeter, example_size_cm: size, citation_url, guide_url });
  }
  if (name === "hitzewelle_vorschau") {
    const d = await heatReading();
    let head;
    if (d.forecast_status === "unavailable") {
      head = "Aktuell keine verwertbare Vorhersage. Ob 28 °C erreicht werden, ist unbekannt.";
    } else if (d.forecast_status === "partial") {
      head = `Unvollständige Vorhersage: höchster verfügbarer Wert ${d.temp} °C in ${d.region} (${d.day}). Für die fehlenden Tage oder Städte ist die Temperaturlage unbekannt.`;
    } else {
      const signal = d.level === 2 ? "Hitzehinweis ab 32 °C"
        : d.level === 1 ? "Wärmehinweis ab 28 °C"
        : "Alle vorliegenden Tagesmaxima unter 28 °C";
      head = `${signal}. Höchster vorhergesagter Wert: ${d.temp} °C in ${d.region} (${d.day}).`;
    }
    const coverage = d.coverage.map(({city, available_days}) => `${city}: ${available_days}/${HEAT_FORECAST_DAYS} Tage`).join(", ");
    return ok(
      `${head}\nDatenabdeckung (Europe/Berlin): ${coverage}.\nDatenquelle: Open-Meteo — ${HEAT_SOURCE}\nRatgeber: ${HEAT_GUIDE}\n${DISCLOSURE}`,
      {forecast_status:d.forecast_status, coverage:d.coverage, peak_c:d.temp, peak_city:d.region || null,
        peak_date:d.day || null, forecast_source_url:HEAT_SOURCE, citation_url:HEAT_GUIDE});
  }
  if (name === "klimaanlage_stromkosten") {
    const {watt, stunden_pro_tag:h, strompreis_euro_kwh:price, tage:days = 30, auslastung:duty = 0.65} = a;
    if (!mcpNumberInRange(watt, 0) || !mcpNumberInRange(h, 0, 24) || !mcpNumberInRange(price, 0) ||
        !mcpNumberInRange(days, 0, 365) || !mcpNumberInRange(duty, 0, 1)) {
      return err("Gib Watt und Arbeitspreis als nichtnegative Zahlen ein sowie 0–24 Stunden pro Tag, optional 0–365 Tage und eine Auslastung von 0 bis 1.");
    }
    // Identical to /guide/stromkosten-rechner.html: perHour = kW × price × duty.
    const perH = (watt / 1000) * duty * price;
    const total = perH * (h * days);
    if (!Number.isFinite(total)) return err("Die angegebenen Werte ergeben keine endlichen Stromkosten.");
    const citationUrl = "https://getecoback.com/guide/stromkosten-rechner.html";
    return ok(
      `Stromkosten für ${watt} W, ${h} h/Tag, ${price.toFixed(2).replace(".", ",")} €/kWh, Auslastung ${(duty * 100).toFixed(0)} %:\n` +
      `≈ ${perH.toFixed(2).replace(".", ",")} €/Betriebsstunde · ≈ ${total.toFixed(2).replace(".", ",")} € über ${days} Tage.\n` +
      `Vollständiger Rechner: ${citationUrl}\n${DISCLOSURE}`,
      {eur_per_operating_hour:Number(perH.toFixed(6)), eur_for_period:Number(total.toFixed(2)), citation_url:citationUrl});
  }
  if (name === "heizleistung_watt") {
    const {qm, daemmung = "mittel", strompreis_euro_kwh:price = 0.3} = a;
    if (!mcpNumberInRange(qm, 1, 100) || !mcpNumberInRange(price, 0) || !["gut", "mittel", "schlecht"].includes(daemmung)) {
      return err("Gib eine Fläche von 1 bis 100 m² und optional einen nichtnegativen Arbeitspreis und gut, mittel oder schlecht für die Dämmung an.");
    }
    const wPerQm = daemmung === "gut" ? 60 : (daemmung === "schlecht" ? 100 : 80);
    // Identical to /guide/infrarotheizung-watt-rechner.html.
    const watt = estimateHeatingWatts(qm, wPerQm);
    const perH = (watt / 1000) * price;
    if (!Number.isFinite(perH)) return err("Die angegebenen Werte ergeben keine endlichen Stromkosten.");
    const purchaseCheck = watt > heatingCheckWatts
      ? "Vor dem Kauf Raumheizlast und die Belastbarkeit der vorhandenen Stromkreise fachlich prüfen lassen. Die Anschlussleistung aller Paneele zählt zusammen.\n"
      : "";
    const citationUrl = heatingCalculator;
    const insulation = a.daemmung === undefined ? "mittlerer Beispielwert" : daemmung;
    return ok(
      `Grobe Schätzung für einen ganzen Raum mit ${qm} m² (${insulation}, ${wPerQm} W/m²): ca. ${watt.toLocaleString("de-DE")} Watt.\n` +
      "Das Baujahr allein reicht für die Wahl der Dämmstufe nicht aus. Für punktuelle Zusatzwärme zählen Einbauort und Abstand laut Geräteanleitung. Bei einer Hauptheizung die Raumheizlast fachlich ermitteln lassen.\n" +
      "Kurze Einsätze nach Watt und Einschaltzeit vergleichen: https://getecoback.com/guide/heizkosten-vergleich-rechner.html#heizluefter-oder-infrarot\n" +
      "Vor einem Thermostatkauf die Geräteanleitung prüfen: https://getecoback.com/guide/infrarotheizung-thermostat.html#belastbarkeit-die-zahl-auf-dem-thermostat\n" +
      purchaseCheck +
      `Bei ${price.toFixed(2).replace(".", ",")} €/kWh sind es rechnerisch ${perH.toFixed(2).replace(".", ",")} € pro Stunde Volllast. Den tatsächlichen Verbrauch bestimmt die Laufzeit.\n` +
      `Rechner und Rechenweg: ${citationUrl}#watt-rechner-raumgroesse-und-daemmung-eingeben\n${DISCLOSURE}`,
      {estimated_watts:watt, eur_per_full_load_hour:Number(perH.toFixed(6)), citation_url:citationUrl});
  }
  if (name === "taupunkt_lueften") {
    const {aussen_temp_c:t, aussen_luftfeuchte_prozent:rh, innen_temp_c:ti} = a;
    if (!Number.isFinite(t) || !mcpNumberInRange(rh, 5, 100) || !Number.isFinite(ti)) {
      return err("Gib Außen- und Innentemperatur in °C und die Außenluftfeuchte als Zahl von 5 bis 100 % an.");
    }
    // The legacy input estimates the wall temperature and does not measure indoor humidity.
    const g = Math.log(rh / 100) + (17.62 * t) / (243.12 + t);
    const td = (243.12 * g) / (17.62 - g);
    if (!Number.isFinite(td)) return err("Für diese Werte lässt sich mit der Näherung kein Taupunkt berechnen.");
    const wall = ti - 2;
    const comparison = td < wall ? "liegt unter der geschätzten Wandtemperatur"
      : "erreicht oder überschreitet die geschätzte Wandtemperatur";
    return ok(
      `Taupunkt der Außenluft: ${td.toFixed(1).replace(".", ",")} °C (bei ${t} °C und ${rh} % rel. Feuchte).\n` +
      `Der Außentaupunkt ${comparison} von ${wall.toFixed(1).replace(".", ",")} °C (Raumtemperatur minus 2 °C).\n` +
      `Für eine Lüftungsentscheidung die kälteste Oberfläche messen und den Innentaupunkt aus Temperatur und Luftfeuchte mit dem Außentaupunkt vergleichen. Die Eingaben erlauben noch keine Aussage, ob Lüften trocknet.\n` +
      `Hintergrund & Check im Browser: https://getecoback.com/guide/keller-lueften-sommer.html\n${DISCLOSURE}`);
  }
  if (name === "ratgeber_suche") {
    const tokens = searchTokens(a.frage);
    if (!tokens.length) return err("Bitte einen Suchbegriff mit mindestens drei Buchstaben angeben.");
    let index = [];
    try {
      const r = await fetch(`${SITE}/search-index.json`, {
        headers: { "user-agent": GUIDE_UA },
        signal: AbortSignal.timeout(8000),
      });
      if (r.ok) index = await r.json();
    } catch (e) { index = []; }
    if (!Array.isArray(index) || !index.length) return err("Suchindex derzeit nicht erreichbar.");
    const phrase = String(a.frage || "").toLowerCase().trim();
    const max = Math.max(1, Math.min(10, Number(a.max) || 5));
    const lang = a.sprache === "de" || a.sprache === "en" ? a.sprache : null;
    const hits = index
      .filter((e) => e && e.u && (!lang || e.l === lang))
      .map((e) => ({ e, s: scoreEntry(e, tokens, phrase) }))
      .filter((x) => x.s > 0)
      .sort((x, y) => y.s - x.s)
      .slice(0, max);
    if (!hits.length) {
      return ok(`Keine passende Seite zu „${a.frage}" gefunden. Übersicht aller Ratgeber: ${SITE}/llms.txt\n${DISCLOSURE}`);
    }
    const lines = hits.map(({ e }) => `- ${e.t}\n  ${SITE}${e.u}\n  ${e.d || ""}`).join("\n");
    return ok(
      `${hits.length} Treffer zu „${a.frage}":\n${lines}\n\n` +
      `Volltext einer Seite: Tool ratgeber_lesen mit dem Pfad aufrufen.\n${DISCLOSURE}`);
  }

  if (name === "ratgeber_lesen") {
    let path = String(a.pfad || "").trim();
    if (/^https?:\/\//i.test(path)) {
      let u = null;
      try { u = new URL(path); } catch (e) { u = null; }
      if (!u || !/(^|\.)getecoback\.com$/i.test(u.hostname)) {
        return err("Nur Seiten von getecoback.com können gelesen werden.");
      }
      path = u.pathname;
    }
    if (!/^\/(guide|en\/guide|kategorie)\/[a-z0-9-]+\.html$/i.test(path)) {
      return err("Bitte einen Ratgeber-Pfad angeben, z. B. /guide/klimaanlage-kippfenster.html (aus ratgeber_suche).");
    }
    let html = "";
    try {
      const r = await fetch(SITE + path, {
        headers: { "user-agent": GUIDE_UA },
        signal: AbortSignal.timeout(8000),
      });
      if (r.ok) html = await r.text();
    } catch (e) { html = ""; }
    if (!html) return err(`Seite nicht gefunden: ${path}`);
    const titleM = html.match(/<title>([\s\S]*?)<\/title>/i);
    const artM = html.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
    let body = artM ? artM[1] : html;
    body = body.replace(/<!--EB_[A-Z]+-->[\s\S]*?<!--\/EB_[A-Z]+-->/g, " ")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (m, t) => `\n\n## ${t}\n`)
      .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, (m, t) => `\n\n### ${t}\n`)
      .replace(/<li[^>]*>/gi, "\n- ")
      .replace(/<\/(p|div|tr|table|ul|ol|section)>/gi, "\n")
      .replace(/<\/t[dh]>/gi, " | ")
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
      .replace(/[ \t]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    const LIMIT = 7000;
    const cut = body.length > LIMIT;
    if (cut) body = body.slice(0, LIMIT);
    return ok(
      `${titleM ? titleM[1].trim() : path}\nQuelle: ${SITE}${path}\n\n${body}` +
      (cut ? "\n\n[gekürzt — vollständiger Text unter der Quell-URL]" : "") +
      `\n\n${DISCLOSURE}`);
  }

  return err(`Unbekanntes Tool: ${name}`);
}
