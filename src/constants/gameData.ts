// ============================================================
// GAME CONSTANTS & DATA — Idle Tibia v2
// ============================================================

import type { Player, Monster, Zone } from '../types/game';
import { DEFAULT_SKILLS } from '../types/game';

// ── EXP formula (classic Tibia but accelerated) ────────────────
export function expForLevel(level: number): number {
  const classic = Math.floor((50 / 3) * (Math.pow(level, 3) - 6 * Math.pow(level, 2) + 17 * level - 12));
  // Fast progression until level 100
  if (level <= 100) {
    return Math.floor(classic * 0.1); // Requires 90% less EXP to level up early
  }
  return classic;
}
export function expToNextLevel(level: number): number {
  return expForLevel(level + 1) - expForLevel(level);
}

// ── Combat constants ──────────────────────────────────────────
export const FIST_PROGRESS_PER_HIT       = 0.8;
export const SHIELDING_PROGRESS_PER_HIT  = 0.3;
export const MONK_DOUBLE_HIT_CHANCE      = 0.20;
export const MONK_HEAL_MANA_COST         = 15;
export const MONK_HEAL_LOW_HP_THRESHOLD  = 0.40;
export const MONK_HEAL_AMOUNT_MIN        = 20;
export const MONK_HEAL_AMOUNT_MAX        = 40;
export const MAX_LOG_ENTRIES             = 100;
export const PRESTIGE_LEVEL_REQ          = 30;

// ── Initial Monk ──────────────────────────────────────────────
export const INITIAL_PLAYER: Player = {
  name: 'Monkius',
  vocation: 'Monk',
  level: 1,
  exp: 0,
  expToNext: expToNextLevel(1),
  hp: 185,
  maxHp: 185,
  mana: 90,
  maxMana: 90,
  gold: 0,
  skills: {
    ...DEFAULT_SKILLS,
    fist: 10, fistProgress: 0,
    shielding: 10, shieldingProgress: 0,
    magicLevel: 1, magicLevelProgress: 0,
  },
  equipment: { weapon: null, armor: null, helmet: null, boots: null, amulet: null },
  baseMinDmg: 5,
  baseMaxDmg: 12,
  soulPoints: 0,
  maxSoulPoints: 100,
  activeMantraId: null,
  mantraTicksRemaining: 0,
  spellCooldowns: {},
};

