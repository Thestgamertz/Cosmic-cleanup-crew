import { useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { useGame } from "./GameContext";

function SeedSpot({ id, position, playerPos, onPlant }: {
  id: string; position: [number, number, number];
  playerPos: THREE.Vector3; onPlant: (id: string) => void;
}) {
  const [near, setNear] = useState(false);
  const posVec = useRef(new THREE.Vector3(...position)).current;

  useFrame(() => {
    const dist = playerPos.distanceTo(posVec);
    setNear(dist < 3);
  });

  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[0.6, 12]} />
        <meshStandardMaterial color="#5D4037" roughness={0.98} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <sphereGeometry args={[0.1, 6, 6]} />
        <meshStandardMaterial color="#A5D6A7" emissive="#A5D6A7" emissiveIntensity={near ? 0.6 : 0.2} roughness={0.8} />
      </mesh>
      {near && (
        <Text position={[0, 0.9, 0]} fontSize={0.38} color="#A5D6A7" anchorX="center" anchorY="middle"
          outlineWidth={0.03} outlineColor="#000">
          [E] Plant tree
        </Text>
      )}
    </group>
  );
}

function GrowingTree({ id, position, growth, onGrow }: {
  id: string; position: [number, number, number]; growth: number;
  onGrow: (id: string, delta: number) => void;
}) {
  useFrame((_s, delta) => {
    if (growth < 1) onGrow(id, delta);
  });

  const trunkH = 0.5 + growth * 3.5;
  const trunkW = 0.08 + growth * 0.2;
  const canopyR = 0.3 + growth * 1.8;
  const canopyY = trunkH + canopyR * 0.55;
  const leafGreen = `hsl(${100 + growth * 25}, ${50 + growth * 20}%, ${18 + growth * 18}%)`;

  return (
    <group position={position}>
      <mesh position={[0, trunkH / 2, 0]} castShadow>
        <cylinderGeometry args={[trunkW * 0.75, trunkW, trunkH, 7]} />
        <meshStandardMaterial color="#5D4037" roughness={0.92} />
      </mesh>
      <mesh position={[0, canopyY, 0]} castShadow>
        <sphereGeometry args={[canopyR, 10, 10]} />
        <meshStandardMaterial color={leafGreen} roughness={0.85} />
      </mesh>
      {growth > 0.4 && (
        <mesh position={[canopyR * 0.4, canopyY - canopyR * 0.2, 0]} castShadow>
          <sphereGeometry args={[canopyR * 0.55, 8, 8]} />
          <meshStandardMaterial color={leafGreen} roughness={0.85} />
        </mesh>
      )}
      {growth > 0.6 && (
        <mesh position={[-canopyR * 0.35, canopyY - canopyR * 0.3, canopyR * 0.3]} castShadow>
          <sphereGeometry args={[canopyR * 0.5, 8, 8]} />
          <meshStandardMaterial color={`hsl(${110 + growth * 20}, ${55 + growth * 15}%, ${20 + growth * 12}%)`} roughness={0.85} />
        </mesh>
      )}
    </group>
  );
}

export default function TreeSystem({ playerPos }: { playerPos: THREE.Vector3 }) {
  const { treeSeeds, plantedTrees, plantTree, growTree } = useGame();
  const handlePlant = useCallback((id: string) => plantTree(id), [plantTree]);

  return (
    <>
      {treeSeeds.filter(s => !s.planted).map(s => (
        <SeedSpot key={s.id} id={s.id} position={s.position} playerPos={playerPos} onPlant={handlePlant} />
      ))}
      {plantedTrees.map(t => (
        <GrowingTree key={t.id} id={t.id} position={t.position} growth={t.growth} onGrow={growTree} />
      ))}
    </>
  );
}
