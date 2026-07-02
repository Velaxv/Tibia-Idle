// ============================================================
// PRESTIGE TYPES — Idle Tibia
// ============================================================

export interface PrestigeBonusDef {
  id: string;
  name: string;
  description: string;
  emoji: string;
  costPerLevel: number;
  maxLevel: number;
  // what each level gives:
  expMultiplierPerLevel:    number; // e.g. 0.05 = +5% per level
  goldMultiplierPerLevel:   number;
  doubleHitBonusPerLevel:   number; // absolute, e.g. 0.03 = +3%
  hpBonusPerLevel:          number; // flat HP added per level to base maxHp
  manaRegenBonusPerLevel:   number; // extra mana per tick per level
}

export interface PrestigeState {
  count: number;               // how many times prestiged
  points: number;              // unspent prestige points
  totalPointsEarned: number;
  bonuses: Record<string, number>; // bonusId -> level purchased
}

export interface PrestigeMultipliers {
  expMultiplier:    number; // 1.0 = no bonus
  goldMultiplier:   number;
  doubleHitBonus:   number; // added to base 0.20
  hpBonus:          number; // flat HP added
  manaRegenBonus:   number; // extra mana/tick
}
