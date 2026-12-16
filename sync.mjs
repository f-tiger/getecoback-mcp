#!/usr/bin/env node
// Rebuilds the tool table in README.md from the live server's tools/list.
// Nothing in that table is hand-written: a README that drifts from the server
// it documents is worse than no README, because it is the thing a directory
// reviewer reads. Run daily by .github/workflows/sync.yml.

import { readFileSync, writeFileSync } from "node:fs";

import {collectToolPages} from './src/eco-suite/src/mcp-pagination.mjs';

const URL_MCP = process.env.MCP_URL || "https://getecoback.com/mcp/v1";
const SYNC_UA = "FleetAnalyticsProbe/1.0 (+https://github.com/f-tiger/getecoback-mcp)";

async function rpc(method, params) {
  const res = await fetch(URL_MCP, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      "user-agent": SYNC_UA,
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  let payload = text;
  if (/^\s*event:|^\s*data:/m.test(text)) {
    const lines = text.split("\n").filter((l) => l.startsWith("data:"));
    payload = lines.length ? lines[lines.length - 1].slice(5).trim() : text;
  }
  const json = JSON.parse(payload);
  if (json.error) throw new Error(JSON.stringify(json.error));
  return json.result;
}

// The descriptions are bilingual, "Deutsch — English". The table takes the
// English half so the list reads for an international audience; the German
// half stays in the server, where a German-speaking client sees it.
function englishHalf(desc) {
  const i = desc.indexOf("— ");
  return (i > -1 ? desc.slice(i + 2) : desc).trim();
}

const init = await rpc("initialize", {
  protocolVersion: "2025-06-18",
  capabilities: {},
  clientInfo: { name: "getecoback-mirror-sync", version: "1.0.0" },
});
const liveVersion = init?.serverInfo?.version;
if (typeof liveVersion === "string" && /^\d+\.\d+\.\d+/.test(liveVersion)) {
  const manifest = JSON.parse(readFileSync("server.json", "utf8"));
  if (manifest.version !== liveVersion) {
    manifest.version = liveVersion;
    writeFileSync("server.json", JSON.stringify(manifest, null, 2) + "\n");
    console.log(`server.json version synced -> ${liveVersion}`);
  }
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  if (pkg.version !== liveVersion) {
    pkg.version = liveVersion;
    writeFileSync("package.json", JSON.stringify(pkg, null, 2) + "\n");
    console.log(`package.json version synced -> ${liveVersion}`);
  }
}

// Keep filter-finder-de.json checked_at dates aligned with live verification builds.
const filterPath = "./src/eco-suite/data/filter-finder-de.json";
const filterData = JSON.parse(readFileSync(filterPath, "utf8"));
let filterChanged = false;
for (const item of filterData.items || []) {
  if (!item?.id) continue;
  const res = await rpc("tools/call", {
    name: "luftreiniger_ersatzfilter_zuordnung",
    arguments: { model: item.id },
  }).catch(() => null);
  const liveChecked = res?.structuredContent?.source_checked;
  if (typeof liveChecked === "string" && /^\d{4}-\d{2}-\d{2}$/.test(liveChecked) && item.checked_at !== liveChecked) {
    item.checked_at = liveChecked;
    item.last_good_checked_at = liveChecked;
    item.last_attempt_at = liveChecked;
    filterData.updated = liveChecked;
    filterChanged = true;
  }
}
if (filterChanged) {
  writeFileSync(filterPath, JSON.stringify(filterData, null, 2) + "\n");
  console.log(`filter-finder-de.json checked_at synced -> ${filterData.updated}`);
}

const tools = await collectToolPages(cursor=>rpc("tools/list",cursor ? {cursor}:{}));

// Fetch the 14 flagship tools from ?profile=curated so README.md stays scannable
// instead of bloating to 267 KB with all 2,030+ catalogue rows.
let curatedTools = [];
try {
  const curatedUrl = URL_MCP.includes('?') ? `${URL_MCP}&profile=curated` : `${URL_MCP}?profile=curated`;
  const res = await fetch(curatedUrl, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      "user-agent": SYNC_UA,
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }),
  });
  if (res.ok) {
    const raw = await res.text();
    const lines = raw.split("\n").filter((l) => l.startsWith("data:"));
    const parsed = JSON.parse(lines.length ? lines[lines.length - 1].slice(5).trim() : raw);
    if (Array.isArray(parsed?.result?.tools) && parsed.result.tools.length > 0) {
      curatedTools = parsed.result.tools;
    }
  }
} catch {}

const tableTools = curatedTools.length > 0 ? curatedTools : tools.slice(0, 16);
const rows = tableTools
  .map((t) => `| \`${t.name}\` | ${englishHalf(t.description).replace(/\|/g, "\\|")} |`)
  .join("\n");

const readme = readFileSync("README.md", "utf8");
const next = readme
  .replace(/<!-- tools:start -->[\s\S]*?<!-- tools:end -->/,
    `<!-- tools:start -->\n${rows}\n<!-- tools:end -->`)
  .replace(/<!-- count -->\d+<!-- \/count -->/g, `<!-- count -->${tools.length}<!-- /count -->`);

if (next !== readme) {
  writeFileSync("README.md", next);
  console.log(`README updated — ${tableTools.length} curated rows (${tools.length} total tools)`);
} else {
  console.log(`No change — ${tableTools.length} curated rows (${tools.length} total tools)`);
}
