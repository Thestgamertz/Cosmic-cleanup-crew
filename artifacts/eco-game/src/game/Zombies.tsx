import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGame } from "./GameContext";

export interface ZombiePositions {
  [id: string]: THREE.Vector3;
}

interface ZombiesProps {
  playerPos: THREE.Vector3;
  speedMultiplier: number;
  shootRef: React.MutableRefObject<((playerPos: THREE.Vector3, playerRotY: number) => void) | null>;
}

export default function Zombies({ playerPos, speedMultiplier, shootRef }: ZombiesProps) {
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
        const baseSpeed = z.elite ? 2.8 : 3.2;
        const closeSpeed = z.elite ? 3.8 : 4.2;
        const speed = (dist > 8 ? baseSpeed : closeSpeed) * speedMultiplier;
        pos.addScaledVector(toPlayer, speed * delta);
      }

      const grp = groupRefs.current[z.id];
      if (grp) {
        grp.position.copy(pos);
        grp.position.y = Math.sin(bobTime.current * 3 + parseInt(z.id.split("-")[1] ?? "0")) * 0.08;
        const lookTarget = new THREE.Vector3(playerPos.x, pos.y, playerPos.z);
        grp.lookAt(lookTarget);
      }

      const damage = z.elite ? 20 : 10;
      if (dist < (z.elite ? 2 : 1.5) && damageCooldown.current <= 0) {
        damagePlayer(damage);
        damageCooldown.current = 1.5;
      }
    });

    if (damageCooldown.current > 0) damageCooldown.current -= delta;
  });

  // Update shoot handler each render so closure captures fresh state
  shootRef.current = (pPos: THREE.Vector3, playerRotY: number) => {
    if (weapon === "none" || weapon === "rocketLauncher") return;
    const forward = new THREE.Vector3(-Math.sin(playerRotY), 0, -Math.cos(playerRotY));

    const alive = zombies.filter(z => !z.dead);
    const inRange = alive.filter(z => {
      const pos = positionsRef.current[z.id];
      if (!pos) return false;
      const toM = pos.clone().sub(pPos);
      const dist = toM.length();
      const range = weapon === "pistol" ? 25 : weapon === "machineGun" ? 20 : 18;
      if (dist > range) return false;
      toM.normalize();
      const threshold = weapon === "pistol" ? 0.82 : weapon === "machineGun" ? 0.35 : 0.5;
      return toM.dot(forward) > threshold;
    });

    if (weapon === "pistol") {
      if (inRange.length === 0) return;
      const closest = inRange.reduce((a, b) => {
        const pa = positionsRef.current[a.id];
        const pb = positionsRef.current[b.id];
        if (!pa || !pb) return a;
        return pPos.distanceTo(pa) < pPos.distanceTo(pb) ? a : b;
      });
      killZombie(closest.id);
    } else {
      inRange.forEach(z => killZombie(z.id));
    }
  };

  return (
    <>
      {zombies.filter(z => !z.dead).map(z => (
        <group
          key={z.id}
          ref={el => { if (el) groupRefs.current[z.id] = el; }}
          position={z.spawnPosition}
          scale={z.elite ? 1.7 : 1.0}
        >
          {/* Trash bag body */}
          <mesh position={[0, 0.65, 0]} castShadow>
            <sphereGeometry args={[0.5, 8, 8]} />
            <meshStandardMaterial color={z.elite ? "#2D1B00" : "#1B1B1B"} roughness={0.96} />
          </mesh>
          {/* Lumps */}
          <mesh position={[0.22, 0.8, 0.25]} castShadow>
            <sphereGeometry args={[0.2, 6, 6]} />
            <meshStandardMaterial color={z.elite ? "#3A2200" : "#222"} roughness={0.99} />
          </mesh>
          <mesh position={[-0.2, 0.55, 0.2]} castShadow>
            <sphereGeometry args={[0.17, 6, 6]} />
            <meshStandardMaterial color={z.elite ? "#2E1A00" : "#1A1A1A"} roughness={0.99} />
          </mesh>
          {/* Bag twist neck */}
          <mesh position={[0, 1.2, 0]}>
            <cylinderGeometry args={[0.12, 0.18, 0.22, 6]} />
            <meshStandardMaterial color="#2D2D2D" roughness={0.9} />
          </mesh>
          {/* Cardboard box head */}
          <mesh position={[0, 1.52, 0]} castShadow>
            <boxGeometry args={[0.46, 0.38, 0.46]} />
            <meshStandardMaterial color={z.elite ? "#5D3A00" : "#8D6E63"} roughness={0.95} />
          </mesh>
          {/* Glowing eyes */}
          <mesh position={[0.13, 1.56, 0.24]}>
            <sphereGeometry args={[0.08, 6, 6]} />
            <meshStandardMaterial
              color={z.elite ? "#FF6D00" : "#CDDC39"}
              emissive={z.elite ? "#FF6D00" : "#CDDC39"}
              emissiveIntensity={2.8}
            />
          </mesh>
          <mesh position={[-0.13, 1.56, 0.24]}>
            <sphereGeometry args={[0.08, 6, 6]} />
            <meshStandardMaterial
              color={z.elite ? "#FF6D00" : "#CDDC39"}
              emissive={z.elite ? "#FF6D00" : "#CDDC39"}
              emissiveIntensity={2.8}
            />
          </mesh>
          <pointLight position={[0, 1.56, 0.3]} color={z.elite ? "#FF6D00" : "#CDDC39"} intensity={0.8} distance={2.5} />
          {/* Arms — rusty cans */}
          <mesh position={[0.6, 0.75, 0.1]} rotation={[0.4, 0, 0.6]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.55, 7]} />
            <meshStandardMaterial color={z.elite ? "#BF360C" : "#795548"} roughness={0.65} metalness={0.4} />
          </mesh>
          <mesh position={[-0.6, 0.75, 0.1]} rotation={[0.4, 0, -0.6]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.55, 7]} />
            <meshStandardMaterial color={z.elite ? "#BF360C" : "#795548"} roughness={0.65} metalness={0.4} />
          </mesh>
          {/* Sticking-out bottle */}
          <mesh position={[0.35, 0.5, -0.3]} rotation={[0.7, 0.3, 0.2]} castShadow>
            <cylinderGeometry args={[0.06, 0.08, 0.38, 7]} />
            <meshStandardMaterial color={z.elite ? "#E65100" : "#4CAF50"} roughness={0.3} transparent opacity={0.75} />
          </mesh>
          {/* Sticking-out can */}
          <mesh position={[-0.3, 0.9, -0.3]} rotation={[0.5, 0, -0.4]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.3, 7]} />
            <meshStandardMaterial color="#90A4AE" roughness={0.5} metalness={0.6} />
          </mesh>
          {/* Elite crown */}
          {z.elite && (
            <>
              <mesh position={[0, 1.78, 0]}>
                <cylinderGeometry args={[0.22, 0.18, 0.1, 5]} />
                <meshStandardMaterial color="#FF6D00" emissive="#FF6D00" emissiveIntensity={0.8} metalness={0.7} />
              </mesh>
              <pointLight position={[0, 1.8, 0]} color="#FF6D00" intensity={1.2} distance={4} />
            </>
          )}
        </group>
      ))}
    </>
  );
}
