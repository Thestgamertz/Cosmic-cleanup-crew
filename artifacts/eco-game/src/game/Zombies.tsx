import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { useGame } from "./GameContext";

export interface ZombiePositions {
  [id: string]: THREE.Vector3;
}

interface ZombieMeshProps {
  id: string;
  spawnPos: [number, number, number];
  posRef: React.MutableRefObject<ZombiePositions>;
}

function ZombieMesh({ id, spawnPos, posRef }: ZombieMeshProps) {
  const groupRef = useRef<THREE.Group>(null);

  return (
    <group
      ref={el => {
        if (el) {
          groupRef.current = el;
          if (!posRef.current[id]) {
            posRef.current[id] = new THREE.Vector3(...spawnPos);
          }
        }
      }}
      position={spawnPos}
    >
      {/* Body */}
      <mesh position={[0, 0.7, 0]} castShadow>
        <capsuleGeometry args={[0.28, 0.8, 4, 8]} />
        <meshStandardMaterial color="#4CAF50" roughness={0.8} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.55, 0]} castShadow>
        <boxGeometry args={[0.42, 0.42, 0.42]} />
        <meshStandardMaterial color="#66BB6A" roughness={0.7} />
      </mesh>
      {/* Eyes */}
      <mesh position={[0.12, 1.6, 0.22]}>
        <sphereGeometry args={[0.07, 6, 6]} />
        <meshStandardMaterial color="#FF1744" emissive="#FF1744" emissiveIntensity={1} />
      </mesh>
      <mesh position={[-0.12, 1.6, 0.22]}>
        <sphereGeometry args={[0.07, 6, 6]} />
        <meshStandardMaterial color="#FF1744" emissive="#FF1744" emissiveIntensity={1} />
      </mesh>
      {/* Arms */}
      <mesh position={[0.45, 0.85, 0.1]} rotation={[0.5, 0, 0.4]} castShadow>
        <capsuleGeometry args={[0.1, 0.5, 4, 6]} />
        <meshStandardMaterial color="#388E3C" roughness={0.8} />
      </mesh>
      <mesh position={[-0.45, 0.85, 0.1]} rotation={[0.5, 0, -0.4]} castShadow>
        <capsuleGeometry args={[0.1, 0.5, 4, 6]} />
        <meshStandardMaterial color="#388E3C" roughness={0.8} />
      </mesh>
    </group>
  );
}

interface ZombiesProps {
  playerPos: THREE.Vector3;
  shootRef: React.MutableRefObject<((playerPos: THREE.Vector3, playerRotY: number) => void) | null>;
}

export default function Zombies({ playerPos, shootRef }: ZombiesProps) {
  const { zombies, killZombie, damagePlayer, weapon } = useGame();
  const positionsRef = useRef<ZombiePositions>({});
  const groupRefs = useRef<{ [id: string]: THREE.Group }>({});
  const damageCooldown = useRef(0);
  const bobTime = useRef(0);

  // Register shoot handler
  useFrame((_, delta) => {
    bobTime.current += delta;
    const alive = zombies.filter(z => !z.dead);

    alive.forEach(z => {
      if (!positionsRef.current[z.id]) {
        positionsRef.current[z.id] = new THREE.Vector3(...z.spawnPosition);
      }
      const pos = positionsRef.current[z.id];
      const toPlayer = playerPos.clone().sub(pos);
      const dist = toPlayer.length();

      if (dist > 1.3) {
        toPlayer.normalize();
        const speed = dist > 8 ? 3.5 : 4.5;
        pos.addScaledVector(toPlayer, speed * delta);
      }

      const grp = groupRefs.current[z.id];
      if (grp) {
        grp.position.copy(pos);
        grp.position.y = Math.sin(bobTime.current * 4 + parseInt(z.id.split("-")[1] ?? "0")) * 0.05;
        const lookTarget = new THREE.Vector3(playerPos.x, pos.y, playerPos.z);
        grp.lookAt(lookTarget);
      }

      if (dist < 1.5 && damageCooldown.current <= 0) {
        damagePlayer(10);
        damageCooldown.current = 1.5;
      }
    });

    if (damageCooldown.current > 0) damageCooldown.current -= delta;
  });

  // Provide shoot handler to parent (update each render so closure captures fresh state)
  shootRef.current = (pPos: THREE.Vector3, playerRotY: number) => {
    if (weapon !== "shotgun") return;
    const forward = new THREE.Vector3(-Math.sin(playerRotY), 0, -Math.cos(playerRotY));
    zombies.filter(z => !z.dead).forEach(z => {
      const pos = positionsRef.current[z.id];
      if (!pos) return;
      const toZombie = pos.clone().sub(pPos);
      const dist = toZombie.length();
      if (dist > 18) return;
      toZombie.normalize();
      if (toZombie.dot(forward) > 0.5) {
        killZombie(z.id);
      }
    });
  };

  return (
    <>
      {zombies.filter(z => !z.dead).map(z => (
        <group
          key={z.id}
          ref={el => { if (el) groupRefs.current[z.id] = el; }}
          position={z.spawnPosition}
        >
          {/* Body */}
          <mesh position={[0, 0.7, 0]} castShadow>
            <capsuleGeometry args={[0.28, 0.8, 4, 8]} />
            <meshStandardMaterial color="#4CAF50" roughness={0.8} />
          </mesh>
          <mesh position={[0, 1.55, 0]} castShadow>
            <boxGeometry args={[0.42, 0.42, 0.42]} />
            <meshStandardMaterial color="#66BB6A" roughness={0.7} />
          </mesh>
          <mesh position={[0.12, 1.6, 0.22]}>
            <sphereGeometry args={[0.07, 6, 6]} />
            <meshStandardMaterial color="#FF1744" emissive="#FF1744" emissiveIntensity={1} />
          </mesh>
          <mesh position={[-0.12, 1.6, 0.22]}>
            <sphereGeometry args={[0.07, 6, 6]} />
            <meshStandardMaterial color="#FF1744" emissive="#FF1744" emissiveIntensity={1} />
          </mesh>
          <mesh position={[0.45, 0.85, 0.1]} rotation={[0.5, 0, 0.4]} castShadow>
            <capsuleGeometry args={[0.1, 0.5, 4, 6]} />
            <meshStandardMaterial color="#388E3C" roughness={0.8} />
          </mesh>
          <mesh position={[-0.45, 0.85, 0.1]} rotation={[0, 0, -0.4]} castShadow>
            <capsuleGeometry args={[0.1, 0.5, 4, 6]} />
            <meshStandardMaterial color="#388E3C" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </>
  );
}
