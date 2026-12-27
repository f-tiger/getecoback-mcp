#!/usr/bin/env node
// Pulls the CC-BY-4.0 German Winter Dehumidifier 10C Basement TCO & Heating COP
// benchmark dataset from f-tiger/agi-site and writes WINTER_TCO_BENCHMARK.md.
import { writeFileSync } from "node:fs";

const url =
  "https://raw.githubusercontent.com/f-tiger/getecoback-mcp/main/datasets/de-winter-energy-tco-2027/README.md";
const res = await fetch(url, {
  headers: {
    "user-agent": "FleetAnalyticsProbe/1.0 (+https://github.com/f-tiger/getecoback-mcp)",
  },
});
if (!res.ok) {
  console.log(`WARN: ${url} -> HTTP ${res.status} (skipping until upstream dataset lands on main)`);
  process.exit(0);
}
const md = await res.text();
if (md.includes("getecoback.com/leaderboard/tco-entfeuchter-2026.html")) {
  writeFileSync("WINTER_TCO_BENCHMARK.md", md);
  console.log("synced WINTER_TCO_BENCHMARK.md");
}
