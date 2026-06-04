import { useMemo } from "react";
import * as THREE from "three";
import { useGame } from "./GameContext";

function Bush({ position, scale }: { position: [number, number, number]; scale: number }) {
  return (
    <group position={position}>
      <mesh position={[0, scale * 0.5, 0]} castShadow>
        <sphereGeometry args={[scale * 0.55, 8, 8]} />
        <meshStandardMaterial color="#2E7D32" roughness={0.9} />
      </mesh>
      <mesh position={[scale * 0.4, scale * 0.35, scale * 0.1]} castShadow>
        <sphereGeometry args={[scale * 0.4, 8, 8]} />
        <meshStandardMaterial color="#388E3C" roughness={0.9} />
      </mesh>
      <mesh position={[-scale * 0.35, scale * 0.3, -scale * 0.1]} castShadow>
        <sphereGeometry args={[scale * 0.38, 8, 8]} />
        <meshStandardMaterial color="#1B5E20" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Rock({ position, rx, ry, rz }: { position: [number, number, number]; rx: number; ry: number; rz: number }) {
  return (
    <mesh position={position} rotation={[rx, ry, rz]} castShadow receiveShadow>
      <dodecahedronGeometry args={[0.5]} />
      <meshStandardMaterial color="#78909C" roughness={0.95} metalness={0.05} />
    </mesh>
  );
}

function GrassTuft({ position, rot }: { position: [number, number, number]; rot: number }) {
  return (
    <group position={position} rotation={[0, rot, 0]}>
      <mesh position={[0, 0.15, 0]} rotation={[0, 0, 0.15]}>
        <boxGeometry args={[0.04, 0.3, 0.3]} />
        <meshStandardMaterial color="#4CAF50" roughness={1} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.1, 0.12, 0.05]} rotation={[0, 0.5, 0.2]}>
        <boxGeometry args={[0.04, 0.25, 0.25]} />
        <meshStandardMaterial color="#66BB6A" roughness={1} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-0.1, 0.12, -0.05]} rotation={[0, -0.4, -0.2]}>
        <boxGeometry args={[0.04, 0.25, 0.25]} />
        <meshStandardMaterial color="#388E3C" roughness={1} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function DeadTree({ position, scale }: { position: [number, number, number]; scale: number }) {
  return (
    <group position={position}>
      <mesh position={[0, scale * 1.5, 0]} castShadow>
        <cylinderGeometry args={[scale * 0.1, scale * 0.18, scale * 3, 6]} />
        <meshStandardMaterial color="#4E342E" roughness={0.95} />
      </mesh>
      <mesh position={[scale * 0.6, scale * 2.5, 0]} rotation={[0, 0, -0.8]} castShadow>
        <cylinderGeometry args={[scale * 0.05, scale * 0.08, scale * 1.2, 5]} />
        <meshStandardMaterial color="#4E342E" roughness={0.95} />
      </mesh>
      <mesh position={[-scale * 0.4, scale * 2.8, 0.3]} rotation={[0, 0, 0.6]} castShadow>
        <cylinderGeometry args={[scale * 0.04, scale * 0.07, scale, 5]} />
        <meshStandardMaterial color="#4E342E" roughness={0.95} />
      </mesh>
    </group>
  );
}

const BUSH_DATA: [number, number, number, number][] = [
  [-10, 0, 8, 0.7], [-3, 0, -8, 0.9], [14, 0, 2, 0.6], [-16, 0, 14, 0.8],
  [8, 0, -12, 0.7], [5, 0, 20, 1.0], [-20, 0, -10, 0.9], [12, 0, 18, 0.6],
  [-7, 0, 22, 0.75], [18, 0, -15, 0.85], [22, 0, 8, 0.65], [-22, 0, 3, 0.9],
  [0, 0, 28, 0.8], [-28, 0, 0, 0.7], [15, 0, -22, 0.75],
];
const ROCK_DATA: [number, number, number, number, number, number][] = [
  [-6, 0.2, -9, 0.3, 0.8, 0.1], [11, 0.2, -6, 0.1, 0.5, 0.2],
  [-15, 0.2, 4, 0.4, 0.2, 0.3], [7, 0.2, 17, 0.2, 1.1, 0.1],
  [-19, 0.2, -7, 0.5, 0.3, 0.4], [16, 0.2, 12, 0.1, 0.7, 0.2],
  [3, 0.2, -20, 0.3, 0.4, 0.5], [-8, 0.2, 25, 0.6, 0.9, 0.1],
];

