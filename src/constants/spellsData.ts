// ============================================================
// SPELLS DATA
// ============================================================

import type { Spell } from '../types/spells';

export const SPELLS_DATA: Spell[] = [
  // ── Healing ────────────────────────────────────────────────
  {
    id: 'exura', name: 'Light Healing (Exura)', type: 'heal',
    manaCost: 20, cooldownTicks: 2, // 2 ticks = ~4 seconds
    healMin: 15, healMax: 25,
    description: 'A basic healing spell available to all.',
  },
  
  // ── Attack ─────────────────────────────────────────────────
  {
    id: 'exori_infir', name: 'Brutal Strike (Exori Infir)', type: 'attack',
    manaCost: 15, cooldownTicks: 3, // 3 ticks = ~6 seconds
    baseDmgMin: 10, baseDmgMax: 20,
    description: 'A fierce melee strike for Knights.',
  },
  {
    id: 'exori_con', name: 'Ethereal Spear (Exori Con)', type: 'attack',
    manaCost: 25, cooldownTicks: 3,
    baseDmgMin: 15, baseDmgMax: 25,
    description: 'A magical spear thrown by Paladins.',
  },
  {
    id: 'exori_vis', name: 'Energy Strike (Exori Vis)', type: 'attack',
    manaCost: 20, cooldownTicks: 2,
    baseDmgMin: 20, baseDmgMax: 30,
    description: 'A burst of energy used by Sorcerers.',
  },
  {
    id: 'exori_tera', name: 'Terra Strike (Exori Tera)', type: 'attack',
    manaCost: 20, cooldownTicks: 2,
    baseDmgMin: 20, baseDmgMax: 30,
    description: 'A burst of earth magic used by Druids.',
  },
  {
    id: 'exori_punch', name: 'Chi Strike (Exori Punch)', type: 'attack',
    manaCost: 15, cooldownTicks: 3,
    baseDmgMin: 12, baseDmgMax: 22,
    description: 'A concentrated physical blow by Monks.',
  },
];

export const SPELLS_BY_ID: Record<string, Spell> = Object.fromEntries(
  SPELLS_DATA.map(s => [s.id, s])
);
