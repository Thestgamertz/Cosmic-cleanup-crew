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

function GameWorld() {
  const [playerPos, setPlayerPos] = useState(() => new THREE.Vector3(0, 0.55, 0));
  const { level } = useGame();
  const shootRef = useRef<((pos: THREE.Vector3, rot: number) => void) | null>(null);
  const rocketRef = useRef<((from: THREE.Vector3, dir: THREE.Vector3) => void) | null>(null);

  const handlePosition = useCallback((pos: THREE.Vector3) => {
    setPlayerPos(pos.clone());
  }, []);

  const ambientColor = level === 3 ? "#6E4E2E" : level === 2 ? "#4A6E4E" : "#B2DFDB";
  const ambientIntensity = level === 3 ? 0.2 : level === 2 ? 0.25 : 0.4;
  const sunColor = level === 3 ? "#FF6F00" : level === 2 ? "#B0BEC5" : "#E0F7E0";
  const skyColor = level === 3 ? "#0A0500" : level === 2 ? "#0A100A" : "#050A10";
  const fogColor = level === 3 ? "#0A0500" : level === 2 ? "#060C06" : "#050A10";
  const fogNear = level === 2 ? 40 : 55;
  const fogFar = level === 2 ? 80 : 110;

  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[fogColor, fogNear, fogFar]} />
      <ambientLight intensity={ambientIntensity} color={ambientColor} />
      <directionalLight
        position={level === 3 ? [5, 15, 5] : [10, 20, 10]}
        intensity={level === 3 ? 0.8 : 1.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        color={sunColor}
      />
      {level === 2 && <pointLight position={[0, 5, 0]} intensity={0.5} color="#FF1744" distance={30} />}
      {level === 3 && <pointLight position={[0, 3, -35]} intensity={2} color="#FF1744" distance={25} />}

      <StarField />
      <Environment />

      <Player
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

      {level === 2 && (
        <>
          <MetalItems playerPos={playerPos} />
          <Zombies playerPos={playerPos} shootRef={shootRef} />
        </>
      )}

      {level === 3 && (
        <>
          <MetalItems playerPos={playerPos} />
          <Boss playerPos={playerPos} rocketRef={rocketRef} />
        </>
      )}
    </>
  );
}

export default function Scene() {
  return (
    <KeyboardControls map={KEY_MAP}>
      <Canvas
        shadows={{ type: THREE.PCFShadowMap }}
        camera={{ fov: 70, near: 0.1, far: 200, position: [0, 10, 15] }}
        style={{ width: "100%", height: "100%" }}
      >
        <GameWorld />
      </Canvas>
    </KeyboardControls>
  );
}
