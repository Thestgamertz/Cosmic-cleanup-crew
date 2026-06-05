import { useRef, useEffect } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import { useGame } from "./GameContext";
import { soundManager } from "./SoundManager";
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
  { type: "plastic", pos: new THREE.Vector3(-4, 0, -6) },
  { type: "paper",   pos: new THREE.Vector3(0,  0, -6) },
  { type: "glass",   pos: new THREE.Vector3(4,  0, -6) },
  { type: "metal",   pos: new THREE.Vector3(8,  0, -6) },
];
const TRASH_COLOR: Record<string, string> = {
  plastic: "#29B6F6", paper: "#FFA726", glass: "#66BB6A", metal: "#90A4AE",
};

// ─── Alex ────────────────────────────────────────────────────────────────────
function AlexModel() {
  return (
    <group>
      {/* Legs */}
      <mesh position={[ 0.1,  -0.4, 0]} castShadow><boxGeometry args={[0.16, 0.44, 0.22]} /><meshStandardMaterial color="#1976D2" roughness={0.7} /></mesh>
      <mesh position={[-0.1,  -0.4, 0]} castShadow><boxGeometry args={[0.16, 0.44, 0.22]} /><meshStandardMaterial color="#1976D2" roughness={0.7} /></mesh>
      {/* Boots */}
      <mesh position={[ 0.1, -0.64, 0.04]} castShadow><boxGeometry args={[0.18, 0.08, 0.28]} /><meshStandardMaterial color="#4E342E" roughness={0.8} /></mesh>
      <mesh position={[-0.1, -0.64, 0.04]} castShadow><boxGeometry args={[0.18, 0.08, 0.28]} /><meshStandardMaterial color="#4E342E" roughness={0.8} /></mesh>
      {/* Body — slim teal */}
      <mesh position={[0, 0.1, 0]} castShadow><boxGeometry args={[0.42, 0.55, 0.26]} /><meshStandardMaterial color="#00ACC1" roughness={0.55} /></mesh>
      {/* Belt */}
      <mesh position={[0, -0.16, 0]}><boxGeometry args={[0.44, 0.07, 0.28]} /><meshStandardMaterial color="#006064" roughness={0.4} /></mesh>
      {/* Belt buckle */}
      <mesh position={[0, -0.16, 0.15]}><boxGeometry args={[0.08, 0.065, 0.02]} /><meshStandardMaterial color="#FFD54F" roughness={0.3} metalness={0.7} /></mesh>
      {/* Collar */}
      <mesh position={[0, 0.4, 0]}><boxGeometry args={[0.38, 0.06, 0.24]} /><meshStandardMaterial color="#00838F" roughness={0.5} /></mesh>
      {/* Slim arms */}
      <mesh position={[ 0.3, 0.1, 0]} castShadow><capsuleGeometry args={[0.07, 0.42, 4, 6]} /><meshStandardMaterial color="#F4C186" roughness={0.65} /></mesh>
      <mesh position={[-0.3, 0.1, 0]} castShadow><capsuleGeometry args={[0.07, 0.42, 4, 6]} /><meshStandardMaterial color="#F4C186" roughness={0.65} /></mesh>
      {/* Head */}
      <mesh position={[0, 0.58, 0]} castShadow><boxGeometry args={[0.42, 0.4, 0.42]} /><meshStandardMaterial color="#F4C186" roughness={0.7} /></mesh>
      {/* Hair top */}
      <mesh position={[0, 0.67, 0]}><boxGeometry args={[0.44, 0.14, 0.44]} /><meshStandardMaterial color="#6D4C41" roughness={0.8} /></mesh>
      {/* Ponytail */}
      <mesh position={[0, 0.63, -0.28]} rotation={[0.28, 0, 0]} castShadow><boxGeometry args={[0.14, 0.3, 0.1]} /><meshStandardMaterial color="#6D4C41" roughness={0.8} /></mesh>
      <mesh position={[0, 0.52, -0.36]} rotation={[0.55, 0, 0]}><boxGeometry args={[0.1, 0.22, 0.08]} /><meshStandardMaterial color="#6D4C41" roughness={0.8} /></mesh>
      {/* Eyes */}
      <mesh position={[ 0.1, 0.59, 0.22]}><boxGeometry args={[0.09, 0.08, 0.04]} /><meshStandardMaterial color="#1A237E" /></mesh>
      <mesh position={[-0.1, 0.59, 0.22]}><boxGeometry args={[0.09, 0.08, 0.04]} /><meshStandardMaterial color="#1A237E" /></mesh>
      {/* Eyelashes */}
      <mesh position={[ 0.1, 0.64, 0.22]}><boxGeometry args={[0.11, 0.025, 0.04]} /><meshStandardMaterial color="#1A1A1A" /></mesh>
      <mesh position={[-0.1, 0.64, 0.22]}><boxGeometry args={[0.11, 0.025, 0.04]} /><meshStandardMaterial color="#1A1A1A" /></mesh>
      {/* Mouth */}
      <mesh position={[0, 0.5, 0.22]}><boxGeometry args={[0.12, 0.028, 0.02]} /><meshStandardMaterial color="#D4956A" roughness={0.6} /></mesh>
      {/* Nose dot */}
      <mesh position={[0, 0.55, 0.22]}><boxGeometry args={[0.028, 0.028, 0.015]} /><meshStandardMaterial color="#D49068" roughness={0.7} /></mesh>
    </group>
  );
}

