import { useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { useGame } from "./GameContext";

const BINS = [
  { type: "plastic", position: [-4, 0, -6] as [number,number,number], color: "#1565C0", lid: "#0D47A1", icon: "♻ Plastic" },
  { type: "paper",   position: [0,  0, -6] as [number,number,number], color: "#F57F17", lid: "#E65100", icon: "♻ Paper"   },
  { type: "glass",   position: [4,  0, -6] as [number,number,number], color: "#2E7D32", lid: "#1B5E20", icon: "♻ Glass"   },
  { type: "metal",   position: [8,  0, -6] as [number,number,number], color: "#424242", lid: "#212121", icon: "♻ Metal"   },
];

function BinMesh({ type, position, color, lid, icon, playerPos }: {
  type: string; position: [number,number,number]; color: string; lid: string; icon: string;
  playerPos: THREE.Vector3;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [near, setNear] = useState(false);
  const posVec = useRef(new THREE.Vector3(...position)).current;
  const { heldTrash, depositTrash } = useGame();

  useFrame(() => {
    const dist = playerPos.distanceTo(posVec);
    setNear(dist < 3.5);
  });

  const isCorrect = heldTrash?.type === type;
  const canDeposit = near && !!heldTrash;

  return (
    <group ref={groupRef} position={position}>
      {/* Body */}
      <mesh position={[0, 0.6, 0]} castShadow>
        <cylinderGeometry args={[0.44, 0.5, 1.15, 10]} />
        <meshStandardMaterial
          color={color}
          emissive={canDeposit ? color : "#000"}
          emissiveIntensity={canDeposit ? (isCorrect ? 0.5 : 0.15) : 0}
          roughness={0.4} metalness={0.15}
        />
      </mesh>
      {/* Lid */}
      <mesh position={[0, 1.23, 0]} castShadow>
        <cylinderGeometry args={[0.47, 0.44, 0.1, 10]} />
        <meshStandardMaterial color={lid} roughness={0.4} metalness={0.2} />
      </mesh>
      {/* Label */}
      <mesh position={[0, 0.6, 0.45]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.5, 0.3, 0.01]} />
        <meshStandardMaterial color="white" roughness={0.9} />
      </mesh>
      <Text position={[0, 2.1, 0]} fontSize={0.33} color="white" anchorX="center" anchorY="middle"
        outlineWidth={0.02} outlineColor="#000">
        {icon}
      </Text>
      {canDeposit && (
        <Text position={[0, 2.55, 0]} fontSize={0.32}
          color={isCorrect ? "#69F0AE" : "#FF8A65"}
          anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000">
          {isCorrect ? "[E] ✓ Correct!" : "[E] ✗ -5pts"}
        </Text>
      )}
      {canDeposit && isCorrect && <pointLight color={color} intensity={2} distance={5} />}
    </group>
  );
}

export default function RecycleBins({ playerPos }: { playerPos: THREE.Vector3 }) {
  return (
    <>
      {BINS.map(b => (
        <BinMesh key={b.type} {...b} playerPos={playerPos} />
      ))}
    </>
  );
}
