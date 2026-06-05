import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useGame } from "./GameContext";
import type { Level } from "./types";

// ─── Seeded RNG ───────────────────────────────────────────────────────────────
function makeRng(seed: number) {
  let s = seed;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

// ─── Instanced Grass ──────────────────────────────────────────────────────────
function GrassInstances({ count, color, seed }: { count: number; color: string; seed: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const v = new Float32Array([
      -0.072, 0,    0,
       0.072, 0,    0,
      -0.022, 0.46, 0,
       0.022, 0.46, 0,
    ]);
    g.setAttribute("position", new THREE.BufferAttribute(v, 3));
    g.setIndex([0, 1, 2, 1, 3, 2]);
    g.computeVertexNormals();
    return g;
  }, []);

  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide }),
    [color]
  );

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const rng = makeRng(seed * 73856 + 13);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      dummy.position.set((rng() - 0.5) * 84, 0.008, (rng() - 0.5) * 84);
      dummy.rotation.set(0, rng() * Math.PI * 2, 0);
      dummy.scale.set(1, 0.6 + rng() * 0.85, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [count, seed]);

  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);

  return <instancedMesh ref={meshRef} args={[geo, mat, count]} />;
}

// ─── Enhanced Bush ────────────────────────────────────────────────────────────
function EnhancedBush({ position, scale, dead = false }: {
  position: [number, number, number]; scale: number; dead?: boolean;
}) {
  const mainColors  = dead ? ["#5D4037", "#6D4C41", "#4E342E", "#795548"] : ["#2E7D32", "#388E3C", "#1B5E20", "#43A047", "#33691E"];
  const leafColors  = dead ? ["#8D6E63", "#795548"] : ["#558B2F", "#4CAF50"];
  const berryColor  = dead ? "#455A64" : "#C62828";
  const flowerColor = dead ? "#9E9E9E" : "#FFF9C4";
  const stemColor   = dead ? "#4E342E" : "#4E342E";

  return (
    <group position={position}>
      {/* Stem */}
      <mesh position={[0, scale * 0.15, 0]} castShadow>
        <cylinderGeometry args={[scale * 0.07, scale * 0.12, scale * 0.32, 5]} />
        <meshStandardMaterial color={stemColor} roughness={0.95} />
      </mesh>
      {/* Main spheres */}
      <mesh position={[0, scale * 0.6, 0]} castShadow>
        <sphereGeometry args={[scale * 0.62, 9, 8]} />
        <meshStandardMaterial color={mainColors[0]} roughness={0.9} />
      </mesh>
      <mesh position={[scale * 0.52, scale * 0.48, scale * 0.1]} castShadow>
        <sphereGeometry args={[scale * 0.44, 8, 7]} />
        <meshStandardMaterial color={mainColors[1]} roughness={0.92} />
      </mesh>
      <mesh position={[-scale * 0.48, scale * 0.42, -scale * 0.12]} castShadow>
        <sphereGeometry args={[scale * 0.40, 8, 7]} />
        <meshStandardMaterial color={mainColors[2]} roughness={0.92} />
      </mesh>
      <mesh position={[scale * 0.12, scale * 0.92, scale * 0.35]} castShadow>
        <sphereGeometry args={[scale * 0.30, 7, 6]} />
        <meshStandardMaterial color={mainColors[3 % mainColors.length]} roughness={0.88} />
      </mesh>
      <mesh position={[-scale * 0.28, scale * 0.80, scale * 0.22]} castShadow>
        <sphereGeometry args={[scale * 0.27, 7, 6]} />
        <meshStandardMaterial color={mainColors[4 % mainColors.length]} roughness={0.9} />
      </mesh>
      {/* Leaf detail clusters */}
      <mesh position={[-scale * 0.15, scale * 0.55, -scale * 0.38]} castShadow>
        <sphereGeometry args={[scale * 0.24, 6, 5]} />
        <meshStandardMaterial color={leafColors[0]} roughness={0.94} />
      </mesh>
      <mesh position={[scale * 0.38, scale * 0.72, -scale * 0.28]} castShadow>
        <sphereGeometry args={[scale * 0.22, 6, 5]} />
        <meshStandardMaterial color={leafColors[1]} roughness={0.94} />
      </mesh>
      {/* Flowers */}
      <mesh position={[scale * 0.32, scale * 1.05, 0.08]} castShadow>
        <sphereGeometry args={[scale * 0.085, 5, 5]} />
        <meshStandardMaterial color={flowerColor} roughness={0.7} />
      </mesh>
      <mesh position={[-scale * 0.24, scale * 1.0, 0.22]} castShadow>
        <sphereGeometry args={[scale * 0.075, 5, 5]} />
        <meshStandardMaterial color="#FFCCBC" roughness={0.7} />
      </mesh>
      {/* Berries */}
      <mesh position={[scale * 0.44, scale * 0.72, -0.18]} castShadow>
        <sphereGeometry args={[scale * 0.075, 5, 5]} />
        <meshStandardMaterial color={berryColor} roughness={0.5} emissive={berryColor} emissiveIntensity={0.12} />
      </mesh>
      <mesh position={[-scale * 0.38, scale * 0.82, -0.12]} castShadow>
        <sphereGeometry args={[scale * 0.065, 5, 5]} />
        <meshStandardMaterial color={berryColor} roughness={0.5} emissive={berryColor} emissiveIntensity={0.1} />
      </mesh>
    </group>
  );
}

