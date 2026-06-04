import { useState, useCallback, useRef } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { KeyboardControls } from "@react-three/drei";
import Environment from "./Environment";
import StarField from "./StarField";
import Player from "./Player";
import TrashItems from "./TrashItems";
import RecycleBins from "./RecycleBins";
import TreeSystem from "./TreeSystem";
import MetalItems from "./MetalItems";
import Zombies from "./Zombies";
import Boss from "./Boss";
import { useGame } from "./GameContext";
import type { CharacterType, Level } from "./types";

enum Controls {
  forward  = "forward",
  back     = "back",
  left     = "left",
  right    = "right",
  jump     = "jump",
  interact = "interact",
  fire     = "fire",
}

const KEY_MAP = [
  { name: Controls.forward,  keys: ["ArrowUp",    "KeyW"] },
  { name: Controls.back,     keys: ["ArrowDown",  "KeyS"] },
  { name: Controls.left,     keys: ["ArrowLeft",  "KeyA"] },
  { name: Controls.right,    keys: ["ArrowRight", "KeyD"] },
  { name: Controls.jump,     keys: ["Space"] },
  { name: Controls.interact, keys: ["KeyE"] },
  { name: Controls.fire,     keys: ["KeyF"] },
];

// Per-level lighting/atmosphere settings
const LEVEL_LIGHTING: Record<Level, {
  ambient: string; ambientI: number; sun: string; sky: string;
  fog: string; fogN: number; fogF: number; sunPos: [number, number, number];
}> = {
  1: { ambient: "#B2DFDB", ambientI: 0.4,  sun: "#E0F7E0", sky: "#050A10", fog: "#050A10", fogN: 55, fogF: 110, sunPos: [10, 20, 10] },
  2: { ambient: "#4A6E4E", ambientI: 0.25, sun: "#B0BEC5", sky: "#0A100A", fog: "#060C06", fogN: 40, fogF: 80,  sunPos: [10, 20, 10] },
  3: { ambient: "#4A4A20", ambientI: 0.22, sun: "#D4A017", sky: "#0A0A04", fog: "#080802", fogN: 38, fogF: 75,  sunPos: [8, 18, 8]  },
  4: { ambient: "#5A2020", ambientI: 0.2,  sun: "#FF3D00", sky: "#0A0202", fog: "#060100", fogN: 35, fogF: 68,  sunPos: [5, 15, 5]  },
  5: { ambient: "#2A1040", ambientI: 0.15, sun: "#FF6F00", sky: "#060008", fog: "#030006", fogN: 40, fogF: 80,  sunPos: [5, 15, 5]  },
};

// Speed multiplier per level for trash monsters
const MONSTER_SPEED: Record<Level, number> = {
  1: 1.0, 2: 1.0, 3: 1.35, 4: 1.6, 5: 1.0,
};

function GameWorld({ character }: { character: CharacterType }) {
  const [playerPos, setPlayerPos] = useState(() => new THREE.Vector3(0, 0.55, 0));
  const { level } = useGame();
  const shootRef = useRef<((pos: THREE.Vector3, rot: number) => void) | null>(null);
  const rocketRef = useRef<((from: THREE.Vector3, dir: THREE.Vector3) => void) | null>(null);

  const handlePosition = useCallback((pos: THREE.Vector3) => {
    setPlayerPos(pos.clone());
  }, []);

  const lt = LEVEL_LIGHTING[level];
  const isMonsterLevel = level === 2 || level === 3 || level === 4;

  return (
    <>
      <color attach="background" args={[lt.sky]} />
      <fog attach="fog" args={[lt.fog, lt.fogN, lt.fogF]} />
      <ambientLight intensity={lt.ambientI} color={lt.ambient} />
      <directionalLight
        position={lt.sunPos}
        intensity={level >= 4 ? 0.7 : level >= 2 ? 0.9 : 1.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        color={lt.sun}
      />

      {/* Accent lights per level */}
      {level >= 2 && <pointLight position={[0, 5, 0]} intensity={0.5} color="#FF1744" distance={30} />}
      {level >= 3 && <pointLight position={[20, 4, -20]} intensity={0.6} color="#FF6D00" distance={28} />}
      {level >= 4 && (
        <>
          <pointLight position={[-20, 4, 20]}  intensity={0.7} color="#D50000" distance={28} />
          <pointLight position={[20,  4, 20]}  intensity={0.7} color="#FF3D00" distance={28} />
          <pointLight position={[-20, 4, -20]} intensity={0.7} color="#D50000" distance={28} />
        </>
      )}
      {level === 5 && <pointLight position={[0, 4, -20]} intensity={1.2} color="#AA00FF" distance={35} />}

      <StarField />
      <Environment />

      <Player
        character={character}
        onPositionChange={handlePosition}
        shootRef={shootRef}
        rocketRef={rocketRef}
      />

      {level === 1 && (
        <>
          <TrashItems playerPos={playerPos} />
          <RecycleBins playerPos={playerPos} />
          <TreeSystem playerPos={playerPos} />
        </>
      )}

      {isMonsterLevel && (
        <>
          <MetalItems playerPos={playerPos} />
          <Zombies
            playerPos={playerPos}
            shootRef={shootRef}
            speedMultiplier={MONSTER_SPEED[level]}
          />
        </>
      )}

      {level === 5 && (
        <>
          <MetalItems playerPos={playerPos} />
          <Boss playerPos={playerPos} rocketRef={rocketRef} />
        </>
      )}
    </>
  );
}

interface SceneProps {
  character: CharacterType;
}

export default function Scene({ character }: SceneProps) {
  return (
    <KeyboardControls map={KEY_MAP}>
      <Canvas
        shadows={{ type: THREE.PCFShadowMap }}
        camera={{ fov: 70, near: 0.1, far: 200, position: [0, 10, 15] }}
        style={{ width: "100%", height: "100%" }}
      >
        <GameWorld character={character} />
      </Canvas>
    </KeyboardControls>
  );
}
