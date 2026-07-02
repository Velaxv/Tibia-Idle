// ============================================================
// BESTIARY TYPES — Idle Tibia
// ============================================================

export interface BestiaryEntry {
  monsterId: string;
  kills: number;
  milestone1Done: boolean; // 10 kills  → 1 charm point
  milestone2Done: boolean; // 50 kills  → 2 charm points
  milestone3Done: boolean; // 250 kills → 3 charm points
  assignedCharmId: string | null;
}

export type CharmCategory = 'offense' | 'defense' | 'utility';

export interface CharmDef {
  id: string;
  name: string;
  description: string;
  emoji: string;
  cost: number; // charm points needed
  category: CharmCategory;
}

export const MILESTONES = [10, 50, 250] as const;
export const MILESTONE_POINTS = [1, 2, 3] as const;
