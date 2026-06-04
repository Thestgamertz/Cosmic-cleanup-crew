import { useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { useGame } from "./GameContext";

function MetalScrap({ near }: { near: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.12, 0]} rotation={[0.2, 0.5, 0.3]} castShadow>
        <boxGeometry args={[0.4, 0.08, 0.28]} />
        <meshStandardMaterial color={near ? "#E0E0E0" : "#78909C"} roughness={0.3} metalness={0.85} />
      </mesh>
      <mesh position={[0.08, 0.22, -0.05]} rotation={[0.8, 0.2, 0.1]} castShadow>
        <boxGeometry args={[0.28, 0.06, 0.18]} />
        <meshStandardMaterial color={near ? "#CFD8DC" : "#607D8B"} roughness={0.25} metalness={0.9} />
      </mesh>
      <mesh position={[-0.1, 0.28, 0.1]} rotation={[-0.5, 0.8, -0.3]} castShadow>
        <boxGeometry args={[0.2, 0.05, 0.22]} />
        <meshStandardMaterial color={near ? "#ECEFF1" : "#90A4AE"} roughness={0.2} metalness={0.95} />
      </mesh>
    </group>
  );
}

interface MetalMeshProps {
  id: string;
  position: [number, number, number];
  playerPos: THREE.Vector3;
  onCollect: (id: string) => void;
}

function MetalMesh({ id, position, playerPos, onCollect }: MetalMeshProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [near, setNear] = useState(false);
  const posVec = useRef(new THREE.Vector3(...position)).current;

  useFrame((_s, delta) => {
    if (!groupRef.current) return;
    const dist = playerPos.distanceTo(posVec);
    const isNear = dist < 3;
    setNear(isNear);
    groupRef.current.rotation.y += delta * 0.6;
    if (isNear) groupRef.current.position.y = Math.sin(Date.now() * 0.002) * 0.1;
  });

  return (
    <group position={position}>
      <group ref={groupRef} onClick={() => near && onCollect(id)}>
        <MetalScrap near={near} />
        {near && <pointLight color="#90A4AE" intensity={1.5} distance={4} />}
      </group>
      {near && (
        <Text position={[0, 1.1, 0]} fontSize={0.38} color="#B0BEC5" anchorX="center" anchorY="middle"
          outlineWidth={0.03} outlineColor="#000">
          [E] Collect metal
        </Text>
      )}
    </group>
  );
}

export default function MetalItems({ playerPos }: { playerPos: THREE.Vector3 }) {
  const { metalItems, collectMetal } = useGame();

  return (
    <>
      {metalItems.filter(m => !m.collected).map(m => (
        <MetalMesh
          key={m.id}
          id={m.id}
          position={m.position}
          playerPos={playerPos}
          onCollect={collectMetal}
        />
      ))}
    </>
  );
}
