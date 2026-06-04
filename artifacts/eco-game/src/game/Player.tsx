import { useRef, useEffect } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import { useGame } from "./GameContext";
import type { CharacterType } from "./types";

enum Controls {
  forward  = "forward",
  back     = "back",
  left     = "left",
  right    = "right",
  jump     = "jump",
  interact = "interact",
  fire     = "fire",
}

interface PlayerProps {
  character: CharacterType;
  onPositionChange: (pos: THREE.Vector3) => void;
  shootRef: React.MutableRefObject<((playerPos: THREE.Vector3, playerRotY: number) => void) | null>;
  rocketRef: React.MutableRefObject<((from: THREE.Vector3, dir: THREE.Vector3) => void) | null>;
}

const SPEED = 8;
const GRAVITY = -22;
const JUMP_FORCE = 11;

const BINS = [
  { type: "plastic", position: new THREE.Vector3(-4, 0, -6) },
  { type: "paper",   position: new THREE.Vector3(0,  0, -6) },
  { type: "glass",   position: new THREE.Vector3(4,  0, -6) },
  { type: "metal",   position: new THREE.Vector3(8,  0, -6) },
];

// ─── Character Models ─────────────────────────────────────────────────────────
function AlexModel() {
  return (
    <group>
      {/* Legs */}
      <mesh position={[0.1, -0.38, 0]} castShadow>
        <boxGeometry args={[0.16, 0.45, 0.22]} />
        <meshStandardMaterial color="#1976D2" roughness={0.7} />
      </mesh>
      <mesh position={[-0.1, -0.38, 0]} castShadow>
        <boxGeometry args={[0.16, 0.45, 0.22]} />
        <meshStandardMaterial color="#1976D2" roughness={0.7} />
      </mesh>
      {/* Body — slim teal */}
      <mesh position={[0, 0.1, 0]} castShadow>
        <boxGeometry args={[0.44, 0.55, 0.26]} />
        <meshStandardMaterial color="#00ACC1" roughness={0.6} />
      </mesh>
      {/* Belt */}
      <mesh position={[0, -0.14, 0]}>
        <boxGeometry args={[0.46, 0.07, 0.28]} />
        <meshStandardMaterial color="#00796B" roughness={0.5} />
      </mesh>
      {/* Slim arms */}
      <mesh position={[0.3, 0.08, 0]} castShadow>
        <capsuleGeometry args={[0.07, 0.42, 4, 6]} />
        <meshStandardMaterial color="#F4C186" roughness={0.65} />
      </mesh>
      <mesh position={[-0.3, 0.08, 0]} castShadow>
        <capsuleGeometry args={[0.07, 0.42, 4, 6]} />
        <meshStandardMaterial color="#F4C186" roughness={0.65} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 0.57, 0]} castShadow>
        <boxGeometry args={[0.42, 0.4, 0.42]} />
        <meshStandardMaterial color="#F4C186" roughness={0.7} />
      </mesh>
      {/* Hair — brown ponytail */}
      <mesh position={[0, 0.62, 0]}>
        <boxGeometry args={[0.44, 0.15, 0.44]} />
        <meshStandardMaterial color="#6D4C41" roughness={0.8} />
      </mesh>
      <mesh position={[0.22, 0.57, -0.18]}>
        <boxGeometry args={[0.06, 0.36, 0.08]} />
        <meshStandardMaterial color="#6D4C41" roughness={0.8} />
      </mesh>
      {/* Eyes */}
      <mesh position={[0.1, 0.58, 0.22]}>
        <boxGeometry args={[0.09, 0.08, 0.04]} />
        <meshStandardMaterial color="#1A237E" />
      </mesh>
      <mesh position={[-0.1, 0.58, 0.22]}>
        <boxGeometry args={[0.09, 0.08, 0.04]} />
        <meshStandardMaterial color="#1A237E" />
      </mesh>
    </group>
  );
}

