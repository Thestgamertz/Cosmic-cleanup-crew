import { useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { useGame } from "./GameContext";

function PlasticBottle({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.1, 0.5, 10]} />
        <meshStandardMaterial color={color} roughness={0.2} metalness={0} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0, 0.62, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.09, 0.18, 8]} />
        <meshStandardMaterial color={color} roughness={0.2} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0, 0.73, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.06, 8]} />
        <meshStandardMaterial color="#B71C1C" roughness={0.4} />
      </mesh>
    </group>
  );
}

function CardboardBox({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, 0.2, 0]} castShadow rotation={[0, 0.4, 0]}>
        <boxGeometry args={[0.5, 0.38, 0.38]} />
        <meshStandardMaterial color={color} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.395, 0]} rotation={[0, 0.4, 0]}>
        <boxGeometry args={[0.5, 0.02, 0.38]} />
        <meshStandardMaterial color="#BF8C00" roughness={0.9} />
      </mesh>
    </group>
  );
}

function GlassBottle({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, 0.28, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 0.45, 10]} />
        <meshStandardMaterial color={color} roughness={0.1} metalness={0} transparent opacity={0.7} />
      </mesh>
      <mesh position={[0, 0.58, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.08, 0.22, 8]} />
        <meshStandardMaterial color={color} roughness={0.1} transparent opacity={0.7} />
      </mesh>
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.06, 8]} />
        <meshStandardMaterial color="#263238" roughness={0.5} />
      </mesh>
    </group>
  );
}

function MetalCan({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.38, 12]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.8} />
      </mesh>
      <mesh position={[0, 0.41, 0]}>
        <cylinderGeometry args={[0.1, 0.095, 0.04, 12]} />
        <meshStandardMaterial color="#9E9E9E" roughness={0.3} metalness={0.9} />
      </mesh>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.095, 0.1, 0.04, 12]} />
        <meshStandardMaterial color="#9E9E9E" roughness={0.3} metalness={0.9} />
      </mesh>
    </group>
  );
}

const TRASH_MODELS = {
  plastic: (color: string) => <PlasticBottle color={color} />,
  paper:   (color: string) => <CardboardBox color={color} />,
  glass:   (color: string) => <GlassBottle color={color} />,
  metal:   (color: string) => <MetalCan color={color} />,
};

const TRASH_COLORS = {
  plastic: "#29B6F6",
  paper:   "#FFA726",
  glass:   "#66BB6A",
  metal:   "#90A4AE",
};

interface TrashMeshProps {
  id: string;
  type: keyof typeof TRASH_MODELS;
  position: [number, number, number];
  playerPos: THREE.Vector3;
  onCollect: (id: string) => void;
}

function TrashMesh({ id, type, position, playerPos, onCollect }: TrashMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [near, setNear] = useState(false);
  const posVec = useMemo_vec3(position);

  useFrame((_s, delta) => {
    if (!groupRef.current) return;
    const dist = playerPos.distanceTo(posVec);
    setNear(dist < 3.2);
    groupRef.current.rotation.y += delta * 0.8;
    groupRef.current.position.y = Math.sin(Date.now() * 0.0015 + position[0]) * 0.08;
  });

  return (
    <group position={position}>
      <group ref={groupRef}>
        {TRASH_MODELS[type](near ? "#ffffff" : TRASH_COLORS[type])}
        {near && (
          <pointLight color={TRASH_COLORS[type]} intensity={1} distance={3} />
        )}
      </group>
      {near && (
        <Text position={[0, 1.3, 0]} fontSize={0.38} color="white" anchorX="center" anchorY="middle"
          outlineWidth={0.03} outlineColor="#000000">
          [E] Pick up
        </Text>
      )}
    </group>
  );
}

function useMemo_vec3(position: [number, number, number]) {
  const ref = useRef(new THREE.Vector3(...position));
  return ref.current;
}

export default function TrashItems({ playerPos }: { playerPos: THREE.Vector3 }) {
  const { trashItems, collectTrash, heldTrash, showMessage } = useGame();

  return (
    <>
      {trashItems.filter(t => !t.collected).map(t => (
        <TrashMesh
          key={t.id}
          id={t.id}
          type={t.type}
          position={t.position}
          playerPos={playerPos}
          onCollect={(id) => {
            if (heldTrash) { showMessage("Drop current item first!"); return; }
            collectTrash(id);
          }}
        />
      ))}
    </>
  );
}
