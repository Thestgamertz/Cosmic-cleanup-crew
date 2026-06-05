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
  shootRef:  React.MutableRefObject<((pos: THREE.Vector3, rot: number) => void) | null>;
  rocketRef: React.MutableRefObject<((from: THREE.Vector3, dir: THREE.Vector3) => void) | null>;
}

const SPEED      = 8;
const GRAVITY    = -22;
const JUMP_FORCE = 11;
const BINS = [
  { type: "plastic", pos: new THREE.Vector3(-4, 0, -6) },
  { type: "paper",   pos: new THREE.Vector3(0,  0, -6) },
  { type: "glass",   pos: new THREE.Vector3(4,  0, -6) },
  { type: "metal",   pos: new THREE.Vector3(8,  0, -6) },
];
const TRASH_GLOW: Record<string, string> = {
  plastic: "#29B6F6", paper: "#FFA726", glass: "#66BB6A", metal: "#90A4AE",
};

// ─── Alex — Modern eco-activist ──────────────────────────────────────────────
function AlexModel() {
  const S = "#F0C89F";   // skin
  const H = "#5D3A1A";   // hair
  const J = "#00838F";   // jacket
  const D = "#1A3A6E";   // denim
  const B = "#4E342E";   // boot
  return (
    <group>
      {/* Legs */}
      <mesh position={[ 0.115,-0.40, 0]} castShadow><capsuleGeometry args={[0.088,0.38,4,8]}/><meshStandardMaterial color={D} roughness={0.75}/></mesh>
      <mesh position={[-0.115,-0.40, 0]} castShadow><capsuleGeometry args={[0.088,0.38,4,8]}/><meshStandardMaterial color={D} roughness={0.75}/></mesh>
      {/* Boots */}
      <mesh position={[ 0.115,-0.66,0.04]} castShadow><boxGeometry args={[0.21,0.12,0.32]}/><meshStandardMaterial color={B} roughness={0.8}/></mesh>
      <mesh position={[-0.115,-0.66,0.04]} castShadow><boxGeometry args={[0.21,0.12,0.32]}/><meshStandardMaterial color={B} roughness={0.8}/></mesh>
      {/* Hips */}
      <mesh position={[0,-0.15,0]} castShadow><cylinderGeometry args={[0.195,0.21,0.24,10]}/><meshStandardMaterial color={D} roughness={0.75}/></mesh>
      {/* Belt */}
      <mesh position={[0,-0.02,0]}><cylinderGeometry args={[0.215,0.215,0.055,10]}/><meshStandardMaterial color="#006064" roughness={0.45}/></mesh>
      <mesh position={[0,-0.02,0.218]}><boxGeometry args={[0.08,0.055,0.015]}/><meshStandardMaterial color="#FFD54F" roughness={0.3} metalness={0.7}/></mesh>
      {/* Torso */}
      <mesh position={[0,0.14,0]} castShadow><cylinderGeometry args={[0.205,0.195,0.50,10]}/><meshStandardMaterial color={J} roughness={0.52}/></mesh>
      <mesh position={[0,0.41,0]} castShadow><sphereGeometry args={[0.224,10,9]}/><meshStandardMaterial color={J} roughness={0.52}/></mesh>
      {/* Collar */}
      <mesh position={[0,0.47,0.14]}><boxGeometry args={[0.29,0.07,0.065]}/><meshStandardMaterial color="#006064" roughness={0.5}/></mesh>
      {/* Arms */}
      <mesh position={[ 0.34,0.14,0]} castShadow><capsuleGeometry args={[0.075,0.40,4,8]}/><meshStandardMaterial color={S} roughness={0.6}/></mesh>
      <mesh position={[-0.34,0.14,0]} castShadow><capsuleGeometry args={[0.075,0.40,4,8]}/><meshStandardMaterial color={S} roughness={0.6}/></mesh>
      {/* Hands */}
      <mesh position={[ 0.34,-0.10,0]} castShadow><sphereGeometry args={[0.083,7,7]}/><meshStandardMaterial color={S} roughness={0.6}/></mesh>
      <mesh position={[-0.34,-0.10,0]} castShadow><sphereGeometry args={[0.083,7,7]}/><meshStandardMaterial color={S} roughness={0.6}/></mesh>
      {/* Neck */}
      <mesh position={[0,0.56,0]} castShadow><cylinderGeometry args={[0.08,0.1,0.12,8]}/><meshStandardMaterial color={S} roughness={0.62}/></mesh>
      {/* Head */}
      <mesh position={[0,0.71,0]} castShadow><sphereGeometry args={[0.225,16,14]}/><meshStandardMaterial color={S} roughness={0.65}/></mesh>
      {/* Hair cap (top hemisphere) */}
      <mesh position={[0,0.74,0]}><sphereGeometry args={[0.234,12,10,0,Math.PI*2,0,Math.PI*0.60]}/><meshStandardMaterial color={H} roughness={0.82}/></mesh>
      {/* Hair side puffs */}
      <mesh position={[-0.15,0.69,-0.1]}><sphereGeometry args={[0.155,8,6]}/><meshStandardMaterial color={H} roughness={0.82}/></mesh>
      <mesh position={[ 0.15,0.69,-0.1]}><sphereGeometry args={[0.155,8,6]}/><meshStandardMaterial color={H} roughness={0.82}/></mesh>
      {/* Eye whites */}
      <mesh position={[ 0.09,0.725,0.202]}><planeGeometry args={[0.088,0.068]}/><meshStandardMaterial color="white" roughness={0.5}/></mesh>
      <mesh position={[-0.09,0.725,0.202]}><planeGeometry args={[0.088,0.068]}/><meshStandardMaterial color="white" roughness={0.5}/></mesh>
      {/* Irises */}
      <mesh position={[ 0.09,0.725,0.208]}><sphereGeometry args={[0.033,6,6]}/><meshStandardMaterial color="#1A237E" roughness={0.25}/></mesh>
      <mesh position={[-0.09,0.725,0.208]}><sphereGeometry args={[0.033,6,6]}/><meshStandardMaterial color="#1A237E" roughness={0.25}/></mesh>
      {/* Pupils */}
      <mesh position={[ 0.09,0.725,0.218]}><sphereGeometry args={[0.019,4,4]}/><meshStandardMaterial color="#000" roughness={0.1}/></mesh>
      <mesh position={[-0.09,0.725,0.218]}><sphereGeometry args={[0.019,4,4]}/><meshStandardMaterial color="#000" roughness={0.1}/></mesh>
      {/* Eye highlight dots */}
      <mesh position={[ 0.1,0.732,0.22]}><sphereGeometry args={[0.008,3,3]}/><meshStandardMaterial color="white" roughness={0.1}/></mesh>
      <mesh position={[-0.08,0.732,0.22]}><sphereGeometry args={[0.008,3,3]}/><meshStandardMaterial color="white" roughness={0.1}/></mesh>
      {/* Nose */}
      <mesh position={[0,0.695,0.222]}><sphereGeometry args={[0.021,5,5]}/><meshStandardMaterial color="#E0A07A" roughness={0.7}/></mesh>
      {/* Mouth / smile */}
      <mesh position={[ 0.03,0.667,0.220]}><boxGeometry args={[0.025,0.022,0.015]}/><meshStandardMaterial color="#C87050" roughness={0.6}/></mesh>
      <mesh position={[-0.03,0.667,0.220]}><boxGeometry args={[0.025,0.022,0.015]}/><meshStandardMaterial color="#C87050" roughness={0.6}/></mesh>
      <mesh position={[0,0.661,0.219]}><boxGeometry args={[0.06,0.016,0.015]}/><meshStandardMaterial color="#C87050" roughness={0.6}/></mesh>
      {/* Ponytail */}
      <mesh position={[0,0.72,-0.27]} rotation={[0.32,0,0]} castShadow><capsuleGeometry args={[0.054,0.24,4,8]}/><meshStandardMaterial color={H} roughness={0.82}/></mesh>
      <mesh position={[0,0.62,-0.42]} rotation={[0.55,0,0]} castShadow><capsuleGeometry args={[0.038,0.18,4,6]}/><meshStandardMaterial color={H} roughness={0.82}/></mesh>
      {/* Hair band */}
      <mesh position={[0,0.72,-0.18]} rotation={[0.32,0,0]}><torusGeometry args={[0.055,0.014,5,8]}/><meshStandardMaterial color="#E91E63" roughness={0.5}/></mesh>
    </group>
  );
}