// ─── Rock Cluster ─────────────────────────────────────────────────────────────
function RockCluster({ position, rx, ry, rz, s = 1, level }: {
  position: [number, number, number]; rx: number; ry: number; rz: number; s?: number; level: Level;
}) {
  const col = level >= 4 ? "#3E2723" : level >= 3 ? "#455A64" : "#78909C";
  const metal = level >= 3 ? 0.35 : 0.05;
  return (
    <group position={position}>
      <mesh rotation={[rx, ry, rz]} castShadow receiveShadow>
        <icosahedronGeometry args={[0.5 * s, 1]} />
        <meshStandardMaterial color={col} roughness={0.92} metalness={metal} />
      </mesh>
      <mesh position={[0.35 * s, 0.12, 0.2 * s]} rotation={[rz, rx, ry]} castShadow>
        <icosahedronGeometry args={[0.3 * s, 1]} />
        <meshStandardMaterial color={col} roughness={0.95} metalness={metal} />
      </mesh>
      <mesh position={[-0.28 * s, 0.08, -0.18 * s]} rotation={[ry, rz, rx]} castShadow>
        <icosahedronGeometry args={[0.24 * s, 1]} />
        <meshStandardMaterial color={col} roughness={0.96} metalness={metal} />
      </mesh>
    </group>
  );
}

// ─── Dead Tree ────────────────────────────────────────────────────────────────
function DeadTree({ position, scale }: { position: [number, number, number]; scale: number }) {
  return (
    <group position={position}>
      <mesh position={[0, scale * 1.5, 0]} castShadow>
        <cylinderGeometry args={[scale * 0.1, scale * 0.18, scale * 3, 6]} />
        <meshStandardMaterial color="#4E342E" roughness={0.96} />
      </mesh>
      <mesh position={[scale * 0.65, scale * 2.5, 0.1]} rotation={[0.2, 0, -0.75]} castShadow>
        <cylinderGeometry args={[scale * 0.055, scale * 0.09, scale * 1.3, 5]} />
        <meshStandardMaterial color="#4E342E" roughness={0.96} />
      </mesh>
      <mesh position={[-scale * 0.5, scale * 2.8, 0.25]} rotation={[0.1, 0, 0.65]} castShadow>
        <cylinderGeometry args={[scale * 0.04, scale * 0.075, scale * 1.1, 5]} />
        <meshStandardMaterial color="#4E342E" roughness={0.96} />
      </mesh>
      <mesh position={[scale * 0.15, scale * 3.3, -0.2]} rotation={[-0.2, 0.3, -0.3]} castShadow>
        <cylinderGeometry args={[scale * 0.03, scale * 0.055, scale * 0.8, 4]} />
        <meshStandardMaterial color="#4E342E" roughness={0.96} />
      </mesh>
    </group>
  );
}

