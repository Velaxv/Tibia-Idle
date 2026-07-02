// ============================================================
// VOCATION TYPES & INITIAL STATS — Idle Tibia v4
// ============================================================

import type { Player, Skills } from './game';

export type Vocation = 'Rookie' | 'Monk' | 'Knight' | 'Paladin' | 'Sorcerer' | 'Druid';

export interface VocationStat {
  label: string;
  value: number; // 1-10 for UI bar
}

export interface VocationDef {
  id: Vocation;
  emoji: string;
  color: string;
  gradient: string;
  tagline: string;
  description: string;
  specialName: string;
  specialDesc: string;
  stats: { hp: number; mana: number; damage: number; defense: number };
  levelUpStats: { hp: number; mana: number; cap: number };
  initialPlayer: Omit<Player, 'name' | 'vocation'>;
  primarySkillLabel: string;
  primarySkillKey: keyof Skills;
  heal?: { threshold: number; min: number; max: number; manaCost: number; passive: boolean };
}