// ─── Steve — Rugged survivor ──────────────────────────────────────────────────
function SteveModel() {
  const S = "#F0C89F";
  const H = "#5D4037";
  const T = "#1565C0";  // shirt
  const P = "#37474F";  // pants
  const B = "#3E2723";  // boot
  return (
    <group>
      {/* Legs — stockier */}
      <mesh position={[ 0.135,-0.40,0]} castShadow><capsuleGeometry args={[0.1,0.38,4,8]}/><meshStandardMaterial color={P} roughness={0.75}/></mesh>
      <mesh position={[-0.135,-0.40,0]} castShadow><capsuleGeometry args={[0.1,0.38,4,8]}/><meshStandardMaterial color={P} roughness={0.75}/></mesh>
      {/* Boots */}
      <mesh position={[ 0.135,-0.65,0.04]} castShadow><boxGeometry args={[0.24,0.12,0.33]}/><meshStandardMaterial color={B} roughness={0.8}/></mesh>
      <mesh position={[-0.135,-0.65,0.04]} castShadow><boxGeometry args={[0.24,0.12,0.33]}/><meshStandardMaterial color={B} roughness={0.8}/></mesh>
      {/* Hips */}
      <mesh position={[0,-0.12,0]} castShadow><cylinderGeometry args={[0.22,0.24,0.26,10]}/><meshStandardMaterial color={P} roughness={0.75}/></mesh>
      {/* Torso — wider */}
      <mesh position={[0,0.16,0]} castShadow><cylinderGeometry args={[0.25,0.22,0.54,10]}/><meshStandardMaterial color={T} roughness={0.62}/></mesh>
      <mesh position={[0,0.44,0]} castShadow><sphereGeometry args={[0.262,10,9]}/><meshStandardMaterial color={T} roughness={0.62}/></mesh>
      {/* Collar */}
      <mesh position={[0,0.52,0.18]}><boxGeometry args={[0.32,0.09,0.08]}/><meshStandardMaterial color="#0D47A1" roughness={0.6}/></mesh>
      {/* Arms — thicker */}
      <mesh position={[ 0.39,0.15,0]} castShadow><capsuleGeometry args={[0.095,0.42,4,8]}/><meshStandardMaterial color={S} roughness={0.62}/></mesh>
      <mesh position={[-0.39,0.15,0]} castShadow><capsuleGeometry args={[0.095,0.42,4,8]}/><meshStandardMaterial color={S} roughness={0.62}/></mesh>
      <mesh position={[ 0.39,-0.1,0]} castShadow><sphereGeometry args={[0.095,7,7]}/><meshStandardMaterial color={S} roughness={0.62}/></mesh>
      <mesh position={[-0.39,-0.1,0]} castShadow><sphereGeometry args={[0.095,7,7]}/><meshStandardMaterial color={S} roughness={0.62}/></mesh>
      {/* Neck */}
      <mesh position={[0,0.60,0]} castShadow><cylinderGeometry args={[0.096,0.116,0.13,8]}/><meshStandardMaterial color={S} roughness={0.62}/></mesh>
      {/* Head — wider */}
      <mesh position={[0,0.76,0]} castShadow><sphereGeometry args={[0.248,16,14]}/><meshStandardMaterial color={S} roughness={0.65}/></mesh>
      {/* Hair cap */}
      <mesh position={[0,0.80,0]}><sphereGeometry args={[0.257,12,10,0,Math.PI*2,0,Math.PI*0.57]}/><meshStandardMaterial color={H} roughness={0.80}/></mesh>
      <mesh position={[ 0.18,0.75,-0.1]}><sphereGeometry args={[0.172,8,6]}/><meshStandardMaterial color={H} roughness={0.80}/></mesh>
      <mesh position={[-0.18,0.75,-0.1]}><sphereGeometry args={[0.172,8,6]}/><meshStandardMaterial color={H} roughness={0.80}/></mesh>
      {/* Eyes */}
      <mesh position={[ 0.1,0.78,0.225]}><planeGeometry args={[0.096,0.075]}/><meshStandardMaterial color="white" roughness={0.5}/></mesh>
      <mesh position={[-0.1,0.78,0.225]}><planeGeometry args={[0.096,0.075]}/><meshStandardMaterial color="white" roughness={0.5}/></mesh>
      <mesh position={[ 0.1,0.78,0.232]}><sphereGeometry args={[0.036,6,6]}/><meshStandardMaterial color="#1B5E20" roughness={0.25}/></mesh>
      <mesh position={[-0.1,0.78,0.232]}><sphereGeometry args={[0.036,6,6]}/><meshStandardMaterial color="#1B5E20" roughness={0.25}/></mesh>
      <mesh position={[ 0.1,0.78,0.242]}><sphereGeometry args={[0.02,4,4]}/><meshStandardMaterial color="#000" roughness={0.1}/></mesh>
      <mesh position={[-0.1,0.78,0.242]}><sphereGeometry args={[0.02,4,4]}/><meshStandardMaterial color="#000" roughness={0.1}/></mesh>
      <mesh position={[ 0.11,0.787,0.246]}><sphereGeometry args={[0.009,3,3]}/><meshStandardMaterial color="white" roughness={0.1}/></mesh>
      <mesh position={[-0.09,0.787,0.246]}><sphereGeometry args={[0.009,3,3]}/><meshStandardMaterial color="white" roughness={0.1}/></mesh>
      {/* Nose */}
      <mesh position={[0,0.748,0.245]}><sphereGeometry args={[0.025,5,5]}/><meshStandardMaterial color="#E0A07A" roughness={0.7}/></mesh>
      {/* Stubble */}
      <mesh position={[0,0.705,0.243]} rotation={[0.05,0,0]}><boxGeometry args={[0.2,0.065,0.018]}/><meshStandardMaterial color={H} roughness={0.9} transparent opacity={0.45}/></mesh>
      {/* Mouth */}
      <mesh position={[0,0.72,0.242]}><boxGeometry args={[0.08,0.022,0.014]}/><meshStandardMaterial color="#C87050" roughness={0.6}/></mesh>
    </group>
  );
}