// ─── Red Crewmate ────────────────────────────────────────────────────────────
function CrewmateModel() {
  return (
    <group>
      {/* Feet */}
      <mesh position={[ 0.13, -0.48, 0.02]} castShadow><sphereGeometry args={[0.17, 7, 7]} /><meshStandardMaterial color="#B71C1C" roughness={0.7} /></mesh>
      <mesh position={[-0.13, -0.48, 0.02]} castShadow><sphereGeometry args={[0.17, 7, 7]} /><meshStandardMaterial color="#B71C1C" roughness={0.7} /></mesh>
      {/* Body */}
      <mesh position={[0, 0.05, 0]} castShadow><sphereGeometry args={[0.36, 10, 10]} /><meshStandardMaterial color="#C62828" roughness={0.6} /></mesh>
      {/* Head */}
      <mesh position={[0, 0.52, 0]} castShadow><sphereGeometry args={[0.39, 10, 10]} /><meshStandardMaterial color="#C62828" roughness={0.6} /></mesh>
      {/* Visor */}
      <mesh position={[0.06, 0.56, 0.33]}><sphereGeometry args={[0.25, 9, 9]} /><meshStandardMaterial color="#81D4FA" roughness={0.08} transparent opacity={0.9} /></mesh>
      {/* Visor shine */}
      <mesh position={[0.12, 0.62, 0.38]}><sphereGeometry args={[0.1, 6, 6]} /><meshStandardMaterial color="white" transparent opacity={0.4} /></mesh>
      {/* Backpack */}
      <mesh position={[0, 0.18, -0.4]} castShadow><boxGeometry args={[0.28, 0.44, 0.18]} /><meshStandardMaterial color="#B71C1C" roughness={0.72} /></mesh>
      {/* Backpack strap */}
      <mesh position={[0, 0.4, -0.31]}><boxGeometry args={[0.06, 0.3, 0.04]} /><meshStandardMaterial color="#7B0000" roughness={0.8} /></mesh>
      {/* Antenna */}
      <mesh position={[0.1, 0.9, 0]} castShadow><cylinderGeometry args={[0.024, 0.024, 0.32, 5]} /><meshStandardMaterial color="#C62828" roughness={0.7} /></mesh>
      <mesh position={[0.1, 1.08, 0]} castShadow><sphereGeometry args={[0.055, 5, 5]} /><meshStandardMaterial color="#FF1744" roughness={0.5} emissive="#FF1744" emissiveIntensity={0.5} /></mesh>
    </group>
  );
}

