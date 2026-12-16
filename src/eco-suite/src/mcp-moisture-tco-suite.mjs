// Auto-generated from data/dehum-tco-matrix-de.json by tools/build_mcp_moisture_tco_suite.py
// Strictly non-commercial machine evidence: zero affiliate links, zero fabricated lab readings.

const DEHUM_MODELS = [
  {
    "id": "meaco-two-12",
    "brand": "Meaco",
    "name": "MeacoDry Arete Two 12L",
    "tech": "compressor",
    "nominal_l_24h_30c_80rh": 12.0,
    "l_24h_20c_60rh": 5.4,
    "watts_20c_60rh": 136,
    "l_24h_10c_60rh": 1.97,
    "watts_10c_60rh": 111,
    "missing_reason_10c": null,
    "min_recommended_temp_c": 15,
    "tank_l": 2.5,
    "noise_db_max": 38,
    "hose_port": true,
    "hose_included": false,
    "pump_option": false,
    "hepa_supported": true,
    "hepa_pack_sku": "MeacoDry Arete One/Two H13 HEPA Ersatzfilter 10L/12L (3er-Pack)",
    "hepa_interval_months": 4,
    "ideal_use": "Wohnraum, Schlafzimmer & Wäschetrocknung ab 15 °C (136 W DC-Lüfter + Wäscheklappe)",
    "official_source": "https://www.meaco.de/produkt/luftentfeuchter-meaco-arete-two-12-l/",
    "checked": "2026-11-28"
  },
  {
    "id": "meaco-one-12",
    "brand": "Meaco",
    "name": "MeacoDry Arete One 12L",
    "tech": "compressor",
    "nominal_l_24h_30c_80rh": 12.0,
    "l_24h_20c_60rh": 4.5,
    "watts_20c_60rh": 151,
    "l_24h_10c_60rh": null,
    "watts_10c_60rh": null,
    "missing_reason_10c": "Deutsche Modellseite nennt 151 W bei 20 °C / 60 % rF; ein separater 10-°C-Tabellenwert ist dort nicht ausgewiesen.",
    "min_recommended_temp_c": 15,
    "tank_l": 2.5,
    "noise_db_max": 38,
    "hose_port": true,
    "hose_included": false,
    "pump_option": false,
    "hepa_supported": true,
    "hepa_pack_sku": "MeacoDry Arete One/Two H13 HEPA Ersatzfilter 10L/12L (3er-Pack)",
    "hepa_interval_months": 4,
    "ideal_use": "Leiser 12L-Wohnraum-Entfeuchter ohne App-Zwang mit 6h-Wäscheprogramm",
    "official_source": "https://www.meaco.de/produkt/meacodry-arete-one-12l-luftentfeuchter-und-luftreiniger/",
    "checked": "2026-11-28"
  },
  {
    "id": "meaco-one-10",
    "brand": "Meaco",
    "name": "MeacoDry Arete One 10L",
    "tech": "compressor",
    "nominal_l_24h_30c_80rh": 10.0,
    "l_24h_20c_60rh": null,
    "watts_20c_60rh": 151,
    "l_24h_10c_60rh": null,
    "watts_10c_60rh": null,
    "missing_reason_10c": "Herstellerseite weist 151 W Nennaufnahme (20 °C / 60 % rF) aus, ohne separaten 10-°C-Literwert.",
    "min_recommended_temp_c": 15,
    "tank_l": 2.5,
    "noise_db_max": 38,
    "hose_port": true,
    "hose_included": false,
    "pump_option": false,
    "hepa_supported": true,
    "hepa_pack_sku": "MeacoDry Arete One/Two H13 HEPA Ersatzfilter 10L/12L (3er-Pack)",
    "hepa_interval_months": 4,
    "ideal_use": "Kleine Schlafzimmer & 1-Zimmer-Apartments ab 15 °C",
    "official_source": "https://www.meaco.de/produkt/meacodry-arete-one-10l-luftentfeuchter-und-luftreiniger/",
    "checked": "2026-11-28"
  },
  {
    "id": "meaco-one-20",
    "brand": "Meaco",
    "name": "MeacoDry Arete One 20L",
    "tech": "compressor",
    "nominal_l_24h_30c_80rh": 20.0,
    "l_24h_20c_60rh": 8.5,
    "watts_20c_60rh": 216,
    "l_24h_10c_60rh": 3.4,
    "watts_10c_60rh": 180,
    "missing_reason_10c": null,
    "min_recommended_temp_c": 12,
    "tank_l": 4.8,
    "noise_db_max": 40,
    "hose_port": true,
    "hose_included": false,
    "pump_option": true,
    "hepa_supported": true,
    "hepa_pack_sku": "MeacoDry Arete One/Two H13 HEPA Ersatzfilter 20L/25L (3er-Pack)",
    "hepa_interval_months": 4,
    "ideal_use": "Große Familienwäsche, Waschkeller ab 12–15 °C & optionale Kondensatpumpe",
    "official_source": "https://www.meaco.com/products/meacodry-arete-one-20l-dehumidifier-and-air-purifier",
    "checked": "2026-11-28"
  },
  {
    "id": "dd8l-junior",
    "brand": "Meaco",
    "name": "Meaco DD8L Junior (Adsorption)",
    "tech": "adsorption",
    "nominal_l_24h_30c_80rh": 8.0,
    "l_24h_20c_60rh": 7.5,
    "watts_20c_60rh": 330,
    "l_24h_10c_60rh": 7.4,
    "watts_10c_60rh": 330,
    "missing_reason_10c": null,
    "min_recommended_temp_c": 1,
    "tank_l": 2.0,
    "noise_db_max": 48,
    "hose_port": true,
    "hose_included": true,
    "pump_option": false,
    "hepa_supported": false,
    "hepa_pack_sku": null,
    "hepa_interval_months": null,
    "ideal_use": "Ungeheizter Keller (1–12 °C), Garage, Boot & Winter-Camper ohne Vereisungspausen",
    "official_source": "https://www.meaco.de/produkt/luftentfeuchter-meaco-dd8l-junior/",
    "checked": "2026-11-28"
  },
  {
    "id": "meaco-dd8l-pro",
    "brand": "Meaco",
    "name": "Meaco DD8L Pro (Adsorption)",
    "tech": "adsorption",
    "nominal_l_24h_30c_80rh": 8.0,
    "l_24h_20c_60rh": 5.23,
    "watts_20c_60rh": 443,
    "l_24h_10c_60rh": 5.23,
    "watts_10c_60rh": 443,
    "missing_reason_10c": null,
    "min_recommended_temp_c": 1,
    "tank_l": 2.6,
    "noise_db_max": 49,
    "hose_port": true,
    "hose_included": true,
    "pump_option": false,
    "hepa_supported": false,
    "hepa_pack_sku": null,
    "hepa_interval_months": null,
    "ideal_use": "Kalter Keller unter 12 °C mit dokumentierten 3-Stufen-Prüfwerten (2,30 / 5,23 / 6,89 L/24h)",
    "official_source": "https://www.meaco.de/",
    "checked": "2026-11-28"
  },
  {
    "id": "ttr-57-e",
    "brand": "Trotec",
    "name": "Trotec TTR 57 E (Adsorption)",
    "tech": "adsorption",
    "nominal_l_24h_30c_80rh": 9.0,
    "l_24h_20c_60rh": null,
    "watts_20c_60rh": 730,
    "l_24h_10c_60rh": null,
    "watts_10c_60rh": 730,
    "missing_reason_10c": "Trotec nennt bis 9 L/24h Arbeitsbereich ab 1 °C bei max. 730 W; kein Einzelprüfpunkt bei exakt 10 °C / 60 % rF dokumentiert.",
    "min_recommended_temp_c": 1,
    "tank_l": 5.0,
    "noise_db_max": 47,
    "hose_port": true,
    "hose_included": false,
    "pump_option": false,
    "hepa_supported": false,
    "hepa_pack_sku": null,
    "hepa_interval_months": null,
    "ideal_use": "Unbeheizte Kellerräume & kühle Lagerräume ab 1 °C mit großem 5-L-Tank",
    "official_source": "https://de.trotec.com/shop/adsorptionsluftentfeuchter-ttr-57-e.html",
    "checked": "2026-11-29"
  },
  {
    "id": "ttk-32-e",
    "brand": "Trotec",
    "name": "Trotec TTK 32 E",
    "tech": "compressor",
    "nominal_l_24h_30c_80rh": 14.0,
    "l_24h_20c_60rh": null,
    "watts_20c_60rh": 250,
    "l_24h_10c_60rh": null,
    "watts_10c_60rh": null,
    "missing_reason_10c": "Herstellerblatt weist max. 14 L/24h (30 °C / 80 % rF) und 250 W Nennaufnahme für Räume bis 15 m² aus; kein 10-°C-Prüfpunkt veröffentlicht.",
    "min_recommended_temp_c": 15,
    "tank_l": 2.1,
    "noise_db_max": 45,
    "hose_port": true,
    "hose_included": false,
    "pump_option": false,
    "hepa_supported": false,
    "hepa_pack_sku": null,
    "hepa_interval_months": null,
    "ideal_use": "Kleine beheizte Räume & Bäder bis 15 m² (37 m³) mit Schlauchanschluss",
    "official_source": "https://de.trotec.com/shop/luftentfeuchter-ttk-32-e.html",
    "checked": "2026-11-29"
  },
  {
    "id": "ttk-53-e",
    "brand": "Trotec",
    "name": "Trotec TTK 53 E",
    "tech": "compressor",
    "nominal_l_24h_30c_80rh": 16.0,
    "l_24h_20c_60rh": null,
    "watts_20c_60rh": 240,
    "l_24h_10c_60rh": null,
    "watts_10c_60rh": null,
    "missing_reason_10c": "Hersteller nennt bis 16 L/24h Nennklasse und 240 W bis 31 m²; kein 10-°C/60-%-Prüfpunkt veröffentlicht.",
    "min_recommended_temp_c": 15,
    "tank_l": 5.5,
    "noise_db_max": 48,
    "hose_port": true,
    "hose_included": false,
    "pump_option": false,
    "hepa_supported": false,
    "hepa_pack_sku": null,
    "hepa_interval_months": null,
    "ideal_use": "Wohnkeller ab 15 °C & Hauswirtschaftsräume bis 31 m² mit großem 5,5-L-Tank",
    "official_source": "https://de.trotec.com/shop/luftentfeuchter-ttk-53-e.html",
    "checked": "2026-11-29"
  },
  {
    "id": "ttk-66-e",
    "brand": "Trotec",
    "name": "Trotec TTK 66 E",
    "tech": "compressor",
    "nominal_l_24h_30c_80rh": 24.0,
    "l_24h_20c_60rh": null,
    "watts_20c_60rh": 440,
    "l_24h_10c_60rh": null,
    "watts_10c_60rh": null,
    "missing_reason_10c": "Herstellerblatt nennt bis 24 L/24h Nennleistung und 440 W bis 50 m²; kein 10-°C/60-%-Wert ausgewiesen.",
    "min_recommended_temp_c": 15,
    "tank_l": 3.0,
    "noise_db_max": 47,
    "hose_port": true,
    "hose_included": false,
    "pump_option": false,
    "hepa_supported": false,
    "hepa_pack_sku": null,
    "hepa_interval_months": null,
    "ideal_use": "Große beheizte Räume bis 50 m² (125 m³) & zügige Wäschetrocknung",
    "official_source": "https://de.trotec.com/shop/luftentfeuchter-ttk-66-e.html",
    "checked": "2026-11-29"
  },
  {
    "id": "comfee-mddf16",
    "brand": "Comfee",
    "name": "Comfee MDDF-16DEN7-WF",
    "tech": "compressor",
    "nominal_l_24h_30c_80rh": 16.0,
    "l_24h_20c_60rh": null,
    "watts_20c_60rh": 270,
    "l_24h_10c_60rh": null,
    "watts_10c_60rh": null,
    "missing_reason_10c": "Datenblatt gibt 16 L/24h bei 30 °C / 80 % rF an; 10-°C- und 20-°C-Entzugswerte sind nicht belegt.",
    "min_recommended_temp_c": 16,
    "tank_l": 3.0,
    "noise_db_max": 46,
    "hose_port": true,
    "hose_included": false,
    "pump_option": false,
    "hepa_supported": false,
    "hepa_pack_sku": null,
    "hepa_interval_months": null,
    "ideal_use": "Preisbewusste Einstiegsklasse für warme Wohnräume ab 16–18 °C",
    "official_source": "https://www.feelcomfee.com/de/produkte/klimatisieren-heizen/luftentfeuchter",
    "checked": "2026-11-25"
  },
  {
    "id": "bosch-d4000-eu",
    "brand": "Bosch",
    "name": "Bosch Dry 4000 (D4000-EU)",
    "tech": "compressor",
    "nominal_l_24h_30c_80rh": 16.0,
    "l_24h_20c_60rh": null,
    "watts_20c_60rh": 260,
    "l_24h_10c_60rh": null,
    "watts_10c_60rh": null,
    "missing_reason_10c": "Bosch nennt bis 16 L/Tag Nennwert (Art. 7733703558, EAN 4069143047774); 10-°C/60-%-Werte sind nicht dokumentiert.",
    "min_recommended_temp_c": 16,
    "tank_l": 2.5,
    "noise_db_max": 40,
    "hose_port": true,
    "hose_included": true,
    "pump_option": false,
    "hepa_supported": false,
    "hepa_pack_sku": null,
    "hepa_interval_months": null,
    "ideal_use": "Einfache 3-Modus-Bedienung (Auto / Nacht / Wäsche) im beheizten Wohnbereich",
    "official_source": "https://www.bosch-homecomfort.com/de/de/ocs/wohngebaeude/dry-4000-20990506-p/",
    "checked": "2026-11-26"
  }
];

