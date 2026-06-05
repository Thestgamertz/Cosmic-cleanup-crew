import { useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { useGame } from "./GameContext";
import { soundManager } from "./SoundManager";

const BOSS_MAX_HP = 20;
const BOSS_START = new THREE.Vector3(0, 0, -35);

interface BossProjectile { id: string; dir: THREE.Vector3; }

interface BossProps {
  playerPos: THREE.Vector3;
  rocketRef: React.MutableRefObject<((from: THREE.Vector3, dir: THREE.Vector3) => void) | null>;
}

export default function Boss({ playerPos, rocketRef }: BossProps) {
  const { bossHealth, damageBoss, damagePlayer, weapon } = useGame();

  const bossPos     = useRef(BOSS_START.clone());
  const bossRef     = useRef<THREE.Group>(null);
  const bobTime     = useRef(0);
  const shootTimer  = useRef(1.8);

  const [projectiles, setProjectiles] = useState<BossProjectile[]>([]);
  const projRefs      = useRef<Record<string, THREE.Mesh>>({});
  const projPositions = useRef<Record<string, THREE.Vector3>>({});

  const rocketIdCounter   = useRef(0);
  const [rockets, setRockets] = useState<{ id: string }[]>([]);
  const rocketPositions   = useRef<Record<string, THREE.Vector3>>({});
  const rocketDirs        = useRef<Record<string, THREE.Vector3>>({});
  const rocketMeshRefs    = useRef<Record<string, THREE.Mesh>>({});

  // Expose rocket launcher callback
  rocketRef.current = (from: THREE.Vector3) => {
    if (weapon !== "rocketLauncher") return;
    soundManager.resume();
    soundManager.shootRocket();
    const id = `rocket-${++rocketIdCounter.current}`;
    rocketPositions.current[id] = from.clone();
    rocketDirs.current[id]      = bossPos.current.clone().sub(from).normalize();
    setRockets(prev => [...prev, { id }]);
  };

  useFrame((_, delta) => {
    if (bossHealth <= 0) return;
    bobTime.current += delta;

    // Boss chases player — faster than before
    const toPlayer = playerPos.clone().sub(bossPos.current);
    const dist = toPlayer.length();
    if (dist > 4.5) {
      toPlayer.y = 0;
      toPlayer.normalize();
      bossPos.current.addScaledVector(toPlayer, 3.2 * delta);
    }

    if (bossRef.current) {
      bossRef.current.position.set(
        bossPos.current.x,
        bossPos.current.y + Math.sin(bobTime.current * 1.4) * 0.28 + 2.2,
        bossPos.current.z
      );
      bossRef.current.lookAt(new THREE.Vector3(playerPos.x, bossRef.current.position.y, playerPos.z));
    }

    // Boss shoots — faster cooldown (1.8 s)
    shootTimer.current -= delta;
    if (shootTimer.current <= 0) {
      shootTimer.current = 1.8;
      const dir = playerPos.clone().sub(bossPos.current).normalize();
      // Fire 2 bullets at once for extra challenge
      const spread = new THREE.Vector3(0.18, 0, 0);
      [dir.clone().add(spread).normalize(), dir.clone().sub(spread).normalize()].forEach(d => {
        const id = `bp-${Date.now()}-${Math.random()}`;
        projPositions.current[id] = bossPos.current.clone().setY(bossPos.current.y + 2.2);
        setProjectiles(prev => [...prev, { id, dir: d }]);
      });
    }

    // Move boss bullets
    setProjectiles(prev => {
      const toRemove: string[] = [];
      prev.forEach(p => {
        const pos = projPositions.current[p.id];
        if (!pos) return;
        pos.addScaledVector(p.dir, 12 * delta);
        const mesh = projRefs.current[p.id];
        if (mesh) mesh.position.copy(pos);
        if (pos.distanceTo(playerPos) < 1.6) {
          damagePlayer(18);
          toRemove.push(p.id);
        } else if (pos.distanceTo(bossPos.current) > 65) {
          toRemove.push(p.id);
        }
      });
      if (toRemove.length === 0) return prev;
      toRemove.forEach(id => { delete projPositions.current[id]; delete projRefs.current[id]; });
      return prev.filter(p => !toRemove.includes(p.id));
    });

    // Move player rockets toward boss — heavy damage (4 per hit)
    const rocketHits: string[] = [];
    rockets.forEach(r => {
      const pos = rocketPositions.current[r.id];
      const dir = rocketDirs.current[r.id];
      if (!pos || !dir) return;
      pos.addScaledVector(dir, 22 * delta);
      const mesh = rocketMeshRefs.current[r.id];
      if (mesh) mesh.position.copy(pos);
      if (pos.distanceTo(bossPos.current) < 4.5) {
        damageBoss(4); // Heavy damage!
        soundManager.bossHit();
        rocketHits.push(r.id);
      } else if (pos.distanceTo(playerPos) > 85) {
        rocketHits.push(r.id);
      }
    });
    if (rocketHits.length > 0) {
      rocketHits.forEach(id => { delete rocketPositions.current[id]; delete rocketDirs.current[id]; delete rocketMeshRefs.current[id]; });
      setRockets(prev => prev.filter(r => !rocketHits.includes(r.id)));
    }
  });

  if (bossHealth <= 0) return null;
  const healthPct = Math.max(0, bossHealth / BOSS_MAX_HP);

  return (
    <>
      {/* ── Boss body ── */}
      <group ref={bossRef} position={[BOSS_START.x, BOSS_START.y + 2.2, BOSS_START.z]}>
        {/* Core body — giant trash bag */}
        <mesh castShadow>
          <sphereGeometry args={[1.7, 12, 12]} />
          <meshStandardMaterial color="#111" roughness={0.97} />
        </mesh>
        {/* Bulge lumps */}
        <mesh position={[0.85, 0.65, 0.65]} castShadow>
          <sphereGeometry args={[0.58, 8, 8]} />
          <meshStandardMaterial color="#1A1A1A" roughness={0.99} />
        </mesh>
        <mesh position={[-0.8, 0.42, 0.58]} castShadow>
          <sphereGeometry args={[0.52, 8, 8]} />
          <meshStandardMaterial color="#181818" roughness={0.99} />
        </mesh>
        <mesh position={[0.3, -0.8, 0.72]} castShadow>
          <sphereGeometry args={[0.46, 8, 8]} />
          <meshStandardMaterial color="#1C1C1C" roughness={0.99} />
        </mesh>
        <mesh position={[-0.5, -0.5, -0.8]} castShadow>
          <sphereGeometry args={[0.4, 7, 7]} />
          <meshStandardMaterial color="#151515" roughness={0.99} />
        </mesh>
        {/* Neck twist */}
        <mesh position={[0, 1.75, 0]} castShadow>
          <cylinderGeometry args={[0.3, 0.48, 0.55, 8]} />
          <meshStandardMaterial color="#222" roughness={0.9} />
        </mesh>
        {/* Cardboard box head */}
        <mesh position={[0, 2.52, 0]} castShadow>
          <boxGeometry args={[1.4, 1.1, 1.4]} />
          <meshStandardMaterial color="#6D4C41" roughness={0.94} />
        </mesh>
        {/* Torn edges */}
        <mesh position={[0, 3.12, 0]} castShadow>
          <boxGeometry args={[1.44, 0.22, 1.44]} />
          <meshStandardMaterial color="#5D4037" roughness={0.98} />
        </mesh>
        {/* Toxic eyes — glowing */}
        <mesh position={[0.38, 2.62, 0.72]}>
          <sphereGeometry args={[0.24, 9, 9]} />
          <meshStandardMaterial color="#CDDC39" emissive="#CDDC39" emissiveIntensity={4} />
        </mesh>
        <mesh position={[-0.38, 2.62, 0.72]}>
          <sphereGeometry args={[0.24, 9, 9]} />
          <meshStandardMaterial color="#CDDC39" emissive="#CDDC39" emissiveIntensity={4} />
        </mesh>
        {/* Angry eyebrows */}
        <mesh position={[0.38, 2.9, 0.72]} rotation={[0, 0, -0.4]}>
          <boxGeometry args={[0.32, 0.07, 0.04]} />
          <meshStandardMaterial color="#1A1A1A" roughness={0.9} />
        </mesh>
        <mesh position={[-0.38, 2.9, 0.72]} rotation={[0, 0, 0.4]}>
          <boxGeometry args={[0.32, 0.07, 0.04]} />
          <meshStandardMaterial color="#1A1A1A" roughness={0.9} />
        </mesh>
        <pointLight position={[0, 2.6, 0.85]} color="#CDDC39" intensity={4.5} distance={8} />
        {/* Massive arms — crushed cans */}
        <mesh position={[2.25, 0.35, 0.25]} rotation={[0.3, 0, 0.72]} castShadow>
          <cylinderGeometry args={[0.3, 0.3, 1.9, 9]} />
          <meshStandardMaterial color="#78909C" roughness={0.6} metalness={0.5} />
        </mesh>
        <mesh position={[-2.25, 0.35, 0.25]} rotation={[0.3, 0, -0.72]} castShadow>
          <cylinderGeometry args={[0.3, 0.3, 1.9, 9]} />
          <meshStandardMaterial color="#78909C" roughness={0.6} metalness={0.5} />
        </mesh>
        {/* Claws */}
        <mesh position={[3.05, -0.5, 0.4]} castShadow>
          <sphereGeometry args={[0.34, 8, 8]} />
          <meshStandardMaterial color="#546E7A" roughness={0.45} metalness={0.65} />
        </mesh>
        <mesh position={[-3.05, -0.5, 0.4]} castShadow>
          <sphereGeometry args={[0.34, 8, 8]} />
          <meshStandardMaterial color="#546E7A" roughness={0.45} metalness={0.65} />
        </mesh>
        {/* Junk sticking out */}
        <mesh position={[0.55, 0.25, -1.6]} rotation={[0.5, 0, 0.3]} castShadow>
          <cylinderGeometry args={[0.2, 0.24, 1.2, 9]} />
          <meshStandardMaterial color="#4CAF50" roughness={0.22} transparent opacity={0.7} />
        </mesh>
        <mesh position={[-1.5, -0.35, -0.95]} rotation={[0.4, 0.5, -0.3]} castShadow>
          <cylinderGeometry args={[0.24, 0.24, 1.0, 9]} />
          <meshStandardMaterial color="#BF360C" roughness={0.7} metalness={0.3} />
        </mesh>
        <mesh position={[1.2, -0.8, -0.6]} rotation={[0.6, 0.8, 0.2]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 0.8, 7]} />
          <meshStandardMaterial color="#90A4AE" roughness={0.5} metalness={0.65} />
        </mesh>
        {/* Aura glow */}
        <pointLight color="#CDDC39" intensity={2} distance={14} />
        <pointLight color="#FF6D00" intensity={0.8} distance={8} />
      </group>

      {/* ── Floating health bar ── */}
      <group position={[bossPos.current.x, bossPos.current.y + 7.2, bossPos.current.z]}>
        {/* Background bar */}
        <mesh>
          <boxGeometry args={[6.5, 0.5, 0.07]} />
          <meshStandardMaterial color="#1A1A1A" />
        </mesh>
        {/* Health fill */}
        <mesh position={[-(1 - healthPct) * 3.25, 0, 0.05]} scale={[healthPct, 1, 1]}>
          <boxGeometry args={[6.5, 0.48, 0.07]} />
          <meshStandardMaterial
            color={healthPct > 0.5 ? "#76FF03" : healthPct > 0.25 ? "#FFC107" : "#FF1744"}
            emissive={healthPct > 0.5 ? "#33691E" : "#FF1744"}
            emissiveIntensity={0.6}
          />
        </mesh>
        <Text position={[0, 0.65, 0]} fontSize={0.52} color="white" anchorX="center" anchorY="middle"
          outlineWidth={0.03} outlineColor="#000">
          🗑️ TRASH BOSS HP: {bossHealth}/{BOSS_MAX_HP}
        </Text>
      </group>

      {/* ── Boss projectiles ── */}
      {projectiles.map(p => (
        <mesh key={p.id}
          ref={el => { if (el) projRefs.current[p.id] = el; }}
          position={projPositions.current[p.id] ?? new THREE.Vector3()}>
          <sphereGeometry args={[0.3, 8, 8]} />
          <meshStandardMaterial color="#1B1B1B" roughness={0.95} emissive="#CDDC39" emissiveIntensity={0.3} />
          <pointLight color="#CDDC39" intensity={1.5} distance={2.5} />
        </mesh>
      ))}

      {/* ── Player rockets ── */}
      {rockets.map(r => (
        <mesh key={r.id}
          ref={el => { if (el) rocketMeshRefs.current[r.id] = el; }}
          position={rocketPositions.current[r.id] ?? new THREE.Vector3()}>
          <capsuleGeometry args={[0.12, 0.55, 4, 7]} />
          <meshStandardMaterial color="#FF8F00" emissive="#FF8F00" emissiveIntensity={2.5} />
          <pointLight color="#FF6D00" intensity={4} distance={5} />
        </mesh>
      ))}
    </>
  );
}