// ─── Red Crewmate — clean sci-fi bean ─────────────────────────────────────────
function CrewmateModel() {
  return (
    <group>
      {/* Feet */}
      <mesh position={[ 0.16,-0.50,0.05]} castShadow><sphereGeometry args={[0.16,9,8]}/><meshStandardMaterial color="#B71C1C" roughness={0.7}/></mesh>
      <mesh position={[-0.16,-0.50,0.05]} castShadow><sphereGeometry args={[0.16,9,8]}/><meshStandardMaterial color="#B71C1C" roughness={0.7}/></mesh>
      {/* Lower legs */}
      <mesh position={[ 0.14,-0.34,0]} castShadow><capsuleGeometry args={[0.09,0.16,4,7]}/><meshStandardMaterial color="#C62828" roughness={0.65}/></mesh>
      <mesh position={[-0.14,-0.34,0]} castShadow><capsuleGeometry args={[0.09,0.16,4,7]}/><meshStandardMaterial color="#C62828" roughness={0.65}/></mesh>
      {/* Body — large sphere */}
      <mesh position={[0,0.04,0]} castShadow><sphereGeometry args={[0.40,14,12]}/><meshStandardMaterial color="#C62828" roughness={0.62}/></mesh>
      {/* Head — larger sphere */}
      <mesh position={[0,0.58,0]} castShadow><sphereGeometry args={[0.43,16,14]}/><meshStandardMaterial color="#C62828" roughness={0.62}/></mesh>
      {/* Visor — large curved glass */}
      <mesh position={[0.06,0.62,0.37]} castShadow>
        <sphereGeometry args={[0.30,10,9,0,Math.PI*2,0,Math.PI*0.62]}/>
        <meshStandardMaterial color="#81D4FA" roughness={0.05} transparent opacity={0.9}/>
      </mesh>
      {/* Visor shine */}
      <mesh position={[0.1,0.68,0.40]}>
        <sphereGeometry args={[0.14,8,6,0,Math.PI*2,0,Math.PI*0.5]}/>
        <meshStandardMaterial color="white" transparent opacity={0.3} roughness={0.08}/>
      </mesh>
      {/* Visor rim */}
      <mesh position={[0.06,0.62,0.35]}>
        <torusGeometry args={[0.28,0.018,6,16,Math.PI*1.4]}/>
        <meshStandardMaterial color="#B71C1C" roughness={0.6}/>
      </mesh>
      {/* Backpack */}
      <mesh position={[0,0.22,-0.45]} castShadow><boxGeometry args={[0.32,0.50,0.2]}/><meshStandardMaterial color="#B71C1C" roughness={0.7}/></mesh>
      <mesh position={[0,0.22,-0.46]}><boxGeometry args={[0.24,0.36,0.22]}/><meshStandardMaterial color="#960000" roughness={0.75}/></mesh>
      <mesh position={[0,0.46,-0.38]}><cylinderGeometry args={[0.065,0.065,0.3,6]}/><meshStandardMaterial color="#7B0000" roughness={0.8}/></mesh>
      {/* Antenna */}
      <mesh position={[0.1,1.04,0.06]} castShadow><cylinderGeometry args={[0.025,0.025,0.38,5]}/><meshStandardMaterial color="#C62828" roughness={0.7}/></mesh>
      <mesh position={[0.1,1.25,0.06]} castShadow><sphereGeometry args={[0.062,7,7]}/><meshStandardMaterial color="#FF1744" roughness={0.45} emissive="#FF1744" emissiveIntensity={0.65}/></mesh>
      <pointLight position={[0.1,1.26,0.1]} color="#FF1744" intensity={0.8} distance={2}/>
    </group>
  );
}

