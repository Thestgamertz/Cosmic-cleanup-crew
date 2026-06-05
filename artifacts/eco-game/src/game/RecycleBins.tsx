import { useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { useGame } from "./GameContext";

const BINS = [
  { type: "plastic", position: [-4, 0, -6]  as [number,number,number], bodyColor: "#1565C0", lidColor: "#0D47A1", bandColor: "#0288D1", label: "PLASTIC",   emoji: "🧴" },
  { type: "paper",   position: [0,  0, -6]  as [number,number,number], bodyColor: "#E65100", lidColor: "#BF360C", bandColor: "#F57F17", label: "PAPER",     emoji: "📦" },
  { type: "glass",   position: [4,  0, -6]  as [number,number,number], bodyColor: "#2E7D32", lidColor: "#1B5E20", bandColor: "#388E3C", label: "GLASS",     emoji: "🍾" },
  { type: "metal",   position: [8,  0, -6]  as [number,number,number], bodyColor: "#455A64", lidColor: "#263238", bandColor: "#607D8B", label: "METAL",     emoji: "🥫" },
];

function BinModel({ bodyColor, lidColor, bandColor, canDeposit, isCorrect }: {
  bodyColor: string; lidColor: string; bandColor: string;
  canDeposit: boolean; isCorrect: boolean;
}) {
  const glow = canDeposit ? (isCorrect ? 0.55 : 0.15) : 0;
  return (
    <>
      {/* Base ring */}
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.55, 0.58, 0.12, 14]} />
        <meshStandardMaterial color={lidColor} roughness={0.3} metalness={0.65} />
      </mesh>
      {/* Lower body */}
      <mesh position={[0, 0.52, 0]} castShadow>
        <cylinderGeometry args={[0.49, 0.55, 0.8, 14]} />
        <meshStandardMaterial
          color={bodyColor} roughness={0.28} metalness={0.2}
          emissive={bodyColor} emissiveIntensity={glow}
        />
      </mesh>
      {/* Vertical color stripes (front decal) */}
      <mesh position={[0, 0.52, 0.497]}>
        <planeGeometry args={[0.58, 0.72]} />
        <meshStandardMaterial color={bodyColor} roughness={0.4} metalness={0.1}
          emissive={bodyColor} emissiveIntensity={glow * 0.5} />
      </mesh>
      {/* Mid metal band */}
      <mesh position={[0, 0.96, 0]} castShadow>
        <cylinderGeometry args={[0.505, 0.505, 0.07, 14]} />
        <meshStandardMaterial color={bandColor} roughness={0.22} metalness={0.75} />
      </mesh>
      {/* Upper body */}
      <mesh position={[0, 1.14, 0]} castShadow>
        <cylinderGeometry args={[0.445, 0.49, 0.34, 14]} />
        <meshStandardMaterial color={bodyColor} roughness={0.28} metalness={0.2}
          emissive={bodyColor} emissiveIntensity={glow * 0.5}
        />
      </mesh>
      {/* Slot opening */}
      <mesh position={[0, 1.18, 0.448]}>
        <boxGeometry args={[0.28, 0.08, 0.04]} />
        <meshStandardMaterial color="#000" roughness={1} />
      </mesh>
      {/* Lid rim */}
      <mesh position={[0, 1.33, 0]} castShadow>
        <cylinderGeometry args={[0.47, 0.445, 0.06, 14]} />
        <meshStandardMaterial color={lidColor} roughness={0.22} metalness={0.6} />
      </mesh>
      {/* Lid dome */}
      <mesh position={[0, 1.44, 0]} castShadow>
        <cylinderGeometry args={[0.36, 0.47, 0.22, 14]} />
        <meshStandardMaterial color={lidColor} roughness={0.2} metalness={0.62}
          emissive={canDeposit && isCorrect ? lidColor : "#000"} emissiveIntensity={canDeposit && isCorrect ? 0.35 : 0}
        />
      </mesh>
      {/* Handle */}
      <mesh position={[0, 1.57, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <torusGeometry args={[0.1, 0.022, 6, 10, Math.PI]} />
        <meshStandardMaterial color={bandColor} roughness={0.18} metalness={0.85} />
      </mesh>
      {/* Label plate */}
      <mesh position={[0, 0.56, 0.502]}>
        <boxGeometry args={[0.44, 0.32, 0.015]} />
        <meshStandardMaterial color="#F5F5F5" roughness={0.85} />
      </mesh>
      {/* Label color strip */}
      <mesh position={[0, 0.72, 0.503]}>
        <boxGeometry args={[0.44, 0.055, 0.015]} />
        <meshStandardMaterial color={bodyColor} roughness={0.4} />
      </mesh>
      {/* Rivet bolts on body */}
      {[-1, 1].map(side => (
        <mesh key={side} position={[side * 0.48, 0.85, 0.08]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 0.04, 6]} />
          <meshStandardMaterial color={bandColor} roughness={0.2} metalness={0.9} />
        </mesh>
      ))}
    </>
  );
}

function BinMesh({ type, position, bodyColor, lidColor, bandColor, label, emoji, playerPos }: {
  type: string; position: [number,number,number];
  bodyColor: string; lidColor: string; bandColor: string;
  label: string; emoji: string;
  playerPos: THREE.Vector3;
}) {
  const [near, setNear] = useState(false);
  const posVec = useRef(new THREE.Vector3(...position)).current;
  const { heldTrash } = useGame();

  useFrame(() => { setNear(playerPos.distanceTo(posVec) < 3.8); });

  const isCorrect  = heldTrash?.type === type;
  const canDeposit = near && !!heldTrash;

  return (
    <group position={position}>
      <BinModel bodyColor={bodyColor} lidColor={lidColor} bandColor={bandColor}
        canDeposit={canDeposit} isCorrect={isCorrect} />

      {/* Emoji + label above bin */}
      <Text position={[0, 2.1, 0]} fontSize={0.28} color="white"
        anchorX="center" anchorY="middle" outlineWidth={0.025} outlineColor="#000">
        {emoji} {label}
      </Text>

      {canDeposit && (
        <>
          <Text position={[0, 2.52, 0]} fontSize={0.3}
            color={isCorrect ? "#69F0AE" : "#FF8A65"}
            anchorX="center" anchorY="middle" outlineWidth={0.025} outlineColor="#000">
            {isCorrect ? "[E] ✓ Deposit!" : "[E] ✗ Wrong bin!"}
          </Text>
          <pointLight color={bodyColor} intensity={isCorrect ? 4 : 1.5} distance={6} />
        </>
      )}
    </group>
  );
}

export default function RecycleBins({ playerPos }: { playerPos: THREE.Vector3 }) {
  return (
    <>
      {BINS.map(b => <BinMesh key={b.type} {...b} playerPos={playerPos} />)}
    </>
  );
}
