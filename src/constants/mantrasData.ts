// ============================================================
// MANTRAS DATA — Soul Points abilities (vocation-specific + shared)
// ============================================================

import type { MantraDef } from '../types/mantras';

export const MANTRA_DEFS: MantraDef[] = [
  // ── Vocation-specific ────────────────────────────────────────
  {
    id: 'battle_cry',
    name: 'Battle Cry',
    emoji: '⚔️',
    description: '+40% damage for 60 seconds.',
    soulCost: 15,
    durationTicks: 30, // 30 × 2s = 60s
    vocations: ['Knight'],
    bonuses: { dmgMultiplier: 1.4 },
  },
  {
    id: 'eagle_eye',
    name: 'Eagle Eye',
    emoji: '🦅',
    description: '+35% damage and guaranteed Arrow Volley for 60s.',
    soulCost: 20,
    durationTicks: 30,
    vocations: ['Paladin'],
    bonuses: { dmgMultiplier: 1.35, guaranteedSpecial: true },
  },
  {
    id: 'enlightenment',
    name: 'Enlightenment',
    emoji: '☯️',
    description: 'Double EXP gained for 60 seconds.',
    soulCost: 20,
    durationTicks: 30,
    vocations: ['Monk'],
    bonuses: { expMultiplier: 2.0 },
  },
  {
    id: 'mana_surge',
    name: 'Mana Surge',
    emoji: '⚡',
    description: 'Spells cost no mana and +30% damage for 60s.',
    soulCost: 25,
    durationTicks: 30,
    vocations: ['Sorcerer'],
    bonuses: { freeSpells: true, dmgMultiplier: 1.3 },
  },
  {
    id: 'natures_blessing',
    name: "Nature's Blessing",
    emoji: '🌿',
    description: 'HP and Mana regen ×3 and guaranteed poison for 60s.',
    soulCost: 20,
    durationTicks: 30,
    vocations: ['Druid'],
    bonuses: { hpRegenBonus: 12, manaRegenBonus: 8, guaranteedSpecial: true },
  },

  // ── Shared mantras (all vocations) ───────────────────────────
  {
    id: 'focus',
    name: 'Focus',
    emoji: '🧘',
    description: '+20% EXP for 30 seconds.',
    soulCost: 10,
    durationTicks: 15,
    vocations: 'all',
    bonuses: { expMultiplier: 1.2 },
  },
  {
    id: 'greed',
    name: 'Greed',
    emoji: '💰',
    description: '+30% gold from loot for 30 seconds.',
    soulCost: 10,
    durationTicks: 15,
    vocations: 'all',
    bonuses: { goldMultiplier: 1.3 },
  },
  {
    id: 'protection',
    name: 'Protection',
    emoji: '🛡️',
    description: '-35% damage received for 45 seconds.',
    soulCost: 15,
    durationTicks: 22,
    vocations: 'all',
    bonuses: { dmgReduction: 0.35 },
  },
];

export const MANTRA_DEFS_BY_ID: Record<string, MantraDef> =
  Object.fromEntries(MANTRA_DEFS.map(m => [m.id, m]));
