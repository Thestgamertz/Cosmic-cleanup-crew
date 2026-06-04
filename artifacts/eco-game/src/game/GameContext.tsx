import { createContext, useContext, useState, useCallback, useRef } from "react";
import type { TrashItem, PlantedTree, TreeSeed, ZombieState, MetalItem, Weapon, Level } from "./types";

const TRASH_POSITIONS: [number, number, number][] = [
  [-8, 0.3, -5], [10, 0.3, 3], [-3, 0.3, 12], [6, 0.3, -10],
  [-14, 0.3, 7], [15, 0.3, -4], [-6, 0.3, -15], [12, 0.3, 14],
  [-18, 0.3, -2], [4, 0.3, 18], [-12, 0.3, 12], [18, 0.3, 8],
];
const TRASH_TYPES: TrashItem["type"][] = [
  "plastic", "paper", "glass", "metal", "plastic", "paper",
  "glass", "metal", "plastic", "paper", "glass", "metal",
];
const SEED_POSITIONS: [number, number, number][] = [
  [-20, 0, -20], [20, 0, -20], [-20, 0, 20], [20, 0, 20],
  [0, 0, -25], [0, 0, 25], [-25, 0, 0], [25, 0, 0],
];
const ZOMBIE_SPAWNS: [number, number, number][] = [
  [-20, 0, -20], [20, 0, -20], [-20, 0, 20], [20, 0, 20],
  [0, 0, -25], [0, 0, 25], [-25, 0, 0], [25, 0, 0],
];
const LVL2_METALS: [number, number, number][] = [
  [-5, 0.3, 5], [5, 0.3, 5], [-8, 0.3, -3], [8, 0.3, -3], [0, 0.3, 10],
  [-12, 0.3, 8], [12, 0.3, 8], [-15, 0.3, -5], [15, 0.3, -5], [0, 0.3, -12],
];
const LVL3_METALS: [number, number, number][] = [
  [-5,0.3,5],[5,0.3,5],[-8,0.3,-3],[8,0.3,-3],[0,0.3,10],
  [-12,0.3,8],[12,0.3,8],[-15,0.3,-5],[15,0.3,-5],[0,0.3,-12],
  [-7,0.3,15],[7,0.3,15],[-18,0.3,10],[18,0.3,10],[3,0.3,-18],
  [-3,0.3,20],[20,0.3,5],[-20,0.3,5],[10,0.3,-20],[-10,0.3,-20],
  [-15,0.3,18],[15,0.3,18],[-22,0.3,-8],[22,0.3,-8],[0,0.3,25],
];

function makeTrash(): TrashItem[] {
  return TRASH_POSITIONS.map((pos, i) => ({ id: `trash-${i}`, type: TRASH_TYPES[i], position: pos, collected: false }));
}
function makeSeeds(): TreeSeed[] {
  return SEED_POSITIONS.map((pos, i) => ({ id: `seed-${i}`, position: pos, planted: false }));
}
function makeZombies(): ZombieState[] {
  return ZOMBIE_SPAWNS.map((pos, i) => ({ id: `zombie-${i}`, spawnPosition: pos, dead: false }));
}
function makeMetals(positions: [number, number, number][], prefix: string): MetalItem[] {
  return positions.map((pos, i) => ({ id: `${prefix}-${i}`, position: pos, collected: false }));
}

interface GameState {
  level: Level;
  levelComplete: boolean;
  gameWon: boolean;
  playerHealth: number;
  score: number;
  treesPlanted: number;
  trashSorted: number;
  heldTrash: TrashItem | null;
  trashItems: TrashItem[];
  plantedTrees: PlantedTree[];
  treeSeeds: TreeSeed[];
  zombies: ZombieState[];
  metalItems: MetalItem[];
  metalCount: number;
  weapon: Weapon;
  bossHealth: number;
  message: string;
  messageTimer: number;
}

interface GameContextValue extends GameState {
  collectTrash: (id: string) => void;
  depositTrash: (binType: string) => void;
  plantTree: (seedId: string) => void;
  growTree: (treeId: string, delta: number) => void;
  collectMetal: (id: string) => void;
  killZombie: (id: string) => void;
  damagePlayer: (amount: number) => void;
  damageBoss: (amount: number) => void;
  advanceLevel: () => void;
  restartGame: () => void;
  showMessage: (msg: string) => void;
  tickMessage: (delta: number) => void;
}

const GameContext = createContext<GameContextValue | null>(null);

