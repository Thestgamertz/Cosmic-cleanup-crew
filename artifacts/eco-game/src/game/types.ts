export type TrashType = "plastic" | "paper" | "glass" | "metal";
export type BinType = "plastic" | "paper" | "glass" | "metal";

export interface TrashItem {
  id: string;
  type: TrashType;
  position: [number, number, number];
  collected: boolean;
}

export interface PlantedTree {
  id: string;
  position: [number, number, number];
  growth: number; // 0 → 1
}

export interface TreeSeed {
  id: string;
  position: [number, number, number];
  planted: boolean;
}

export interface RecycleBin {
  id: string;
  type: BinType;
  position: [number, number, number];
  label: string;
  color: string;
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
  glass:   "#66BB6A",
  metal:   "#BDBDBD",
};

export const TRASH_LABELS: Record<TrashType, string> = {
  plastic: "Plastic",
  paper:   "Paper",
  glass:   "Glass",
  metal:   "Metal",
};

export const BIN_LABELS: Record<BinType, string> = {
  plastic: "Plastic Bin",
  paper:   "Paper Bin",
  glass:   "Glass Bin",
  metal:   "Metal Bin",
};
