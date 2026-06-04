import { useGame } from "./GameContext";

export default function Ground() {
  const { treesPlanted } = useGame();
  const greenAmount = Math.min(treesPlanted / 8, 1);

  const r = Math.round(30 + greenAmount * 10);
  const g = Math.round(30 + greenAmount * 80);
  const b = Math.round(30 + greenAmount * 10);
  const groundColor = `rgb(${r},${g},${b})`;

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[200, 200]} />
      <meshStandardMaterial color={groundColor} roughness={0.9} metalness={0.05} />
    </mesh>
  );
}
