export type TrashType = "plastic" | "paper" | "glass" | "metal";
export type BinType = "plastic" | "paper" | "glass" | "metal";
export type Weapon = "none" | "shotgun" | "rocketLauncher";
export type Level = 1 | 2 | 3;

export interface TrashItem {
  id: string;
  type: TrashType;
  position: [number, number, number];
  collected: boolean;
}

export interface PlantedTree {
  id: string;
  position: [number, number, number];
  growth: number;
}

export interface TreeSeed {
  id: string;
  position: [number, number, number];
  planted: boolean;
}

export interface MetalItem {
  id: string;
  position: [number, number, number];
  collected: boolean;
}

export interface ZombieState {
  id: string;
  spawnPosition: [number, number, number];
  dead: boolean;
}

export const BIN_COLORS: Record<BinType, string> = {
  plastic: "#2196F3",
  paper:   "#FFC107",
  glass:   "#4CAF50",
  metal:   "#9E9E9E",
};

export const TRASH_COLORS: Record<TrashType, string> = {
  plastic: "#42A5F5",
  paper:   "#FFD54F",
  glass:   "#A5D6A7",
  metal:   "#B0BEC5",
};

export const TRASH_LABELS: Record<TrashType, string> = {
  plastic: "Plastic Bottle",
  paper:   "Cardboard Box",
  glass:   "Glass Bottle",
  metal:   "Metal Can",
};