// ─── Adventurer — Heavy armored knight ───────────────────────────────────────
function AdventurerModel() {
  const A  = "#546E7A";  // armor
  const DA = "#37474F";  // dark armor
  const LA = "#78909C";  // light armor
  const CP = "#880E4F";  // cape
  return (
    <group>
      {/* Legs */}
      <mesh position={[ 0.135,-0.40,0]} castShadow><capsuleGeometry args={[0.1,0.38,4,8]}/><meshStandardMaterial color={A} roughness={0.38} metalness={0.58}/></mesh>
      <mesh position={[-0.135,-0.40,0]} castShadow><capsuleGeometry args={[0.1,0.38,4,8]}/><meshStandardMaterial color={A} roughness={0.38} metalness={0.58}/></mesh>
      {/* Knee plates */}
      <mesh position={[ 0.135,-0.3,0.12]}><sphereGeometry args={[0.12,7,6]}/><meshStandardMaterial color={LA} roughness={0.3} metalness={0.68}/></mesh>
      <mesh position={[-0.135,-0.3,0.12]}><sphereGeometry args={[0.12,7,6]}/><meshStandardMaterial color={LA} roughness={0.3} metalness={0.68}/></mesh>
      {/* Boots */}
      <mesh position={[ 0.135,-0.65,0.06]} castShadow><boxGeometry args={[0.26,0.14,0.36]}/><meshStandardMaterial color={DA} roughness={0.38} metalness={0.65}/></mesh>
      <mesh position={[-0.135,-0.65,0.06]} castShadow><boxGeometry args={[0.26,0.14,0.36]}/><meshStandardMaterial color={DA} roughness={0.38} metalness={0.65}/></mesh>
      {/* Cape */}
      <mesh position={[0,0.12,-0.37]} rotation={[0.14,0,0]} castShadow><boxGeometry args={[0.48,0.72,0.04]}/><meshStandardMaterial color={CP} roughness={0.7} side={THREE.DoubleSide}/></mesh>
      {/* Hips */}
      <mesh position={[0,-0.12,0]} castShadow><cylinderGeometry args={[0.22,0.24,0.26,10]}/><meshStandardMaterial color={A} roughness={0.38} metalness={0.58}/></mesh>
      {/* Torso */}
      <mesh position={[0,0.16,0]} castShadow><cylinderGeometry args={[0.25,0.22,0.55,10]}/><meshStandardMaterial color={A} roughness={0.38} metalness={0.58}/></mesh>
      <mesh position={[0,0.45,0]} castShadow><sphereGeometry args={[0.265,10,9]}/><meshStandardMaterial color={A} roughness={0.38} metalness={0.58}/></mesh>
      {/* Chest plate */}
      <mesh position={[0,0.18,0.17]} castShadow><boxGeometry args={[0.41,0.48,0.08]}/><meshStandardMaterial color={LA} roughness={0.28} metalness={0.65}/></mesh>
      <mesh position={[0,0.27,0.22]}><boxGeometry args={[0.33,0.026,0.02]}/><meshStandardMaterial color="#B0BEC5" roughness={0.2} metalness={0.88}/></mesh>
      <mesh position={[0,0.10,0.22]}><boxGeometry args={[0.33,0.026,0.02]}/><meshStandardMaterial color="#B0BEC5" roughness={0.2} metalness={0.88}/></mesh>
      {/* Pauldrons */}
      <mesh position={[ 0.38,0.38,0]} castShadow><sphereGeometry args={[0.195,9,8]}/><meshStandardMaterial color={LA} roughness={0.3} metalness={0.68}/></mesh>
      <mesh position={[-0.38,0.38,0]} castShadow><sphereGeometry args={[0.195,9,8]}/><meshStandardMaterial color={LA} roughness={0.3} metalness={0.68}/></mesh>
      {/* Arms */}
      <mesh position={[ 0.41,0.14,0]} castShadow><capsuleGeometry args={[0.098,0.44,4,8]}/><meshStandardMaterial color={A} roughness={0.38} metalness={0.58}/></mesh>
      <mesh position={[-0.41,0.14,0]} castShadow><capsuleGeometry args={[0.098,0.44,4,8]}/><meshStandardMaterial color={A} roughness={0.38} metalness={0.58}/></mesh>
      {/* Gauntlets */}
      <mesh position={[ 0.41,-0.1,0]} castShadow><sphereGeometry args={[0.105,8,8]}/><meshStandardMaterial color={DA} roughness={0.3} metalness={0.7}/></mesh>
      <mesh position={[-0.41,-0.1,0]} castShadow><sphereGeometry args={[0.105,8,8]}/><meshStandardMaterial color={DA} roughness={0.3} metalness={0.7}/></mesh>
      {/* Helmet */}
      <mesh position={[0,0.69,0]} castShadow><sphereGeometry args={[0.278,14,12]}/><meshStandardMaterial color={A} roughness={0.32} metalness={0.64}/></mesh>
      {/* Helmet brow ridge */}
      <mesh position={[0,0.80,0.23]} castShadow><boxGeometry args={[0.4,0.09,0.22]}/><meshStandardMaterial color={DA} roughness={0.3} metalness={0.68}/></mesh>
      {/* Cheek guards */}
      <mesh position={[ 0.23,0.66,0.21]}><boxGeometry args={[0.1,0.2,0.14]}/><meshStandardMaterial color={DA} roughness={0.32} metalness={0.65}/></mesh>
      <mesh position={[-0.23,0.66,0.21]}><boxGeometry args={[0.1,0.2,0.14]}/><meshStandardMaterial color={DA} roughness={0.32} metalness={0.65}/></mesh>
      {/* Chin guard */}
      <mesh position={[0,0.60,0.26]} castShadow><boxGeometry args={[0.3,0.1,0.14]}/><meshStandardMaterial color={DA} roughness={0.32} metalness={0.65}/></mesh>
      {/* VISOR — glowing gold */}
      <mesh position={[0,0.72,0.28]} castShadow><boxGeometry args={[0.35,0.148,0.07]}/><meshStandardMaterial color="#FFF176" roughness={0.1} metalness={0.9} emissive="#FFF176" emissiveIntensity={1.1}/></mesh>
      <pointLight position={[0,0.72,0.42]} color="#FFD600" intensity={2.5} distance={4.5}/>
      {/* Crest on top */}
      <mesh position={[0,0.97,0.04]} rotation={[0.2,0,0]} castShadow><boxGeometry args={[0.07,0.28,0.06]}/><meshStandardMaterial color="#FF6F00" roughness={0.35} metalness={0.6}/></mesh>
      {/* Sword pommel */}
      <mesh position={[0.57,-0.04,0.1]} castShadow><sphereGeometry args={[0.065,6,6]}/><meshStandardMaterial color="#FFD54F" roughness={0.28} metalness={0.82}/></mesh>
      {/* Sword grip */}
      <mesh position={[0.57,0.11,0.1]} rotation={[0.14,0,0.08]} castShadow><cylinderGeometry args={[0.038,0.042,0.32,7]}/><meshStandardMaterial color="#5D4037" roughness={0.7}/></mesh>
      {/* Cross guard */}
      <mesh position={[0.57,0.29,0.1]} rotation={[Math.PI/2,0,0.08]}><cylinderGeometry args={[0.026,0.026,0.34,5]}/><meshStandardMaterial color="#FFD54F" roughness={0.26} metalness={0.84}/></mesh>
      {/* Blade */}
      <mesh position={[0.57,0.62,0.1]} rotation={[0.1,0,0.06]} castShadow><boxGeometry args={[0.044,0.66,0.04]}/><meshStandardMaterial color="#E8EAF6" roughness={0.1} metalness={0.96}/></mesh>
    </group>
  );
}