const TCO_DEFAULTS = {
  strompreis_eur_kwh: 0.37,
  stunden_pro_tag: 6,
  tage_pro_jahr: 150,
};

function round(value, digits = 1) {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
}

function satHpa(tempC) {
  return 6.112 * Math.exp((17.62 * tempC) / (243.12 + tempC));
}

function invMagnusTempC(vapourHpa) {
  const safe = Math.max(vapourHpa, 0.05);
  const ln = Math.log(safe / 6.112);
  return (243.12 * ln) / (17.62 - ln);
}

function absHumidityGm3(tempC, rhPct) {
  const e = satHpa(tempC) * (rhPct / 100);
  return (216.7 * e) / (tempC + 273.15);
}

export function calculateDehumidifier3YearTco(args) {
  const tempC = args.raumtemperatur_c;
  const price = args.strompreis_eur_kwh ?? TCO_DEFAULTS.strompreis_eur_kwh;
  const hoursPerDay = args.stunden_pro_tag ?? TCO_DEFAULTS.stunden_pro_tag;
  const daysPerYear = args.tage_pro_jahr ?? TCO_DEFAULTS.tage_pro_jahr;
  const useHepa = args.hepa_kombibetrieb === true;
  const isLaundry = args.einsatzzweck === 'waesche';

  const isCold = tempC < 12;
  const isBorder = tempC >= 12 && tempC <= 15;
  const dutyFactor = isLaundry ? 0.85 : 0.72;
  const scheduledHoursYear = round(hoursPerDay * daysPerYear, 1);

  let bauartEmpfehlung = 'kompressor_mit_hygrostat_effizienter';
  let bauartBegruendung =
    'Ab >15 °C arbeiten Kompressor-Entfeuchter mit Hygrostat pro entzogenem Liter deutlich stromsparender als Adsorptionsgeräte.';
  let zweckParam = isLaundry ? 'waesche' : 'wohnraum';
  if (isCold) {
    bauartEmpfehlung = 'adsorption_unter_12c_bevorzugt';
    bauartBegruendung =
      'Unter 12 °C vereisen Standard-Kompressoren stark (eine 20-L-Kompressorklasse fällt bei 10 °C / 60 % rF auf 1,97–3,4 L/24h); Adsorptionsentfeuchter halten ~7,5–9 L/24h ohne Abtaupausen stabil.';
    zweckParam = 'keller_kalt';
  } else if (isBorder) {
    bauartEmpfehlung = 'uebergangszone_10c_datenblatt_pruefen';
    bauartBegruendung =
      'Übergangszone 12–15 °C: Nur Kompressoren mit dokumentiertem 10-°C-Prüfpunkt oder Adsorptionsgeräte wählen.';
    zweckParam = 'uebergang';
  }

  const ranked = DEHUM_MODELS.map(m => {
    const watts = (isCold || isBorder) && m.watts_10c_60rh !== null ? m.watts_10c_60rh : m.watts_20c_60rh;
    const extraction = isCold ? m.l_24h_10c_60rh : m.l_24h_20c_60rh;
    const kwh3yr = round(((watts * dutyFactor) / 1000) * hoursPerDay * daysPerYear * 3, 1);
    const strom3yrEur = round(kwh3yr * price, 2);
    const hepaPacks3yr = useHepa && m.hepa_supported ? 3 : 0;
    const costPerLitreCt =
      extraction !== null && extraction > 0
        ? round((((watts / 1000) * 24 * price) / extraction) * 100, 1)
        : null;

    let fitScore = 0;
    let geeignet = true;
    if (isCold) {
      if (m.tech === 'adsorption') {
        fitScore = 100 - watts * 0.05;
      } else if (m.l_24h_10c_60rh !== null) {
        fitScore = 60 + m.l_24h_10c_60rh * 5;
      } else {
        fitScore = 15;
        geeignet = false;
      }
    } else if (isBorder) {
      if (m.tech === 'adsorption' || m.l_24h_10c_60rh !== null) {
        fitScore = 90 - strom3yrEur * 0.05;
      } else {
        fitScore = 50 - strom3yrEur * 0.05;
      }
    } else {
      if (m.tech === 'compressor') {
        fitScore = 100 - strom3yrEur * 0.1 + (m.l_24h_20c_60rh !== null ? 12 : 0);
      } else {
        fitScore = 30 - strom3yrEur * 0.05;
      }
    }

    return {
      id: m.id,
      modell: m.name,
      bauart: m.tech,
      geeignet_fuer_temperatur: geeignet,
      watt_angesetzt: watts,
      entzug_l_24h_dokumentiert: extraction,
      nennwert_30c_80rh_l_24h: m.nominal_l_24h_30c_80rh,
      fehlender_10c_wert_grund: isCold && extraction === null ? m.missing_reason_10c : null,
      kwh_3_jahre_hygrostat: kwh3yr,
      stromkosten_3_jahre_eur: strom3yrEur,
      stromkosten_pro_liter_ct: costPerLitreCt,
      hepa_unterstuetzt: m.hepa_supported,
      hepa_3er_packs_3_jahre: hepaPacks3yr,
      hepa_ersatzfilter_bezeichnung: useHepa && m.hepa_supported ? m.hepa_pack_sku : null,
      tank_l: m.tank_l,
      schlauchanschluss: m.hose_port,
      schlauch_im_lieferumfang: m.hose_included,
      max_schalldruck_db_a: m.noise_db_max,
      einsatzbereich: m.ideal_use,
      official_source: m.official_source,
      source_checked: m.checked,
      _fit: fitScore,
    };
  })
    .sort((a, b) => b._fit - a._fit)
    .map(({ _fit, ...rest }) => rest);

  const qs = new URLSearchParams({
    temp_c: String(tempC),
    zweck: zweckParam,
    strom: String(price),
    stunden: String(hoursPerDay),
    tage: String(daysPerYear),
    hepa: useHepa ? '1' : '0',
    utm_source: 'mcp',
    utm_medium: 'agent_tool',
  });

  return {
    raumtemperatur_c: tempC,
    pruefpunkt_regime: isCold ? '10_c_60_rh_kaltbereich' : isBorder ? '12_15_c_uebergang' : '20_c_60_rh_wohnraum',
    strompreis_eur_kwh: price,
    geplante_stunden_pro_jahr: scheduledHoursYear,
    hygrostat_laufzeitfaktor: dutyFactor,
    hepa_kombibetrieb: useHepa,
    bauart_empfehlung: bauartEmpfehlung,
    bauart_begruendung: bauartBegruendung,
    mini_peltier_warnung:
      '23–25-W-Mini-Peltier-Geräte (~0,25 L/24h bei 25 °C) und Calciumchlorid-Granulat (~0,03–0,05 L/24h) sind für 2-Liter-Wäscheladungen oder Kellerräume physikalisch ungeeignet.',
    empfohlene_top_modelle: ranked.filter(r => r.geeignet_fuer_temperatur).slice(0, 4),
    alle_modelle_3_jahre_tco: ranked,
    assumption:
      'Rechnung mit dokumentierter Hersteller-Leistungsaufnahme und Hygrostat-Taktfaktor (0,72 Raumtrockenhaltung / 0,85 Wäschebetrieb). Fehlende 10-°C-/20-°C-Entzugswerte bleiben null; H13-HEPA-Verbrauch wird als physischer 3er-Pack-Bedarf (4-Monats-Intervall) ohne statische Händlerpreise ausgewiesen.',
    prefill_interactive_url: `https://getecoback.com/feuchte-entfeuchtung.html?${qs.toString()}#feuchte-workbench-app`,
  };
}