// ─── Steve ───────────────────────────────────────────────────────────────────
function SteveModel() {
  return (
    <group>
      {/* Legs */}
      <mesh position={[ 0.12, -0.4, 0]} castShadow><boxGeometry args={[0.22, 0.44, 0.26]} /><meshStandardMaterial color="#5C6BC0" roughness={0.7} /></mesh>
      <mesh position={[-0.12, -0.4, 0]} castShadow><boxGeometry args={[0.22, 0.44, 0.26]} /><meshStandardMaterial color="#5C6BC0" roughness={0.7} /></mesh>
      {/* Shoes */}
      <mesh position={[ 0.12, -0.64, 0.05]} castShadow><boxGeometry args={[0.24, 0.08, 0.3]} /><meshStandardMaterial color="#1A1A2E" roughness={0.8} /></mesh>
      <mesh position={[-0.12, -0.64, 0.05]} castShadow><boxGeometry args={[0.24, 0.08, 0.3]} /><meshStandardMaterial color="#1A1A2E" roughness={0.8} /></mesh>
      {/* Body */}
      <mesh position={[0, 0.12, 0]} castShadow><boxGeometry args={[0.54, 0.6, 0.28]} /><meshStandardMaterial color="#1565C0" roughness={0.65} /></mesh>
      {/* Shirt collar */}
      <mesh position={[0, 0.44, 0]}><boxGeometry args={[0.4, 0.07, 0.26]} /><meshStandardMaterial color="#0D47A1" roughness={0.6} /></mesh>
      {/* Arms */}
      <mesh position={[ 0.36, 0.1, 0]} castShadow><boxGeometry args={[0.18, 0.58, 0.26]} /><meshStandardMaterial color="#F4C186" roughness={0.7} /></mesh>
      <mesh position={[-0.36, 0.1, 0]} castShadow><boxGeometry args={[0.18, 0.58, 0.26]} /><meshStandardMaterial color="#F4C186" roughness={0.7} /></mesh>
      {/* Head — boxy Minecraft */}
      <mesh position={[0, 0.61, 0]} castShadow><boxGeometry args={[0.52, 0.52, 0.52]} /><meshStandardMaterial color="#F4C186" roughness={0.7} /></mesh>
      {/* Hair top (not covering face) */}
      <mesh position={[0, 0.69, 0]}><boxGeometry args={[0.54, 0.19, 0.54]} /><meshStandardMaterial color="#5D4037" roughness={0.8} /></mesh>
      {/* Hair back */}
      <mesh position={[0, 0.63, -0.26]}><boxGeometry args={[0.44, 0.34, 0.05]} /><meshStandardMaterial color="#5D4037" roughness={0.8} /></mesh>
      {/* Hair sides (only back half) */}
      <mesh position={[ 0.265, 0.63, -0.13]}><boxGeometry args={[0.05, 0.34, 0.27]} /><meshStandardMaterial color="#5D4037" roughness={0.8} /></mesh>
      <mesh position={[-0.265, 0.63, -0.13]}><boxGeometry args={[0.05, 0.34, 0.27]} /><meshStandardMaterial color="#5D4037" roughness={0.8} /></mesh>
      {/* Bangs */}
      <mesh position={[0, 0.63, 0.27]}><boxGeometry args={[0.38, 0.1, 0.04]} /><meshStandardMaterial color="#5D4037" roughness={0.8} /></mesh>
      {/* Eyes */}
      <mesh position={[ 0.12, 0.63, 0.27]}><boxGeometry args={[0.1, 0.09, 0.04]} /><meshStandardMaterial color="#3949AB" /></mesh>
      <mesh position={[-0.12, 0.63, 0.27]}><boxGeometry args={[0.1, 0.09, 0.04]} /><meshStandardMaterial color="#3949AB" /></mesh>
      {/* Mouth */}
      <mesh position={[0, 0.52, 0.27]}><boxGeometry args={[0.2, 0.04, 0.03]} /><meshStandardMaterial color="#D49068" roughness={0.6} /></mesh>
      {/* Nose */}
      <mesh position={[0, 0.58, 0.27]}><boxGeometry args={[0.04, 0.05, 0.02]} /><meshStandardMaterial color="#D49068" roughness={0.7} /></mesh>
    </group>
  );
}

