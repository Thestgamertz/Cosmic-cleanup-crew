import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGame } from "./GameContext";

const STAR_COUNT = 900;
const starPositions = (() => {
  const arr = new Float32Array(STAR_COUNT * 3);
  let s = 99991;
  const rng = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < STAR_COUNT; i++) {
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    const r = 85 + rng() * 30;
    arr[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
    arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    arr[i * 3 + 2] = r * Math.cos(phi);
  }
  return arr;
})();

export default function StarField() {
  const pointsRef = useRef<THREE.Points>(null);
  const { level } = useGame();

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.005;
    }
  });

  const starColor = level === 3 ? "#FF8F00" : level === 2 ? "#B0BEC5" : "#ffffff";

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[starPositions, 3]} />
      </bufferGeometry>
      <pointsMaterial color={starColor} size={0.25} sizeAttenuation transparent opacity={0.75} />
    </points>
  );
}
