# EcoBack Raumklima — MCP Server (v1.27.0)

**Zero-auth, deterministic MCP server for German (DACH) household physics, room climate, electricity costs, and exact appliance spare-part matching.**

- **Recommended Curated Profile (`?profile=curated` / `--curated`)**: **18 curated tools** (16 flagship calculators/matchers + 2 full-catalogue search/run tools) with full MCP 2026 annotations (`readOnlyHint`, `destructiveHint: false`, `idempotentHint`, `openWorldHint: false`), **4 offline evidence `resources`**, **6 bilingual `prompts`**, plus built-in search/execution across the full **<!-- count -->2035<!-- /count -->-tool** catalogue — no tool-list bloat, zero API keys, zero affiliate links in MCP payloads.
- **Full Catalogue**: [Searchable tool directory](https://getecoback.com/mcp.html#tools) · [Official MCP Registry (Hosted)](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.f-tiger%2Fhvac-btu-heat-klimaanlage/versions/latest) · [Official MCP Registry (Local MCPB)](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.f-tiger%2Fecoback-local-tools/versions/latest)

[Quickstart & Install](#connect) · [Curated 18-Tool Profile](#kuratiert) · [VS Code Setup](#lokales-ecoback-in-vs-code) · [Offline Resources](#quellen-fuer-einen-kalten-keller-offline-lesen) · [Find Tools Offline](#find-tools-offline) · [n8n Alerts](#automated-dew-point-and-mold-risk-alerts-n8n)

---

## Connect

### Recommended: Hosted Streamable HTTP (Curated 18 Tools + Resources + Prompts) {#kuratiert}

Works instantly in **Claude Code**, **Cursor**, **VS Code Copilot**, **Windsurf**, and any Streamable HTTP MCP client with zero installation:

```sh
claude mcp add --transport http getecoback "https://getecoback.com/mcp/v1?profile=curated"
```

```json
{
  "mcpServers": {
    "getecoback-curated": {
      "type": "http",
      "url": "https://getecoback.com/mcp/v1?profile=curated"
    }
  }
}
```

| Hosted Endpoint | Tools Exposed | Resources | Prompts | Best For |
|---|---:|---:|---:|---|
| `https://getecoback.com/mcp/v1?profile=curated` | **18** (16 flagship + search/run) | **4** | **6** | **Recommended** — Claude, Cursor, VS Code, ChatGPT |
| `https://getecoback.com/mcp/v1?profile=compact` | 2 (search + run) | 1 | 0 | Ultra-minimal context window |
| `https://getecoback.com/mcp/v1` | <!-- count -->2035<!-- /count --> (paginated) | 0 | 0 | Full-catalogue indexers & scripts |

### Local Stdio (`npx` or Git Clone, Zero Dependencies)

Run completely offline on Node.js 18+ (Node 22 recommended) with zero transitive npm dependencies:

```sh
# Recommended: curated 18 tools (16 flagship + search/run) + 4 resources + 6 prompts
npx -y github:f-tiger/getecoback-mcp --curated

# Full 2,033-tool local server (default)
npx -y github:f-tiger/getecoback-mcp
```

```json
{
  "mcpServers": {
    "getecoback": {
      "command": "npx",
      "args": ["-y", "github:f-tiger/getecoback-mcp", "--curated"]
    }
  }
}
```

Or clone once and point directly to `src/server.mjs`:

```json
{
  "mcpServers": {
    "getecoback": {
      "command": "node",
      "args": ["/absolute/path/to/getecoback-mcp/src/server.mjs", "--curated"]
    }
  }
}
```

### Offline MCPB Desktop Bundle

**[EcoBack MCPB 1.22.27 herunterladen](https://github.com/f-tiger/agi-site/releases/download/fleet-mcp-registry-2026-10-10/ecoback-local-tools-1.22.27.mcpb)**

Öffne die heruntergeladene `.mcpb`-Datei über die MCPB-Installation deines Clients (Node.js 22+). SHA-256: `2cda8432f85d35495d17f6c51eb5efe3ceed1958b00ade821fce9e6ac22fce06` · [Registrierte Version 1.22.27](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.f-tiger%2Fecoback-local-tools/versions/1.22.27).

<details>
<summary>Run the downloaded MCPB archive from a terminal</summary>

```sh
bundle='/path/to/the-downloaded.mcpb'
unzip -q "$bundle" -d ecoback-local
printf '%s\n' '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"entfeuchter_ablaufcheck","arguments":{"drain":"level_or_uphill","model":"meaco-one-20"}}}' | node ecoback-local/src/server.mjs
```

</details>

### Kompakter Einstieg für KI-Assistenten

Starte den Quellcode mit `--compact`, wenn dein MCP-Client maximal 2 Werkzeuge (`ecoback_werkzeug_finden` + `ecoback_werkzeug_ausfuehren`) laden soll, oder mit `--curated` für die 12 wichtigsten Direktrechner plus Katalogsuche:

```json
{
  "mcpServers": {
    "getecoback": {
      "command": "node",
      "args": ["/absolute/path/to/getecoback-mcp/src/server.mjs", "--compact"]
    }
  }
}
```

### Lokales EcoBack in VS Code

Öffne `MCP: Add Server` in VS Code (`Command (stdio)`) und nutze `node "/absoluter/pfad/zu/src/server.mjs" --curated` (oder `--compact` für das 2-Tool-Profil):

```json
{
  "mcpServers": {
    "ecoback": {
      "type": "stdio",
      "command": "node",
      "args": ["/absolute/path/to/getecoback-mcp/src/server.mjs", "--curated"]
    }
  }
}
```

Probiere im Chat: *„Nutze EcoBack. Der Wäschetrockner braucht 1,8 kWh pro Ladung, der Luftentfeuchter 1,2 kWh. Was kostet jede Variante bei 0,30 €/kWh?“* ([VS Code MCP docs](https://code.visualstudio.com/docs/agents/reference/mcp-configuration#_portable-configuration)).

### Quellen für einen kalten Keller offline lesen

Im `--curated`-Modus (und hosted unter `?profile=curated`) stellt EcoBack **4 werbefreie Offline-Ressourcen** über `resources/list` und `resources/read` bereit:

| Resource URI | Format | Contents |
|---|---|---|
| `ecoback://evidence/de/kellerentfeuchter` | `text/markdown` | 10 °C vs. 20 °C / 60 % rF dehumidifier proof points & drainage limits (also in `--compact` & default) |
| `ecoback://dataset/sizing-cc-by` | `application/json` | CC BY 4.0 sizing formulas (BTU/m², W/m², 16 A Schuko limit, Magnus constants) |
| `ecoback://catalog/winter-de-specs` | `text/markdown` | Verified DE manufacturer specs (dehumidifiers, smart radiator valves, zone warmth) |
| `ecoback://catalog/spare-parts-de` | `text/markdown` | Exact German spare-part nameplate mappings (Miele, Kärcher, Philips/Siemens/Bosch/De'Longhi) |

```sh
printf '%s\n' '{"jsonrpc":"2.0","id":1,"method":"resources/read","params":{"uri":"ecoback://evidence/de/kellerentfeuchter"}}' | node src/server.mjs --curated
```

### Find tools offline

Search all <!-- count -->2035<!-- /count --> local tools offline by German question or exact tool name:

```sh
node src/find-tools.mjs 'Kann ich den Abflussschlauch nach oben führen?'
node src/find-tools.mjs 'Im Schlafzimmer sind 20 Grad bei 60 % Luftfeuchtigkeit. Morgens hat die Innenscheibe 10 Grad.'
node src/find-tools.mjs --example entfeuchter_ablaufcheck
node src/find-tools.mjs --example waesche_trocknungskosten
```

---

## Flagship Tools (Curated Profile)

Every curated call returns deterministic `structuredContent`, `citation_url`, and a non-commercial `interactive_url` to the matching web calculator. Need one of the other **<!-- count -->2035<!-- /count -->** specialized tools? Call `ecoback_werkzeug_finden` + `ecoback_werkzeug_ausfuehren` or browse [getecoback.com/mcp.html#tools](https://getecoback.com/mcp.html#tools).

| Tool | What it answers |
|---|---|
<!-- tools:start -->
| `geraet_wahl` | Choose a next step for heat, damp/mould, cold or stale air. For hot rooms, check measured temperatures, safe ventilation and shading before choosing a cooling device. For cold rooms, distinguish an example from a measured area and check heat load and circuits at higher wattages. For damp rooms, measure first, investigate damage and compare cold-room or laundry conditions before buying; floor area alone cannot size a dehumidifier. Same decision rules as the website. |
| `entfeuchter_3jahre_tco_und_bauart` | Calculate 3-year electricity TCO, HEPA filter packs, and 10 °C vs. 20 °C real extraction across 12 DACH dehumidifiers. |
| `fenster_kondenswasser_schimmelrisiko_check` | Calculate Magnus dew point, DIN 4108-2 80% surface RH mold threshold, and EPDM window-gasket guidance. |
| `entfeuchter_ablaufcheck` | Check a German basement dehumidifier’s hose route, pump or tank options and cite evidence for the exact model. |
| `kellerentfeuchter_pruefpunkt_abgleichen` | Match a measured cellar condition to a documented German dehumidifier test point. |
| `taupunkt_lueften` | Compare outdoor dew point (Magnus approximation) with a wall estimate 2 °C below room temperature. A drying decision also needs indoor humidity and a measured coldest surface. |
| `fenster_oberflaeche_taucheck` | Calculate dew point and optionally compare a measured indoor surface. |
| `waesche_trocknungskosten` | Compare measured energy costs for equally dry laundry. |
| `thermostat_ventilabgleich` | Check a radiator valve against the selected model’s documentation. |
| `heizleistung_watt` | Rough whole-room estimate using floor area and actual insulation (60/80/100 W/m²), including cost per full-load hour. |
| `strommessung_hochrechnen` | Project meter readings across representative days. |
| `stromtarife_bonus_vergleichen` | Compare two electricity offers including one-time incentives and recurring costs. |
| `btu_empfehlung` | Estimate cooling capacity in BTU/h from room area and sun exposure, using the website's baseline of 340 BTU/h per m². Consider a detailed load calculation for large rooms. |
| `luftreiniger_ersatzfilter_zuordnung` | Resolve manufacturer-documented replacement filters for exact German models. |
| `typenschild_ersatzteil_zuordnung` | Resolve exact German appliance spare-part numbers, EANs, and radiator valve adapters from nameplate or flange mm. |
| `produktkategorie_modellvergleich` | Compare verified DACH household appliance specs, roles, and pre-purchase limits across 12 categories. |
| `ecoback_werkzeug_finden` | Find tools and reviewed guide sections. |
| `ecoback_werkzeug_ausfuehren` | Run a matching EcoBack tool with your own inputs. |
<!-- tools:end -->

### Built-in Prompts (`prompts/list` in Curated Mode)

1. `keller-feuchte-diagnose` — Cold basement humidity, 10 °C vs. 20 °C extraction & drain check
2. `fenster-kondenswasser-check` — Indoor window glass dew-point margin check
3. `thermostat-ventil-passform` — Smart radiator thermostat valve thread & hub verification
4. `waesche-winter-kostenvergleich` — Winter laundry drying cost comparison per load
5. `stromfresser-hochabrechnung` — Plug-in meter extrapolation & tariff audit
6. `ersatzteil-typenschild-check` — Exact spare-part matching strictly from appliance nameplate

---

## AgentReady & Machine-Readable Endpoints

| Endpoint | Purpose |
|---|---|
| [`/.well-known/ai-catalog.json`](https://getecoback.com/.well-known/ai-catalog.json) | AgentReady machine catalog (MCP profiles, Markdown mirrors, open data, policies) |
| [`/SKILL.md`](https://getecoback.com/SKILL.md) | Reusable agent skill instructions for Claude Code, Cursor, and Codex |
| [`/.well-known/mcp.json`](https://getecoback.com/.well-known/mcp.json) | Standard MCP discovery manifest (`getecoback-curated`, `getecoback-compact`, `getecoback-raumklima`) |
| [`/llms.txt`](https://getecoback.com/llms.txt) · [`/llms-full.txt`](https://getecoback.com/llms-full.txt) | `llmstxt.org` site map and full plain-text guide corpus |
| `Accept: text/markdown` + RFC 8288 `Link` | Every HTML guide advertises its Markdown mirror via `Link` header and serves clean Markdown on content negotiation |
| [`/api/strom`](https://getecoback.com/api/strom) · [`/api/feuchte`](https://getecoback.com/api/feuchte) · [`/api/heat`](https://getecoback.com/api/heat) | Live German EPEX electricity prices, regional dew-point snapshot, and heat outlook |

```sh
curl -H "Accept: text/markdown" https://getecoback.com/guide/btu-rechner.html
```

---

## Automated Dew-Point and Mold Risk Alerts (`n8n`) {#automated-dew-point-and-mold-risk-alerts-n8n}

Import [`templates/n8n/de-dewpoint-mold-alert.json`](templates/n8n/de-dewpoint-mold-alert.json) into `n8n` and configure `ALERT_WEBHOOK_URL` to combine live German outdoor dew-point telemetry (`GET https://getecoback.com/api/feuchte`) with DIN 4108-2 80% surface-RH condensation risk checks (`POST https://getecoback.com/mcp/v1?profile=curated` -> `fenster_kondenswasser_schimmelrisiko_check`) and receive canonical interactive calculator links whenever cellar-ventilation or mold-threshold alerts trigger.

---

## Trust, Privacy & Licence

- **Zero affiliate links in MCP payloads**: Tool outputs, resources, and prompts contain only canonical `getecoback.com` documentation links and manufacturer proof URLs.
- **No fabricated measurements**: Missing room temperatures, wattage readings, or ambiguous model codes (e.g. "Miele C2" without Compact/Complete) return explicit unknown/clarification states.
- **Tests**: `npm run test:local` verifies stdio + deterministic examples offline; `npm run test:hosted` checks live hosted parity; `npm test` runs all suites.
- **Licence**: Documentation **CC BY 4.0** (attribution to [getecoback.com](https://getecoback.com)); `sync.mjs` additionally MIT. See [LICENSE](LICENSE). Not engineering, legal, or subsidy advice.
