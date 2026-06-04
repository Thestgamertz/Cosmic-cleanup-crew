# Eco World

A 3D browser game where you spawn in a barren void, plant trees, collect scattered trash, and sort it into the correct recycling bins to save the planet.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- 3D: React Three Fiber + Drei + Three.js

## Where things live

- `artifacts/eco-game/src/game/` — all game components and logic
  - `GameContext.tsx` — global game state (score, trees, trash, held item)
  - `Player.tsx` — player movement, keyboard controls, interaction logic
  - `Scene.tsx` — R3F Canvas setup, lighting, world assembly
  - `TreeSystem.tsx` — seed spots + growing trees
  - `TrashItems.tsx` — scattered trash collectibles
  - `RecycleBins.tsx` — 4 recycling bins (plastic/paper/glass/metal)
  - `Ground.tsx` — dynamic ground that greens as trees are planted
  - `StarField.tsx` — space background stars
  - `HUD.tsx` — DOM overlay (score, held item, messages, controls)

## Architecture decisions

- Pure frontend game — no backend or DB needed. All state is in React (GameContext).
- Interaction via keyboard E key — player position is tracked each frame; proximity checks happen in useFrame.
- Tree growth via incremental delta accumulation in useFrame (no timers).
- Ground color interpolates from dark gray → green as more trees are planted.
- WebGL requires hardware acceleration — the Replit preview iframe may show a context error; open in a real browser for full experience.

## Product

- WASD / arrow keys to move, Space to jump, E to interact
- Pick up 12 trash items (plastic, paper, glass, metal) scattered around the map
- Sort each into the correct colored recycling bin (+10 correct, -5 wrong)
- Plant 8 trees at seed spots around the map (+5 each)
- Win when all trash is sorted and all trees planted

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- WebGL context errors in the screenshot tool are expected (headless env, no GPU). The game works in a real browser.
- Never use `Math.random()` directly in JSX/render; always pre-calculate with useMemo.
- Shadow map type must be `THREE.PCFShadowMap` (PCFSoftShadowMap was deprecated in Three.js r169+).

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
