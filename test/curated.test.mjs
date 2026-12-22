import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { callCuratedTool } from '../src/curated-tools.mjs';

const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const serverPath = fileURLToPath(new URL('../src/server.mjs', import.meta.url));

function runCurated(requests) {
  const payload = requests.map((r, i) => JSON.stringify({ jsonrpc: '2.0', id: i + 1, ...r })).join('\n') + '\n';
  const res = spawnSync(process.execPath, [serverPath, '--curated'], {
    input: payload,
    encoding: 'utf8',
    timeout: 15000,
  });
  assert.equal(res.status, 0, res.stderr);
  return res.stdout.trim().split('\n').map(line => JSON.parse(line));
}

test('--curated initialize advertises tools, resources, prompts and v1.27.0', () => {
  const [init] = runCurated([{ method: 'initialize', params: { protocolVersion: '2025-06-18' } }]);
  assert.equal(init.result.serverInfo.name, 'getecoback-raumklima');
  assert.equal(init.result.serverInfo.version, version);
  assert.deepEqual(init.result.capabilities, { tools: {}, resources: {}, prompts: {} });
  assert.match(init.result.instructions, /18 flagship/i);
});

test('--curated tools/list returns exactly 18 tools with full MCP 2026 read-only annotations', () => {
  const [list] = runCurated([{ method: 'tools/list', params: {} }]);
  const tools = list.result.tools;
  assert.equal(tools.length, 18);
  assert.equal(list.result.nextCursor, undefined);
  for (const tool of tools) {
    assert.equal(tool.annotations?.readOnlyHint, true, tool.name);
    assert.equal(tool.annotations?.destructiveHint, false, tool.name);
    assert.equal(tool.annotations?.idempotentHint, true, tool.name);
    assert.equal(tool.annotations?.openWorldHint, false, tool.name);
    assert.ok(typeof tool.annotations?.title === 'string' && tool.annotations.title.length > 5, tool.name);
  }
});

test('--curated resources/list & resources/read serve 4 non-commercial offline resources', () => {
  const [list] = runCurated([{ method: 'resources/list', params: {} }]);
  const uris = list.result.resources.map(r => r.uri);
  assert.equal(uris.length, 4);
  assert.deepEqual(uris, [
    'ecoback://evidence/de/kellerentfeuchter',
    'ecoback://dataset/sizing-cc-by',
    'ecoback://catalog/winter-de-specs',
    'ecoback://catalog/spare-parts-de',
  ]);
  const reads = runCurated(uris.map(uri => ({ method: 'resources/read', params: { uri } })));
  for (const r of reads) {
    assert.equal(r.error, undefined);
    const text = r.result.contents[0].text;
    assert.ok(text.length > 200);
    assert.doesNotMatch(text, /amazon\.|amzn\.|tag=getecoback-21/i);
  }
});

test('--curated prompts/list & prompts/get serve 6 bilingual workflow prompts', () => {
  const [list] = runCurated([{ method: 'prompts/list', params: {} }]);
  const prompts = list.result.prompts;
  assert.equal(prompts.length, 6);
  const calls = prompts.map(p => ({
    method: 'prompts/get',
    params: {
      name: p.name,
      arguments: p.name === 'ersatzteil-typenschild-check' ? { geraet_typenschild: 'Miele Compact C2' } : {},
    },
  }));
  calls.push({ method: 'prompts/get', params: { name: 'ersatzteil-typenschild-check', arguments: {} } });
  const replies = runCurated(calls);
  for (let i = 0; i < prompts.length; i++) {
    assert.equal(replies[i].error, undefined, prompts[i].name);
    assert.equal(replies[i].result.messages[0].role, 'user');
    assert.doesNotMatch(replies[i].result.messages[0].content.text, /amazon\.|tag=getecoback-21/i);
  }
  assert.equal(replies.at(-1).error?.code, -32602);
});