// ─── Adventurer ───────────────────────────────────────────────────────────────
function AdventurerModel() {
  return (
    <group>
      {/* Legs — armored */}
      <mesh position={[ 0.12, -0.4, 0]} castShadow><boxGeometry args={[0.2, 0.44, 0.24]} /><meshStandardMaterial color="#455A64" roughness={0.45} metalness={0.45} /></mesh>
      <mesh position={[-0.12, -0.4, 0]} castShadow><boxGeometry args={[0.2, 0.44, 0.24]} /><meshStandardMaterial color="#455A64" roughness={0.45} metalness={0.45} /></mesh>
      {/* Boots */}
      <mesh position={[ 0.12, -0.62, 0.06]} castShadow><boxGeometry args={[0.24, 0.1, 0.32]} /><meshStandardMaterial color="#263238" roughness={0.4} metalness={0.55} /></mesh>
      <mesh position={[-0.12, -0.62, 0.06]} castShadow><boxGeometry args={[0.24, 0.1, 0.32]} /><meshStandardMaterial color="#263238" roughness={0.4} metalness={0.55} /></mesh>
      {/* Cape */}
      <mesh position={[0, 0.1, -0.33]} rotation={[0.14, 0, 0]} castShadow>
        <boxGeometry args={[0.44, 0.64, 0.04]} />
        <meshStandardMaterial color="#880E4F" roughness={0.68} side={THREE.DoubleSide} />
      </mesh>
      {/* Body — armored */}
      <mesh position={[0, 0.12, 0]} castShadow><boxGeometry args={[0.52, 0.58, 0.28]} /><meshStandardMaterial color="#546E7A" roughness={0.38} metalness={0.52} /></mesh>
      {/* Chest plate */}
      <mesh position={[0, 0.14, 0.15]} castShadow><boxGeometry args={[0.38, 0.44, 0.07]} /><meshStandardMaterial color="#607D8B" roughness={0.32} metalness={0.58} /></mesh>
      {/* Chest detail lines */}
      <mesh position={[0, 0.22, 0.19]}><boxGeometry args={[0.3, 0.025, 0.02]} /><meshStandardMaterial color="#90A4AE" roughness={0.2} metalness={0.8} /></mesh>
      <mesh position={[0, 0.09, 0.19]}><boxGeometry args={[0.3, 0.025, 0.02]} /><meshStandardMaterial color="#90A4AE" roughness={0.2} metalness={0.8} /></mesh>
      {/* Pauldrons */}
      <mesh position={[ 0.34, 0.3, 0]} castShadow><sphereGeometry args={[0.18, 7, 6]} /><meshStandardMaterial color="#546E7A" roughness={0.38} metalness={0.52} /></mesh>
      <mesh position={[-0.34, 0.3, 0]} castShadow><sphereGeometry args={[0.18, 7, 6]} /><meshStandardMaterial color="#546E7A" roughness={0.38} metalness={0.52} /></mesh>
      {/* Arms — armored */}
      <mesh position={[ 0.37, 0.08, 0]} castShadow><capsuleGeometry args={[0.1, 0.44, 4, 7]} /><meshStandardMaterial color="#546E7A" roughness={0.38} metalness={0.52} /></mesh>
      <mesh position={[-0.37, 0.08, 0]} castShadow><capsuleGeometry args={[0.1, 0.44, 4, 7]} /><meshStandardMaterial color="#546E7A" roughness={0.38} metalness={0.52} /></mesh>
      {/* Helmet */}
      <mesh position={[0, 0.61, 0]} castShadow><sphereGeometry args={[0.3, 9, 9]} /><meshStandardMaterial color="#78909C" roughness={0.32} metalness={0.62} /></mesh>
      {/* Helmet brow */}
      <mesh position={[0, 0.7, 0.21]} castShadow><boxGeometry args={[0.36, 0.07, 0.18]} /><meshStandardMaterial color="#546E7A" roughness={0.32} metalness={0.62} /></mesh>
      {/* Visor — glowing gold */}
      <mesh position={[0, 0.59, 0.27]} castShadow><boxGeometry args={[0.32, 0.13, 0.06]} /><meshStandardMaterial color="#FFF176" roughness={0.15} metalness={0.85} emissive="#FFF176" emissiveIntensity={0.9} /></mesh>
      <pointLight position={[0, 0.59, 0.38]} color="#FFD600" intensity={1.8} distance={3.5} />
      {/* Sword hilt */}
      <mesh position={[0.52, 0.0, 0.08]} rotation={[0.2, 0, 0.15]} castShadow><boxGeometry args={[0.06, 0.12, 0.06]} /><meshStandardMaterial color="#FFD54F" roughness={0.3} metalness={0.8} /></mesh>
      {/* Sword blade */}
      <mesh position={[0.54, 0.28, 0.08]} rotation={[0.2, 0, 0.1]} castShadow><boxGeometry args={[0.04, 0.58, 0.035]} /><meshStandardMaterial color="#CFD8DC" roughness={0.15} metalness={0.9} /></mesh>
    </group>
  );
}

