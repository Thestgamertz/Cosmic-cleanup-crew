import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGame } from "./GameContext";

export interface ZombiePositions {
  [id: string]: THREE.Vector3;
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
        const speed = dist > 8 ? 3.2 : 4.2;
        pos.addScaledVector(toPlayer, speed * delta);
      }

      const grp = groupRefs.current[z.id];
      if (grp) {
        grp.position.copy(pos);
        grp.position.y = Math.sin(bobTime.current * 3 + parseInt(z.id.split("-")[1] ?? "0")) * 0.07;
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

  shootRef.current = (pPos: THREE.Vector3, playerRotY: number) => {
    if (weapon !== "shotgun") return;
    const forward = new THREE.Vector3(-Math.sin(playerRotY), 0, -Math.cos(playerRotY));
    zombies.filter(z => !z.dead).forEach(z => {
      const pos = positionsRef.current[z.id];
      if (!pos) return;
      const toMonster = pos.clone().sub(pPos);
      const dist = toMonster.length();
      if (dist > 18) return;
      toMonster.normalize();
      if (toMonster.dot(forward) > 0.5) {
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
          {/* Trash bag body — bulging black sack */}
          <mesh position={[0, 0.65, 0]} castShadow>
            <sphereGeometry args={[0.5, 8, 8]} />
            <meshStandardMaterial color="#1B1B1B" roughness={0.95} />
          </mesh>
          {/* Lumps on body (trash inside bag) */}
          <mesh position={[0.22, 0.8, 0.25]} castShadow>
            <sphereGeometry args={[0.2, 6, 6]} />
            <meshStandardMaterial color="#222" roughness={0.99} />
          </mesh>
          <mesh position={[-0.2, 0.55, 0.2]} castShadow>
            <sphereGeometry args={[0.17, 6, 6]} />
            <meshStandardMaterial color="#1A1A1A" roughness={0.99} />
          </mesh>
          {/* Twisted bag tie / neck */}
          <mesh position={[0, 1.2, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.18, 0.22, 6]} />
            <meshStandardMaterial color="#2D2D2D" roughness={0.9} />
          </mesh>
          {/* Head — crumpled cardboard box */}
          <mesh position={[0, 1.52, 0]} castShadow>
            <boxGeometry args={[0.46, 0.38, 0.46]} />
            <meshStandardMaterial color="#8D6E63" roughness={0.95} />
          </mesh>
          {/* Glowing toxic-yellow eyes */}
          <mesh position={[0.13, 1.56, 0.24]}>
            <sphereGeometry args={[0.08, 6, 6]} />
            <meshStandardMaterial color="#CDDC39" emissive="#CDDC39" emissiveIntensity={2.5} />
          </mesh>
          <mesh position={[-0.13, 1.56, 0.24]}>
            <sphereGeometry args={[0.08, 6, 6]} />
            <meshStandardMaterial color="#CDDC39" emissive="#CDDC39" emissiveIntensity={2.5} />
          </mesh>
          {/* Eye glow */}
          <pointLight position={[0, 1.56, 0.3]} color="#CDDC39" intensity={0.8} distance={2.5} />
          {/* Left arm — bent rusty can */}
          <mesh position={[0.6, 0.75, 0.1]} rotation={[0.4, 0, 0.6]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.55, 7]} />
            <meshStandardMaterial color="#795548" roughness={0.7} metalness={0.4} />
          </mesh>
          {/* Right arm — bent rusty can */}
          <mesh position={[-0.6, 0.75, 0.1]} rotation={[0.4, 0, -0.6]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.55, 7]} />
            <meshStandardMaterial color="#795548" roughness={0.7} metalness={0.4} />
          </mesh>
          {/* Sticking-out bottle (left) */}
          <mesh position={[0.35, 0.5, -0.3]} rotation={[0.7, 0.3, 0.2]} castShadow>
            <cylinderGeometry args={[0.06, 0.08, 0.38, 7]} />
            <meshStandardMaterial color="#4CAF50" roughness={0.3} transparent opacity={0.75} />
          </mesh>
          {/* Sticking-out can top */}
          <mesh position={[-0.3, 0.9, -0.3]} rotation={[0.5, 0, -0.4]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.3, 7]} />
            <meshStandardMaterial color="#90A4AE" roughness={0.5} metalness={0.6} />
          </mesh>
        </group>
      ))}
    </>
  );
}