test('--curated executes direct flagship tools & runner delegation with interactive_url', () => {
  const [direct, runner] = runCurated([
    {
      method: 'tools/call',
      params: { name: 'fenster_oberflaeche_taucheck', arguments: { room_c: 20, room_rh_pct: 60, surface_c: 10 } },
    },
    {
      method: 'tools/call',
      params: {
        name: 'ecoback_werkzeug_ausfuehren',
        arguments: { name: 'duschdurchfluss_messen', eingaben: { litres: 2.25, seconds: 15 } },
      },
    },
  ]);
  assert.equal(direct.result.isError, false);
  assert.match(direct.result.structuredContent.interactive_url, /^https:\/\/getecoback\.com\/guide\/fenster-beschlagen-innen\.html/);
  assert.doesNotMatch(JSON.stringify(direct.result), /amazon\.|amzn\.|tag=getecoback-21/i);

  assert.equal(runner.result.isError, false);
  assert.match(runner.result.structuredContent.interactive_url, /^https:\/\/getecoback\.com\//);
  assert.doesNotMatch(JSON.stringify(runner.result), /amazon\.|amzn\.|tag=getecoback-21/i);
});

test('--curated all 16 direct tools emit canonical getecoback.com interactive_url with utm_source=mcp and zero affiliate links', () => {
  const sampleCalls = [
    { name: 'geraet_wahl', arguments: { problem: 'feucht_schimmel' } },
    { name: 'entfeuchter_3jahre_tco_und_bauart', arguments: { raumtemperatur_c: 10, strompreis_eur_kwh: 0.37, stunden_pro_tag: 6, tage_pro_jahr: 150, hepa_kombibetrieb: false } },
    { name: 'fenster_kondenswasser_schimmelrisiko_check', arguments: { raum_c: 20, raum_rh_prozent: 50, oberflaeche_c: 12 } },
    { name: 'entfeuchter_ablaufcheck', arguments: { drain: 'level_or_uphill', model: 'meaco-one-20' } },
    { name: 'kellerentfeuchter_pruefpunkt_abgleichen', arguments: { modell: 'meaco-one-20', temperatur_c: 10, relative_feuchte_pct: 60, wiederholt_gemessen: true, befund: 'feuchte_auffaellig' } },
    { name: 'taupunkt_lueften', arguments: { aussen_temp_c: 18, aussen_luftfeuchte_prozent: 80, innen_temp_c: 20 } },
    { name: 'fenster_oberflaeche_taucheck', arguments: { room_c: 20, room_rh_pct: 60, surface_c: 10 } },
    { name: 'waesche_trocknungskosten', arguments: { dryer: 2, dehum: 1, price: 0.3, comparable: false } },
    { name: 'thermostat_ventilabgleich', arguments: { model: 'tado-v3', valve: 'heimeier-m30' } },
    { name: 'heizleistung_watt', arguments: { qm: 20, daemmung: 'mittel', strompreis_euro_kwh: 0.32 } },
    { name: 'strommessung_hochrechnen', arguments: { kwh: 2, hours: 24, days: 100, price: 0.3 } },
    { name: 'stromtarife_bonus_vergleichen', arguments: { jahresverbrauch_kwh: 2500, arbeit_a: 0.32, grund_a: 100, bonus_a: 0, arbeit_b: 0.3, grund_b: 180, bonus_b: 100, wechselkosten: 0 } },
    { name: 'btu_empfehlung', arguments: { qm: 22, sonne: 'normal' } },
    { name: 'luftreiniger_ersatzfilter_zuordnung', arguments: { model: 'beurer-lr401' } },
    { name: 'typenschild_ersatzteil_zuordnung', arguments: { suchanfrage: 'Miele Compact C2' } },
    { name: 'produktkategorie_modellvergleich', arguments: { kategorie: 'fenstersauger' } },
  ];
  assert.equal(sampleCalls.length, 16);
  const replies = runCurated(sampleCalls.map(params => ({ method: 'tools/call', params })));
  for (let i = 0; i < sampleCalls.length; i++) {
    const name = sampleCalls[i].name;
    const res = replies[i].result;
    assert.equal(res.isError, false, `Expected success for ${name}: ${JSON.stringify(res)}`);
    const url = res.structuredContent?.interactive_url;
    assert.equal(typeof url, 'string', `Missing interactive_url for ${name}`);
    assert.match(url, /^https:\/\/getecoback\.com\//, `Invalid host for ${name}: ${url}`);
    assert.match(url, /utm_source=mcp/, `Missing utm_source=mcp for ${name}: ${url}`);
    assert.doesNotMatch(JSON.stringify(res), /amazon\.|amzn\.|tag=getecoback-21/i, `Affiliate link leak in ${name}`);
  }
});

test('--curated geraet_wahl branches interactive_url accurately across heat, cold, stale air, and moisture scenarios', () => {
  const cases = [
    { args: { problem: 'zu_heiss' }, expectPattern: /^https:\/\/getecoback\.com\/guide\/btu-rechner\.html\?/ },
    { args: { problem: 'zu_heiss', qm: 20 }, expectPattern: /^https:\/\/getecoback\.com\/guide\/klimaanlage-20-qm\.html\?/ },
    { args: { problem: 'zu_heiss', qm: 70 }, expectPattern: /^https:\/\/getecoback\.com\/guide\/btu-rechner\.html\?.*#hohe-kuehllast$/ },
    { args: { problem: 'zu_kalt', qm: 18 }, expectPattern: /^https:\/\/getecoback\.com\/guide\/infrarotheizung-watt-rechner\.html\?/ },
    { args: { problem: 'stickige_luft' }, expectPattern: /^https:\/\/getecoback\.com\/guide\/luftentfeuchter-oder-luftreiniger\.html\?/ },
    { args: { problem: 'feucht_schimmel', purpose: 'laundry', humidity: 'high', temperature: 'warm' }, expectPattern: /^https:\/\/getecoback\.com\/waeschetrockner-oder-luftentfeuchter\.html\?.*#laundry-check$/ },
    { args: { problem: 'feucht_schimmel', purpose: 'room', humidity: 'high', temperature: 'cold' }, expectPattern: /^https:\/\/getecoback\.com\/guide\/luftentfeuchter-keller\.html\?/ },
    { args: { problem: 'feucht_schimmel', purpose: 'damage' }, expectPattern: /^https:\/\/getecoback\.com\/guide\/luftentfeuchter-gegen-schimmel\.html\?/ },
    { args: { problem: 'feucht_schimmel' }, expectPattern: /^https:\/\/getecoback\.com\/guide\/luftentfeuchter-ratgeber\.html\?.*#eb-moisture-choice$/ },
  ];
  const replies = runCurated(cases.map(c => ({ method: 'tools/call', params: { name: 'geraet_wahl', arguments: c.args } })));
  for (let i = 0; i < cases.length; i++) {
    const res = replies[i].result;
    assert.equal(res.isError, false);
    assert.match(res.structuredContent.interactive_url, cases[i].expectPattern, JSON.stringify(cases[i].args));
    assert.doesNotMatch(JSON.stringify(res), /amazon\.|amzn\.|tag=getecoback-21/i);
  }
});

test('--curated ecoback_werkzeug_finden enriches hits with canonical interactive_url and runner maps legacy calculators', () => {
  const [found, seal, power] = runCurated([
    { method: 'tools/call', params: { name: 'ecoback_werkzeug_finden', arguments: { frage: 'Fensterabdichtung Klimaanlage' } } },
    { method: 'tools/call', params: { name: 'ecoback_werkzeug_ausfuehren', arguments: { name: 'fensterabdichtung_laenge', eingaben: { breite_cm: 90, hoehe_cm: 120, fenstertyp: 'kipp' } } } },
    { method: 'tools/call', params: { name: 'ecoback_werkzeug_ausfuehren', arguments: { name: 'klimaanlage_stromkosten', eingaben: { watt: 1000, stunden_pro_tag: 5, strompreis_euro_kwh: 0.35 } } } },
  ]);
  assert.equal(found.result.isError, false);
  assert.ok(found.result.structuredContent.tools.length > 0);
  for (const hit of found.result.structuredContent.tools) {
    assert.match(hit.interactive_url, /^https:\/\/getecoback\.com\/.*utm_source=mcp/);
  }
  assert.doesNotMatch(JSON.stringify(found.result), /amazon\.|amzn\.|tag=getecoback-21/i);

  assert.equal(seal.result.isError, false);
  assert.match(seal.result.structuredContent.interactive_url, /^https:\/\/getecoback\.com\/guide\/fensterabdichtung-klimaanlage\.html\?.*utm_source=mcp/);
  assert.equal(power.result.isError, false);
  assert.match(power.result.structuredContent.interactive_url, /^https:\/\/getecoback\.com\/guide\/stromkosten-rechner\.html\?.*utm_source=mcp/);
});

test('templates/n8n/de-dewpoint-mold-alert.json is valid n8n workflow JSON with zero secrets or affiliate URLs', () => {
  const raw = readFileSync(new URL('../templates/n8n/de-dewpoint-mold-alert.json', import.meta.url), 'utf8');
  const wf = JSON.parse(raw);
  assert.ok(Array.isArray(wf.nodes) && wf.nodes.length >= 5);
  assert.equal(typeof wf.connections, 'object');
  assert.equal(wf.active, false);
  assert.match(raw, /https:\/\/getecoback\.com\/api\/feuchte/);
  assert.match(raw, /https:\/\/getecoback\.com\/mcp\/v1\?profile=curated/);
  assert.match(raw, /\$env\.ALERT_WEBHOOK_URL/);
  assert.doesNotMatch(raw, /amazon\.|amzn\.|tag=getecoback-21/i);
  assert.doesNotMatch(raw, /hooks\.slack\.com\/services\/T[A-Z0-9]+/i);
});

test('eco-evaluate-alert runtime logic matches real fenster_kondenswasser_schimmelrisiko_check outputs across safe, mold-risk, humid-outdoor, and degraded states', async () => {
  const wf = JSON.parse(
    readFileSync(new URL('../templates/n8n/de-dewpoint-mold-alert.json', import.meta.url), 'utf8')
  );
  const evalNode = wf.nodes.find((n) => n.id === 'eco-evaluate-alert');
  assert.ok(evalNode?.parameters?.jsCode, 'Missing eco-evaluate-alert code node');
  const runEval = new Function('$', '$input', evalNode.parameters.jsCode);

  const invoke = (feuchteJson, mcpToolResult) => {
    const mockDollar = () => ({ first: () => ({ json: feuchteJson }) });
    const mockInput = { first: () => ({ json: { result: mcpToolResult } }) };
    return runEval(mockDollar, mockInput)[0].json;
  };

  // 1. Safe dry room (20°C, 40% RH, 19°C surface) + safe outdoor level 1 -> MUST NOT alert
  const safeRoomTool = await callCuratedTool('fenster_kondenswasser_schimmelrisiko_check', {
    raum_c: 20,
    raum_rh_prozent: 40,
    oberflaeche_c: 19,
    aussen_c: 10,
    aussen_rh_prozent: 50,
  });
  assert.equal(safeRoomTool.isError, false);
  assert.equal(safeRoomTool.structuredContent.risiko_stufe, 'unter_80_prozent_schimmelschwelle');
  const safeOut = invoke(
    { ok: true, level: 1, region: 'Berlin', temp: 10, rh: 50, dew: 0.1 },
    safeRoomTool
  );
  assert.equal(safeOut.shouldAlert, false);
  assert.equal(safeOut.riskStage, 'unter_80_prozent_schimmelschwelle');

  // 2. Cold damp wall (20°C, 70% RH, 12°C surface) + outdoor level 1 -> MUST alert
  const dampWallTool = await callCuratedTool('fenster_kondenswasser_schimmelrisiko_check', {
    raum_c: 20,
    raum_rh_prozent: 70,
    oberflaeche_c: 12,
    aussen_c: 10,
    aussen_rh_prozent: 50,
  });
  assert.equal(dampWallTool.isError, false);
  const dampOut = invoke(
    { ok: true, level: 1, region: 'Berlin', temp: 10, rh: 50, dew: 0.1 },
    dampWallTool
  );
  assert.equal(dampOut.shouldAlert, true);

  // 3. Humid outdoor dew point (level 2) + safe dry room -> MUST alert
  const humidOutdoorOut = invoke(
    { ok: true, level: 2, region: 'Hamburg', temp: 22, rh: 78, dew: 18.0 },
    safeRoomTool
  );
  assert.equal(humidOutdoorOut.shouldAlert, true);

  // 4. Degraded outdoor feed (ok: false, level: 0) -> MUST NOT alert
  const degradedOut = invoke({ ok: false, level: 0 }, dampWallTool);
  assert.equal(degradedOut.shouldAlert, false);
});

