import { useState, useCallback, useRef, useEffect } from "react";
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
import { soundManager } from "./SoundManager";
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

// Brighter, more visible lighting per level
const LEVEL_LIGHTING: Record<Level, {
  ambient: string; ambientI: number;
  sun: string; sunI: number; sunPos: [number, number, number];
  sky: string; fog: string; fogN: number; fogF: number;
}> = {
  1: { ambient: "#B2DFDB", ambientI: 0.48, sun: "#E0F7E0", sunI: 1.2, sunPos: [12, 22, 12], sky: "#04090F", fog: "#04090F", fogN: 58, fogF: 115 },
  2: { ambient: "#90A4AE", ambientI: 0.52, sun: "#CFD8DC", sunI: 1.0, sunPos: [10, 20, 10], sky: "#0C1218", fog: "#0A1016", fogN: 52, fogF: 104 },
  3: { ambient: "#B0A060", ambientI: 0.45, sun: "#D4B820", sunI: 0.9, sunPos: [8,  18, 8],  sky: "#10100A", fog: "#0E0E08", fogN: 50, fogF: 100 },
  4: { ambient: "#C07060", ambientI: 0.42, sun: "#FF7043", sunI: 0.85,sunPos: [5,  16, 5],  sky: "#160808", fog: "#120404", fogN: 48, fogF: 96  },
  5: { ambient: "#9060C0", ambientI: 0.40, sun: "#FF9800", sunI: 0.8, sunPos: [5,  16, 5],  sky: "#0C0818", fog: "#08060E", fogN: 52, fogF: 104 },
};

const MONSTER_SPEED: Record<Level, number> = { 1: 1.0, 2: 1.0, 3: 1.35, 4: 1.6, 5: 1.0 };

function GameWorld({ character }: { character: CharacterType }) {
  const [playerPos, setPlayerPos] = useState(() => new THREE.Vector3(0, 0.55, 0));
  const { level } = useGame();
  const shootRef = useRef<((pos: THREE.Vector3, rot: number) => void) | null>(null);
  const rocketRef = useRef<((from: THREE.Vector3, dir: THREE.Vector3) => void) | null>(null);
  const handlePosition = useCallback((pos: THREE.Vector3) => setPlayerPos(pos.clone()), []);

  // Background music changes per level
  useEffect(() => {
    soundManager.resume();
    soundManager.startMusic(level);
    return () => soundManager.stopMusic();
  }, [level]);

  const lt = LEVEL_LIGHTING[level];
  const isMonsterLevel = level === 2 || level === 3 || level === 4;

  return (
    <>
      <color attach="background" args={[lt.sky]} />
      <fog attach="fog" args={[lt.fog, lt.fogN, lt.fogF]} />
      <ambientLight intensity={lt.ambientI} color={lt.ambient} />
      <directionalLight
        position={lt.sunPos} intensity={lt.sunI} castShadow
        shadow-mapSize={[1024, 1024]} color={lt.sun}
        shadow-camera-near={0.5} shadow-camera-far={200}
        shadow-camera-left={-60} shadow-camera-right={60}
        shadow-camera-top={60} shadow-camera-bottom={-60}
      />

      {/* Level accent lights — brighter for all levels */}
      {level === 1 && <hemisphereLight args={["#B2DFDB", "#4CAF50", 0.35]} />}
      {level >= 2 && <pointLight position={[0, 8, 0]} intensity={1.0} color="#FF3D00" distance={45} />}
      {level >= 2 && <pointLight position={[25, 5, -25]} intensity={0.8} color="#FF6D00" distance={35} />}
      {level >= 2 && <pointLight position={[-25, 5, 25]} intensity={0.8} color="#FF6D00" distance={35} />}
      {level >= 3 && <pointLight position={[25, 5, 25]} intensity={0.7} color="#FFA000" distance={35} />}
      {level >= 4 && <pointLight position={[-25, 5, -25]} intensity={0.9} color="#D50000" distance={35} />}
      {level >= 4 && <pointLight position={[0, 5, -30]} intensity={0.8} color="#FF1744" distance={40} />}
      {level === 5 && <pointLight position={[0, 8, -20]} intensity={1.5} color="#AA00FF" distance={50} />}
      {level === 5 && <pointLight position={[0, 5, 25]} intensity={0.8} color="#7B1FA2" distance={40} />}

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
          <Zombies playerPos={playerPos} shootRef={shootRef} speedMultiplier={MONSTER_SPEED[level]} />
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

interface SceneProps { character: CharacterType; }

export default function Scene({ character }: SceneProps) {
  return (
    <KeyboardControls map={KEY_MAP}>
      <Canvas
        shadows={{ type: THREE.PCFShadowMap }}
        camera={{ fov: 68, near: 0.1, far: 200, position: [0, 10, 15] }}
        style={{ width: "100%", height: "100%" }}
      >
        <GameWorld character={character} />
      </Canvas>
    </KeyboardControls>
  );
}
