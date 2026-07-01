import BigNumber from 'bignumber.js';

export type VocationType = 'KNIGHT' | 'PALADIN' | 'SORCERER' | 'DRUID' | 'MONK';

export interface Skill {
  level: number;
  progress: number; // 0 to 100 %
}

export interface PlayerSkills {
  melee: Skill;
  distance: Skill;
  magicLevel: Skill;
  fist: Skill;
  shielding: Skill;
}

export interface Player {
  name: string;
  vocation: VocationType;
  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  level: number;
  exp: string; // BigNumber serialized as string
  skills: PlayerSkills;
  capacity: number;
  gold: string; // BigNumber serialized as string
}

export interface Monster {
  name: string;
  hp: number;
  maxHp: number;
  expReward: string; // BigNumber serialized as string
  goldReward: string; // BigNumber serialized as string
}

export interface VocationConfig {
  name: string;
  type: VocationType;
  baseHp: number;
  baseMana: number;
  baseCap: number;
  primarySkill: keyof PlayerSkills;
  passiveName: string;
  passiveDescription: string;
}

export const VOCATION_CONFIGS: Record<VocationType, VocationConfig> = {
  KNIGHT: {
    name: 'Knight',
    type: 'KNIGHT',
    baseHp: 150,
    baseMana: 20,
    baseCap: 400, // capacity base before passive
    primarySkill: 'melee',
    passiveName: 'Multiplicador de Capacidade',
    passiveDescription: 'Capacidade de carga (Cap) aumentada em 1.5x (calculado como 600 oz).',
  },
  PALADIN: {
    name: 'Paladin',
    type: 'PALADIN',
    baseHp: 100,
    baseMana: 50,
    baseCap: 300,
    primarySkill: 'distance',
    passiveName: 'Pontaria Precisa',
    passiveDescription: 'Dano físico base aumentado em +20%.',
  },
  SORCERER: {
    name: 'Sorcerer',
    type: 'SORCERER',
    baseHp: 50,
    baseMana: 150,
    baseCap: 200,
    primarySkill: 'magicLevel',
    passiveName: 'Fúria Elemental',
    passiveDescription: 'Dano de área ofensivo automático a cada 3 turnos (ataque extra mágico).',
  },
  DRUID: {
    name: 'Druid',
    type: 'DRUID',
    baseHp: 50,
    baseMana: 150,
    baseCap: 200,
    primarySkill: 'magicLevel',
    passiveName: 'Cura Espiritual',
    passiveDescription: 'Regeneração passiva de HP (cura baseada em 10% do Magic Level por turno).',
  },
  MONK: {
    name: 'Monk',
    type: 'MONK',
    baseHp: 80,
    baseMana: 30,
    baseCap: 250,
    primarySkill: 'fist',
    passiveName: 'Golpe Duplo',
    passiveDescription: '20% de chance de ativar um Double Hit (dois ataques físicos no mesmo turno).',
  },
};