// ─── Weapon models ────────────────────────────────────────────────────────────
function ShotgunModel() {
  return (
    <group position={[0.42,0.1,-0.22]} rotation={[0,0.3,0]}>
      <mesh><boxGeometry args={[0.08,0.08,0.74]}/><meshStandardMaterial color="#5D4037" roughness={0.5}/></mesh>
      <mesh position={[0,0,-0.16]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.032,0.042,0.72,8]}/><meshStandardMaterial color="#424242" roughness={0.3} metalness={0.8}/></mesh>
      <mesh position={[0,-0.08,0.2]} rotation={[0.25,0,0]}><boxGeometry args={[0.07,0.22,0.14]}/><meshStandardMaterial color="#4E342E" roughness={0.6}/></mesh>
      <mesh position={[0,0.05,0.28]}><boxGeometry args={[0.05,0.06,0.1]}/><meshStandardMaterial color="#616161" roughness={0.4} metalness={0.7}/></mesh>
    </group>
  );
}
function PistolModel() {
  return (
    <group position={[0.38,0.08,-0.12]} rotation={[0,0.15,0]}>
      <mesh position={[0,-0.09,0.1]}><boxGeometry args={[0.07,0.2,0.13]}/><meshStandardMaterial color="#4E342E" roughness={0.52}/></mesh>
      <mesh><boxGeometry args={[0.07,0.09,0.38]}/><meshStandardMaterial color="#424242" roughness={0.28} metalness={0.82}/></mesh>
      <mesh position={[0,0,-0.22]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.028,0.034,0.34,8]}/><meshStandardMaterial color="#212121" roughness={0.2} metalness={0.92}/></mesh>
      <mesh position={[0.02,0.055,-0.06]}><boxGeometry args={[0.04,0.035,0.28]}/><meshStandardMaterial color="#37474F" roughness={0.35} metalness={0.75}/></mesh>
    </group>
  );
}
function MachineGunModel() {
  return (
    <group position={[0.44,0.14,-0.18]} rotation={[0,0.2,0]}>
      <mesh><boxGeometry args={[0.14,0.14,0.96]}/><meshStandardMaterial color="#37474F" roughness={0.28} metalness={0.82}/></mesh>
      <mesh position={[0,-0.16,0.18]}><cylinderGeometry args={[0.13,0.13,0.18,8]}/><meshStandardMaterial color="#263238" roughness={0.4} metalness={0.72}/></mesh>
      <mesh position={[0,0,-0.52]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.04,0.07,0.24,8]}/><meshStandardMaterial color="#FF6F00" roughness={0.3} emissive="#FF6F00" emissiveIntensity={0.55}/></mesh>
      <mesh position={[0.04,0.09,0.1]}><boxGeometry args={[0.04,0.04,0.64]}/><meshStandardMaterial color="#455A64" roughness={0.32} metalness={0.75}/></mesh>
      <mesh position={[-0.04,0.09,0.1]}><boxGeometry args={[0.04,0.04,0.64]}/><meshStandardMaterial color="#455A64" roughness={0.32} metalness={0.75}/></mesh>
    </group>
  );
}
function RocketLauncherModel() {
  return (
    <group position={[0.46,0.16,-0.1]} rotation={[0,0.2,0]}>
      <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.12,0.12,0.96,10]}/><meshStandardMaterial color="#37474F" roughness={0.38} metalness={0.72}/></mesh>
      <mesh position={[0,0,-0.52]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.14,0.1,0.18,10]}/><meshStandardMaterial color="#FF6F00" roughness={0.38} emissive="#FF6F00" emissiveIntensity={0.35}/></mesh>
      <mesh position={[0.15,-0.09,0.14]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.042,0.042,0.54,7]}/><meshStandardMaterial color="#455A64" roughness={0.4} metalness={0.7}/></mesh>
      <mesh position={[0,0.14,0.22]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.055,0.055,0.3,7]}/><meshStandardMaterial color="#263238" roughness={0.4} metalness={0.65}/></mesh>
    </group>
  );
}

