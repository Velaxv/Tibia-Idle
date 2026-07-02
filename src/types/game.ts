// ============================================================
// GAME TYPES v3 — All 5 vocations, soul points, skills extended
// ============================================================

import type { Vocation } from './vocations';
export type { Vocation };
export type LootRarity = 'common' | 'uncommon' | 'rare';

// ── Skills (all vocations) ────────────────────────────────────
export interface Skills {
  fist: number;       fistProgress: number;
  sword: number;      swordProgress: number;
  axe: number;        axeProgress: number;
  club: number;       clubProgress: number;
  distance: number;   distanceProgress: number;
  shielding: number;  shieldingProgress: number;
  magicLevel: number; magicLevelProgress: number;
}

export const DEFAULT_SKILLS: Skills = {
  fist: 10, fistProgress: 0,
  sword: 10, swordProgress: 0,
  axe: 10, axeProgress: 0,
  club: 10, clubProgress: 0,
  distance: 10, distanceProgress: 0,
  shielding: 10, shieldingProgress: 0,
  magicLevel: 1, magicLevelProgress: 0,
};

// ── Equipment ────────────────────────────────────────────────
export interface Equipment {
  weapon:  string | null;
  shield:  string | null;
  armor:   string | null;
  helmet:  string | null;
  boots:   string | null;
  amulet:  string | null;
}

// ── Player ──────────────────────────────────────────────────
export interface Player {
  name: string;
  vocation: Vocation;
  level: number;
  exp: number;
  expToNext: number;
  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  gold: number;
  skills: Skills;
  equipment: Equipment;
  baseMinDmg: number;
  baseMaxDmg: number;
  // Soul Points (Etapa 3)
  soulPoints: number;
  maxSoulPoints: number;
  // Active mantra (keeping it as legacy or rename if needed, but we can just add spells)
  activeMantraId: string | null;
  mantraTicksRemaining: number;
  
  // Spell cooldowns (ticks remaining)
  spellCooldowns: Record<string, number>;
  // Supplies & Buffs (Etapa 5 - Suprimentos)
  supplies: {
    healthPotion: number;
    manaPotion: number;
    meat: number;
    ham: number;
    blankRune: number;
    hmmRune: number;
    gfbRune: number;
    sdRune: number;
  };
  foodTicksRemaining: number;
  foodRegenBonus: number;
  // Active Rune (Etapa 5 - Runas)
  activeRuneId: string | null;
  runeCooldown: number;
  // Forge & Imbuements (Etapa 5 - Forja)
  materials: Record<string, number>;
  imbuements: {
    weapon: { type: 'vampirism' | 'void' | 'strike' | 'protection'; ticksRemaining: number } | null;
    armor: { type: 'vampirism' | 'void' | 'strike' | 'protection'; ticksRemaining: number } | null;
    helmet: { type: 'vampirism' | 'void' | 'strike' | 'protection'; ticksRemaining: number } | null;
    shield: { type: 'vampirism' | 'void' | 'strike' | 'protection'; ticksRemaining: number } | null;
  };
  // Hunt Tasks (Etapa 5 - Grizzly Adams Tasks)
  activeTaskId: string | null;
  taskKills: number;
  taskPoints: number;
  completedTasks: Record<string, number>;
  // Blessings (Etapa 5 - Blessings)
  blessings: boolean[];
}

// ── Loot ────────────────────────────────────────────────────
export interface LootItem {
  name: string;
  chance: number;
  gold: number;
  sellValue: number;
  rarity: LootRarity;
}

// ── Monster ─────────────────────────────────────────────────
export interface Monster {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  minDmg: number;
  maxDmg: number;
  expReward: number;
  lootTable: LootItem[];
  respawnSec: number;
  color: string;
  zoneId: string;
  sprite: string;
}

// ── Zone ────────────────────────────────────────────────────
export interface Zone {
  id: string;
  name: string;
  levelReq: number;
  description: string;
  emoji: string;
  monsterIds: string[];
  color: string;
  bgGradient: string;
  bgImage?: string;
}

// ── Combat Log ───────────────────────────────────────────────
export type CombatLogType =
  | 'damage-player' | 'damage-monster' | 'death' | 'loot'
  | 'level-up' | 'skill-up' | 'heal' | 'info' | 'double-hit'
  | 'achievement' | 'prestige' | 'sell' | 'special' | 'mantra' | 'poison';

export interface CombatLogEntry {
  id: string;
  timestamp: number;
  message: string;
  type: CombatLogType;
}

// ── Loot History ─────────────────────────────────────────────
export interface DroppedItem {
  name: string;
  rarity: LootRarity;
  sellValue: number;
}

export interface LootHistoryEntry {
  id: string;
  monsterName: string;
  monsterId: string;
  items: DroppedItem[];
  gold: number;
  ts: number;
  sold: boolean;
}

// ── Achievement Stats ────────────────────────────────────────
export interface AchievementStats {
  totalKills: number;
  killsByMonster: Record<string, number>;
  playerLevel: number;
  fistSkill: number;
  shieldingSkill: number;
  totalGoldEarned: number;
  doubleHits: number;
  sessionTime: number;
  prestigeCount: number;
  equippedItems: number;
}

// ── Save version ─────────────────────────────────────────────
export const SAVE_VERSION = 3;
