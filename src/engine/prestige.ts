// ============================================================
// PRESTIGE ENGINE — Idle Tibia
// ============================================================

import type { PrestigeBonusDef, PrestigeState, PrestigeMultipliers } from '../types/prestige';

// ── Prestige bonus catalogue ──────────────────────────────────
export const PRESTIGE_BONUSES: PrestigeBonusDef[] = [
  {
    id: 'exp_boost',
    name: 'Focused Training',
    description: '+5% EXP gained per level',
    emoji: '⭐',
    costPerLevel: 1,
    maxLevel: 5,
    expMultiplierPerLevel:  0.05,
    goldMultiplierPerLevel: 0,
    doubleHitBonusPerLevel: 0,
    hpBonusPerLevel:        0,
    manaRegenBonusPerLevel: 0,
  },
  {
    id: 'gold_boost',
    name: 'Treasure Hunter',
    description: '+10% gold from loot per level',
    emoji: '🪙',
    costPerLevel: 1,
    maxLevel: 5,
    expMultiplierPerLevel:  0,
    goldMultiplierPerLevel: 0.10,
    doubleHitBonusPerLevel: 0,
    hpBonusPerLevel:        0,
    manaRegenBonusPerLevel: 0,
  },
  {
    id: 'double_hit_boost',
    name: 'Flurry Mastery',
    description: '+3% Double Hit chance per level',
    emoji: '⚡',
    costPerLevel: 2,
    maxLevel: 3,
    expMultiplierPerLevel:  0,
    goldMultiplierPerLevel: 0,
    doubleHitBonusPerLevel: 0.03,
    hpBonusPerLevel:        0,
    manaRegenBonusPerLevel: 0,
  },
  {
    id: 'hp_boost',
    name: 'Iron Constitution',
    description: '+30 Max HP per level',
    emoji: '❤️',
    costPerLevel: 1,
    maxLevel: 5,
    expMultiplierPerLevel:  0,
    goldMultiplierPerLevel: 0,
    doubleHitBonusPerLevel: 0,
    hpBonusPerLevel:        30,
    manaRegenBonusPerLevel: 0,
  },
  {
    id: 'mana_regen_boost',
    name: 'Spiritual Flow',
    description: '+2 Mana regen per tick per level',
    emoji: '🔮',
    costPerLevel: 1,
    maxLevel: 4,
    expMultiplierPerLevel:  0,
    goldMultiplierPerLevel: 0,
    doubleHitBonusPerLevel: 0,
    hpBonusPerLevel:        0,
    manaRegenBonusPerLevel: 2,
  },
];

export const PRESTIGE_BONUSES_BY_ID: Record<string, PrestigeBonusDef> =
  Object.fromEntries(PRESTIGE_BONUSES.map(b => [b.id, b]));

// ── Initial prestige state ────────────────────────────────────
export const INITIAL_PRESTIGE_STATE: PrestigeState = {
  count: 0,
  points: 0,
  totalPointsEarned: 0,
  bonuses: {},
};

// ── Compute multipliers from prestige state ───────────────────
export function computePrestigeMultipliers(state: PrestigeState): PrestigeMultipliers {
  let expMultiplier    = 1.0;
  let goldMultiplier   = 1.0;
  let doubleHitBonus   = 0;
  let hpBonus          = 0;
  let manaRegenBonus   = 0;

  for (const [bonusId, level] of Object.entries(state.bonuses)) {
    const def = PRESTIGE_BONUSES_BY_ID[bonusId];
    if (!def || level <= 0) continue;
    expMultiplier    += def.expMultiplierPerLevel    * level;
    goldMultiplier   += def.goldMultiplierPerLevel   * level;
    doubleHitBonus   += def.doubleHitBonusPerLevel   * level;
    hpBonus          += def.hpBonusPerLevel          * level;
    manaRegenBonus   += def.manaRegenBonusPerLevel   * level;
  }

  return { expMultiplier, goldMultiplier, doubleHitBonus, hpBonus, manaRegenBonus };
}

// ── Spend a prestige point on a bonus ────────────────────────
export function spendPrestigePoint(
  state: PrestigeState,
  bonusId: string
): PrestigeState | null {
  const def = PRESTIGE_BONUSES_BY_ID[bonusId];
  if (!def) return null;
  const currentLevel = state.bonuses[bonusId] ?? 0;
  if (currentLevel >= def.maxLevel) return null;
  if (state.points < def.costPerLevel) return null;

  return {
    ...state,
    points: state.points - def.costPerLevel,
    bonuses: { ...state.bonuses, [bonusId]: currentLevel + 1 },
  };
}
