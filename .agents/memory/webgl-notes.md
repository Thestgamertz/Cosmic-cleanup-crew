---
name: WebGL & Three.js Notes
description: Known quirks with WebGL in Replit and Three.js deprecations
---

**Rule:** WebGL context errors in Replit's screenshot tool are expected (headless env, no GPU). Always tell the user to test in a real browser with hardware acceleration.

**Why:** The screenshot tool runs in a sandboxed container without GPU access. The game works fine in an actual browser.

**Rule:** Shadow map type must be `THREE.PCFShadowMap`. Pass it as `shadows={{ type: THREE.PCFShadowMap }}` on the `<Canvas>` element.

**Why:** `PCFSoftShadowMap` was deprecated in Three.js r169+ and causes warnings. `PCFShadowMap` is the correct modern equivalent.

**Rule:** Never put `rotation` prop on geometry elements (e.g. `<cylinderGeometry rotation={...}>`). Rotation belongs on the `<mesh>` or `<group>`.

**Why:** Geometry elements in R3F don't accept `rotation` — it's a TS error and runtime noop. Always put transforms on the mesh/group wrapper.

**Rule:** Never use `Math.random()` directly in JSX render paths. Pre-compute with useMemo or as module-level constants.

**Why:** R3F re-renders on every frame; random values in render cause flickering and inconsistent geometry.
