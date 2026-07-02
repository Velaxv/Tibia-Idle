// ============================================================
// VOCATIONS DATA — Initial stats & Level-up Scaling (Etapa 3)
// ============================================================

import type { Player, Equipment } from '../types/game';
import type { VocationDef, Vocation } from '../types/vocations';
import { DEFAULT_SKILLS } from '../types/game';
import { expToNextLevel } from './gameData';

const BASE_EQUIP: Equipment = { weapon: null, shield: null, armor: null, helmet: null, boots: null, amulet: null };

export function getKnightSkillKey(weaponId: string | null): 'sword' | 'axe' | 'club' {
  if (!weaponId) return 'sword';
  if (weaponId.includes('sword')) return 'sword';
  if (weaponId.includes('axe')) return 'axe';
  if (weaponId.includes('club')) return 'club';
  return 'sword';
}

export function getPlayerPrimarySkillKey(player: { vocation: Vocation; equipment: { weapon: string | null } }): string {
  if (player.vocation === 'Knight') {
    return getKnightSkillKey(player.equipment.weapon);
  }
  const config = VOCATIONS_CONFIG[player.vocation];
  return config?.primarySkillKey || 'fist';
}

function makePlayer(overrides: Partial<Player>): Omit<Player, 'name' | 'vocation'> {
  return {
    level: 1, exp: 0, expToNext: expToNextLevel(1),
    gold: 0,
    skills: { ...DEFAULT_SKILLS },
    equipment: { ...BASE_EQUIP },
    soulPoints: 0, maxSoulPoints: 100,
    activeMantraId: null, mantraTicksRemaining: 0,
    spellCooldowns: {},
    supplies: { healthPotion: 0, manaPotion: 0, meat: 0, ham: 0, blankRune: 0, hmmRune: 0, gfbRune: 0, sdRune: 0 },
    foodTicksRemaining: 0,
    foodRegenBonus: 0,
    activeRuneId: null,
    runeCooldown: 0,
    materials: {},
    imbuements: { weapon: null, armor: null, helmet: null, shield: null },
    activeTaskId: null,
    taskKills: 0,
    taskPoints: 0,
    completedTasks: {},
    blessings: [false, false, false, false, false],
    hp: 150, maxHp: 150, mana: 0, maxMana: 0,
    baseMinDmg: 2, baseMaxDmg: 5,
    ...overrides,
  };
}

