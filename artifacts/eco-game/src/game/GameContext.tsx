import { createContext, useContext, useState, useCallback, useRef } from "react";
import type { TrashItem, PlantedTree, TreeSeed, ZombieState, MetalItem, Weapon, Level } from "./types";

// ─── Static Data ──────────────────────────────────────────────────────────────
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

// Spawn data per level
const LVL2_SPAWNS: [number, number, number][] = [
  [-20, 0, -20], [20, 0, -20], [-20, 0, 20], [20, 0, 20],
  [0, 0, -25], [0, 0, 25], [-25, 0, 0], [25, 0, 0],
];
const LVL3_SPAWNS: [number, number, number][] = [
  [-20, 0, -20], [20, 0, -20], [-20, 0, 20], [20, 0, 20],
  [0, 0, -25], [0, 0, 25], [-25, 0, 0], [25, 0, 0],
  [-30, 0, 12], [30, 0, -12], [12, 0, -32], [-16, 0, 28],
];
const LVL4_SPAWNS: [number, number, number][] = [
  [-20, 0, -20], [20, 0, -20], [-20, 0, 20], [20, 0, 20],
  [0, 0, -25], [0, 0, 25], [-25, 0, 0], [25, 0, 0],
  [-30, 0, 12], [30, 0, -12], [12, 0, -32], [-16, 0, 28],
  [28, 0, 18], [-12, 0, 33], [35, 0, 6],
  // Elite monsters (last 3)
  [-35, 0, -35], [35, 0, -35], [0, 0, -42],
];
const LVL4_ELITE_START = 15;

// Metal item positions per level
const LVL2_METALS: [number, number, number][] = [
  [-5, 0.3, 5], [5, 0.3, 5], [-8, 0.3, -3], [8, 0.3, -3], [0, 0.3, 10],
  [-12, 0.3, 8], [12, 0.3, 8], [-15, 0.3, -5], [15, 0.3, -5], [0, 0.3, -12],
];
const LVL3_METALS: [number, number, number][] = [
  [-5,0.3,5],[5,0.3,5],[-8,0.3,-3],[8,0.3,-3],[0,0.3,10],
  [-12,0.3,8],[12,0.3,8],[-15,0.3,-5],[15,0.3,-5],[0,0.3,-12],
  [-7,0.3,15],[7,0.3,15],[-18,0.3,10],[3,0.3,-18],[-3,0.3,20],
];
const LVL4_METALS: [number, number, number][] = [
  [-5,0.3,5],[5,0.3,5],[-8,0.3,-3],[8,0.3,-3],[0,0.3,10],
  [-12,0.3,8],[12,0.3,8],[-15,0.3,-5],[15,0.3,-5],[0,0.3,-12],
  [-7,0.3,15],[7,0.3,15],[-18,0.3,10],[18,0.3,10],[3,0.3,-18],
  [-3,0.3,20],[20,0.3,5],[-20,0.3,5],[10,0.3,-20],[-10,0.3,-20],
];
const LVL5_METALS: [number, number, number][] = [
  [-5,0.3,5],[5,0.3,5],[-8,0.3,-3],[8,0.3,-3],[0,0.3,10],
  [-12,0.3,8],[12,0.3,8],[-15,0.3,-5],[15,0.3,-5],[0,0.3,-12],
  [-7,0.3,15],[7,0.3,15],[-18,0.3,10],[18,0.3,10],[3,0.3,-18],
  [-3,0.3,20],[20,0.3,5],[-20,0.3,5],[10,0.3,-20],[-10,0.3,-20],
  [-15,0.3,18],[15,0.3,18],[-22,0.3,-8],[22,0.3,-8],[0,0.3,25],
  [-25,0.3,10],[25,0.3,10],[-28,0.3,-5],[28,0.3,-5],[5,0.3,-25],
  [-5,0.3,-25],[22,0.3,15],[-22,0.3,15],[12,0.3,22],[-12,0.3,22],
];

// Weapon unlock thresholds per level
const WEAPON_THRESHOLD: Partial<Record<Level, number>> = { 2: 5, 3: 8, 4: 15, 5: 30 };
const WEAPON_FOR_LEVEL: Partial<Record<Level, Weapon>> = {
  2: "shotgun", 3: "pistol", 4: "machineGun", 5: "rocketLauncher",
};

// ─── Factory helpers ──────────────────────────────────────────────────────────
function makeTrash(): TrashItem[] {
  return TRASH_POSITIONS.map((pos, i) => ({ id: `trash-${i}`, type: TRASH_TYPES[i], position: pos, collected: false }));
}
function makeSeeds(): TreeSeed[] {
  return SEED_POSITIONS.map((pos, i) => ({ id: `seed-${i}`, position: pos, planted: false }));
}
function makeZombies(spawns: [number, number, number][], eliteStart = Infinity): ZombieState[] {
  return spawns.map((pos, i) => ({ id: `zombie-${i}`, spawnPosition: pos, dead: false, elite: i >= eliteStart }));
}
function makeMetals(positions: [number, number, number][], prefix: string): MetalItem[] {
  return positions.map((pos, i) => ({ id: `${prefix}-${i}`, position: pos, collected: false }));
}

// ─── State Types ──────────────────────────────────────────────────────────────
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
  showMessage: (msg: string, duration?: number) => void;
  tickMessage: (delta: number) => void;
}