export function calculateWindowMoldRiskDin4108(args) {
  const roomC = args.raum_c;
  const roomRh = args.raum_rh_prozent;
  const surfC = args.oberflaeche_c;

  const eIn = satHpa(roomC) * (roomRh / 100);
  const dewPointC = round(invMagnusTempC(eIn), 1);
  const mold80C = round(invMagnusTempC(eIn / 0.8), 1);
  const surfaceRh = round(Math.min(100, (eIn / satHpa(surfC)) * 100), 1);
  const marginTo80K = round(surfC - mold80C, 1);
  const marginToDewK = round(surfC - dewPointC, 1);

  let risikoStufe = 'unter_80_prozent_schimmelschwelle';
  let bewertung =
    'Oberflächentemperatur liegt mindestens 2,0 K über der kritischen 80-%-Oberflächenfeuchte-Schwelle nach DIN 4108-2.';
  if (surfC <= dewPointC) {
    risikoStufe = 'akutes_kondenswasser_und_schimmelrisiko';
    bewertung =
      'Oberfläche liegt auf oder unter dem Taupunkt: Flüssiges Tauwasser fällt aus (z. B. Glasrand, EPDM-Fenstergummi oder ungedämmter Rollladenkasten).';
  } else if (surfC <= mold80C) {
    risikoStufe = 'schimmelrisiko_ab_80_prozent_oberflaechenfeuchte';
    bewertung =
      'Kein offenes Tropfwasser nötig: Die lokale Oberflächenfeuchte erreicht ≥80 % rF (DIN-4108-2-Schimmelkriterium). Sporen können trotz trocken wirkendem Glas auskeimen.';
  } else if (marginTo80K < 2.0) {
    risikoStufe = 'knappe_sicherheitsreserve';
    bewertung =
      'Knappe Reserve (<2,0 K zur 80-%-Schimmelgrenze): Nachtabsenkung, zugezogene Vorhänge oder Wäschetrocknen können die Schwelle unterschreiten.';
  }

  let lueftungsEffekt = null;
  if (args.aussen_c !== undefined && args.aussen_rh_prozent !== undefined) {
    const absIn = round(absHumidityGm3(roomC, roomRh), 2);
    const absOut = round(absHumidityGm3(args.aussen_c, args.aussen_rh_prozent), 2);
    const diff = round(absIn - absOut, 2);
    lueftungsEffekt = {
      absolut_innen_g_m3: absIn,
      absolut_aussen_g_m3: absOut,
      differenz_g_m3: diff,
      trocknet_durch_lueften: diff > 0.5,
      hinweis:
        diff > 0.5
          ? 'Außenluft ist absolut trockener: 5–10 Minuten Querlüften führt effektiv Wasserdampf ab.'
          : 'Außenluft ist ähnlich feucht oder feuchter (z. B. Sommerkeller / Regen): Lüften trocknet aktuell nicht; geschlossene Entfeuchtung prüfen.',
    };
  }

  const qs = new URLSearchParams({
    temp_c: String(roomC),
    rh: String(roomRh),
    wand_c: String(surfC),
    ...(args.aussen_c !== undefined ? { aussen_c: String(args.aussen_c) } : {}),
    ...(args.aussen_rh_prozent !== undefined ? { aussen_rh: String(args.aussen_rh_prozent) } : {}),
    utm_source: 'mcp',
    utm_medium: 'agent_tool',
  });

  return {
    raum_c: roomC,
    raum_rh_prozent: roomRh,
    oberflaeche_c: surfC,
    taupunkt_innen_c: dewPointC,
    schimmelgrenze_80rh_c: mold80C,
    oberflaechen_rh_prozent: surfaceRh,
    abstand_zu_taupunkt_k: marginToDewK,
    abstand_zu_80rh_schimmelgrenze_k: marginTo80K,
    risiko_stufe: risikoStufe,
    bewertung,
    ...(lueftungsEffekt ? { lueftungs_effekt: lueftungsEffekt } : {}),
    reinigungshinweis_epdm_gummi:
      'Sichtbares Tauwasser morgens trocken aufnehmen (Tuch oder Fenstersauger). Oberflächlichen Schimmel auf EPDM-/TPE-Fenstergummis mit 70–80 % Isopropanol abwischen — keine Essigsäure (pH-Verschiebung/Versprödung) und kein Chlorbleichmittel auf porösem Gummi. Ab >0,5 m² Befall Fachbetrieb/Hausverwaltung gemäß UBA-Schimmelleitfaden einschalten.',
    assumption:
      'Magnus-Näherung für zeitgleich gemessene Raumluft und Bauteiloberfläche sowie 80-%-Oberflächenfeuchte-Kriterium nach DIN 4108-2. Ersetzt kein Sachverständigengutachten zur Bausubstanz.',
    prefill_interactive_url: `https://getecoback.com/feuchte-entfeuchtung.html?${qs.toString()}#feuchte-workbench-app`,
  };
}