// ─── Industrial Debris ────────────────────────────────────────────────────────
function IndustrialDebris({ position, rot }: { position: [number, number, number]; rot: number }) {
  return (
    <group position={position} rotation={[0, rot, 0]}>
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.6, 0.9]} />
        <meshStandardMaterial color="#37474F" roughness={0.55} metalness={0.55} />
      </mesh>
      <mesh position={[0.6, 0.7, 0.1]} rotation={[0.4, 0.2, 0.1]} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 1.0, 8]} />
        <meshStandardMaterial color="#263238" roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[-0.5, 0.15, -0.35]} castShadow>
        <boxGeometry args={[0.5, 0.3, 0.5]} />
        <meshStandardMaterial color="#455A64" roughness={0.6} metalness={0.4} />
      </mesh>
    </group>
  );
}

// ─── Toxic Pool ───────────────────────────────────────────────────────────────
function ToxicPool({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.8, 12]} />
        <meshStandardMaterial color="#1B5E20" roughness={0.1} metalness={0.0} emissive="#4CAF50" emissiveIntensity={0.5} transparent opacity={0.75} />
      </mesh>
      <pointLight position={[0, 0.5, 0]} color="#76FF03" intensity={1.0} distance={5} />
    </group>
  );
}

// ─── Pre-computed static data (seeded) ───────────────────────────────────────
const BUSH_POSITIONS: [number, number, number, number][] = (() => {
  const arr: [number, number, number, number][] = [];
  const rng = makeRng(54321);
  while (arr.length < 28) {
    const x = (rng() - 0.5) * 72;
    const z = (rng() - 0.5) * 72;
    if (Math.abs(x) < 12 && Math.abs(z) < 12) continue;
    arr.push([x, 0, z, 0.5 + rng() * 0.65]);
  }
  return arr;
})();

const ROCK_POSITIONS: [number, number, number, number, number, number][] = [
  [-6, 0.2, -9, 0.3, 0.8, 0.1], [11, 0.2, -6, 0.1, 0.5, 0.2],
  [-15, 0.2, 4, 0.4, 0.2, 0.3], [7, 0.2, 17, 0.2, 1.1, 0.1],
  [-19, 0.2, -7, 0.5, 0.3, 0.4], [16, 0.2, 12, 0.1, 0.7, 0.2],
  [3, 0.2, -20, 0.3, 0.4, 0.5], [-8, 0.2, 25, 0.6, 0.9, 0.1],
  [22, 0.2, -18, 0.2, 0.6, 0.3], [-24, 0.2, 20, 0.4, 1.0, 0.2],
  [28, 0.2, 8, 0.1, 0.3, 0.5], [-12, 0.2, -22, 0.5, 0.7, 0.4],
];

const DEAD_TREES: [number, number, number, number][] = [
  [-15, 0, -18, 0.75], [-18, 0, 15, 0.9], [14, 0, -20, 0.8],
  [22, 0, 10, 0.95], [-8, 0, -25, 0.7], [0, 0, 30, 0.85],
  [-25, 0, 5, 0.75], [20, 0, -15, 0.9], [30, 0, 20, 0.65], [-5, 0, 32, 0.8],
];

const DEBRIS: [number, number, number, number][] = [
  [-10, 0.3, -10, 0], [10, 0.3, -10, 1.0], [-10, 0.3, 10, 2.0],
  [10, 0.3, 10, 3.0], [0, 0.3, -16, 0.5], [-16, 0.3, 0, 1.5],
  [16, 0.3, 0, 2.5], [-22, 0.3, -18, 0.8], [22, 0.3, 18, 1.2],
  [0, 0.3, 20, 2.2], [-18, 0.3, 22, 0.3],
];

const TOXIC_POOLS: [number, number, number][] = [
  [-12, 0.02, -12], [14, 0.02, 8], [-6, 0.02, 18], [18, 0.02, -16], [0, 0.02, -22],
];