// ── Monsters ──────────────────────────────────────────────────
export const MONSTERS: Record<string, Monster> = {
  // ── Zone 1: Thais Outskirts ─────────────────────────────────
  rat: {
    id: 'rat', name: 'Rat', sprite: '🐀',
    hp: 20, maxHp: 20, minDmg: 1, maxDmg: 4,
    expReward: 5, respawnSec: 2, color: '#a78bfa', zoneId: 'thais',
    lootTable: [
      { name: 'gold coin',  chance: 1.0, gold: 2,  sellValue: 0, rarity: 'common'   },
      { name: 'cheese',     chance: 0.3, gold: 0,  sellValue: 2, rarity: 'common'   },
      { name: 'rat tail',   chance: 0.1, gold: 0,  sellValue: 5, rarity: 'uncommon' },
    ],
  },
  cave_rat: {
    id: 'cave_rat', name: 'Cave Rat', sprite: '🐭',
    hp: 35, maxHp: 35, minDmg: 3, maxDmg: 7,
    expReward: 10, respawnSec: 2, color: '#f59e0b', zoneId: 'thais',
    lootTable: [
      { name: 'gold coin',   chance: 1.0, gold: 4,  sellValue: 0, rarity: 'common'   },
      { name: 'rat fur',     chance: 0.5, gold: 0,  sellValue: 3, rarity: 'common'   },
      { name: 'small tooth', chance: 0.2, gold: 0,  sellValue: 8, rarity: 'uncommon' },
    ],
  },
  bug: {
    id: 'bug', name: 'Bug', sprite: '🪲',
    hp: 29, maxHp: 29, minDmg: 2, maxDmg: 6,
    expReward: 17, respawnSec: 2, color: '#84cc16', zoneId: 'thais',
    lootTable: [
      { name: 'gold coin',    chance: 0.8, gold: 2,  sellValue: 0, rarity: 'common'   },
      { name: 'chitin',       chance: 0.4, gold: 0,  sellValue: 5, rarity: 'common'   },
      { name: 'bug leg',      chance: 0.15, gold: 0, sellValue: 12, rarity: 'uncommon' },
    ],
  },
  rotworm_liberty: {
    id: 'rotworm_liberty', name: 'Rotworm', sprite: '/sprites/rotworm_liberty.gif',
    hp: 35, maxHp: 35, minDmg: 2, maxDmg: 6,
    expReward: 15, respawnSec: 2, color: '#f59e0b', zoneId: 'rotworms_darashia',
    lootTable: [
      { name: 'gold coin',  chance: 1.0, gold: 5,  sellValue: 0, rarity: 'common'   },
      { name: 'meat',       chance: 0.4, gold: 0,  sellValue: 8, rarity: 'common'   },
      { name: 'worm gut',   chance: 0.1, gold: 0,  sellValue: 15, rarity: 'uncommon' },
    ],
  },
  carrion_worm: {
    id: 'carrion_worm', name: 'Carrion Worm', sprite: '/sprites/carrion_worm.gif',
    hp: 55, maxHp: 55, minDmg: 4, maxDmg: 10,
    expReward: 25, respawnSec: 2, color: '#10b981', zoneId: 'rotworms_darashia',
    lootTable: [
      { name: 'gold coin',  chance: 1.0, gold: 8,  sellValue: 0, rarity: 'common'   },
      { name: 'meat',       chance: 0.5, gold: 0,  sellValue: 8, rarity: 'common'   },
      { name: 'carrion worm fang', chance: 0.15, gold: 0, sellValue: 25, rarity: 'uncommon' },
    ],
  },

  // ── Zone 2: Dark Forest ──────────────────────────────────────
  rotworm: {
    id: 'rotworm', name: 'Rotworm', sprite: '/sprites/rotworm.gif',
    hp: 65, maxHp: 65, minDmg: 8, maxDmg: 20,
    expReward: 40, respawnSec: 2, color: '#ef4444', zoneId: 'forest',
    lootTable: [
      { name: 'gold coin',    chance: 1.0, gold: 10, sellValue: 0,  rarity: 'common'   },
      { name: 'meat',         chance: 0.6, gold: 0,  sellValue: 8,  rarity: 'common'   },
      { name: 'lump of dirt', chance: 0.4, gold: 0,  sellValue: 3,  rarity: 'common'   },
      { name: 'worm gut',     chance: 0.15, gold: 0, sellValue: 20, rarity: 'uncommon' },
    ],
  },
  bear: {
    id: 'bear', name: 'Bear', sprite: '🐻',
    hp: 80, maxHp: 80, minDmg: 10, maxDmg: 25,
    expReward: 55, respawnSec: 2, color: '#92400e', zoneId: 'forest',
    lootTable: [
      { name: 'gold coin',  chance: 0.7, gold: 8,  sellValue: 0,  rarity: 'common'   },
      { name: 'bear paw',   chance: 0.4, gold: 0,  sellValue: 15, rarity: 'common'   },
      { name: 'bear fur',   chance: 0.3, gold: 0,  sellValue: 30, rarity: 'uncommon' },
      { name: 'ham',        chance: 0.2, gold: 0,  sellValue: 12, rarity: 'common'   },
    ],
  },
  wolf: {
    id: 'wolf', name: 'Wolf', sprite: '🐺',
    hp: 55, maxHp: 55, minDmg: 7, maxDmg: 18,
    expReward: 35, respawnSec: 2, color: '#6366f1', zoneId: 'forest',
    lootTable: [
      { name: 'gold coin',   chance: 0.6, gold: 6,  sellValue: 0,  rarity: 'common'   },
      { name: 'wolf paw',    chance: 0.3, gold: 0,  sellValue: 10, rarity: 'common'   },
      { name: 'wolf tooth',  chance: 0.15, gold: 0, sellValue: 25, rarity: 'uncommon' },
      { name: 'vial of blood', chance: 0.05, gold: 0, sellValue: 60, rarity: 'rare'  },
    ],
  },

  // ── Zone 3: Dwarf Mines ──────────────────────────────────────
  dwarf: {
    id: 'dwarf', name: 'Dwarf', sprite: '⛏️',
    hp: 135, maxHp: 135, minDmg: 18, maxDmg: 38,
    expReward: 120, respawnSec: 2, color: '#d97706', zoneId: 'mines',
    lootTable: [
      { name: 'gold coin',     chance: 1.0, gold: 25, sellValue: 0,  rarity: 'common'   },
      { name: 'axe ring',      chance: 0.2, gold: 0,  sellValue: 50, rarity: 'uncommon' },
      { name: 'iron ore',      chance: 0.5, gold: 0,  sellValue: 20, rarity: 'common'   },
      { name: 'dwarven pickaxe', chance: 0.05, gold: 0, sellValue: 150, rarity: 'rare'  },
    ],
  },
  stone_golem: {
    id: 'stone_golem', name: 'Stone Golem', sprite: '🗿',
    hp: 200, maxHp: 200, minDmg: 22, maxDmg: 48,
    expReward: 160, respawnSec: 2, color: '#78716c', zoneId: 'mines',
    lootTable: [
      { name: 'gold coin',    chance: 0.8, gold: 30, sellValue: 0,   rarity: 'common'   },
      { name: 'piece of marble', chance: 0.6, gold: 0, sellValue: 35, rarity: 'common'  },
      { name: 'power ring',   chance: 0.08, gold: 0, sellValue: 200, rarity: 'rare'     },
    ],
  },
  skeleton: {
    id: 'skeleton', name: 'Skeleton', sprite: '💀',
    hp: 110, maxHp: 110, minDmg: 15, maxDmg: 30,
    expReward: 95, respawnSec: 2, color: '#e5e7eb', zoneId: 'mines',
    lootTable: [
      { name: 'gold coin',  chance: 1.0, gold: 18, sellValue: 0,   rarity: 'common'   },
      { name: 'bone',       chance: 0.7, gold: 0,  sellValue: 8,   rarity: 'common'   },
      { name: 'rusty sword', chance: 0.25, gold: 0, sellValue: 45, rarity: 'uncommon' },
      { name: 'skull',      chance: 0.1, gold: 0,  sellValue: 80,  rarity: 'rare'     },
    ],
  },

  // ── Zone 4: Fiery Depths ─────────────────────────────────────
  fire_devil: {
    id: 'fire_devil', name: 'Fire Devil', sprite: '😈',
    hp: 265, maxHp: 265, minDmg: 35, maxDmg: 70,
    expReward: 330, respawnSec: 2, color: '#f97316', zoneId: 'fiery',
    lootTable: [
      { name: 'gold coin',    chance: 1.0, gold: 50, sellValue: 0,   rarity: 'common'   },
      { name: 'small ruby',   chance: 0.3, gold: 0,  sellValue: 80,  rarity: 'uncommon' },
      { name: 'fire mushroom', chance: 0.2, gold: 0, sellValue: 60,  rarity: 'uncommon' },
      { name: 'devil horns',  chance: 0.05, gold: 0, sellValue: 350, rarity: 'rare'     },
    ],
  },
  demon_skeleton: {
    id: 'demon_skeleton', name: 'Demon Skeleton', sprite: '🦴',
    hp: 320, maxHp: 320, minDmg: 40, maxDmg: 85,
    expReward: 420, respawnSec: 2, color: '#7c3aed', zoneId: 'fiery',
    lootTable: [
      { name: 'gold coin',      chance: 1.0, gold: 65, sellValue: 0,   rarity: 'common'   },
      { name: 'demonic essence', chance: 0.25, gold: 0, sellValue: 120, rarity: 'uncommon' },
      { name: 'dark shield',    chance: 0.08, gold: 0, sellValue: 400,  rarity: 'rare'     },
      { name: 'hellfire torch', chance: 0.04, gold: 0, sellValue: 600,  rarity: 'rare'     },
    ],
  },
  hellhound: {
    id: 'hellhound', name: 'Hellhound', sprite: '🔥',
    hp: 380, maxHp: 380, minDmg: 50, maxDmg: 95,
    expReward: 510, respawnSec: 2, color: '#dc2626', zoneId: 'fiery',
    lootTable: [
      { name: 'gold coin',    chance: 1.0, gold: 80, sellValue: 0,   rarity: 'common'   },
      { name: 'burning heart', chance: 0.2, gold: 0, sellValue: 180, rarity: 'uncommon' },
      { name: 'lava amulet',  chance: 0.06, gold: 0, sellValue: 500, rarity: 'rare'     },
    ],
  },
};