function CrewmateModel() {
  return (
    <group>
      {/* Feet */}
      <mesh position={[0.12, -0.48, 0]} castShadow>
        <sphereGeometry args={[0.16, 7, 7]} />
        <meshStandardMaterial color="#B71C1C" roughness={0.7} />
      </mesh>
      <mesh position={[-0.12, -0.48, 0]} castShadow>
        <sphereGeometry args={[0.16, 7, 7]} />
        <meshStandardMaterial color="#B71C1C" roughness={0.7} />
      </mesh>
      {/* Body — bean */}
      <mesh position={[0, 0.02, 0]} castShadow>
        <sphereGeometry args={[0.35, 10, 10]} />
        <meshStandardMaterial color="#C62828" roughness={0.6} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <sphereGeometry args={[0.38, 10, 10]} />
        <meshStandardMaterial color="#C62828" roughness={0.6} />
      </mesh>
      {/* Visor */}
      <mesh position={[0.06, 0.54, 0.32]}>
        <sphereGeometry args={[0.24, 8, 8]} />
        <meshStandardMaterial color="#81D4FA" roughness={0.1} transparent opacity={0.88} />
      </mesh>
      <mesh position={[0.1, 0.56, 0.36]}>
        <sphereGeometry args={[0.1, 6, 6]} />
        <meshStandardMaterial color="white" transparent opacity={0.45} />
      </mesh>
      {/* Backpack */}
      <mesh position={[0, 0.15, -0.38]}>
        <boxGeometry args={[0.28, 0.42, 0.18]} />
        <meshStandardMaterial color="#B71C1C" roughness={0.7} />
      </mesh>
    </group>
  );
}

function SteveModel() {
  return (
    <group>
      {/* Legs */}
      <mesh position={[0.12, -0.38, 0]} castShadow>
        <boxGeometry args={[0.22, 0.45, 0.26]} />
        <meshStandardMaterial color="#5C6BC0" roughness={0.7} />
      </mesh>
      <mesh position={[-0.12, -0.38, 0]} castShadow>
        <boxGeometry args={[0.22, 0.45, 0.26]} />
        <meshStandardMaterial color="#5C6BC0" roughness={0.7} />
      </mesh>
      {/* Body */}
      <mesh position={[0, 0.12, 0]} castShadow>
        <boxGeometry args={[0.54, 0.6, 0.28]} />
        <meshStandardMaterial color="#1565C0" roughness={0.65} />
      </mesh>
      {/* Arms */}
      <mesh position={[0.36, 0.1, 0]} castShadow>
        <boxGeometry args={[0.18, 0.58, 0.26]} />
        <meshStandardMaterial color="#F4C186" roughness={0.7} />
      </mesh>
      <mesh position={[-0.36, 0.1, 0]} castShadow>
        <boxGeometry args={[0.18, 0.58, 0.26]} />
        <meshStandardMaterial color="#F4C186" roughness={0.7} />
      </mesh>
      {/* Head — boxy */}
      <mesh position={[0, 0.6, 0]} castShadow>
        <boxGeometry args={[0.52, 0.52, 0.52]} />
        <meshStandardMaterial color="#F4C186" roughness={0.7} />
      </mesh>
      {/* Hair */}
      <mesh position={[0, 0.67, 0]}>
        <boxGeometry args={[0.54, 0.18, 0.54]} />
        <meshStandardMaterial color="#5D4037" roughness={0.8} />
      </mesh>
      <mesh position={[-0.2, 0.62, 0]}>
        <boxGeometry args={[0.15, 0.34, 0.54]} />
        <meshStandardMaterial color="#5D4037" roughness={0.8} />
      </mesh>
      {/* Eyes */}
      <mesh position={[0.12, 0.61, 0.27]}>
        <boxGeometry args={[0.1, 0.09, 0.04]} />
        <meshStandardMaterial color="#3949AB" />
      </mesh>
      <mesh position={[-0.12, 0.61, 0.27]}>
        <boxGeometry args={[0.1, 0.09, 0.04]} />
        <meshStandardMaterial color="#3949AB" />
      </mesh>
    </group>
  );
}

