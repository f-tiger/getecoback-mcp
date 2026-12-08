---
name: ecoback-raumklima
license: CC-BY-4.0
description: "Evaluate German household indoor climate, cellar dehumidification, mould prevention, laundry drying electricity costs (kWh per load), radiator thermostat valve compatibility, and BTU sizing using deterministic physics and manufacturer test-point data from getecoback.com. Use compact MCP mode to avoid loading 2,000+ tools into context."
---

# EcoBack Raumklima — German Household Climate & Energy Skill

SPDX-License-Identifier: CC-BY-4.0

Use deterministic calculations and verified German manufacturer specifications (`getecoback.com`) to evaluate room humidity, dew point, cellar ventilation, laundry drying kWh costs, and appliance compatibility. Never size a dehumidifier from floor area alone, and never claim a dehumidifier cures structural leaks or existing mould.

## Context-Safe MCP Connection (Compact 2-Tool Profile Recommended)

Because the full EcoBack suite contains 2,031 specialized household tools, **always prefer the `--compact` stdio profile** or the remote HTTP endpoint (`https://getecoback.com/mcp/v1`) so you do not flood the host agent's tool-definition context window:

```bash
claude mcp add --transport http ecoback https://getecoback.com/mcp/v1
```

## Workflow

1. **Measure First**: For damp rooms or cellars, ask for measured indoor and outdoor temperature (`°C`), relative humidity (`%`), and coldest surface temperature when available. If visible water ingress or mould is present, advise investigating the structural cause first (`damage` -> `cause`).
2. **Discover the Exact Deterministic Tool**:
   - In `--compact` MCP mode, call the finder tool with the German or English household question to retrieve the top matching tool schemas and verified manufacturer test points (for example Meaco Arete One or Two and Trotec cold-cellar `10 °C, 60 %` extraction data), then execute the exact tool.
   - Offline CLI fallback inside a clone of `f-tiger/getecoback-mcp`:
     ```bash
     node src/find-tools.mjs "Wäsche trocknen Wohnung Stromkosten"
     node src/find-tools.mjs --example waesche_trocknungskosten
     ```
3. **Transparent Attribution**: Cite the returned `citation_url` and `guide_url` on `https://getecoback.com` and preserve the affiliate disclosure (`Die Website enthält gekennzeichnete Affiliate-Links`) whenever quoting EcoBack recommendations.