function initialState(): GameState {
  return {
    level: 1, levelComplete: false, gameWon: false, playerHealth: 100,
    score: 0, treesPlanted: 0, trashSorted: 0, heldTrash: null,
    trashItems: makeTrash(), plantedTrees: [], treeSeeds: makeSeeds(),
    zombies: [], metalItems: [], metalCount: 0, weapon: "none",
    bossHealth: 10, message: "Level 1: Plant trees & sort trash to save the planet!", messageTimer: 4,
  };
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GameState>(initialState);
  const msgTimerRef = useRef(4);

  const showMessage = useCallback((msg: string, duration = 3) => {
    setState(s => ({ ...s, message: msg }));
    msgTimerRef.current = duration;
  }, []);

  const tickMessage = useCallback((delta: number) => {
    msgTimerRef.current -= delta;
    setState(s => ({ ...s, messageTimer: msgTimerRef.current }));
  }, []);

  const collectTrash = useCallback((id: string) => {
    setState(s => {
      if (s.heldTrash) return s;
      const item = s.trashItems.find(t => t.id === id);
      if (!item) return s;
      return { ...s, trashItems: s.trashItems.map(t => t.id === id ? { ...t, collected: true } : t), heldTrash: item };
    });
    showMessage("Picked up! Find the matching recycling bin.");
  }, [showMessage]);

  const depositTrash = useCallback((binType: string) => {
    setState(s => {
      if (!s.heldTrash) return s;
      const correct = s.heldTrash.type === binType;
      const newScore = s.score + (correct ? 10 : -5);
      const newSorted = s.trashSorted + 1;
      const totalTrash = s.trashItems.length;
      const treesGoal = 8;
      const allDone = newSorted >= totalTrash && s.treesPlanted >= treesGoal;
      showMessage(correct ? `+10 Correct bin! ♻️` : `-5 Wrong bin! Goes in ${s.heldTrash.type} bin.`);
      return { ...s, heldTrash: null, score: newScore, trashSorted: newSorted, levelComplete: allDone };
    });
  }, [showMessage]);

  const plantTree = useCallback((seedId: string) => {
    setState(s => {
      const seed = s.treeSeeds.find(seed => seed.id === seedId);
      if (!seed) return s;
      const newPlanted = s.treesPlanted + 1;
      const newScore = s.score + 5;
      const allDone = s.trashSorted >= s.trashItems.length && newPlanted >= 8;
      return {
        ...s,
        treeSeeds: s.treeSeeds.map(se => se.id === seedId ? { ...se, planted: true } : se),
        plantedTrees: [...s.plantedTrees, { id: `tree-${seedId}`, position: seed.position, growth: 0 }],
        treesPlanted: newPlanted,
        score: newScore,
        levelComplete: allDone,
      };
    });
    showMessage("+5 Tree planted! 🌳");
  }, [showMessage]);

  const growTree = useCallback((treeId: string, delta: number) => {
    setState(s => ({
      ...s,
      plantedTrees: s.plantedTrees.map(t =>
        t.id === treeId ? { ...t, growth: Math.min(1, t.growth + delta * 0.04) } : t
      ),
    }));
  }, []);

  const collectMetal = useCallback((id: string) => {
    setState(s => {
      const newItems = s.metalItems.map(m => m.id === id ? { ...m, collected: true } : m);
      const newCount = s.metalCount + 1;
      const shotgunReady = s.level === 2 && newCount >= 5 && s.weapon === "none";
      const rocketReady = s.level === 3 && newCount >= 25 && s.weapon !== "rocketLauncher";
      const newWeapon = shotgunReady ? "shotgun" : rocketReady ? "rocketLauncher" : s.weapon;
      if (shotgunReady) showMessage("🔫 Shotgun crafted! Press F to fire!", 4);
      else if (rocketReady) showMessage("🚀 Rocket Launcher crafted! Press F to fire!", 4);
      else showMessage(`Metal collected: ${newCount}`);
      return { ...s, metalItems: newItems, metalCount: newCount, weapon: newWeapon };
    });
  }, [showMessage]);

  const killZombie = useCallback((id: string) => {
    setState(s => {
      const newZombies = s.zombies.map(z => z.id === id ? { ...z, dead: true } : z);
      const allDead = newZombies.every(z => z.dead);
      return { ...s, zombies: newZombies, score: s.score + 20, levelComplete: allDead };
    });
    showMessage("+20 Zombie eliminated!");
  }, [showMessage]);

  const damagePlayer = useCallback((amount: number) => {
    setState(s => {
      const newHealth = Math.max(0, s.playerHealth - amount);
      return { ...s, playerHealth: newHealth };
    });
  }, []);

  const damageBoss = useCallback((amount: number) => {
    setState(s => {
      const newHealth = Math.max(0, s.bossHealth - amount);
      const bossDefeated = newHealth <= 0;
      if (bossDefeated) showMessage("🎉 BOSS DEFEATED! You saved the world!", 10);
      return { ...s, bossHealth: newHealth, levelComplete: bossDefeated, score: s.score + (bossDefeated ? 500 : 50) };
    });
  }, [showMessage]);

  const advanceLevel = useCallback(() => {
    setState(s => {
      if (s.level === 1) {
        showMessage("Level 2: Zombies are attacking! Collect 5 metals to craft a shotgun!", 5);
        msgTimerRef.current = 5;
        return { ...s, level: 2, levelComplete: false, zombies: makeZombies(), metalItems: makeMetals(LVL2_METALS, "metal2"), metalCount: 0, weapon: "none", playerHealth: 100 };
      } else if (s.level === 2) {
        showMessage("FINAL LEVEL: Collect 25 metals → craft Rocket Launcher → defeat the VILLAIN!", 6);
        msgTimerRef.current = 6;
        return { ...s, level: 3, levelComplete: false, metalItems: makeMetals(LVL3_METALS, "metal3"), metalCount: 0, weapon: "none", bossHealth: 10, playerHealth: 100 };
      }
      return { ...s, gameWon: true };
    });
  }, [showMessage]);

  const restartGame = useCallback(() => {
    msgTimerRef.current = 4;
    setState(initialState);
  }, []);

  return (
    <GameContext.Provider value={{
      ...state,
      collectTrash, depositTrash, plantTree, growTree,
      collectMetal, killZombie, damagePlayer, damageBoss,
      advanceLevel, restartGame, showMessage, tickMessage,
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
