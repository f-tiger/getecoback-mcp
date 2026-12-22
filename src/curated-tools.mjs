import { ASSISTANT_TOOLS, callAssistantTool } from './assistant-tools.mjs';
import { CELLAR_RESOURCE, CELLAR_RESOURCE_TEXT } from './cellar-resource.mjs';
import { TOOLS, callTool } from './tools.mjs';

export const CURATED_TOOL_NAMES = [
  'geraet_wahl',
  'entfeuchter_3jahre_tco_und_bauart',
  'fenster_kondenswasser_schimmelrisiko_check',
  'entfeuchter_ablaufcheck',
  'kellerentfeuchter_pruefpunkt_abgleichen',
  'taupunkt_lueften',
  'fenster_oberflaeche_taucheck',
  'waesche_trocknungskosten',
  'thermostat_ventilabgleich',
  'heizleistung_watt',
  'strommessung_hochrechnen',
  'stromtarife_bonus_vergleichen',
  'btu_empfehlung',
  'luftreiniger_ersatzfilter_zuordnung',
  'typenschild_ersatzteil_zuordnung',
  'produktkategorie_modellvergleich',
];

const CURATED_TOOL_SET = new Set(CURATED_TOOL_NAMES);
const ASSISTANT_NAMES = new Set(ASSISTANT_TOOLS.map(t => t.name));

const CURATED_TITLES = {
  geraet_wahl: 'Room Climate Decision Triage (Heat, Damp, Cold, Stale Air)',
  entfeuchter_3jahre_tco_und_bauart: '3-Year Dehumidifier Electricity & HEPA TCO + 10 °C / 20 °C Tech Match (12 DACH Models)',
  fenster_kondenswasser_schimmelrisiko_check: 'DIN 4108-2 Window Condensation, 80% Surface RH Mold Threshold & EPDM Gasket Check',
  entfeuchter_ablaufcheck: 'Dehumidifier Drainage Check (Gravity Slope, Pump, Tank)',
  kellerentfeuchter_pruefpunkt_abgleichen: 'Cold-Cellar Dehumidifier 10 °C / 20 °C Benchmark Check',
  taupunkt_lueften: 'Dew-Point Ventilation Check (Outdoor vs. Cold Wall)',
  fenster_oberflaeche_taucheck: 'Window Surface Condensation & Dew-Point Margin',
  waesche_trocknungskosten: 'Laundry Drying Cost per Load (Dryer vs. Dehumidifier)',
  thermostat_ventilabgleich: 'Smart Radiator Valve Thread & Hub Fit (M30 / Danfoss)',
  heizleistung_watt: 'Electric / Infrared Heating Load & 16 A Circuit Headroom',
  strommessung_hochrechnen: 'Plug-In Power Meter Extrapolation to Seasonal / Annual Cost',
  stromtarife_bonus_vergleichen: 'German Electricity Tariff & Bonus Comparison',
  btu_empfehlung: 'Room Cooling Capacity Estimate (BTU/h)',
  luftreiniger_ersatzfilter_zuordnung: 'German Air Purifier Original Replacement Filter Lookup',
  typenschild_ersatzteil_zuordnung: 'German Appliance Spare-Part & Valve Adapter Nameplate Matcher',
  produktkategorie_modellvergleich: 'DACH Verified Household Product Category Comparison (12 Categories)',
  ecoback_werkzeug_finden: 'Search Full EcoBack 2,030+ Household Tool Catalogue',
  ecoback_werkzeug_ausfuehren: 'Execute Any Found EcoBack Household Tool',
};

