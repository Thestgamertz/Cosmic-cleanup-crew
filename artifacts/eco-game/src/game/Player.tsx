import { useRef, useEffect } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import { useGame } from "./GameContext";

enum Controls {
  forward = "forward",
  back = "back",
  left = "left",
  right = "right",
  jump = "jump",
  interact = "interact",
}

interface PlayerProps {
  onPositionChange: (pos: THREE.Vector3) => void;
}

const SPEED = 8;
const GRAVITY = -20;
const JUMP_FORCE = 10;

export default function Player({ onPositionChange }: PlayerProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const velocityY = useRef(0);
  const onGround = useRef(true);
  const interactPressed = useRef(false);
  const { camera } = useThree();

  const { collectTrash, depositTrash, plantTree, heldTrash, trashItems, treeSeeds } = useGame();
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
    if (controls.back) dir.z += 1;
    if (controls.left) dir.x -= 1;
    if (controls.right) dir.x += 1;

    if (dir.lengthSq() > 0) {
      dir.normalize();
      pos.x += dir.x * SPEED * delta;
      pos.z += dir.z * SPEED * delta;
      meshRef.current.rotation.y = Math.atan2(dir.x, dir.z);
    }

    if (onGround.current && controls.jump) {
      velocityY.current = JUMP_FORCE;
      onGround.current = false;
    }

    velocityY.current += GRAVITY * delta;
    pos.y += velocityY.current * delta;

    if (pos.y <= 0.5) {
      pos.y = 0.5;
      velocityY.current = 0;
      onGround.current = true;
    }

    pos.x = Math.max(-95, Math.min(95, pos.x));
    pos.z = Math.max(-95, Math.min(95, pos.z));

    camera.position.set(pos.x, pos.y + 9, pos.z + 13);
    camera.lookAt(pos.x, pos.y + 1, pos.z);

    onPositionChange(pos.clone());

    const justPressed = controls.interact && !interactPressed.current;
    interactPressed.current = controls.interact;

    if (justPressed) {
      const playerVec = pos.clone();

      if (!heldTrash) {
        const nearTrash = trashItems.find(t => !t.collected && playerVec.distanceTo(new THREE.Vector3(...t.position)) < 3);
        if (nearTrash) {
          collectTrash(nearTrash.id);
          return;
        }
        const nearSeed = treeSeeds.find(s => !s.planted && playerVec.distanceTo(new THREE.Vector3(...s.position)) < 3);
        if (nearSeed) {
          plantTree(nearSeed.id);
          return;
        }
      } else {
        const BINS = [
          { type: "plastic", position: new THREE.Vector3(-4, 0, -6) },
          { type: "paper",   position: new THREE.Vector3(0,  0, -6) },
          { type: "glass",   position: new THREE.Vector3(4,  0, -6) },
          { type: "metal",   position: new THREE.Vector3(8,  0, -6) },
        ];
        const nearBin = BINS.find(b => playerVec.distanceTo(b.position) < 3.5);
        if (nearBin) {
          depositTrash(nearBin.type);
        }
      }
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0.5, 0]} castShadow>
      <capsuleGeometry args={[0.35, 0.7, 6, 12]} />
      <meshStandardMaterial color="#66BB6A" roughness={0.5} metalness={0.1} />
      <mesh position={[0, 0.45, 0.25]}>
        <sphereGeometry args={[0.22, 8, 8]} />
        <meshStandardMaterial color="#A5D6A7" roughness={0.4} />
      </mesh>
      {heldTrash && (
        <mesh position={[0.4, 0.3, 0]}>
          <boxGeometry args={[0.25, 0.25, 0.25]} />
          <meshStandardMaterial
            color={heldTrash.type === "plastic" ? "#42A5F5" : heldTrash.type === "paper" ? "#FFD54F" : heldTrash.type === "glass" ? "#66BB6A" : "#BDBDBD"}
            emissive={heldTrash.type === "plastic" ? "#42A5F5" : heldTrash.type === "paper" ? "#FFD54F" : heldTrash.type === "glass" ? "#66BB6A" : "#BDBDBD"}
            emissiveIntensity={0.5}
          />
        </mesh>
      )}
    </mesh>
  );
}
