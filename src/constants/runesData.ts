// ============================================================
// RUNES DATA — Idle Tibia
// ============================================================

export interface RuneDef {
  id: string;
  name: string;
  emoji: string;
  levelReq: number;
  manaCost: number;
  soulCost: number;
  spell: string; // The words of conjugation (e.g. "Adori Vita Vis")
  cooldownTicks: number; // Cooldown for using the rune in combat
  dmgMin: number;
  dmgMax: number;
  description: string;
  price: number; // Cost to buy in the shop
}

export const RUNES_DATA: RuneDef[] = [
  {
    id: 'hmmRune',
    name: 'Heavy Magic Missile Rune (HMM)',
    emoji: '🧪',
    levelReq: 12,
    manaCost: 70,
    soulCost: 1,
    spell: 'Adori Vis',
    cooldownTicks: 2, // 4 seconds
    dmgMin: 25,
    dmgMax: 45,
    description: 'Deals medium energy damage. Can be used by anyone lvl 12+.',
    price: 35
  },
  {
    id: 'gfbRune',
    name: 'Great Fireball Rune (GFB)',
    emoji: '🧪',
    levelReq: 18,
    manaCost: 120,
    soulCost: 2,
    spell: 'Adori Mas Flam',
    cooldownTicks: 2, // 4 seconds
    dmgMin: 40,
    dmgMax: 75,
    description: 'Deals area fire damage. Can be used by anyone lvl 18+.',
    price: 65
  },
  {
    id: 'sdRune',
    name: 'Sudden Death Rune (SD)',
    emoji: '🧪',
    levelReq: 25,
    manaCost: 220,
    soulCost: 3,
    spell: 'Adori Vita Vis',
    cooldownTicks: 3, // 6 seconds
    dmgMin: 80,
    dmgMax: 140,
    description: 'Deals massive death damage. Can be used by anyone lvl 25+.',
    price: 150
  }
];

export const RUNES_BY_ID: Record<string, RuneDef> = Object.fromEntries(
  RUNES_DATA.map(r => [r.id, r])
);