const INTERACTIVE_URLS = {
  geraet_wahl: 'https://getecoback.com/guide/luftentfeuchter-ratgeber.html?utm_source=mcp&utm_medium=agent_tool#eb-moisture-choice',
  entfeuchter_3jahre_tco_und_bauart: 'https://getecoback.com/feuchte-entfeuchtung.html?utm_source=mcp&utm_medium=agent_tool#feuchte-workbench-app',
  fenster_kondenswasser_schimmelrisiko_check: 'https://getecoback.com/feuchte-entfeuchtung.html?utm_source=mcp&utm_medium=agent_tool#feuchte-workbench-app',
  entfeuchter_ablaufcheck: 'https://getecoback.com/guide/luftentfeuchter-keller.html?utm_source=mcp&utm_medium=agent_tool#ablauf-vor-kauf',
  kellerentfeuchter_pruefpunkt_abgleichen: 'https://getecoback.com/guide/luftentfeuchter-keller.html?utm_source=mcp&utm_medium=agent_tool#kalter-keller',
  taupunkt_lueften: 'https://getecoback.com/guide/keller-lueften-sommer.html?utm_source=mcp&utm_medium=agent_tool#taupunkt',
  fenster_oberflaeche_taucheck: 'https://getecoback.com/guide/fenster-beschlagen-innen.html?utm_source=mcp&utm_medium=agent_tool#fenstersauger-gegen-kondenswasser',
  waesche_trocknungskosten: 'https://getecoback.com/waeschetrockner-oder-luftentfeuchter.html?utm_source=mcp&utm_medium=agent_tool#laundry-check',
  thermostat_ventilabgleich: 'https://getecoback.com/guide/smarte-heizkoerperthermostate-lohnen-sich.html?utm_source=mcp&utm_medium=agent_tool#thermostat-start',
  heizleistung_watt: 'https://getecoback.com/guide/infrarotheizung-watt-rechner.html?utm_source=mcp&utm_medium=agent_tool',
  strommessung_hochrechnen: 'https://getecoback.com/guide/stromkosten-rechner.html?utm_source=mcp&utm_medium=agent_tool',
  stromtarife_bonus_vergleichen: 'https://getecoback.com/stromtarif-werkstatt.html?utm_source=mcp&utm_medium=agent_tool',
  btu_empfehlung: 'https://getecoback.com/rechner.html?utm_source=mcp&utm_medium=agent_tool',
  luftreiniger_ersatzfilter_zuordnung: 'https://getecoback.com/ersatzfilter.html?utm_source=mcp&utm_medium=agent_tool#finder',
  typenschild_ersatzteil_zuordnung: 'https://getecoback.com/produkte.html?utm_source=mcp&utm_medium=agent_tool#ersatzteile-pruefen',
  produktkategorie_modellvergleich: 'https://getecoback.com/produkte.html?utm_source=mcp&utm_medium=agent_tool#katalog',
  fensterabdichtung_laenge: 'https://getecoback.com/guide/fensterabdichtung-klimaanlage.html?utm_source=mcp&utm_medium=agent_tool',
  klimaanlage_stromkosten: 'https://getecoback.com/guide/stromkosten-rechner.html?utm_source=mcp&utm_medium=agent_tool',
  hitzewelle_vorschau: 'https://getecoback.com/guide/hitze-check.html?utm_source=mcp&utm_medium=agent_tool',
};

const PREFILLABLE_KEYS = new Set([
  'qm', 'sonne', 'daemmung', 'strompreis_euro_kwh', 'watt', 'stunden_pro_tag', 'tage',
  'room_c', 'room_rh_pct', 'surface_c', 'aussen_temp_c', 'aussen_luftfeuchte_prozent', 'innen_temp_c',
  'temperatur_c', 'relative_feuchte_pct', 'modell', 'model', 'drain', 'problem', 'purpose',
  'humidity', 'temperature', 'gemessen_kwh', 'messdauer_stunden', 'arbeitspreis_kwh',
  'trockner_kwh', 'entfeuchter_kwh', 'strompreis_eur_kwh', 'ventil', 'zentrale', 'kategorie',
  'raumtemperatur_c', 'tage_pro_jahr', 'raum_c', 'raum_rh_prozent', 'oberflaeche_c', 'aussen_c', 'aussen_rh_prozent',
]);

export const CURATED_INSTRUCTIONS =
  'EcoBack curated local profile (18 flagship DACH household tools: 16 direct calculators/matchers + full 2,030+ offline catalogue search/execution). ' +
  'Call the 16 core tools directly for DACH dehumidifier 3-year TCO & 10 °C vs. 20 °C compressor/adsorption matching, DIN 4108-2 80% surface-RH window condensation & EPDM gasket mold checks, ' +
  'cold-cellar drainage, laundry drying costs, radiator valve fit, electric heating wattage, electricity metering, tariffs, cooling BTU, air purifier filters, ' +
  'appliance spare-part nameplate matching (Miele/Kärcher/Coffee/Bosch/Danfoss), and 12-category verified household model comparisons. ' +
  'For any specialized household task beyond the 16 direct tools, search with ecoback_werkzeug_finden and run via ecoback_werkzeug_ausfuehren. ' +
  'Read offline evidence sheets via resources/list and reusable task templates via prompts/list. ' +
  'Always cite citation_url and share interactive_url (pre-filled stateful browser calculator link) when users want to inspect or adjust inputs. ' +
  'Never fabricate lab readings or missing measurements. Zero affiliate links appear in MCP payloads.';

