import { useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { useGame } from "./GameContext";
import { TRASH_COLORS, TRASH_LABELS } from "./types";

interface TrashMeshProps {
  id: string;
  type: "plastic" | "paper" | "glass" | "metal";
  position: [number, number, number];
  playerPos: THREE.Vector3;
  onCollect: (id: string) => void;
}

function TrashMesh({ id, type, position, playerPos, onCollect }: TrashMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [near, setNear] = useState(false);
  const pos = new THREE.Vector3(...position);

  useFrame((_state, delta) => {
    if (!meshRef.current) return;
    const dist = playerPos.distanceTo(pos);
    const isNear = dist < 3;
    if (isNear !== near) setNear(isNear);
    meshRef.current.rotation.y += delta;
    meshRef.current.position.y = position[1] + Math.sin(Date.now() * 0.002 + position[0]) * 0.15;
  });

  return (
    <group position={position}>
      <mesh ref={meshRef} castShadow onClick={() => near && onCollect(id)}>
        <boxGeometry args={type === "plastic" ? [0.4, 0.8, 0.4] : type === "paper" ? [0.6, 0.05, 0.5] : type === "glass" ? [0.3, 0.7, 0.3] : [0.5, 0.4, 0.3]} />
        <meshStandardMaterial
          color={TRASH_COLORS[type]}
          emissive={near ? TRASH_COLORS[type] : "#000000"}
          emissiveIntensity={near ? 0.4 : 0}
          roughness={0.4}
          metalness={type === "metal" ? 0.7 : 0.1}
        />
      </mesh>
      {near && (
        <Text position={[0, 1.2, 0]} fontSize={0.4} color="white" anchorX="center" anchorY="middle">
          [E] Pick up {TRASH_LABELS[type]}
        </Text>
      )}
    </group>
  );
}

interface TrashItemsProps {
  playerPos: THREE.Vector3;
}

export default function TrashItems({ playerPos }: TrashItemsProps) {
  const { trashItems, collectTrash, heldTrash, showMessage } = useGame();

  const handleCollect = (id: string) => {
    if (heldTrash) {
      showMessage("Drop your current item first!");
      return;
    }
    collectTrash(id);
    showMessage("Trash picked up! Find the correct recycling bin.");
  };

  return (
    <>
      {trashItems.filter(t => !t.collected).map(t => (
        <TrashMesh
          key={t.id}
          id={t.id}
          type={t.type}
          position={t.position}
          playerPos={playerPos}
          onCollect={handleCollect}
        />
      ))}
    </>
  );
}
