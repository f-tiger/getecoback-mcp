import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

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
