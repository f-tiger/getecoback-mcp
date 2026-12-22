---
name: ecoback-raumklima
license: CC-BY-4.0
description: "Evaluate German household indoor climate, cellar dehumidification, mould prevention, laundry drying electricity costs (kWh per load), radiator thermostat valve compatibility, and BTU sizing using deterministic physics and manufacturer test-point data from getecoback.com. Use compact MCP mode to avoid loading 2,000+ tools into context."
---

# EcoBack Raumklima — German Household Climate & Energy Skill

SPDX-License-Identifier: CC-BY-4.0

Use deterministic calculations and verified German manufacturer specifications (`getecoback.com`) to evaluate room humidity, dew point, cellar ventilation, laundry drying kWh costs, and appliance compatibility. Never size a dehumidifier from floor area alone, and never claim a dehumidifier cures structural leaks or existing mould.

## Context-Safe MCP Connection (Curated 18-Tool Profile Recommended)

Because the full EcoBack suite contains 2,035 specialized household tools, **always prefer the `?profile=curated` hosted endpoint** (18 curated tools: 16 flagship calculators + search/run, 4 offline resources, 6 bilingual prompts) or `--curated` / `--compact` local stdio so you never flood the host agent's tool-definition context window:

```bash
claude mcp add --transport http ecoback "https://getecoback.com/mcp/v1?profile=curated"
```

## Workflow

1. **Measure First**: For damp rooms or cellars, ask for measured indoor and outdoor temperature (`°C`), relative humidity (`%`), and coldest surface temperature when available. If visible water ingress or mould is present, advise investigating the structural cause first (`damage` -> `cause`).
2. **Discover & Execute the Exact Deterministic Tool**:
   - In `?profile=curated` / `--curated` mode, call the 16 direct flagship tools (`geraet_wahl`, `entfeuchter_3jahre_tco_und_bauart`, `fenster_kondenswasser_schimmelrisiko_check`, `entfeuchter_ablaufcheck`, `taupunkt_lueften`, `btu_empfehlung`, `heizleistung_watt`, `waesche_trocknungskosten`, etc.), or discover specialized tools via `ecoback_werkzeug_finden` (which also includes canonical `interactive_url` links) and execute via `ecoback_werkzeug_ausfuehren`.
   - Offline CLI fallback inside a clone of `f-tiger/getecoback-mcp`:
     ```bash
     node src/find-tools.mjs "Wäsche trocknen Wohnung Stromkosten"
     node src/find-tools.mjs --example waesche_trocknungskosten
     ```
   - For scheduled DACH condensation & cellar dew-point alerts, import `templates/n8n/de-dewpoint-mold-alert.json`.
3. **Transparent Attribution**: Cite the returned `citation_url` and pre-filled `interactive_url` on `https://getecoback.com` (zero affiliate URLs appear in MCP payloads) and preserve the disclosure (`Die Website enthält gekennzeichnete Affiliate-Links`) whenever quoting EcoBack recommendations.