// ─── Context ──────────────────────────────────────────────────────────────────
const GameContext = createContext<GameContextValue | null>(null);

function initialState(): GameState {
  return {
    level: 1, levelComplete: false, gameWon: false, playerHealth: 100,
    score: 0, treesPlanted: 0, trashSorted: 0, heldTrash: null,
    trashItems: makeTrash(), plantedTrees: [], treeSeeds: makeSeeds(),
    zombies: [], metalItems: [], metalCount: 0, weapon: "none",
    bossHealth: 15,
    message: "Level 1: Plant trees & sort trash to save the planet!", messageTimer: 4,
  };
}

// ─── Provider ─────────────────────────────────────────────────────────────────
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
      const allDone = newSorted >= s.trashItems.length && s.treesPlanted >= 8;
      showMessage(correct ? `+10 Correct bin! ♻️` : `-5 Wrong bin! Goes in ${s.heldTrash.type} bin.`);
      return { ...s, heldTrash: null, score: newScore, trashSorted: newSorted, levelComplete: allDone };
    });
  }, [showMessage]);

  const plantTree = useCallback((seedId: string) => {
    setState(s => {
      const seed = s.treeSeeds.find(se => se.id === seedId);
      if (!seed) return s;
      const newPlanted = s.treesPlanted + 1;
      const allDone = s.trashSorted >= s.trashItems.length && newPlanted >= 8;
      return {
        ...s,
        treeSeeds: s.treeSeeds.map(se => se.id === seedId ? { ...se, planted: true } : se),
        plantedTrees: [...s.plantedTrees, { id: `tree-${seedId}`, position: seed.position, growth: 0 }],
        treesPlanted: newPlanted, score: s.score + 5, levelComplete: allDone,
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
      const threshold = WEAPON_THRESHOLD[s.level];
      const targetWeapon = WEAPON_FOR_LEVEL[s.level];
      const weaponReady = threshold !== undefined && targetWeapon !== undefined &&
        newCount >= threshold && s.weapon === "none";
      const newWeapon = weaponReady ? targetWeapon : s.weapon;
      if (weaponReady) {
        const names: Record<Weapon, string> = {
          none: "", shotgun: "🔫 Shotgun crafted!", pistol: "🔫 Pistol crafted!",
          machineGun: "⚡ Machine Gun crafted! Hold F!", rocketLauncher: "🚀 Rocket Launcher crafted!",
        };
        showMessage(names[targetWeapon] + " Press F to fire!", 4);
      } else {
        showMessage(`⚙️ Metal: ${newCount} / ${threshold ?? "??"}`);
      }
      return { ...s, metalItems: newItems, metalCount: newCount, weapon: newWeapon };
    });
  }, [showMessage]);

  const killZombie = useCallback((id: string) => {
    setState(s => {
      const newZombies = s.zombies.map(z => z.id === id ? { ...z, dead: true } : z);
      const allDead = newZombies.every(z => z.dead);
      return { ...s, zombies: newZombies, score: s.score + 20, levelComplete: allDead };
    });
    showMessage("+20 Trash Monster destroyed! 🗑️", 1.5);
  }, [showMessage]);

  const damagePlayer = useCallback((amount: number) => {
    setState(s => ({ ...s, playerHealth: Math.max(0, s.playerHealth - amount) }));
  }, []);

  const damageBoss = useCallback((amount: number) => {
    setState(s => {
      const newHealth = Math.max(0, s.bossHealth - amount);
      const defeated = newHealth <= 0;
      if (defeated) showMessage("🎉 BOSS DEFEATED! You saved the planet!", 10);
      return { ...s, bossHealth: newHealth, levelComplete: defeated, score: s.score + (defeated ? 1000 : 50) };
    });
  }, [showMessage]);

  const advanceLevel = useCallback(() => {
    setState(s => {
      if (s.level === 1) {
        showMessage("Level 2: Trash Monsters! Collect 5 metals → Shotgun!", 5);
        msgTimerRef.current = 5;
        return { ...s, level: 2, levelComplete: false, zombies: makeZombies(LVL2_SPAWNS), metalItems: makeMetals(LVL2_METALS, "m2"), metalCount: 0, weapon: "none", playerHealth: 100 };
      } else if (s.level === 2) {
        showMessage("Level 3: Monster Surge! Faster enemies! Collect 8 metals → Pistol!", 5);
        msgTimerRef.current = 5;
        return { ...s, level: 3, levelComplete: false, zombies: makeZombies(LVL3_SPAWNS), metalItems: makeMetals(LVL3_METALS, "m3"), metalCount: 0, weapon: "none", playerHealth: 100 };
      } else if (s.level === 3) {
        showMessage("Level 4: Elite Assault! Giant monsters! Collect 15 metals → Machine Gun!", 5);
        msgTimerRef.current = 5;
        return { ...s, level: 4, levelComplete: false, zombies: makeZombies(LVL4_SPAWNS, LVL4_ELITE_START), metalItems: makeMetals(LVL4_METALS, "m4"), metalCount: 0, weapon: "none", playerHealth: 100 };
      } else if (s.level === 4) {
        showMessage("FINAL BOSS: Giant Trash Monster! Collect 30 metals → Rocket Launcher!", 6);
        msgTimerRef.current = 6;
        return { ...s, level: 5, levelComplete: false, metalItems: makeMetals(LVL5_METALS, "m5"), metalCount: 0, weapon: "none", bossHealth: 15, playerHealth: 100 };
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
