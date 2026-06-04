import { useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { useGame } from "./GameContext";
import { BIN_LABELS } from "./types";

const BINS = [
  { id: "bin-plastic", type: "plastic" as const, position: [-4, 0, -6] as [number,number,number], color: "#1565C0", label: "♻ Plastic" },
  { id: "bin-paper",   type: "paper"   as const, position: [0,  0, -6] as [number,number,number], color: "#F9A825", label: "♻ Paper"   },
  { id: "bin-glass",   type: "glass"   as const, position: [4,  0, -6] as [number,number,number], color: "#2E7D32", label: "♻ Glass"   },
  { id: "bin-metal",   type: "metal"   as const, position: [8,  0, -6] as [number,number,number], color: "#616161", label: "♻ Metal"   },
];

interface BinMeshProps {
  id: string;
  type: string;
  position: [number, number, number];
  color: string;
  label: string;
  playerPos: THREE.Vector3;
  onDeposit: (type: string) => void;
}

function BinMesh({ type, position, color, label, playerPos, onDeposit }: BinMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [near, setNear] = useState(false);
  const pos = new THREE.Vector3(...position);
  const { heldTrash } = useGame();

  useFrame(() => {
    if (!meshRef.current) return;
    const dist = playerPos.distanceTo(pos);
    const isNear = dist < 3.5;
    if (isNear !== near) setNear(isNear);
  });

  const isCorrect = heldTrash?.type === type;

  return (
    <group position={position}>
      <mesh ref={meshRef} position={[0, 0.6, 0]} castShadow>
        <cylinderGeometry args={[0.5, 0.55, 1.2, 8]} />
        <meshStandardMaterial
          color={color}
          emissive={near && heldTrash ? color : "#000000"}
          emissiveIntensity={near && heldTrash ? (isCorrect ? 0.6 : 0.2) : 0}
          roughness={0.3}
          metalness={0.2}
        />
      </mesh>
      <mesh position={[0, 1.25, 0]}>
        <cylinderGeometry args={[0.55, 0.5, 0.1, 8]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <Text position={[0, 1.8, 0]} fontSize={0.35} color="white" anchorX="center" anchorY="middle">
        {label}
      </Text>
      {near && heldTrash && (
        <Text
          position={[0, 2.3, 0]}
          fontSize={0.32}
          color={isCorrect ? "#4CAF50" : "#FF9800"}
          anchorX="center"
          anchorY="middle"
        >
          {isCorrect ? "[E] Correct bin!" : `[E] Drop here (-5)`}
        </Text>
      )}
    </group>
  );
}

interface RecycleBinsProps {
  playerPos: THREE.Vector3;
}

export default function RecycleBins({ playerPos }: RecycleBinsProps) {
  const { depositTrash } = useGame();

  return (
    <>
      {BINS.map(bin => (
        <BinMesh
          key={bin.id}
          id={bin.id}
          type={bin.type}
          position={bin.position}
          color={bin.color}
          label={bin.label}
          playerPos={playerPos}
          onDeposit={depositTrash}
        />
      ))}
    </>
  );
}