export const moistureTcoSuite = [
  {
    name: 'entfeuchter_3jahre_tco_und_bauart',
    description:
      '3-Jahres-Stromkosten, H13-HEPA-Filterbedarf und dokumentierte 10-°C-/20-°C-Entfeuchtungsleistung (Kompressor vs. Adsorption vs. Mini-Peltier-Warnung) für 12 DACH-Modelle berechnen — Calculate 3-year electricity TCO, HEPA filter packs, and 10 °C vs. 20 °C real extraction across 12 DACH dehumidifiers.',
    page: '/feuchte-entfeuchtung.html',
    required: ['raumtemperatur_c'],
    properties: {
      raumtemperatur_c: {
        type: 'number',
        description: 'Gemessene Temperatur am Aufstellort in °C (z. B. 10 für ungeheizten Keller, 20 für Wohnraum/Wäsche).',
        minimum: 1,
        maximum: 35,
      },
      einsatzzweck: {
        type: 'string',
        description: 'Optionaler Hauptzweck für den Hygrostat-Laufzeitfaktor (raum = 0.72, waesche = 0.85).',
        enum: ['raum', 'waesche'],
      },
      strompreis_eur_kwh: {
        type: 'number',
        description: 'Arbeitspreis Haushaltsstrom in EUR/kWh (Standard 0.37 laut BDEW-Referenz).',
        minimum: 0.05,
        maximum: 1.5,
      },
      stunden_pro_tag: {
        type: 'number',
        description: 'Geplante Betriebsstunden pro Tag (Standard 6).',
        minimum: 0.5,
        maximum: 24,
      },
      tage_pro_jahr: {
        type: 'number',
        description: 'Betriebstage pro Jahr (Standard 150).',
        minimum: 10,
        maximum: 365,
      },
      hepa_kombibetrieb: {
        type: 'boolean',
        description: 'Optional: true, wenn bei Kombigeräten dauerhaft ein H13-HEPA-Filter eingesetzt wird (weist 3-Jahres-Packbedarf aus).',
      },
    },
    calculate: calculateDehumidifier3YearTco,
    example: {
      args: {
        raumtemperatur_c: 10,
        strompreis_eur_kwh: 0.37,
        stunden_pro_tag: 6,
        tage_pro_jahr: 150,
        hepa_kombibetrieb: false,
      },
      expect: {
        pruefpunkt_regime: '10_c_60_rh_kaltbereich',
        bauart_empfehlung: 'adsorption_unter_12c_bevorzugt',
        geplante_stunden_pro_jahr: 900,
      },
    },
  },
  {
    name: 'fenster_kondenswasser_schimmelrisiko_check',
    description:
      'Magnus-Taupunkt, kritische 80-%-Oberflächenfeuchte-Schimmelschwelle nach DIN 4108-2 (z. B. 12,6 °C bei 20 °C / 50 % rF), Kondenswasserrisiko am Fensterrand/Rollladenkasten und EPDM-schonende Gummireinigung berechnen — Calculate Magnus dew point, DIN 4108-2 80% surface RH mold threshold, and EPDM window-gasket guidance.',
    page: '/guide/schimmel-am-fenstergummi-entfernen.html',
    required: ['raum_c', 'raum_rh_prozent', 'oberflaeche_c'],
    properties: {
      raum_c: {
        type: 'number',
        description: 'Raumlufttemperatur innen in °C (z. B. 20).',
        minimum: 2,
        maximum: 38,
      },
      raum_rh_prozent: {
        type: 'number',
        description: 'Relative Luftfeuchtigkeit innen in % (z. B. 58).',
        minimum: 10,
        maximum: 99,
      },
      oberflaeche_c: {
        type: 'number',
        description: 'Gemessene Temperatur am Glasrand, Fenstergummi, Fensterlaibung oder Rollladenkasten in °C (z. B. 11.5).',
        minimum: -15,
        maximum: 38,
      },
      aussen_c: {
        type: 'number',
        description: 'Optional: Außentemperatur in °C zur Prüfung, ob Stoßlüften absolut trocknet.',
        minimum: -25,
        maximum: 42,
      },
      aussen_rh_prozent: {
        type: 'number',
        description: 'Optional: Relative Außenluftfeuchte in % (zusammen mit aussen_c angeben).',
        minimum: 10,
        maximum: 100,
      },
    },
    calculate: calculateWindowMoldRiskDin4108,
    example: {
      args: {
        raum_c: 20,
        raum_rh_prozent: 50,
        oberflaeche_c: 12,
      },
      expect: {
        taupunkt_innen_c: 9.3,
        schimmelgrenze_80rh_c: 12.6,
        risiko_stufe: 'schimmelrisiko_ab_80_prozent_oberflaechenfeuchte',
      },
    },
  },
];