// ── Vocation Definitions ─────────────────────────────────────
export const VOCATIONS_CONFIG: Record<Vocation, VocationDef> = {
  Knight: {
    id: 'Knight',
    emoji: '/vocations/Knight.png',
    color: '#ef4444',
    gradient: 'linear-gradient(135deg, rgba(239,68,68,0.25), rgba(185,28,28,0.15))',
    tagline: 'Master of steel and iron will',
    description: 'Knights are the vanguard of Tibia. They bear heavy armor with ease, excel at melee combat and have the highest hitpoints of all vocations.',
    specialName: 'Counter Strike',
    specialDesc: '15% chance to retaliate instantly when struck',
    primarySkillLabel: 'Melee Fighting', // Generic for UI, real skill is sword/axe/club based on weapon
    primarySkillKey: 'sword', // Default, overridden on character creation based on weapon
    stats: { hp: 10, mana: 2, damage: 7, defense: 10 },
    levelUpStats: { hp: 15, mana: 5, cap: 25 },
    // Removed old heal def, we use the spell system now
    initialPlayer: makePlayer({ maxHp: 165, hp: 165, maxMana: 35, mana: 35, baseMinDmg: 5, baseMaxDmg: 10 }),
  },

  Paladin: {
    id: 'Paladin',
    emoji: '/vocations/Paladin.png',
    color: '#22c55e',
    gradient: 'linear-gradient(135deg, rgba(34,197,94,0.22), rgba(21,128,61,0.12))',
    tagline: 'Swift archer blessed by the gods',
    description: 'Paladins combine martial skill with divine power. They are masters of distance combat and can unleash devastating arrow volleys against their enemies.',
    specialName: 'Arrow Volley',
    specialDesc: '10% chance to fire a triple volley (3× hits)',
    primarySkillLabel: 'Distance Fighting',
    primarySkillKey: 'distance',
    stats: { hp: 6, mana: 6, damage: 7, defense: 6 },
    levelUpStats: { hp: 10, mana: 15, cap: 20 },
    initialPlayer: makePlayer({ maxHp: 160, hp: 160, maxMana: 45, mana: 45, baseMinDmg: 4, baseMaxDmg: 9, equipment: { ...BASE_EQUIP, weapon: 'bow' } }),
  },

  Monk: {
    id: 'Monk',
    emoji: '/vocations/Monk.png',
    color: '#a78bfa',
    gradient: 'linear-gradient(135deg, rgba(167,139,250,0.22), rgba(109,40,217,0.12))',
    tagline: 'Disciplined fist fighter and healer',
    description: 'Monks harness inner strength through martial arts and meditation. Their fists are lethal weapons and their spiritual training allows them to heal in battle.',
    specialName: 'Double Hit',
    specialDesc: '20% chance to strike twice in a single attack round',
    primarySkillLabel: 'Fist Fighting',
    primarySkillKey: 'fist',
    stats: { hp: 6, mana: 5, damage: 6, defense: 6 },
    levelUpStats: { hp: 10, mana: 10, cap: 15 },
    initialPlayer: makePlayer({ maxHp: 160, hp: 160, maxMana: 40, mana: 40, baseMinDmg: 3, baseMaxDmg: 8, equipment: { ...BASE_EQUIP, weapon: 'brass_knuckles' } }),
  },

  Sorcerer: {
    id: 'Sorcerer',
    emoji: '/vocations/Sorcerer.png',
    color: '#f97316',
    gradient: 'linear-gradient(135deg, rgba(249,115,22,0.22), rgba(194,65,12,0.12))',
    tagline: 'Wielder of destructive arcane power',
    description: 'Sorcerers command the raw forces of the elements. Their magic deals massive damage that scales powerfully with Magic Level, but their bodies are frail.',
    specialName: 'Spellburst',
    specialDesc: '25% chance to release a burst for 2.5× spell damage',
    primarySkillLabel: 'Magic Level',
    primarySkillKey: 'magicLevel',
    stats: { hp: 3, mana: 10, damage: 9, defense: 2 },
    levelUpStats: { hp: 5, mana: 30, cap: 10 },
    initialPlayer: makePlayer({ maxHp: 155, hp: 155, maxMana: 60, mana: 60, baseMinDmg: 2, baseMaxDmg: 5, equipment: { ...BASE_EQUIP, weapon: 'wand_of_vortex' } }),
  },

  Druid: {
    id: 'Druid',
    emoji: '/vocations/Druid.png',
    color: '#10b981',
    gradient: 'linear-gradient(135deg, rgba(16,185,129,0.22), rgba(6,95,70,0.12))',
    tagline: 'Nature\'s guardian and powerful healer',
    description: 'Druids draw power from the natural world. They command nature\'s wrath against foes and possess the strongest healing magic, sustaining themselves through any fight.',
    specialName: "Nature's Wrath",
    specialDesc: "20% chance to poison enemy (3 ticks of bonus damage)",
    primarySkillLabel: 'Magic Level',
    primarySkillKey: 'magicLevel',
    stats: { hp: 4, mana: 9, damage: 7, defense: 3 },
    levelUpStats: { hp: 5, mana: 30, cap: 10 },
    initialPlayer: makePlayer({ maxHp: 155, hp: 155, maxMana: 60, mana: 60, baseMinDmg: 2, baseMaxDmg: 5, equipment: { ...BASE_EQUIP, weapon: 'snakebite_rod' } }),
  },

  Rookie: {
    id: 'Rookie',
    emoji: '🐣',
    color: '#94a3b8',
    gradient: 'linear-gradient(135deg, rgba(148,163,184,0.22), rgba(71,85,105,0.12))',
    tagline: 'A fresh adventurer from Rookgaard',
    description: 'Rookies start their journey in Rookgaard. They have balanced baseline stats and must reach Level 8 to specialize into a main vocation.',
    specialName: 'Rookie Luck',
    specialDesc: '10% chance to dodge any incoming attack',
    primarySkillLabel: 'Fist Fighting',
    primarySkillKey: 'fist',
    stats: { hp: 5, mana: 2, damage: 5, defense: 5 },
    levelUpStats: { hp: 15, mana: 5, cap: 15 },
    initialPlayer: makePlayer({ maxHp: 150, hp: 150, maxMana: 0, baseMinDmg: 2, baseMaxDmg: 5 }),
  },
};

export type VocationKey = keyof typeof VOCATIONS_CONFIG;
export const VOCATION_ORDER: VocationKey[] = ['Knight', 'Paladin', 'Monk', 'Sorcerer', 'Druid'];