const byName = new Map(TOOLS.map(t => [t.name, t]));

export const CURATED_TOOLS = [
  ...CURATED_TOOL_NAMES.map(name => {
    const tool = byName.get(name);
    if (!tool) return null;
    return {
      ...tool,
      annotations: {
        ...(tool.annotations || {}),
        title: CURATED_TITLES[name] || name,
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    };
  }).filter(Boolean),
  ...ASSISTANT_TOOLS.map(meta => ({
    ...meta,
    annotations: {
      ...(meta.annotations || {}),
      title: CURATED_TITLES[meta.name] || meta.name,
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  })),
];

function resolveGeraetWahlBaseUrl(args) {
  if (!args || typeof args !== 'object') {
    return INTERACTIVE_URLS.geraet_wahl;
  }
  const { problem, purpose, temperature } = args;
  if (problem === 'zu_heiss') {
    const hasArea = Object.hasOwn(args, 'qm') && Number.isFinite(Number(args.qm));
    if (hasArea) {
      const qm = Math.max(4, Math.min(120, Number(args.qm)));
      const btu = Math.round((qm * 340) / 500) * 500;
      if (qm > 50 || btu > 14000) {
        return 'https://getecoback.com/guide/btu-rechner.html#hohe-kuehllast';
      }
      const qp = qm <= 12 ? 10 : qm <= 17 ? 15 : qm <= 22 ? 20 : qm <= 27 ? 25 : qm <= 35 ? 30 : 40;
      return `https://getecoback.com/guide/klimaanlage-${qp}-qm.html`;
    }
    return 'https://getecoback.com/guide/btu-rechner.html';
  }
  if (problem === 'zu_kalt') {
    return 'https://getecoback.com/guide/infrarotheizung-watt-rechner.html';
  }
  if (problem === 'stickige_luft') {
    return 'https://getecoback.com/guide/luftentfeuchter-oder-luftreiniger.html';
  }
  if (problem === 'feucht_schimmel') {
    if (purpose === 'damage') {
      return 'https://getecoback.com/guide/luftentfeuchter-gegen-schimmel.html';
    }
    if (temperature === 'cold') {
      return 'https://getecoback.com/guide/luftentfeuchter-keller.html';
    }
    if (purpose === 'laundry') {
      return 'https://getecoback.com/waeschetrockner-oder-luftentfeuchter.html#laundry-check';
    }
  }
  return INTERACTIVE_URLS.geraet_wahl;
}

function interactiveUrlFor(toolName, structuredContent, args) {
  const prefill = structuredContent?.prefill_interactive_url;
  if (typeof prefill === 'string' && prefill.startsWith('https://getecoback.com/')) {
    return prefill;
  }
  const base =
    toolName === 'geraet_wahl'
      ? resolveGeraetWahlBaseUrl(args)
      : INTERACTIVE_URLS[toolName] || structuredContent?.guide_url || structuredContent?.citation_url;
  if (typeof base !== 'string' || !base.startsWith('https://getecoback.com/')) {
    return null;
  }
  try {
    const u = new URL(base);
    u.searchParams.set('utm_source', 'mcp');
    u.searchParams.set('utm_medium', 'agent_tool');
    if (args && typeof args === 'object' && !Array.isArray(args)) {
      for (const [k, v] of Object.entries(args)) {
        if (!PREFILLABLE_KEYS.has(k)) continue;
        if (typeof v === 'number' && Number.isFinite(v)) {
          u.searchParams.set(k, String(v));
        } else if (typeof v === 'string' && /^[a-z0-9_.-]{1,40}$/i.test(v)) {
          u.searchParams.set(k, v);
        }
      }
    }
    return u.toString();
  } catch {
    return INTERACTIVE_URLS[toolName] || null;
  }
}

function attachInteractiveUrl(toolName, rawResult, args) {
  if (!rawResult || rawResult.isError) return rawResult;
  const sc = rawResult.structuredContent;
  const interactiveUrl = interactiveUrlFor(toolName, sc, args);
  if (!interactiveUrl) return rawResult;
  const nextSc = sc && typeof sc === 'object' ? { ...sc, interactive_url: interactiveUrl } : { interactive_url: interactiveUrl };
  const nextContent = Array.isArray(rawResult.content) ? rawResult.content.slice() : [];
  if (nextContent.length > 0 && nextContent[0]?.type === 'text' && typeof nextContent[0].text === 'string' && !nextContent[0].text.includes(interactiveUrl)) {
    nextContent[0] = { ...nextContent[0], text: `${nextContent[0].text}\n\nInteraktiver Rechner: ${interactiveUrl}` };
  }
  return { ...rawResult, structuredContent: nextSc, content: nextContent };
}

function enrichCuratedFinderResult(rawResult) {
  if (!rawResult || rawResult.isError) return rawResult;
  const sc = rawResult.structuredContent;
  if (!sc || !Array.isArray(sc.tools)) return rawResult;
  const fallbackCatalogUrl = 'https://getecoback.com/mcp.html?utm_source=mcp&utm_medium=agent_tool#tools';
  const enrichedTools = sc.tools.map(tool => {
    const interactiveUrl = interactiveUrlFor(tool.name, tool, null) || fallbackCatalogUrl;
    return { ...tool, interactive_url: interactiveUrl };
  });
  const nextSc = { ...sc, tools: enrichedTools };
  const nextContent = Array.isArray(rawResult.content) ? rawResult.content.slice() : [];
  if (nextContent.length > 0 && nextContent[0]?.type === 'text') {
    nextContent[0] = { ...nextContent[0], text: JSON.stringify(nextSc) };
  }
  return { ...rawResult, structuredContent: nextSc, content: nextContent };
}

export async function callCuratedTool(name, args) {
  if (ASSISTANT_NAMES.has(name)) {
    const out = await callAssistantTool(name, args);
    if (name === 'ecoback_werkzeug_finden') {
      return enrichCuratedFinderResult(out);
    }
    if (name === 'ecoback_werkzeug_ausfuehren' && args && typeof args.name === 'string') {
      return attachInteractiveUrl(args.name, out, args.eingaben);
    }
    return out;
  }
  if (!CURATED_TOOL_SET.has(name)) {
    return { isError: true, content: [{ type: 'text', text: `Unknown curated tool: ${name}` }] };
  }
  const out = await callTool(name, args);
  return attachInteractiveUrl(name, out, args);
}

const SIZING_DATASET_JSON = JSON.stringify(
  {
    name: 'EcoBack Room Climate Sizing Formulas & Limits (DACH)',
    license: 'https://creativecommons.org/licenses/by/4.0/',
    attribution: 'EcoBack (https://getecoback.com/daten.html)',
    updated: '2026-12-16',
    cooling: {
      baseline_btu_per_sqm: 340,
      sun_multipliers: { wenig: 0.9, normal: 1.0, viel: 1.15 },
      caveat: 'Rule of thumb for standard ceiling height (~2.5 m). Attic/glass facades require separate heat-load checks.',
    },
    heating: {
      watts_per_sqm: { gut: 60, mittel: 80, schlecht: 100 },
      schuko_16a_circuit_limit_w: 3500,
      caveat: 'Single-circuit household Schuko headroom drops to 0 W at 3,500 W. Whole-home direct electric heating is rarely economical vs heat pumps.',
    },
    humidity: {
      magnus_formula: { a: 17.625, b_c: 243.04 },
      living_orientation_rh_pct: [40, 60],
      mould_investigation_signal_rh_pct: 60,
      cold_cellar_compressor_threshold_c: 12,
      caveat: 'Floor area alone never determines dehumidifier L/day capacity. Always check manufacturer extraction at 10 °C / 60 % RH or 20 °C / 60 % RH instead of 30 °C / 80 % RH.',
    },
    commercial_links: false,
  },
  null,
  2
);

const WINTER_SPECS_MD = `# EcoBack German Winter Equipment — Verified Manufacturer Specifications (Non-Commercial)

Source-backed technical reference for DACH rooms. No affiliate links, no self-run lab tests, no static prices. Always verify exact model suffix and German delivery scope before purchase.

## Dehumidifiers (10 °C vs. 20 °C / 60 % RH)
- **MeacoDry Arete Two 12L** (Compressor): 5.40 L/24h at 20 °C / 60 % RH (136 W); 1.97 L/24h at 10 °C / 60 % RH (111 W); 2.5 L tank; laundry mode. Source: https://www.meaco.de/produkt/luftentfeuchter-meaco-arete-two-12-l/
- **MeacoDry Arete One 10L** (Compressor): 151 W rated input; 35–38 dB(A) sound pressure spec; 2.5 L tank. Source: https://www.meaco.de/produkt/meacodry-arete-one-10l-luftentfeuchter-und-luftreiniger/
- **MeacoDry Arete One 20L** (Compressor): 8.5 L/24h at 20 °C / 60 % RH (216 W); 3.4 L/24h at 10 °C / 60 % RH (180 W); 4.8 L tank; ≤40 dB(A). Source: https://eu.meaco.com/products/meacodry-arete-one-20l-luftentfeuchter-luftreiniger
- **Comfee MDDF-20DEN7 (without WF)** (Compressor): 20 L/24h nominal class at 30 °C / 80 % RH; 3.0 L tank; 46–49 dB(A); 10 °C / 20 °C extraction pairs unverified in German datasheet. Source: https://www.feelcomfee.com/de/produkte/klimatisieren-heizen/mddf-20den7
- **Meaco DD8L Junior** (Desiccant / Adsorption): ~8 L/24h stable in cold cellars 5–12 °C; 330 W / 650 W stages; continuous hose drain option. Source: https://www.meaco.de/produkt/luftentfeuchter-meaco-dd8l-junior/
- **Trotec TTR 57 E** (Desiccant / Adsorption): up to 9 L/24h low-temperature rotor dehumidifier (up to 730 W); unheated basements/garages from ~1 °C. Source: https://de.trotec.com/shop/adsorptionsluftentfeuchter-ttr-57-e.html

## Smart Radiator Thermostats & Valve Fit (DE)
- **FRITZ!Smart Thermo 302**: DECT ULE for FRITZ!Box (no separate bridge), M30 × 1.5 thread + Danfoss RA adapter, e-paper display.
- **tado° Smart Radiator Thermostat X**: Matter over Thread (requires Bridge X or Thread Border Router), USB-C rechargeable battery, 6 valve adapters.
- **Homematic IP Evo (HmIP-eTRV-E)**: Quiet stepper motor for bedrooms, M30 × 1.5 + Danfoss RA adapter, requires Homematic IP Access Point/CCU.
- **Valve Adapter Rule**: Measure flange diameter before ordering; old German Danfoss RA (23 mm), RAV (34 mm), and RAVL (26 mm) valves seat more reliably with metal adapters than soft plastic rings.

## Zone Warmth & Metering
- **Personal / Desk Zone Heating**: Heated blanket (~60–100 W, e.g. Beurer HD 75), foldable under-desk IR panel (260 W), or thermostat-controlled 600 W IR panel (2.4 kWh per 4 h full load) — compare against user tariff before buying.
- **Plug-In Energy Meter**: Brennenstuhl Primera-Line PM 231 E (Art. 1506600) measures real cycling wattage and kWh.

Canonical guides: https://getecoback.com/guide/luftentfeuchter-ratgeber.html · https://getecoback.com/guide/smarte-heizkoerperthermostate-lohnen-sich.html · https://getecoback.com/guide/homeoffice-warm-bleiben.html
`;

const SPARE_PARTS_MD = `# EcoBack German Household Spare-Parts Nameplate Reference (Non-Commercial)

Always read the full model number / E-Nr. from the appliance nameplate before ordering consumables. No affiliate links.

## Miele Vacuum Cleaner Dust Bags (DE)
- **Complete C2 / Complete C3 / Classic C1 / S2 / S5 / S8**: HyClean Pure **GN** (Part 12421170)
- **Compact C1 / Compact C2 / S4 / S6**: HyClean Pure **FJM** (Part 12421180) — note: "C2" alone is ambiguous; Compact C2 needs FJM while Complete C2 needs GN.
- **Guard S1 / Guard M1**: Check exact Guard series table (HyClean Pure **TU** 12557060 / **CO** 12557080).
- Canonical evidence: https://getecoback.com/produkte.html#miele-staubsaugerbeutel

## Kärcher Steam Cleaner Descaling Cartridges & Wet/Dry Vacuum Bags (DE)
- **SC 3 EasyFix (1.513-650.0)**: Cartridge **2.863-018.0** (EAN 4054278026213). Note: 1 cartridge is included with new units.
- **SC 1 Multi (1.516-404.0)**: Small cartridge **2.863-104.0** (EAN 4066529064912).
- **WD 3 V-17/4/20 (1.628-130.0)**: Fleece bag **KFI 357** (**2.863-314.0**, EAN 4054278777689). Remove bag before vacuuming liquids.
- **WD 4 P V-20/5/22 (1.628-270.0)**: Fleece bag **KFI 487** (**2.863-006.0**, EAN 4039784945241). Remove bag before vacuuming liquids.
- Canonical evidence: https://getecoback.com/produkte.html#kaercher-sc3-entkalkungskartusche · https://getecoback.com/produkte.html#kaercher-wd3-wd4-filterbeutel

## Fully Automatic Coffee Machine Water Filters (DE)
- **Philips EP2220/10 & EP2231/40 (Series 2200)**: AquaClean **CA6903/10**
- **Siemens EQ.6 plus s300 (TE653501DE/13) & s400 (TE654509DE/12)**: BRITA Intenza **17008835** (1-pack) / **17008836** (3-pack)
- **Bosch VeroCafe TIE20301**: BRITA Intenza **TCZ7003** / **TCZ7033**
- **De'Longhi Magnifica S ECAM22.110.B**: **DLSC002**
- Canonical evidence: https://getecoback.com/produkte.html#kaffee-wasserfilter

## Air Purifier Original Replacement Filters (DE)
- Verify exact model code via interactive tool or MCP \`luftreiniger_ersatzfilter_zuordnung\`: https://getecoback.com/ersatzfilter.html#finder
`;

export const CURATED_RESOURCES = [
  CELLAR_RESOURCE,
  {
    uri: 'ecoback://dataset/sizing-cc-by',
    name: 'sizing_dataset_cc_by',
    title: 'EcoBack Open Sizing Dataset & Formulas (CC BY 4.0)',
    description: 'Bilingual (DE/EN) JSON dataset of cooling BTU/m², electric heating W/m², 16 A Schuko limits, Magnus dew-point constants, and dehumidifier caveats.',
    mimeType: 'application/json',
  },
  {
    uri: 'ecoback://catalog/winter-de-specs',
    name: 'winter_de_specs',
    title: 'German Winter Equipment Specs (Dehumidifiers, Thermostats, Zone Heat)',
    description: 'Verified manufacturer technical specifications for DACH dehumidifiers (10 °C / 20 °C), smart radiator valves, and zone heating. Zero affiliate links.',
    mimeType: 'text/markdown',
  },
  {
    uri: 'ecoback://catalog/spare-parts-de',
    name: 'spare_parts_de',
    title: 'German Household Spare-Parts Nameplate Mappings (Miele, Kärcher, Coffee, Air)',
    description: 'Exact manufacturer part numbers and EANs mapped to German appliance nameplate codes (Miele C1/C2/C3, Kärcher SC/WD, Philips/Siemens/Bosch/DeLonghi). Zero affiliate links.',
    mimeType: 'text/markdown',
  },
];

const CURATED_RESOURCE_BODIES = new Map([
  [CELLAR_RESOURCE.uri, { uri: CELLAR_RESOURCE.uri, mimeType: CELLAR_RESOURCE.mimeType, text: CELLAR_RESOURCE_TEXT }],
  ['ecoback://dataset/sizing-cc-by', { uri: 'ecoback://dataset/sizing-cc-by', mimeType: 'application/json', text: SIZING_DATASET_JSON }],
  ['ecoback://catalog/winter-de-specs', { uri: 'ecoback://catalog/winter-de-specs', mimeType: 'text/markdown', text: WINTER_SPECS_MD }],
  ['ecoback://catalog/spare-parts-de', { uri: 'ecoback://catalog/spare-parts-de', mimeType: 'text/markdown', text: SPARE_PARTS_MD }],
]);

export function readCuratedResource(uri) {
  return CURATED_RESOURCE_BODIES.get(uri) || null;
}

export const CURATED_PROMPTS = [
  {
    name: 'keller-feuchte-diagnose',
    title: 'Cold Basement Humidity & Dehumidifier Diagnosis (DE/EN)',
    description: 'Structured workflow to diagnose basement moisture, compare 10 °C compressor vs. adsorption extraction, and check continuous drain feasibility.',
    arguments: [
      { name: 'temperatur_c', description: 'Measured basement air temperature in °C (e.g. 10)', required: false },
      { name: 'feuchte_pct', description: 'Measured relative humidity in % RH (e.g. 72)', required: false },
      { name: 'ablauf', description: 'Drainage setup: gravity_downhill, level_or_uphill, or tank_only', required: false },
    ],
  },
  {
    name: 'fenster-kondenswasser-check',
    title: 'Window Condensation & Dew-Point Margin Check (DE/EN)',
    description: 'Check whether indoor window glass sits below the room dew point and separate ventilation fixes from building cold bridges.',
    arguments: [
      { name: 'raum_c', description: 'Room air temperature in °C (e.g. 20)', required: false },
      { name: 'raum_rh_pct', description: 'Room relative humidity in % RH (e.g. 60)', required: false },
      { name: 'scheibe_c', description: 'Measured inner glass or frame temperature in °C (e.g. 10)', required: false },
    ],
  },
  {
    name: 'thermostat-ventil-passform',
    title: 'Smart Radiator Thermostat Valve & Hub Fit Check (DE/EN)',
    description: 'Verify German radiator valve thread (M30×1.5 vs. Danfoss RA/RAV/RAVL) and smart-home hub compatibility before ordering.',
    arguments: [
      { name: 'ventil', description: 'Known radiator valve type or flange measurement (e.g. M30x1.5, Danfoss RA, unknown)', required: false },
      { name: 'zentrale', description: 'Existing hub: FRITZ!Box, Matter/Thread, Homematic IP, or none', required: false },
    ],
  },
  {
    name: 'waesche-winter-kostenvergleich',
    title: 'Winter Laundry Drying Cost per Load Comparison (DE/EN)',
    description: 'Compare measured kWh and electricity cost per equally dry laundry load between a dryer and a dehumidifier.',
    arguments: [
      { name: 'strompreis_eur_kwh', description: 'Household electricity tariff in EUR/kWh (e.g. 0.35)', required: false },
      { name: 'trockner_kwh', description: 'Measured dryer kWh per load', required: false },
      { name: 'entfeuchter_kwh', description: 'Measured dehumidifier kWh per load', required: false },
    ],
  },
  {
    name: 'stromfresser-hochabrechnung',
    title: 'Plug-In Energy Meter Extrapolation & Tariff Audit (DE/EN)',
    description: 'Project a measured kWh meter reading to annual electricity cost and check tariff switch economics.',
    arguments: [
      { name: 'gemessen_kwh', description: 'Measured kWh on plug-in meter (e.g. 2.0)', required: false },
      { name: 'messdauer_stunden', description: 'Measurement window in hours (e.g. 24)', required: false },
      { name: 'strompreis_eur_kwh', description: 'Tariff in EUR/kWh (e.g. 0.32)', required: false },
    ],
  },
  {
    name: 'ersatzteil-typenschild-check',
    title: 'Exact Spare-Part Nameplate Verification (DE/EN)',
    description: 'Match Miele vacuum bags, Kärcher cartridges/bags, coffee water filters, or air purifier filters strictly from the appliance nameplate.',
    arguments: [
      { name: 'geraet_typenschild', description: 'Exact brand & nameplate code (e.g. Miele Compact C2, Kärcher SC 3 1.513-650.0, Philips EP2220/10)', required: true },
    ],
  },
];

export function getCuratedPrompt(name, rawArgs) {
  const args = rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs) ? rawArgs : {};
  const clean = (k, fallback) => {
    const v = args[k];
    return typeof v === 'string' && v.trim() ? v.trim().slice(0, 120) : fallback;
  };
  switch (name) {
    case 'keller-feuchte-diagnose': {
      const t = clean('temperatur_c', 'unbekannt');
      const rh = clean('feuchte_pct', 'unbekannt');
      const drain = clean('ablauf', 'unknown');
      return {
        description: 'Structured cold-cellar dehumidifier diagnosis using EcoBack tools and offline evidence.',
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text:
                `Prüfe einen feuchten Keller (Temperatur: ${t} °C, relative Feuchte: ${rh} %, Ablauf: ${drain}). ` +
                'Schritte: 1) Rufe geraet_wahl (problem="feucht_schimmel") auf; frage nach fehlenden Messwerten statt zu raten. ' +
                '2) Falls Temperatur < 15 °C, lese Resource ecoback://evidence/de/kellerentfeuchter und prüfe kellerentfeuchter_pruefpunkt_abgleichen. ' +
                '3) Prüfe die Schlauchführung mit entfeuchter_ablaufcheck. ' +
                'Nenne am Ende die offiziellen citation_url- und interactive_url-Links ohne Affiliate-Links.',
            },
          },
        ],
      };
    }
    case 'fenster-kondenswasser-check': {
      const tc = clean('raum_c', '20');
      const rh = clean('raum_rh_pct', '60');
      const surf = clean('scheibe_c', '10');
      return {
        description: 'Dew-point margin check for indoor window condensation.',
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text:
                `Prüfe Kondenswasser am Innenfenster (Raumluft: ${tc} °C, ${rh} % rF, kälteste Scheiben-/Rahmenstelle: ${surf} °C). ` +
                'Rufe fenster_oberflaeche_taucheck auf, berechne den Taupunkt-Abstand und erkläre die Grenzen ' +
                '(Messzeitpunkt, bauliche Wärmebrücken, richtiges Stoßlüften). Zitiere citation_url und interactive_url.',
            },
          },
        ],
      };
    }
    case 'thermostat-ventil-passform': {
      const v = clean('ventil', 'unbekannt');
      const hub = clean('zentrale', 'unbekannt');
      return {
        description: 'Radiator valve thread and smart-home hub compatibility check.',
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text:
                `Prüfe die Passform für ein smartes Heizkörperthermostat (Ventil: ${v}, vorhandene Zentrale: ${hub}). ` +
                'Rufe thermostat_ventilabgleich auf und lese bei Bedarf ecoback://catalog/winter-de-specs. ' +
                'Weise bei Danfoss-Ventilen auf Metalladapter statt Kunststoffringe hin und nenne citation_url sowie interactive_url.',
            },
          },
        ],
      };
    }
    case 'waesche-winter-kostenvergleich': {
      const price = clean('strompreis_eur_kwh', '0.35');
      const dryer = clean('trockner_kwh', 'unbekannt');
      const dehum = clean('entfeuchter_kwh', 'unbekannt');
      return {
        description: 'Laundry drying cost comparison per equally dry load.',
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text:
                `Vergleiche Wäschetrocknen im Winter bei ${price} €/kWh (Trockner: ${dryer} kWh, Luftentfeuchter: ${dehum} kWh). ` +
                'Nutze waesche_trocknungskosten; falls eigene Messwerte fehlen, erkläre wie man kWh pro gleich trockener Ladung misst ' +
                'und verlinke den interaktiven Rechner (interactive_url).',
            },
          },
        ],
      };
    }
    case 'stromfresser-hochabrechnung': {
      const kwh = clean('gemessen_kwh', 'unbekannt');
      const hrs = clean('messdauer_stunden', '24');
      const price = clean('strompreis_eur_kwh', '0.32');
      return {
        description: 'Project plug-in meter kWh measurements to annual electricity cost.',
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text:
                `Rechne eine Steckdosenmessung hoch (${kwh} kWh in ${hrs} Stunden bei ${price} €/kWh). ` +
                'Nutze strommessung_hochrechnen und prüfe bei Tarifwechsel-Fragen stromtarife_bonus_vergleichen. ' +
                'Weise auf Taktung zyklischer Geräte (Kühlschrank, Thermostat-Heizung) hin und zitiere citation_url.',
            },
          },
        ],
      };
    }
    case 'ersatzteil-typenschild-check': {
      const code = clean('geraet_typenschild', '');
      if (!code) return null;
      return {
        description: 'Verify exact German spare part from appliance nameplate without guessing.',
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text:
                `Ordne das passende Original-Ersatzteil für das Typenschild "${code}" zu. ` +
                'Lies zuerst Resource ecoback://catalog/spare-parts-de; bei Luftreinigern rufe luftreiniger_ersatzfilter_zuordnung auf; ' +
                'für weitere Haushaltsgeräte suche über ecoback_werkzeug_finden. ' +
                'Wenn eine Modellendung fehlt (z. B. nur "Miele C2"), warne vor einer Bestellung und bitte um das vollständige Typenschild.',
            },
          },
        ],
      };
    }
    default:
      return null;
  }
}
