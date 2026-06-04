import { useState, useCallback } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { KeyboardControls } from "@react-three/drei";
import Ground from "./Ground";
import StarField from "./StarField";
import Player from "./Player";
import TrashItems from "./TrashItems";
import RecycleBins from "./RecycleBins";
import TreeSystem from "./TreeSystem";
import { useGame } from "./GameContext";

enum Controls {
  forward   = "forward",
  back      = "back",
  left      = "left",
  right     = "right",
  jump      = "jump",
  interact  = "interact",
}

const KEY_MAP = [
  { name: Controls.forward,  keys: ["ArrowUp",    "KeyW"] },
  { name: Controls.back,     keys: ["ArrowDown",  "KeyS"] },
  { name: Controls.left,     keys: ["ArrowLeft",  "KeyA"] },
  { name: Controls.right,    keys: ["ArrowRight", "KeyD"] },
  { name: Controls.jump,     keys: ["Space"] },
  { name: Controls.interact, keys: ["KeyE"] },
];

function GameWorld() {
  const [playerPos, setPlayerPos] = useState(() => new THREE.Vector3(0, 0.5, 0));
  const { tickMessage } = useGame();

  const handlePosition = useCallback((pos: THREE.Vector3) => {
    setPlayerPos(pos.clone());
  }, []);

  return (
    <>
      <color attach="background" args={["#050a0f"]} />
      <fog attach="fog" args={["#050a0f", 60, 120]} />

      <ambientLight intensity={0.35} color="#b2dfdb" />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        color="#e0f7e0"
      />
      <pointLight position={[0, 3, -6]} intensity={1.5} color="#81d4fa" distance={20} />

      <StarField />
      <Ground />
      <Player onPositionChange={handlePosition} />
      <TrashItems playerPos={playerPos} />
      <RecycleBins playerPos={playerPos} />
      <TreeSystem playerPos={playerPos} />

      <mesh position={[0, -0.05, -6]} receiveShadow>
        <boxGeometry args={[18, 0.1, 3]} />
        <meshStandardMaterial color="#1a2a1a" roughness={0.8} />
      </mesh>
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