// ─── Player ───────────────────────────────────────────────────────────────────
export default function Player({ character, onPositionChange, shootRef, rocketRef }: PlayerProps) {
  const groupRef        = useRef<THREE.Group>(null);
  const velocityY       = useRef(0);
  const onGround        = useRef(true);
  const interactPressed = useRef(false);
  const firePressed     = useRef(false);
  const fireCooldown    = useRef(0);
  const playerRotY      = useRef(0);
  const walkBob         = useRef(0);
  const { camera }      = useThree();

  const {
    collectTrash, depositTrash, plantTree, heldTrash,
    trashItems, treeSeeds, collectMetal, metalItems,
    weapon, level, showMessage,
  } = useGame();
  const [, getControls] = useKeyboardControls<Controls>();

  useEffect(() => { camera.position.set(0, 10, 15); }, [camera]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const ctrl = getControls();
    const pos  = groupRef.current.position;

    // Movement
    const dir = new THREE.Vector3();
    if (ctrl.forward) dir.z -= 1;
    if (ctrl.back)    dir.z += 1;
    if (ctrl.left)    dir.x -= 1;
    if (ctrl.right)   dir.x += 1;
    const moving = dir.lengthSq() > 0;

    if (moving) {
      dir.normalize();
      pos.x += dir.x * SPEED * delta;
      pos.z += dir.z * SPEED * delta;
      playerRotY.current = Math.atan2(dir.x, dir.z);
      groupRef.current.rotation.y = playerRotY.current;
    }

    // Jump + gravity
    if (onGround.current && ctrl.jump) { velocityY.current = JUMP_FORCE; onGround.current = false; }
    velocityY.current += GRAVITY * delta;
    pos.y += velocityY.current * delta;
    if (pos.y <= 0.55) { pos.y = 0.55; velocityY.current = 0; onGround.current = true; }

    // Walk bob (subtle up/down when moving on ground)
    if (moving && onGround.current) {
      walkBob.current += delta * 9;
      pos.y = 0.55 + Math.abs(Math.sin(walkBob.current)) * 0.06;
    } else if (!moving && onGround.current) {
      walkBob.current = 0;
      pos.y = 0.55;
    }

    // Bounds
    pos.x = Math.max(-46, Math.min(46, pos.x));
    pos.z = Math.max(-46, Math.min(46, pos.z));

    // Camera follow
    camera.position.set(pos.x, pos.y + 9.5, pos.z + 13.5);
    camera.lookAt(pos.x, pos.y + 1.2, pos.z);
    onPositionChange(pos.clone());

    // ── Interact ──
    const justInteract = ctrl.interact && !interactPressed.current;
    interactPressed.current = ctrl.interact;
    if (justInteract) {
      const pv = pos.clone();
      if (level === 1) {
        if (!heldTrash) {
          const nearT = trashItems.find(t => !t.collected && pv.distanceTo(new THREE.Vector3(...t.position)) < 3.2);
          if (nearT) { collectTrash(nearT.id); return; }
          const nearS = treeSeeds.find(s => !s.planted && pv.distanceTo(new THREE.Vector3(...s.position)) < 3.0);
          if (nearS) { plantTree(nearS.id); return; }
        } else {
          const nearBin = BINS.find(b => pv.distanceTo(b.pos) < 3.8);
          if (nearBin) { depositTrash(nearBin.type); return; }
          showMessage("Walk to a recycling bin and press E!");
        }
      } else {
        const nearM = metalItems.find(m => !m.collected && pv.distanceTo(new THREE.Vector3(...m.position)) < 3.0);
        if (nearM) { collectMetal(nearM.id); return; }
      }
    }

    // ── Fire ──
    if (fireCooldown.current > 0) fireCooldown.current -= delta;
    const fireHeld = ctrl.fire;
    const justFire = fireHeld && !firePressed.current;
    firePressed.current = fireHeld;

    if (weapon === "machineGun") {
      if (fireHeld && fireCooldown.current <= 0) {
        fireCooldown.current = 0.12;
        soundManager.resume(); soundManager.shootMachineGun();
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
        const fwd = new THREE.Vector3(-Math.sin(playerRotY.current), 0, -Math.cos(playerRotY.current));
        if (rocketRef.current) rocketRef.current(pos.clone().add(new THREE.Vector3(0, 1, 0)), fwd);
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

      {/* Held trash */}
      {heldTrash && (
        <mesh position={[0.5, 0.18, 0]}>
          <boxGeometry args={[0.22, 0.22, 0.22]} />
          <meshStandardMaterial color={TRASH_GLOW[heldTrash.type] ?? "#fff"} emissive={TRASH_GLOW[heldTrash.type] ?? "#fff"} emissiveIntensity={0.55} />
        </mesh>
      )}

      {weapon === "shotgun"        && <ShotgunModel />}
      {weapon === "pistol"         && <PistolModel />}
      {weapon === "machineGun"     && <MachineGunModel />}
      {weapon === "rocketLauncher" && <RocketLauncherModel />}
    </group>
  );
}
