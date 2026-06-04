import { useRef, useEffect } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import { useGame } from "./GameContext";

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

export default function Player({ onPositionChange, shootRef, rocketRef }: PlayerProps) {
  const meshRef = useRef<THREE.Mesh>(null);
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

  useFrame((_state, delta) => {
    if (!meshRef.current) return;
    const controls = getControls();
    const pos = meshRef.current.position;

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
      meshRef.current.rotation.y = playerRotY.current;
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
          const nearBin = BINS.find(b => pv.distanceTo(b.position) < 3.5);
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
    const justFire = controls.fire && !firePressed.current;
    firePressed.current = controls.fire;
    if (justFire && fireCooldown.current <= 0) {
      if (weapon === "shotgun") {
        fireCooldown.current = 0.8;
        if (shootRef.current) shootRef.current(pos.clone(), playerRotY.current);
        showMessage("💥 BOOM!");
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
    <mesh ref={meshRef} position={[0, 0.55, 0]} castShadow>
      <capsuleGeometry args={[0.3, 0.75, 6, 12]} />
      <meshStandardMaterial color="#1565C0" roughness={0.5} metalness={0.2} />
      {/* Head */}
      <mesh position={[0, 0.58, 0.15]}>
        <sphereGeometry args={[0.22, 8, 8]} />
        <meshStandardMaterial color="#FFCCBC" roughness={0.6} />
      </mesh>
      {/* Held trash */}
      {heldTrash && (
        <mesh position={[0.45, 0.2, 0]}>
          <boxGeometry args={[0.22, 0.22, 0.22]} />
          <meshStandardMaterial
            color={heldTrash.type === "plastic" ? "#29B6F6" : heldTrash.type === "paper" ? "#FFA726" : heldTrash.type === "glass" ? "#66BB6A" : "#90A4AE"}
            emissive={heldTrash.type === "plastic" ? "#29B6F6" : heldTrash.type === "paper" ? "#FFA726" : heldTrash.type === "glass" ? "#66BB6A" : "#90A4AE"}
            emissiveIntensity={0.4}
          />
        </mesh>
      )}
      {/* Shotgun */}
      {weapon === "shotgun" && (
        <group position={[0.4, 0.1, -0.2]} rotation={[0, 0.3, 0]}>
          <mesh>
            <boxGeometry args={[0.08, 0.08, 0.7]} />
            <meshStandardMaterial color="#5D4037" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, -0.15]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.03, 0.04, 0.65, 8]} />
            <meshStandardMaterial color="#424242" roughness={0.3} metalness={0.8} />
          </mesh>
        </group>
      )}
      {/* Rocket Launcher */}
      {weapon === "rocketLauncher" && (
        <group position={[0.45, 0.15, -0.1]} rotation={[0, 0.2, 0]}>
          <mesh>
            <cylinderGeometry args={[0.1, 0.1, 0.9, 8]} />
            <meshStandardMaterial color="#37474F" roughness={0.4} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.12, 0.08, 0.15, 8]} />
            <meshStandardMaterial color="#FF6F00" roughness={0.4} />
          </mesh>
        </group>
      )}
    </mesh>
  );
}
