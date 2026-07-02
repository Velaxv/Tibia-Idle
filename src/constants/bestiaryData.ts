// ============================================================
// BESTIARY DATA — Charm definitions
// ============================================================

import type { CharmDef } from '../types/bestiary';

export const CHARM_DEFS: CharmDef[] = [
  {
    id: 'leech_hp',
    name: 'Leech',
    description: 'Recover 4% of damage dealt as HP from this creature.',
    emoji: '🩸',
    cost: 3,
    category: 'defense',
  },
  {
    id: 'leech_mana',
    name: 'Mana Drain',
    description: 'Recover 3% of damage dealt as Mana from this creature.',
    emoji: '💧',
    cost: 2,
    category: 'defense',
  },
  {
    id: 'enflame',
    name: 'Enflame',
    description: '12% chance to deal +60% damage against this creature.',
    emoji: '🔥',
    cost: 3,
    category: 'offense',
  },
  {
    id: 'poison',
    name: 'Venom',
    description: '18% chance to poison on hit (5 damage × 3 ticks).',
    emoji: '☠️',
    cost: 2,
    category: 'offense',
  },
  {
    id: 'weaken',
    name: 'Weaken',
    description: "Reduce this creature's damage by 12%.",
    emoji: '🛡️',
    cost: 2,
    category: 'defense',
  },
  {
    id: 'bounty',
    name: 'Bounty',
    description: '+25% gold and loot from this creature.',
    emoji: '🪙',
    cost: 2,
    category: 'utility',
  },
  {
    id: 'scholar',
    name: 'Scholar',
    description: '+20% EXP from this creature.',
    emoji: '📚',
    cost: 2,
    category: 'utility',
  },
  {
    id: 'dodge',
    name: 'Dodge',
    description: '10% chance to completely avoid this creature\'s attack.',
    emoji: '💨',
    cost: 4,
    category: 'defense',
  },
];

export const CHARM_DEFS_BY_ID: Record<string, CharmDef> =
  Object.fromEntries(CHARM_DEFS.map(c => [c.id, c]));
