// ============================================================
// MANTRA TYPES — Soul Points & Active Buffs
// ============================================================

import type { Vocation } from './game';

export interface MantraDef {
  id: string;
  name: string;
  description: string;
  emoji: string;
  soulCost: number;
  durationTicks: number;  // how many combat ticks it lasts (1 tick = 2s)
  vocations: Vocation[] | 'all'; // which vocations can use it
  // Effect flags (what the combat engine checks)
  bonuses: {
    expMultiplier?: number;     // e.g. 2.0 = double EXP
    goldMultiplier?: number;
    dmgMultiplier?: number;     // e.g. 1.4 = +40% damage
    dmgReduction?: number;      // e.g. 0.3 = -30% dmg received
    freeSpells?: boolean;       // Sorcerer: no mana cost
    hpRegenBonus?: number;      // flat HP regen bonus per tick
    manaRegenBonus?: number;
    doubleHitBonus?: number;    // extra double hit chance
    guaranteedSpecial?: boolean;// Paladin: always trigger special
  };
}
