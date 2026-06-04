import { useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { useGame } from "./GameContext";

const BOSS_START = new THREE.Vector3(0, 0, -35);

interface BossProjectile {
  id: string;
  dir: THREE.Vector3;
}

interface BossProps {
  playerPos: THREE.Vector3;
  rocketRef: React.MutableRefObject<((from: THREE.Vector3, dir: THREE.Vector3) => void) | null>;
}

export default function Boss({ playerPos, rocketRef }: BossProps) {
  const { bossHealth, damageBoss, damagePlayer, weapon } = useGame();

  // Boss position tracked as ref (moves toward player)
  const bossPos = useRef(BOSS_START.clone());

  const [projectiles, setProjectiles] = useState<BossProjectile[]>([]);
  const projRefs = useRef<{ [id: string]: THREE.Mesh }>({});
  const projPositions = useRef<{ [id: string]: THREE.Vector3 }>({});
  const shootCooldown = useRef(2.5);

  const rocketPositions = useRef<{ [id: string]: THREE.Vector3 }>({});
  const rocketDirs = useRef<{ [id: string]: THREE.Vector3 }>({});
  const rocketMeshRefs = useRef<{ [id: string]: THREE.Mesh }>({});
  const [rockets, setRockets] = useState<{ id: string }[]>([]);
  const rocketIdCounter = useRef(0);

  const bossRef = useRef<THREE.Group>(null);
  const bobTime = useRef(0);

  // Expose rocket-fire to parent
  rocketRef.current = (from: THREE.Vector3, _dir: THREE.Vector3) => {
    if (weapon !== "rocketLauncher") return;
    const id = `rocket-${++rocketIdCounter.current}`;
    const towardBoss = bossPos.current.clone().sub(from).normalize();
    rocketPositions.current[id] = from.clone();
    rocketDirs.current[id] = towardBoss;
    setRockets(prev => [...prev, { id }]);
  };

  useFrame((_, delta) => {
    if (bossHealth <= 0) return;
    bobTime.current += delta;

    // Boss follows player
    const toPlayer = playerPos.clone().sub(bossPos.current);
    const dist = toPlayer.length();
    if (dist > 4) {
      toPlayer.y = 0;
      toPlayer.normalize();
      bossPos.current.addScaledVector(toPlayer, 2.5 * delta);
    }

    // Update boss mesh position
    if (bossRef.current) {
      bossRef.current.position.set(
        bossPos.current.x,
        bossPos.current.y + Math.sin(bobTime.current * 1.2) * 0.25 + 2,
        bossPos.current.z
      );
      bossRef.current.lookAt(new THREE.Vector3(playerPos.x, bossRef.current.position.y, playerPos.z));
    }

    // Boss shoots trash bullets at player
    shootCooldown.current -= delta;
    if (shootCooldown.current <= 0) {
      shootCooldown.current = 2.5;
      const dir = playerPos.clone().sub(bossPos.current).normalize();
      const id = `bproj-${Date.now()}`;
      projPositions.current[id] = bossPos.current.clone().setY(bossPos.current.y + 2);
      setProjectiles(prev => [...prev, { id, dir }]);
    }

    // Move boss projectiles
    setProjectiles(prev => {
      const toRemove: string[] = [];
      prev.forEach(p => {
        const pos = projPositions.current[p.id];
        if (!pos) return;
        pos.addScaledVector(p.dir, 11 * delta);
        const mesh = projRefs.current[p.id];
        if (mesh) mesh.position.copy(pos);
        const d = pos.distanceTo(playerPos);
        if (d < 1.5) {
          damagePlayer(20);
          toRemove.push(p.id);
        } else if (pos.distanceTo(bossPos.current) > 60) {
          toRemove.push(p.id);
        }
      });
      if (toRemove.length === 0) return prev;
      toRemove.forEach(id => {
        delete projPositions.current[id];
        delete projRefs.current[id];
      });
      return prev.filter(p => !toRemove.includes(p.id));
    });

    // Move rockets toward boss
    const rocketToRemove: string[] = [];
    rockets.forEach(r => {
      const pos = rocketPositions.current[r.id];
      const dir = rocketDirs.current[r.id];
      if (!pos || !dir) return;
      pos.addScaledVector(dir, 20 * delta);
      const mesh = rocketMeshRefs.current[r.id];
      if (mesh) mesh.position.copy(pos);
      if (pos.distanceTo(bossPos.current) < 4) {
        damageBoss(1);
        rocketToRemove.push(r.id);
      } else if (pos.distanceTo(playerPos) > 80) {
        rocketToRemove.push(r.id);
      }
    });
    if (rocketToRemove.length > 0) {
      rocketToRemove.forEach(id => {
        delete rocketPositions.current[id];
        delete rocketDirs.current[id];
        delete rocketMeshRefs.current[id];
      });
      setRockets(prev => prev.filter(r => !rocketToRemove.includes(r.id)));
    }
  });

  if (bossHealth <= 0) return null;

  const healthPct = bossHealth / 10;

  return (
    <>
      {/* Big Trash Monster Boss */}
      <group ref={bossRef} position={[BOSS_START.x, BOSS_START.y + 2, BOSS_START.z]}>
        {/* Massive body — giant black trash bag */}
        <mesh position={[0, 0, 0]} castShadow>
          <sphereGeometry args={[1.6, 10, 10]} />
          <meshStandardMaterial color="#111111" roughness={0.97} />
        </mesh>
        {/* Large bulges (trash packed inside) */}
        <mesh position={[0.8, 0.6, 0.6]} castShadow>
          <sphereGeometry args={[0.55, 7, 7]} />
          <meshStandardMaterial color="#1A1A1A" roughness={0.99} />
        </mesh>
        <mesh position={[-0.75, 0.4, 0.55]} castShadow>
          <sphereGeometry args={[0.5, 7, 7]} />
          <meshStandardMaterial color="#191919" roughness={0.99} />
        </mesh>
        <mesh position={[0.3, -0.7, 0.7]} castShadow>
          <sphereGeometry args={[0.45, 7, 7]} />
          <meshStandardMaterial color="#1C1C1C" roughness={0.99} />
        </mesh>
        {/* Bag twist top / neck */}
        <mesh position={[0, 1.65, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.45, 0.5, 7]} />
          <meshStandardMaterial color="#222" roughness={0.9} />
        </mesh>
        {/* Giant cardboard box head */}
        <mesh position={[0, 2.35, 0]} castShadow>
          <boxGeometry args={[1.3, 1.0, 1.3]} />
          <meshStandardMaterial color="#6D4C41" roughness={0.95} />
        </mesh>
        {/* Torn head edges detail */}
        <mesh position={[0, 2.9, 0]} castShadow>
          <boxGeometry args={[1.35, 0.18, 1.35]} />
          <meshStandardMaterial color="#5D4037" roughness={0.98} />
        </mesh>
        {/* Angry glowing toxic eyes */}
        <mesh position={[0.35, 2.45, 0.67]}>
          <sphereGeometry args={[0.22, 8, 8]} />
          <meshStandardMaterial color="#CDDC39" emissive="#CDDC39" emissiveIntensity={3} />
        </mesh>
        <mesh position={[-0.35, 2.45, 0.67]}>
          <sphereGeometry args={[0.22, 8, 8]} />
          <meshStandardMaterial color="#CDDC39" emissive="#CDDC39" emissiveIntensity={3} />
        </mesh>
        {/* Eye glow light */}
        <pointLight position={[0, 2.45, 0.8]} color="#CDDC39" intensity={3} distance={6} />
        {/* Massive arms — giant crushed cans */}
        <mesh position={[2.1, 0.3, 0.2]} rotation={[0.3, 0, 0.7]} castShadow>
          <cylinderGeometry args={[0.28, 0.28, 1.8, 8]} />
          <meshStandardMaterial color="#78909C" roughness={0.6} metalness={0.5} />
        </mesh>
        <mesh position={[-2.1, 0.3, 0.2]} rotation={[0.3, 0, -0.7]} castShadow>
          <cylinderGeometry args={[0.28, 0.28, 1.8, 8]} />
          <meshStandardMaterial color="#78909C" roughness={0.6} metalness={0.5} />
        </mesh>
        {/* Claws / fist ends */}
        <mesh position={[2.85, -0.45, 0.35]} castShadow>
          <sphereGeometry args={[0.32, 7, 7]} />
          <meshStandardMaterial color="#546E7A" roughness={0.5} metalness={0.6} />
        </mesh>
        <mesh position={[-2.85, -0.45, 0.35]} castShadow>
          <sphereGeometry args={[0.32, 7, 7]} />
          <meshStandardMaterial color="#546E7A" roughness={0.5} metalness={0.6} />
        </mesh>
        {/* Giant plastic bottle sticking out of back */}
        <mesh position={[0.5, 0.2, -1.5]} rotation={[0.5, 0, 0.3]} castShadow>
          <cylinderGeometry args={[0.18, 0.22, 1.1, 8]} />
          <meshStandardMaterial color="#4CAF50" roughness={0.25} transparent opacity={0.7} />
        </mesh>
        {/* Rusty barrel sticking out of side */}
        <mesh position={[-1.4, -0.3, -0.9]} rotation={[0.4, 0.5, -0.3]} castShadow>
          <cylinderGeometry args={[0.22, 0.22, 0.9, 8]} />
          <meshStandardMaterial color="#BF360C" roughness={0.7} metalness={0.3} />
        </mesh>
        {/* Glow aura */}
        <pointLight color="#76FF03" intensity={1.5} distance={10} />
      </group>

      {/* Floating health bar — follows boss */}
      <group position={[bossPos.current.x, bossPos.current.y + 6.5, bossPos.current.z]}>
        <mesh>
          <boxGeometry args={[6, 0.45, 0.06]} />
          <meshStandardMaterial color="#212121" />
        </mesh>
        <mesh position={[-(1 - healthPct) * 3, 0, 0.04]} scale={[healthPct, 1, 1]}>
          <boxGeometry args={[6, 0.43, 0.06]} />
          <meshStandardMaterial color="#76FF03" emissive="#558B2F" emissiveIntensity={0.6} />
        </mesh>
        <Text position={[0, 0.55, 0]} fontSize={0.5} color="white" anchorX="center" anchorY="middle">
          TRASH BOSS HP: {bossHealth}/10
        </Text>
      </group>

      {/* Boss trash bullets */}
      {projectiles.map(p => (
        <mesh
          key={p.id}
          ref={el => { if (el) projRefs.current[p.id] = el; }}
          position={projPositions.current[p.id] ?? new THREE.Vector3()}
        >
          {/* Trash bullet — mini trash bag */}
          <sphereGeometry args={[0.28, 7, 7]} />
          <meshStandardMaterial color="#1B1B1B" roughness={0.95} />
          <pointLight color="#CDDC39" intensity={1.5} distance={2.5} />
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
