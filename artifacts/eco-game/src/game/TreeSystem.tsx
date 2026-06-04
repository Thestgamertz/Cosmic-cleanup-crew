import { useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { useGame } from "./GameContext";

interface SeedProps {
  id: string;
  position: [number, number, number];
  playerPos: THREE.Vector3;
  onPlant: (id: string) => void;
}

function Seed({ id, position, playerPos, onPlant }: SeedProps) {
  const [near, setNear] = useState(false);
  const pos = new THREE.Vector3(...position);

  useFrame(() => {
    const dist = playerPos.distanceTo(pos);
    const isNear = dist < 3;
    if (isNear !== near) setNear(isNear);
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]}>
        <sphereGeometry args={[0.12, 8, 8]} />
        <meshStandardMaterial color="#8D6E63" roughness={0.9} />
      </mesh>
      {near && (
        <Text position={[0, 0.8, 0]} fontSize={0.35} color="#A5D6A7" anchorX="center" anchorY="middle">
          [E] Plant tree
        </Text>
      )}
    </group>
  );
}

interface GrowingTreeProps {
  id: string;
  position: [number, number, number];
  growth: number;
  onGrow: (id: string, delta: number) => void;
}

function GrowingTree({ id, position, growth, onGrow }: GrowingTreeProps) {
  useFrame((_state, delta) => {
    if (growth < 1) onGrow(id, delta);
  });

  const trunkHeight = 0.5 + growth * 3;
  const canopyRadius = 0.3 + growth * 1.5;
  const canopyY = trunkHeight + canopyRadius * 0.6;

  return (
    <group position={position}>
      <mesh position={[0, trunkHeight / 2, 0]} castShadow>
        <cylinderGeometry args={[0.12 * growth + 0.05, 0.18 * growth + 0.08, trunkHeight, 8]} />
        <meshStandardMaterial color="#5D4037" roughness={0.9} />
      </mesh>
      <mesh position={[0, canopyY, 0]} castShadow>
        <sphereGeometry args={[canopyRadius, 12, 12]} />
        <meshStandardMaterial color={`hsl(${120 + growth * 20}, ${60 + growth * 20}%, ${25 + growth * 15}%)`} roughness={0.8} />
      </mesh>
      {growth < 1 && (
        <mesh position={[0, canopyY + canopyRadius + 0.2, 0]}>
          <sphereGeometry args={[0.1, 6, 6]} />
          <meshStandardMaterial color="#A5D6A7" emissive="#A5D6A7" emissiveIntensity={0.5} />
        </mesh>
      )}
    </group>
  );
}

interface TreeSystemProps {
  playerPos: THREE.Vector3;
}

export default function TreeSystem({ playerPos }: TreeSystemProps) {
  const { treeSeeds, plantedTrees, plantTree, growTree } = useGame();

  const handlePlant = useCallback((seedId: string) => {
    plantTree(seedId);
  }, [plantTree]);

  return (
    <>
      {treeSeeds.filter(s => !s.planted).map(seed => (
        <Seed
          key={seed.id}
          id={seed.id}
          position={seed.position}
          playerPos={playerPos}
          onPlant={handlePlant}
        />
      ))}
      {plantedTrees.map(tree => (
        <GrowingTree
          key={tree.id}
          id={tree.id}
          position={tree.position}
          growth={tree.growth}
          onGrow={growTree}
        />
      ))}
    </>
  );
}