const GRASS_TUFT_DATA: [number, number, number, number][] = (() => {
  const arr: [number, number, number, number][] = [];
  let s = 12345;
  const rng = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < 120; i++) {
    arr.push([(rng() - 0.5) * 60, 0, (rng() - 0.5) * 60, rng() * Math.PI * 2]);
  }
  return arr;
})();

const DEAD_TREES: [number, number, number, number][] = [
  [-15, 0, -18, 0.7], [-18, 0, 15, 0.85], [14, 0, -20, 0.75],
  [22, 0, 10, 0.9], [-8, 0, -25, 0.65], [0, 0, 28, 0.8],
  [-25, 0, 5, 0.7], [20, 0, -15, 0.9],
];

const INDUSTRIAL_DEBRIS: [number, number, number, number][] = [
  [-10, 0.3, -10, 0], [10, 0.3, -10, 1], [-10, 0.3, 10, 2],
  [10, 0.3, 10, 3], [0, 0.3, -15, 0.5], [-15, 0.3, 0, 1.5], [15, 0.3, 0, 2.5],
];

export default function Environment() {
  const { level, treesPlanted } = useGame();
  const greenness = Math.min(treesPlanted / 8, 1);

  const groundColor = level === 3
    ? "#110800"
    : level === 2
    ? `hsl(30, ${15 + greenness * 10}%, ${10 + greenness * 5}%)`
    : `hsl(${95 + greenness * 25}, ${35 + greenness * 35}%, ${12 + greenness * 18}%)`;

  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200, 30, 30]} />
        <meshStandardMaterial color={groundColor} roughness={0.96} metalness={0} />
      </mesh>

      {level === 1 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2, 0.01, -6]} receiveShadow>
          <planeGeometry args={[22, 6]} />
          <meshStandardMaterial color="#5D4037" roughness={0.98} />
        </mesh>
      )}

      {level !== 3 && BUSH_DATA.map((b, i) => (
        <Bush key={i} position={[b[0], 0, b[2]]} scale={b[3]} />
      ))}

      {ROCK_DATA.map((r, i) => (
        <mesh key={i} position={[r[0], r[1], r[2]]} rotation={[r[3], r[4], r[5]]} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.5]} />
          <meshStandardMaterial color={level === 3 ? "#37474F" : "#78909C"} roughness={0.95} metalness={level === 3 ? 0.3 : 0.05} />
        </mesh>
      ))}

      {level === 1 && GRASS_TUFT_DATA.map((g, i) => (
        <GrassTuft key={i} position={[g[0], 0, g[2]]} rot={g[3]} />
      ))}

      {level === 2 && DEAD_TREES.map((t, i) => (
        <DeadTree key={i} position={[t[0], 0, t[2]]} scale={t[3]} />
      ))}

      {level === 3 && INDUSTRIAL_DEBRIS.map((d, i) => (
        <mesh key={i} position={[d[0], d[1], d[2]]} rotation={[0, d[3], 0]} castShadow>
          <boxGeometry args={[1.5, 0.6, 0.8]} />
          <meshStandardMaterial color="#37474F" roughness={0.6} metalness={0.5} />
        </mesh>
      ))}

      {[
        [-48, 1, 0, 0.3, 2, 96],
        [48, 1, 0, 0.3, 2, 96],
        [0, 1, -48, 96, 2, 0.3],
        [0, 1, 48, 96, 2, 0.3],
      ].map((b, i) => (
        <mesh key={i} position={[b[0], b[1], b[2]]} castShadow>
          <boxGeometry args={[b[3] as number, b[4] as number, b[5] as number]} />
          <meshStandardMaterial color="#263238" roughness={0.8} metalness={0.3} />
        </mesh>
      ))}
    </>
  );
}
