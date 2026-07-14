# FACLon × Inteplast — Stretch Film Yield & Performance Command Center

A two-page interactive sales-demo dashboard for FACLon Labs, built around a
representative high-volume stretch-film extrusion line (SF-02, 30M lb/year).

> **Illustrative simulated operating scenario — not actual Inteplast performance data.**
> All numbers are demo assumptions; nothing here is a claim about Inteplast's
> current operations or a FACLon price quotation.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:5173. No backend, no API keys — all data is simulated
locally by a deterministic engine (`src/lib/simulation.ts`).

## The 3-minute demo flow

1. **Live Line** opens on the 3D digital twin in the **Process Drift** scenario:
   six KPIs, an active gauge-instability condition, and live financial exposure.
2. Click the red **Die Zone 7** hotspot → asset drawer shows the exact signal
   deviation (+5.8 °C vs recipe), gauge instability, and the related $/month impact.
3. Click **View ROI Impact** → lands on **ROI to Action** with **Gauge Giveaway**
   pre-selected and a one-click trace running: $229.5K → +1.6% giveaway →
   4.8% Gauge CV → Die Zone 7 → recommended verification action.
4. Review the loss waterfall, loss tree, golden operating window, and the
   synchronized "what changed before the loss increased?" timeline.
5. Read the **Recommended Operating Response** (verify / inspect / controlled
   recovery — decision support, not remote control).
6. Switch the scenario controller (top right) to **Corrected** → KPIs recover
   smoothly, verification flips to *Stable for 6h 42m*, and the value-protected
   counter starts accruing.

## Scenario controller

| Mode | OEE | Scrap | Giveaway | SEC | Gauge CV |
|---|---|---|---|---|---|
| Normal | 87.7% | 3.6% | +0.6% | 0.254 | 2.1% |
| Process Drift (default) | 83.6% | 5.0% | +1.6% | 0.270 | 4.8% |
| Corrected | 87.1% | 3.9% | +0.8% | 0.257 | 2.4% |

Values ease toward each state with seeded noise — no snapping, no chaos.

## ROI model (all assumptions visible in-app)

$306,000 (scrap 5.0→3.8%) + $229,500 (giveaway +1.6→+0.7%) + $39,870 (SEC
0.270→0.255 kWh/lb) + $94,500 (downtime 7.1→5.0% @ 75% realization) =
**$669,870/year**, displayed as **$670K**. See `src/lib/roi.ts`.

## Stack

React 19 · TypeScript · Tailwind CSS 4 · Recharts · React Three Fiber + drei
(procedural 3D — no external models) · Framer Motion · Lucide icons · Vite.

`scripts/shoot.mjs` is an optional Playwright script used to verify layout and
the demo flow at 1440×900; it is not part of the app.