function AdventurerModel() {
  return (
    <group>
      {/* Legs — armored */}
      <mesh position={[0.12, -0.38, 0]} castShadow>
        <boxGeometry args={[0.2, 0.44, 0.24]} />
        <meshStandardMaterial color="#455A64" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[-0.12, -0.38, 0]} castShadow>
        <boxGeometry args={[0.2, 0.44, 0.24]} />
        <meshStandardMaterial color="#455A64" roughness={0.5} metalness={0.4} />
      </mesh>
      {/* Boot detail */}
      <mesh position={[0.12, -0.55, 0.04]}>
        <boxGeometry args={[0.22, 0.12, 0.3]} />
        <meshStandardMaterial color="#37474F" roughness={0.45} metalness={0.5} />
      </mesh>
      <mesh position={[-0.12, -0.55, 0.04]}>
        <boxGeometry args={[0.22, 0.12, 0.3]} />
        <meshStandardMaterial color="#37474F" roughness={0.45} metalness={0.5} />
      </mesh>
      {/* Cape */}
      <mesh position={[0, 0.08, -0.32]} rotation={[0.15, 0, 0]} castShadow>
        <boxGeometry args={[0.44, 0.62, 0.04]} />
        <meshStandardMaterial color="#880E4F" roughness={0.7} side={THREE.DoubleSide} />
      </mesh>
      {/* Body — armored */}
      <mesh position={[0, 0.12, 0]} castShadow>
        <boxGeometry args={[0.52, 0.58, 0.28]} />
        <meshStandardMaterial color="#546E7A" roughness={0.4} metalness={0.5} />
      </mesh>
      {/* Chest plate */}
      <mesh position={[0, 0.14, 0.15]}>
        <boxGeometry args={[0.38, 0.44, 0.06]} />
        <meshStandardMaterial color="#607D8B" roughness={0.35} metalness={0.55} />
      </mesh>
      {/* Arms — armored */}
      <mesh position={[0.36, 0.1, 0]} castShadow>
        <capsuleGeometry args={[0.1, 0.44, 4, 7]} />
        <meshStandardMaterial color="#546E7A" roughness={0.4} metalness={0.5} />
      </mesh>
      <mesh position={[-0.36, 0.1, 0]} castShadow>
        <capsuleGeometry args={[0.1, 0.44, 4, 7]} />
        <meshStandardMaterial color="#546E7A" roughness={0.4} metalness={0.5} />
      </mesh>
      {/* Helmet */}
      <mesh position={[0, 0.6, 0]} castShadow>
        <sphereGeometry args={[0.3, 8, 8]} />
        <meshStandardMaterial color="#78909C" roughness={0.35} metalness={0.6} />
      </mesh>
      {/* Visor */}
      <mesh position={[0, 0.59, 0.26]}>
        <boxGeometry args={[0.32, 0.12, 0.05]} />
        <meshStandardMaterial color="#FFF176" roughness={0.2} metalness={0.8} emissive="#FFF176" emissiveIntensity={0.3} />
      </mesh>
      {/* Helmet brow */}
      <mesh position={[0, 0.67, 0.2]}>
        <boxGeometry args={[0.36, 0.07, 0.18]} />
        <meshStandardMaterial color="#546E7A" roughness={0.35} metalness={0.6} />
      </mesh>
    </group>
  );
}

const TRASH_COLOR_MAP: Record<string, string> = {
  plastic: "#29B6F6", paper: "#FFA726", glass: "#66BB6A", metal: "#90A4AE",
};

// ─── Weapon Models ────────────────────────────────────────────────────────────
function ShotgunModel() {
  return (
    <group position={[0.42, 0.1, -0.22]} rotation={[0, 0.3, 0]}>
      <mesh>
        <boxGeometry args={[0.08, 0.08, 0.72]} />
        <meshStandardMaterial color="#5D4037" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, -0.16]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.04, 0.68, 8]} />
        <meshStandardMaterial color="#424242" roughness={0.3} metalness={0.8} />
      </mesh>
    </group>
  );
}

