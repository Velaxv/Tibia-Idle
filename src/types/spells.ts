// ============================================================
// SPELLS TYPES
// ============================================================

export type SpellType = 'heal' | 'attack';

export interface Spell {
  id: string;
  name: string;
  type: SpellType;
  manaCost: number;
  cooldownTicks: number; // How many ticks before it can be used again
  baseDmgMin?: number;
  baseDmgMax?: number;
  healMin?: number;
  healMax?: number;
  description: string;
}
