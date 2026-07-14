# CLAUDE.md — Project context for Claude Code

## What this is

A finished two-page sales-demo dashboard for **FACLon Labs** to present to
**Inteplast Group**: "Stretch Film Yield & Performance Command Center" for a
representative extrusion line (SF-02, 30M lb/year). All data is **simulated**
— the disclaimer "Illustrative simulated operating scenario — not actual
Inteplast performance data" must stay visible (header tooltip, page headers,
footer). Do not present numbers as real Inteplast performance or as FACLon
pricing.

## Commands

- `npm install` — setup (no API keys, no backend)
- `npm run dev` — dev server at http://localhost:5173
- `npm run build` — typecheck (`tsc -b`) + production build
- `npx vite build --config vite.config.single.ts` — self-contained single-file
  HTML build in `dist-single/` (used to share the app as one file)
- `node scripts/shoot.mjs p1-drift p2 flow` — Playwright smoke-test +
  screenshots at 1440×900 (needs a dev server on :5173 and Chromium;
  in CI/sandboxes set `executablePath` accordingly)

## Stack

React 19 + TypeScript + Vite 8 · Tailwind CSS 4 (tokens in `src/index.css`
`@theme`) · Recharts 3 · React Three Fiber 9 + drei (3D twin is fully
procedural — no external GLB/HDR assets, keep it that way so it works
offline) · Framer Motion · Lucide icons.

## Architecture map

- `src/store.tsx` — single context (`useDemo`): current page, scenario,
  selected twin node, selected loss lever, camera commands, trace animation
  state, and the live sim snapshot (via `useSyncExternalStore`).
- `src/lib/simulation.ts` — deterministic live-data engine. Seeded PRNG +
  sine drift; values **ease** toward per-scenario steady states (NORMAL /
  DRIFT / CORRECTED) so transitions animate. Also builds the precomputed
  8-hour root-cause timeline (drift starts 10:42, threshold 11:06).
- `src/lib/roi.ts` — ROI model. **Invariant: total = $669,870/yr**
  ($306,000 scrap + $229,500 giveaway + $39,870 energy + $94,500 capacity),
  displayed as $670K. If you change assumptions, keep the in-app
  Assumptions panel consistent.
- `src/data/inteplastDemo.ts` — all static demo content (KPI tooltips, node
  metadata + per-scenario statuses, loss levers, golden window params,
  actions, verification numbers, 90-day plan).
- `src/components/twin/` — 3D digital twin (Machines.tsx = procedural
  equipment; DigitalTwin.tsx = scene, camera rig, causal/money-flow lines;
  ProcessNode.tsx = hotspots; nodes.ts = anchors/camera poses).
- `src/pages/LiveLine.tsx` — Page 1; `src/pages/RoiToAction.tsx` — Page 2.

## Key demo flow (must keep working)

Red Die Zone 7 hotspot → asset drawer → "View ROI Impact" → Page 2 with
Gauge Giveaway selected → trace animation ($229.5K → +1.6% → 4.8% CV →
Die Zone 7 → Action 01) → scenario CORRECTED shows recovery + "Stable for
6h 42m" + value-protected counter.

## Conventions

- Light theme only; design tokens in `src/index.css`. Red only for real
  problems. Action wording stays advisory (verify / inspect / confirm —
  never "change the setpoint").
- Layout is tuned for 1440×900 and 1920×1080; verify at 1440×900 after UI
  changes (scripts/shoot.mjs).