function PistolModel() {
  return (
    <group position={[0.38, 0.08, -0.12]} rotation={[0, 0.15, 0]}>
      <mesh position={[0, -0.09, 0.1]}>
        <boxGeometry args={[0.07, 0.18, 0.12]} />
        <meshStandardMaterial color="#5D4037" roughness={0.5} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.07, 0.08, 0.38]} />
        <meshStandardMaterial color="#424242" roughness={0.3} metalness={0.8} />
      </mesh>
      <mesh position={[0, 0, -0.22]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.025, 0.03, 0.3, 8]} />
        <meshStandardMaterial color="#212121" roughness={0.2} metalness={0.9} />
      </mesh>
    </group>
  );
}

function MachineGunModel() {
  return (
    <group position={[0.42, 0.14, -0.18]} rotation={[0, 0.2, 0]}>
      <mesh>
        <boxGeometry args={[0.12, 0.12, 0.92]} />
        <meshStandardMaterial color="#37474F" roughness={0.3} metalness={0.8} />
      </mesh>
      <mesh position={[0, -0.15, 0.18]}>
        <cylinderGeometry args={[0.12, 0.12, 0.16, 8]} />
        <meshStandardMaterial color="#263238" roughness={0.4} metalness={0.7} />
      </mesh>
      <mesh position={[0, 0, -0.48]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 0.22, 8]} />
        <meshStandardMaterial color="#FF6F00" roughness={0.3} emissive="#FF6F00" emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

function RocketLauncherModel() {
  return (
    <group position={[0.46, 0.15, -0.1]} rotation={[0, 0.2, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.9, 8]} />
        <meshStandardMaterial color="#37474F" roughness={0.4} metalness={0.7} />
      </mesh>
      <mesh position={[0, 0, -0.48]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.12, 0.08, 0.15, 8]} />
        <meshStandardMaterial color="#FF6F00" roughness={0.4} />
      </mesh>
    </group>
  );
}

