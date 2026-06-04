import { useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { useGame } from "./GameContext";

const BOSS_POSITION = new THREE.Vector3(0, 0, -35);

interface BossProjectile {
  id: string;
  pos: THREE.Vector3;
  dir: THREE.Vector3;
}

export interface RocketRef {
  fire: (from: THREE.Vector3, dir: THREE.Vector3) => void;
}

interface BossProps {
  playerPos: THREE.Vector3;
  rocketRef: React.MutableRefObject<((from: THREE.Vector3, dir: THREE.Vector3) => void) | null>;
}

export default function Boss({ playerPos, rocketRef }: BossProps) {
  const { bossHealth, damageBoss, damagePlayer, weapon } = useGame();
  const [projectiles, setProjectiles] = useState<BossProjectile[]>([]);
  const projRefs = useRef<{ [id: string]: THREE.Mesh }>({});
  const projPositions = useRef<{ [id: string]: THREE.Vector3 }>({});
  const shootCooldown = useRef(3);
  const rocketPositions = useRef<{ [id: string]: THREE.Vector3 }>({});
  const rocketDirs = useRef<{ [id: string]: THREE.Vector3 }>({});
  const rocketMeshRefs = useRef<{ [id: string]: THREE.Mesh }>({});
  const [rockets, setRockets] = useState<{ id: string }[]>([]);
  const bossRef = useRef<THREE.Group>(null);
  const bobTime = useRef(0);
  const rocketIdCounter = useRef(0);

  // Expose rocket-fire function to parent
  rocketRef.current = (from: THREE.Vector3, dir: THREE.Vector3) => {
    if (weapon !== "rocketLauncher") return;
    const id = `rocket-${++rocketIdCounter.current}`;
    const rocketDir = BOSS_POSITION.clone().sub(from).normalize();
    rocketPositions.current[id] = from.clone();
    rocketDirs.current[id] = rocketDir;
    setRockets(prev => [...prev, { id }]);
  };

  useFrame((_, delta) => {
    if (bossHealth <= 0) return;
    bobTime.current += delta;

    // Animate boss
    if (bossRef.current) {
      bossRef.current.rotation.y += delta * 0.5;
      bossRef.current.position.y = Math.sin(bobTime.current * 1.5) * 0.3;
      bossRef.current.lookAt(new THREE.Vector3(playerPos.x, 2, playerPos.z));
    }

    // Boss shoots at player
    shootCooldown.current -= delta;
    if (shootCooldown.current <= 0) {
      shootCooldown.current = 3;
      const dir = playerPos.clone().sub(BOSS_POSITION).normalize();
      const id = `bproj-${Date.now()}`;
      projPositions.current[id] = BOSS_POSITION.clone();
      setProjectiles(prev => [...prev, { id, pos: BOSS_POSITION.clone(), dir }]);
    }

    // Move boss projectiles
    setProjectiles(prev => {
      const toRemove: string[] = [];
      prev.forEach(p => {
        const pos = projPositions.current[p.id];
        if (!pos) return;
        pos.addScaledVector(p.dir, 12 * delta);
        const mesh = projRefs.current[p.id];
        if (mesh) mesh.position.copy(pos);
        const dist = pos.distanceTo(playerPos);
        if (dist < 1.5) {
          damagePlayer(20);
          toRemove.push(p.id);
        } else if (pos.distanceTo(BOSS_POSITION) > 50) {
          toRemove.push(p.id);
        }
      });
      if (toRemove.length === 0) return prev;
      toRemove.forEach(id => { delete projPositions.current[id]; delete projRefs.current[id]; });
      return prev.filter(p => !toRemove.includes(p.id));
    });

    // Move rockets
    const rocketToRemove: string[] = [];
    rockets.forEach(r => {
      const pos = rocketPositions.current[r.id];
      const dir = rocketDirs.current[r.id];
      if (!pos || !dir) return;
      pos.addScaledVector(dir, 20 * delta);
      const mesh = rocketMeshRefs.current[r.id];
      if (mesh) mesh.position.copy(pos);
      const dist = pos.distanceTo(BOSS_POSITION);
      if (dist < 3.5) {
        damageBoss(1);
        rocketToRemove.push(r.id);
      } else if (pos.distanceTo(playerPos) > 60) {
        rocketToRemove.push(r.id);
      }
    });
    if (rocketToRemove.length > 0) {
      rocketToRemove.forEach(id => { delete rocketPositions.current[id]; delete rocketDirs.current[id]; delete rocketMeshRefs.current[id]; });
      setRockets(prev => prev.filter(r => !rocketToRemove.includes(r.id)));
    }
  });

  if (bossHealth <= 0) return null;

  const healthPct = bossHealth / 10;

  return (
    <>
      {/* Boss character */}
      <group ref={bossRef} position={[BOSS_POSITION.x, BOSS_POSITION.y + 1.5, BOSS_POSITION.z]}>
        {/* Body */}
        <mesh position={[0, 0, 0]} castShadow>
          <cylinderGeometry args={[0.9, 0.9, 2.5, 10]} />
          <meshStandardMaterial color="#B71C1C" roughness={0.6} metalness={0.3} emissive="#7B0000" emissiveIntensity={0.3} />
        </mesh>
        {/* Head */}
        <mesh position={[0, 1.8, 0]} castShadow>
          <sphereGeometry args={[0.85, 12, 12]} />
          <meshStandardMaterial color="#C62828" roughness={0.5} metalness={0.4} />
        </mesh>
        {/* Eyes */}
        <mesh position={[0.3, 1.95, 0.75]}>
          <sphereGeometry args={[0.2, 8, 8]} />
          <meshStandardMaterial color="#FF6F00" emissive="#FF6F00" emissiveIntensity={2} />
        </mesh>
        <mesh position={[-0.3, 1.95, 0.75]}>
          <sphereGeometry args={[0.2, 8, 8]} />
          <meshStandardMaterial color="#FF6F00" emissive="#FF6F00" emissiveIntensity={2} />
        </mesh>
        {/* Horns */}
        <mesh position={[0.5, 2.6, 0]} rotation={[0, 0, 0.4]}>
          <coneGeometry args={[0.15, 0.8, 6]} />
          <meshStandardMaterial color="#4A148C" roughness={0.5} metalness={0.5} />
        </mesh>
        <mesh position={[-0.5, 2.6, 0]} rotation={[0, 0, -0.4]}>
          <coneGeometry args={[0.15, 0.8, 6]} />
          <meshStandardMaterial color="#4A148C" roughness={0.5} metalness={0.5} />
        </mesh>
        {/* Shoulders/Arms */}
        <mesh position={[1.3, 0.3, 0]} rotation={[0, 0, 0.3]} castShadow>
          <capsuleGeometry args={[0.3, 1.2, 4, 8]} />
          <meshStandardMaterial color="#B71C1C" roughness={0.6} metalness={0.3} />
        </mesh>
        <mesh position={[-1.3, 0.3, 0]} rotation={[0, 0, -0.3]} castShadow>
          <capsuleGeometry args={[0.3, 1.2, 4, 8]} />
          <meshStandardMaterial color="#B71C1C" roughness={0.6} metalness={0.3} />
        </mesh>
        {/* Core glow */}
        <pointLight color="#FF1744" intensity={2} distance={8} />
      </group>

      {/* Health bar (Billboard) */}
      <group position={[BOSS_POSITION.x, BOSS_POSITION.y + 5.5, BOSS_POSITION.z]}>
        <mesh>
          <boxGeometry args={[5, 0.4, 0.05]} />
          <meshStandardMaterial color="#212121" />
        </mesh>
        <mesh position={[-(1 - healthPct) * 2.5, 0, 0.03]} scale={[healthPct, 1, 1]}>
          <boxGeometry args={[5, 0.38, 0.05]} />
          <meshStandardMaterial color="#D32F2F" emissive="#B71C1C" emissiveIntensity={0.5} />
        </mesh>
        <Text position={[0, 0.5, 0]} fontSize={0.45} color="white" anchorX="center" anchorY="middle">
          VILLAIN HP: {bossHealth}/10
        </Text>
      </group>

      {/* Boss projectiles */}
      {projectiles.map(p => (
        <mesh
          key={p.id}
          ref={el => { if (el) projRefs.current[p.id] = el; }}
          position={p.pos}
        >
          <sphereGeometry args={[0.22, 8, 8]} />
          <meshStandardMaterial color="#FF6F00" emissive="#FF6F00" emissiveIntensity={1} />
          <pointLight color="#FF6F00" intensity={2} distance={3} />
        </mesh>
      ))}

      {/* Player rockets */}
      {rockets.map(r => (
        <mesh
          key={r.id}
          ref={el => { if (el) rocketMeshRefs.current[r.id] = el; }}
          position={rocketPositions.current[r.id] ?? new THREE.Vector3()}
        >
          <capsuleGeometry args={[0.1, 0.5, 4, 6]} />
          <meshStandardMaterial color="#FF8F00" emissive="#FF8F00" emissiveIntensity={2} />
          <pointLight color="#FF8F00" intensity={3} distance={4} />
        </mesh>
      ))}
    </>
  );
}