// ─── Weapon models ────────────────────────────────────────────────────────────
function ShotgunModel() {
  return (
    <group position={[0.42, 0.1, -0.22]} rotation={[0, 0.3, 0]}>
      <mesh><boxGeometry args={[0.08, 0.08, 0.74]} /><meshStandardMaterial color="#5D4037" roughness={0.5} /></mesh>
      <mesh position={[0, 0, -0.16]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.03, 0.04, 0.68, 8]} /><meshStandardMaterial color="#424242" roughness={0.3} metalness={0.8} /></mesh>
      <mesh position={[0, -0.08, 0.2]} rotation={[0.25, 0, 0]}><boxGeometry args={[0.07, 0.2, 0.14]} /><meshStandardMaterial color="#4E342E" roughness={0.6} /></mesh>
    </group>
  );
}

function PistolModel() {
  return (
    <group position={[0.38, 0.08, -0.12]} rotation={[0, 0.15, 0]}>
      <mesh position={[0, -0.09, 0.1]}><boxGeometry args={[0.07, 0.18, 0.12]} /><meshStandardMaterial color="#4E342E" roughness={0.5} /></mesh>
      <mesh><boxGeometry args={[0.07, 0.09, 0.38]} /><meshStandardMaterial color="#424242" roughness={0.28} metalness={0.82} /></mesh>
      <mesh position={[0, 0, -0.22]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.026, 0.032, 0.32, 8]} /><meshStandardMaterial color="#212121" roughness={0.2} metalness={0.92} /></mesh>
    </group>
  );
}

function MachineGunModel() {
  return (
    <group position={[0.44, 0.14, -0.18]} rotation={[0, 0.2, 0]}>
      <mesh><boxGeometry args={[0.13, 0.13, 0.94]} /><meshStandardMaterial color="#37474F" roughness={0.28} metalness={0.82} /></mesh>
      <mesh position={[0, -0.16, 0.18]}><cylinderGeometry args={[0.13, 0.13, 0.17, 8]} /><meshStandardMaterial color="#263238" roughness={0.4} metalness={0.72} /></mesh>
      <mesh position={[0, 0, -0.5]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.04, 0.06, 0.22, 8]} /><meshStandardMaterial color="#FF6F00" roughness={0.3} emissive="#FF6F00" emissiveIntensity={0.5} /></mesh>
      <mesh position={[0.04, 0.08, 0.12]}><boxGeometry args={[0.04, 0.04, 0.6]} /><meshStandardMaterial color="#455A64" roughness={0.3} metalness={0.75} /></mesh>
    </group>
  );
}

function RocketLauncherModel() {
  return (
    <group position={[0.46, 0.16, -0.1]} rotation={[0, 0.2, 0]}>
      <mesh rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.11, 0.11, 0.92, 9]} /><meshStandardMaterial color="#37474F" roughness={0.38} metalness={0.72} /></mesh>
      <mesh position={[0, 0, -0.5]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.13, 0.09, 0.16, 9]} /><meshStandardMaterial color="#FF6F00" roughness={0.38} emissive="#FF6F00" emissiveIntensity={0.3} /></mesh>
      <mesh position={[0.14, -0.08, 0.15]} rotation={[Math.PI/2, 0, 0]}><cylinderGeometry args={[0.04, 0.04, 0.5, 6]} /><meshStandardMaterial color="#455A64" roughness={0.4} metalness={0.7} /></mesh>
    </group>
  );
}

