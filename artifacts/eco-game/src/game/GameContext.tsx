import { createContext, useContext, useState, useCallback, useRef } from "react";
import type { TrashItem, PlantedTree, TreeSeed } from "./types";

interface GameState {
  score: number;
  treesPlanted: number;
  trashSorted: number;
  heldTrash: TrashItem | null;
  trashItems: TrashItem[];
  plantedTrees: PlantedTree[];
  treeSeeds: TreeSeed[];
  message: string;
  messageTimer: number;
}

interface GameContextValue extends GameState {
  collectTrash: (id: string) => void;
  depositTrash: (binType: string) => void;
  plantTree: (seedId: string) => void;
  growTree: (treeId: string, delta: number) => void;
  showMessage: (msg: string) => void;
  tickMessage: (delta: number) => void;
}

const TRASH_POSITIONS: [number, number, number][] = [
  [-8, 0.3, -5], [10, 0.3, 3], [-3, 0.3, 12], [6, 0.3, -10],
  [-14, 0.3, 7], [15, 0.3, -4], [-6, 0.3, -15], [12, 0.3, 14],
  [-18, 0.3, -2], [4, 0.3, 18], [-12, 0.3, 12], [18, 0.3, 8],
];
const TRASH_TYPES: ("plastic" | "paper" | "glass" | "metal")[] = [
  "plastic", "paper", "glass", "metal", "plastic", "paper",
  "glass", "metal", "plastic", "paper", "glass", "metal",
];

const SEED_POSITIONS: [number, number, number][] = [
  [-20, 0, -20], [20, 0, -20], [-20, 0, 20], [20, 0, 20],
  [0, 0, -25], [0, 0, 25], [-25, 0, 0], [25, 0, 0],
];

const initialTrash: TrashItem[] = TRASH_POSITIONS.map((pos, i) => ({
  id: `trash-${i}`,
  type: TRASH_TYPES[i],
  position: pos,
  collected: false,
}));

const initialSeeds: TreeSeed[] = SEED_POSITIONS.map((pos, i) => ({
  id: `seed-${i}`,
  position: pos,
  planted: false,
}));

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [score, setScore] = useState(0);
  const [treesPlanted, setTreesPlanted] = useState(0);
  const [trashSorted, setTrashSorted] = useState(0);
  const [heldTrash, setHeldTrash] = useState<TrashItem | null>(null);
  const [trashItems, setTrashItems] = useState<TrashItem[]>(initialTrash);
  const [plantedTrees, setPlantedTrees] = useState<PlantedTree[]>([]);
  const [treeSeeds, setTreeSeeds] = useState<TreeSeed[]>(initialSeeds);
  const [message, setMessage] = useState("Welcome! Collect trash and plant trees.");
  const [messageTimer, setMessageTimer] = useState(3);
  const msgTimerRef = useRef(3);

  const collectTrash = useCallback((id: string) => {
    setTrashItems(prev => prev.map(t => t.id === id ? { ...t, collected: true } : t));
    setTrashItems(prev => {
      const item = prev.find(t => t.id === id);
      if (item) setHeldTrash(item);
      return prev;
    });
  }, []);

  const depositTrash = useCallback((binType: string) => {
    if (!heldTrash) return;
    const correct = heldTrash.type === binType;
    setScore(prev => prev + (correct ? 10 : -5));
    setTrashSorted(prev => prev + 1);
    setHeldTrash(null);
    if (correct) {
      setMessage("+10 Correct bin!");
    } else {
      setMessage(`-5 Wrong bin! ${heldTrash.type} goes in the ${heldTrash.type} bin.`);
    }
    msgTimerRef.current = 2.5;
  }, [heldTrash]);

  const plantTree = useCallback((seedId: string) => {
    setTreeSeeds(prev => prev.map(s => s.id === seedId ? { ...s, planted: true } : s));
    setTreeSeeds(prev => {
      const seed = prev.find(s => s.id === seedId);
      if (seed) {
        setPlantedTrees(pt => [...pt, {
          id: `tree-${seedId}`,
          position: seed.position,
          growth: 0,
        }]);
        setTreesPlanted(n => n + 1);
        setScore(p => p + 5);
        setMessage("+5 Tree planted!");
        msgTimerRef.current = 2;
      }
      return prev;
    });
  }, []);

  const growTree = useCallback((treeId: string, delta: number) => {
    setPlantedTrees(prev => prev.map(t =>
      t.id === treeId ? { ...t, growth: Math.min(1, t.growth + delta * 0.05) } : t
    ));
  }, []);

  const showMessage = useCallback((msg: string) => {
    setMessage(msg);
    msgTimerRef.current = 2.5;
  }, []);

  const tickMessage = useCallback((delta: number) => {
    msgTimerRef.current -= delta;
    if (msgTimerRef.current <= 0) {
      setMessageTimer(0);
    } else {
      setMessageTimer(msgTimerRef.current);
    }
  }, []);

  return (
    <GameContext.Provider value={{
      score, treesPlanted, trashSorted, heldTrash,
      trashItems, plantedTrees, treeSeeds,
      message, messageTimer,
      collectTrash, depositTrash, plantTree, growTree,
      showMessage, tickMessage,
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within GameProvider");
  return ctx;
}