// ─── Main Environment Component ──────────────────────────────────────────────
export default function Environment() {
  const { level, treesPlanted } = useGame();
  const greenness = Math.min(treesPlanted / 8, 1);

  const groundColor = level === 1
    ? `hsl(${95 + greenness * 28}, ${35 + greenness * 38}%, ${11 + greenness * 20}%)`
    : level === 2 ? "#1E1206"
    : level === 3 ? "#161620"
    : level === 4 ? "#1C0808"
    : "#0C0618";

  return (
    <>
      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200, 40, 40]} />
        <meshStandardMaterial color={groundColor} roughness={0.94} />
      </mesh>

      {/* Bin pad (level 1) */}
      {level === 1 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2, 0.01, -6]} receiveShadow>
          <planeGeometry args={[24, 7]} />
          <meshStandardMaterial color="#5D4037" roughness={0.98} />
        </mesh>
      )}

      {/* GRASS — Level 1: lush green */}
      {level === 1 && (
        <>
          <GrassInstances count={700} color="#4CAF50" seed={1} />
          <GrassInstances count={500} color="#388E3C" seed={2} />
          <GrassInstances count={380} color="#66BB6A" seed={3} />
          <GrassInstances count={280} color="#81C784" seed={4} />
        </>
      )}
      {/* GRASS — Level 2: dead/dry */}
      {level === 2 && (
        <>
          <GrassInstances count={450} color="#8D6E63" seed={5} />
          <GrassInstances count={320} color="#A1887F" seed={6} />
          <GrassInstances count={200} color="#795548" seed={7} />
        </>
      )}

      {/* BUSHES — Level 1: lush */}
      {level === 1 && BUSH_POSITIONS.map((b, i) => (
        <EnhancedBush key={i} position={[b[0], 0, b[2]]} scale={b[3]} />
      ))}
      {/* BUSHES — Level 2: dead */}
      {level === 2 && BUSH_POSITIONS.slice(0, 16).map((b, i) => (
        <EnhancedBush key={i} position={[b[0], 0, b[2]]} scale={b[3] * 0.8} dead />
      ))}

      {/* ROCKS — all levels */}
      {ROCK_POSITIONS.map((r, i) => (
        <RockCluster key={i} position={[r[0], r[1], r[2]]} rx={r[3]} ry={r[4]} rz={r[5]} level={level} />
      ))}

      {/* DEAD TREES — levels 1-3 */}
      {level <= 3 && DEAD_TREES.map((t, i) => (
        <DeadTree key={i} position={[t[0], 0, t[2]]} scale={t[3]} />
      ))}

      {/* INDUSTRIAL DEBRIS — levels 2-5 */}
      {level >= 2 && DEBRIS.map((d, i) => (
        <IndustrialDebris key={i} position={[d[0], d[1], d[2]]} rot={d[3]} />
      ))}

      {/* TOXIC POOLS — levels 4-5 */}
      {level >= 4 && TOXIC_POOLS.map((p, i) => (
        <ToxicPool key={i} position={p} />
      ))}

      {/* Level 4-5 cracked ground lines */}
      {level >= 4 && (
        <>
          {[[-8,0.01,-8],[12,0.01,-12],[-16,0.01,14],[8,0.01,18]].map(([x,y,z], i) => (
            <mesh key={i} position={[x, y, z]} rotation={[-Math.PI/2, 0, i * 0.8]} receiveShadow>
              <planeGeometry args={[0.08, 6 + i * 1.5]} />
              <meshStandardMaterial color="#FF1744" emissive="#FF1744" emissiveIntensity={0.6} roughness={0.3} />
            </mesh>
          ))}
        </>
      )}

      {/* Boundary walls */}
      {([
        [-48, 1.2, 0,  0.4, 2.4, 96],
        [ 48, 1.2, 0,  0.4, 2.4, 96],
        [ 0, 1.2, -48, 96,  2.4, 0.4],
        [ 0, 1.2,  48, 96,  2.4, 0.4],
      ] as [number,number,number,number,number,number][]).map((b, i) => (
        <mesh key={i} position={[b[0], b[1], b[2]]} castShadow>
          <boxGeometry args={[b[3], b[4], b[5]]} />
          <meshStandardMaterial color="#1A2A2A" roughness={0.8} metalness={0.35} />
        </mesh>
      ))}
    </>
  );
}