// ─── Player ───────────────────────────────────────────────────────────────────
export default function Player({ character, onPositionChange, shootRef, rocketRef }: PlayerProps) {
  const groupRef       = useRef<THREE.Group>(null);
  const velocityY      = useRef(0);
  const onGround       = useRef(true);
  const interactPressed = useRef(false);
  const firePressed    = useRef(false);
  const fireCooldown   = useRef(0);
  const playerRotY     = useRef(0);
  const { camera }     = useThree();

  const {
    collectTrash, depositTrash, plantTree, heldTrash,
    trashItems, treeSeeds, collectMetal, metalItems,
    weapon, level, showMessage,
  } = useGame();
  const [, getControls] = useKeyboardControls<Controls>();

  useEffect(() => { camera.position.set(0, 10, 15); }, [camera]);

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

    if (onGround.current && controls.jump) { velocityY.current = JUMP_FORCE; onGround.current = false; }
    velocityY.current += GRAVITY * delta;
    pos.y += velocityY.current * delta;
    if (pos.y <= 0.55) { pos.y = 0.55; velocityY.current = 0; onGround.current = true; }
    pos.x = Math.max(-46, Math.min(46, pos.x));
    pos.z = Math.max(-46, Math.min(46, pos.z));

    camera.position.set(pos.x, pos.y + 9, pos.z + 13);
    camera.lookAt(pos.x, pos.y + 1, pos.z);
    onPositionChange(pos.clone());

    // Interact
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
          const nearBin = BINS.find(b => pv.distanceTo(b.pos) < 3.8);
          if (nearBin) { depositTrash(nearBin.type); return; }
          showMessage("Walk to a recycling bin and press E!");
        }
      } else {
        const nearMetal = metalItems.find(m => !m.collected && pv.distanceTo(new THREE.Vector3(...m.position)) < 3);
        if (nearMetal) { collectMetal(nearMetal.id); return; }
      }
    }

    // Fire
    if (fireCooldown.current > 0) fireCooldown.current -= delta;
    const fireHeld = controls.fire;
    const justFire = fireHeld && !firePressed.current;
    firePressed.current = fireHeld;

    if (weapon === "machineGun") {
      if (fireHeld && fireCooldown.current <= 0) {
        fireCooldown.current = 0.12;
        soundManager.resume();
        soundManager.shootMachineGun();
        if (shootRef.current) shootRef.current(pos.clone(), playerRotY.current);
        if (justFire) showMessage("⚡ RATATATA!", 0.8);
      }
    } else if (justFire && fireCooldown.current <= 0) {
      soundManager.resume();
      if (weapon === "shotgun") {
        fireCooldown.current = 0.75;
        soundManager.shootShotgun();
        if (shootRef.current) shootRef.current(pos.clone(), playerRotY.current);
        showMessage("💥 BOOM!");
      } else if (weapon === "pistol") {
        fireCooldown.current = 0.3;
        soundManager.shootPistol();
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
    <group ref={groupRef} position={[0, 0.55, 0]}>
      {character === "alex"       && <AlexModel />}
      {character === "crewmate"   && <CrewmateModel />}
      {character === "steve"      && <SteveModel />}
      {character === "adventurer" && <AdventurerModel />}

      {heldTrash && (
        <mesh position={[0.5, 0.22, 0]}>
          <boxGeometry args={[0.22, 0.22, 0.22]} />
          <meshStandardMaterial
            color={TRASH_COLOR[heldTrash.type] ?? "#fff"}
            emissive={TRASH_COLOR[heldTrash.type] ?? "#fff"}
            emissiveIntensity={0.5}
          />
        </mesh>
      )}

      {weapon === "shotgun"        && <ShotgunModel />}
      {weapon === "pistol"         && <PistolModel />}
      {weapon === "machineGun"     && <MachineGunModel />}
      {weapon === "rocketLauncher" && <RocketLauncherModel />}
    </group>
  );
}