// ── Zones ─────────────────────────────────────────────────────
export const ZONES: Record<string, Zone> = {
  thais: {
    id: 'thais',
    name: 'Thais Outskirts',
    levelReq: 1,
    description: 'Rodent-infested outskirts near Thais. Good for beginners.',
    emoji: '🏘️',
    monsterIds: ['rat', 'cave_rat', 'bug'],
    color: '#a78bfa',
    bgGradient: 'radial-gradient(ellipse at top, rgba(139,92,246,0.12) 0%, transparent 60%)',
  },
  rotworms_darashia: {
    id: 'rotworms_darashia',
    name: 'Rotworms Liberty Bay/Darashia',
    levelReq: 1,
    description: 'Classic underground caves filled with Rotworms. Excellent for levels 1 to 8.',
    emoji: '🐛',
    monsterIds: ['rotworm_liberty', 'carrion_worm'],
    color: '#f59e0b',
    bgGradient: 'radial-gradient(ellipse at top, rgba(245,158,11,0.12) 0%, transparent 60%)',
    bgImage: '/zones/rotworms_darashia.png',
  },
  forest: {
    id: 'forest',
    name: 'Dark Forest',
    levelReq: 15,
    description: 'Treacherous woodland teeming with beasts and rotworms.',
    emoji: '🌲',
    monsterIds: ['rotworm', 'wolf', 'bear'],
    color: '#22c55e',
    bgGradient: 'radial-gradient(ellipse at top, rgba(34,197,94,0.10) 0%, transparent 60%)',
  },
  mines: {
    id: 'mines',
    name: 'Dwarf Mines',
    levelReq: 25,
    description: 'Ancient dwarven mines plagued by undead and stone golems.',
    emoji: '🪨',
    monsterIds: ['skeleton', 'dwarf', 'stone_golem'],
    color: '#f59e0b',
    bgGradient: 'radial-gradient(ellipse at top, rgba(245,158,11,0.10) 0%, transparent 60%)',
  },
  fiery: {
    id: 'fiery',
    name: 'Fiery Depths',
    levelReq: 35,
    description: 'Volcanic caverns where only the strongest dare to tread.',
    emoji: '🔥',
    monsterIds: ['fire_devil', 'demon_skeleton', 'hellhound'],
    color: '#ef4444',
    bgGradient: 'radial-gradient(ellipse at top, rgba(239,68,68,0.12) 0%, transparent 60%)',
  },
};

export const ZONE_ORDER = ['thais', 'rotworms_darashia', 'forest', 'mines', 'fiery'];

export const INITIAL_MONSTER: Monster = { ...MONSTERS.rat };
export const INITIAL_ZONE_ID = 'thais';