// ─── Player Component ─────────────────────────────────────────────────────────
export default function Player({ character, onPositionChange, shootRef, rocketRef }: PlayerProps) {
  const groupRef = useRef<THREE.Group>(null);
  const velocityY = useRef(0);
  const onGround = useRef(true);
  const interactPressed = useRef(false);
  const firePressed = useRef(false);
  const fireCooldown = useRef(0);
  const playerRotY = useRef(0);
  const { camera } = useThree();

  const {
    collectTrash, depositTrash, plantTree, heldTrash,
    trashItems, treeSeeds, collectMetal, metalItems,
    weapon, level, showMessage,
  } = useGame();
  const [, getControls] = useKeyboardControls<Controls>();

  useEffect(() => {
    camera.position.set(0, 10, 15);
  }, [camera]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const controls = getControls();
    const pos = groupRef.current.position;

    const dir = new THREE.Vector3();
    if (controls.forward) dir.z -= 1;
    if (controls.back)    dir.z += 1;
    if (controls.left)    dir.x -= 1;
    if (controls.right)   dir.x += 1;

    if (dir.lengthSq() > 0) {
      dir.normalize();
      pos.x += dir.x * SPEED * delta;
      pos.z += dir.z * SPEED * delta;
      playerRotY.current = Math.atan2(dir.x, dir.z);
      groupRef.current.rotation.y = playerRotY.current;
    }

    if (onGround.current && controls.jump) {
      velocityY.current = JUMP_FORCE;
      onGround.current = false;
    }
    velocityY.current += GRAVITY * delta;
    pos.y += velocityY.current * delta;
    if (pos.y <= 0.55) { pos.y = 0.55; velocityY.current = 0; onGround.current = true; }
    pos.x = Math.max(-46, Math.min(46, pos.x));
    pos.z = Math.max(-46, Math.min(46, pos.z));

    camera.position.set(pos.x, pos.y + 9, pos.z + 13);
    camera.lookAt(pos.x, pos.y + 1, pos.z);
    onPositionChange(pos.clone());

    // Interact (E key)
    const justInteract = controls.interact && !interactPressed.current;
    interactPressed.current = controls.interact;
    if (justInteract) {
      const pv = pos.clone();
      if (level === 1) {
        if (!heldTrash) {
          const nearTrash = trashItems.find(t => !t.collected && pv.distanceTo(new THREE.Vector3(...t.position)) < 3.2);
          if (nearTrash) { collectTrash(nearTrash.id); return; }
          const nearSeed = treeSeeds.find(s => !s.planted && pv.distanceTo(new THREE.Vector3(...s.position)) < 3);
          if (nearSeed) { plantTree(nearSeed.id); return; }
        } else {
          const nearBin = BINS.find(b => pv.distanceTo(b.position) < 3.5);
          if (nearBin) { depositTrash(nearBin.type); return; }
          showMessage("Walk to a recycling bin and press E!");
        }
      } else {
        const nearMetal = metalItems.find(m => !m.collected && pv.distanceTo(new THREE.Vector3(...m.position)) < 3);
        if (nearMetal) { collectMetal(nearMetal.id); return; }
      }
    }

    // Fire (F key)
    if (fireCooldown.current > 0) fireCooldown.current -= delta;
    const fireHeld = controls.fire;
    const justPressedFire = fireHeld && !firePressed.current;
    firePressed.current = fireHeld;

    if (weapon === "machineGun") {
      if (fireHeld && fireCooldown.current <= 0) {
        fireCooldown.current = 0.12;
        if (shootRef.current) shootRef.current(pos.clone(), playerRotY.current);
        if (justPressedFire) showMessage("⚡ RATATATA!", 1);
      }
    } else if (justPressedFire && fireCooldown.current <= 0) {
      if (weapon === "shotgun") {
        fireCooldown.current = 0.75;
        if (shootRef.current) shootRef.current(pos.clone(), playerRotY.current);
        showMessage("💥 BOOM!");
      } else if (weapon === "pistol") {
        fireCooldown.current = 0.3;
        if (shootRef.current) shootRef.current(pos.clone(), playerRotY.current);
        showMessage("🔫 PEW!");
      } else if (weapon === "rocketLauncher") {
        fireCooldown.current = 1.2;
        const forward = new THREE.Vector3(-Math.sin(playerRotY.current), 0, -Math.cos(playerRotY.current));
        if (rocketRef.current) rocketRef.current(pos.clone().add(new THREE.Vector3(0, 1, 0)), forward);
        showMessage("🚀 Rocket launched!");
      } else {
        showMessage("No weapon! Collect metals to craft one.");
      }
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.55, 0]} castShadow>
      {/* Character model */}
      {character === "alex"       && <AlexModel />}
      {character === "crewmate"   && <CrewmateModel />}
      {character === "steve"      && <SteveModel />}
      {character === "adventurer" && <AdventurerModel />}

      {/* Held trash indicator */}
      {heldTrash && (
        <mesh position={[0.48, 0.22, 0]}>
          <boxGeometry args={[0.22, 0.22, 0.22]} />
          <meshStandardMaterial
            color={TRASH_COLOR_MAP[heldTrash.type] ?? "#fff"}
            emissive={TRASH_COLOR_MAP[heldTrash.type] ?? "#fff"}
            emissiveIntensity={0.45}
          />
        </mesh>
      )}

      {/* Weapons */}
      {weapon === "shotgun"        && <ShotgunModel />}
      {weapon === "pistol"         && <PistolModel />}
      {weapon === "machineGun"     && <MachineGunModel />}
      {weapon === "rocketLauncher" && <RocketLauncherModel />}
    </group>
  );
}
