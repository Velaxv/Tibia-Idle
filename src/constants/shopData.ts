// ============================================================
// SHOP DATA — Idle Tibia
// ============================================================

import type { ShopItem } from '../types/equipment';

export const SHOP_ITEMS: ShopItem[] = [
  // ── Starting Weapons ─────────────────────────────────────────
  {
    id: 'wooden_sword', name: 'Wooden Sword', slot: 'weapon',
    price: 0, levelReq: 1, tier: 1, emoji: '🗡️',
    bonus: { minDmg: 2, maxDmg: 4 }, description: '+2/+4 damage. A beginner sword.',
  },
  {
    id: 'hand_axe', name: 'Hand Axe', slot: 'weapon',
    price: 0, levelReq: 1, tier: 1, emoji: '🪓',
    bonus: { minDmg: 3, maxDmg: 5, defense: -1 }, description: '+3/+5 damage, -1 defense.',
  },
  {
    id: 'club', name: 'Club', slot: 'weapon',
    price: 0, levelReq: 1, tier: 1, emoji: '🏏',
    bonus: { minDmg: 1, maxDmg: 5 }, description: '+1/+5 damage. Unpredictable.',
  },
  {
    id: 'bow', name: 'Bow', slot: 'weapon',
    price: 0, levelReq: 1, tier: 1, emoji: '🏹',
    bonus: { minDmg: 2, maxDmg: 4 }, description: 'A basic bow.',
  },
  {
    id: 'wand_of_vortex', name: 'Wand of Vortex', slot: 'weapon',
    price: 0, levelReq: 1, tier: 1, emoji: '🪄',
    bonus: { minDmg: 1, maxDmg: 2 }, description: 'Channel basic energy.',
  },
  {
    id: 'snakebite_rod', name: 'Snakebite Rod', slot: 'weapon',
    price: 0, levelReq: 1, tier: 1, emoji: '🌿',
    bonus: { minDmg: 1, maxDmg: 2 }, description: 'Channel basic earth magic.',
  },
  {
    id: 'brass_knuckles', name: 'Brass Knuckles', slot: 'weapon',
    price: 0, levelReq: 1, tier: 1, emoji: '🥊',
    bonus: { minDmg: 2, maxDmg: 3 }, description: 'Enhances fist strikes.',
  },

  // ── Weapons ─────────────────────────────────────────────────
  {
    id: 'spiked_gloves', name: 'Spiked Gloves', slot: 'weapon',
    price: 80, levelReq: 1, tier: 1, emoji: '🧤',
    bonus: { minDmg: 2, maxDmg: 4 },
    description: '+2/+4 damage. Reinforced knuckle guards.',
  },
  {
    id: 'fist_wraps', name: 'Fist Wraps of Speed', slot: 'weapon',
    price: 220, levelReq: 6, tier: 2, emoji: '🤛',
    bonus: { minDmg: 4, maxDmg: 7 },
    description: '+4/+7 damage. Blessed by a Monk Elder.',
  },
  {
    id: 'demon_fists', name: 'Demon Fists', slot: 'weapon',
    price: 600, levelReq: 15, tier: 3, emoji: '👹',
    bonus: { minDmg: 10, maxDmg: 18 },
    description: '+10/+18 damage. Forged in hellfire.',
  },

  // ── Shields ──────────────────────────────────────────────────
  {
    id: 'dwarven_shield', name: 'Dwarven Shield', slot: 'shield',
    price: 100, levelReq: 1, tier: 1, emoji: '🛡️',
    bonus: { defense: 4 },
    description: '-4 incoming damage. A heavy dwarven shield.',
  },
  {
    id: 'guardian_shield', name: 'Guardian Shield', slot: 'shield',
    price: 320, levelReq: 8, tier: 2, emoji: '🛡️',
    bonus: { defense: 9, maxHp: 20 },
    description: '-9 incoming damage. +20 Max HP.',
  },
  {
    id: 'dragon_shield', name: 'Dragon Shield', slot: 'shield',
    price: 750, levelReq: 15, tier: 3, emoji: '🛡️',
    bonus: { defense: 16, maxHp: 45, maxMana: 15 },
    description: '-16 dmg. +45 HP. +15 Mana. Forged from dragon scales.',
  },

  // ── Armor ────────────────────────────────────────────────────
  {
    id: 'leather_armor', name: 'Leather Armor', slot: 'armor',
    price: 50, levelReq: 1, tier: 1, emoji: '🧥',
    bonus: { defense: 2, maxHp: 15 },
    description: '-2 incoming damage. +15 Max HP.',
  },
  {
    id: 'studded_armor', name: 'Studded Armor', slot: 'armor',
    price: 160, levelReq: 5, tier: 2, emoji: '🦺',
    bonus: { defense: 5, maxHp: 35 },
    description: '-5 incoming damage. +35 Max HP.',
  },
  {
    id: 'plate_armor', name: 'Plate Armor', slot: 'armor',
    price: 500, levelReq: 14, tier: 3, emoji: '🛡️',
    bonus: { defense: 12, maxHp: 80 },
    description: '-12 incoming damage. +80 Max HP.',
  },

  // ── Helmets ──────────────────────────────────────────────────
  {
    id: 'leather_helmet', name: 'Leather Helmet', slot: 'helmet',
    price: 30, levelReq: 1, tier: 1, emoji: '⛑️',
    bonus: { defense: 1, maxHp: 10 },
    description: '-1 incoming damage. +10 Max HP.',
  },
  {
    id: 'iron_helmet', name: 'Iron Helmet', slot: 'helmet',
    price: 120, levelReq: 6, tier: 2, emoji: '🪖',
    bonus: { defense: 3, maxHp: 25 },
    description: '-3 incoming damage. +25 Max HP.',
  },
  {
    id: 'crown_helmet', name: 'Crown Helmet', slot: 'helmet',
    price: 450, levelReq: 18, tier: 3, emoji: '👑',
    bonus: { defense: 8, maxHp: 60, maxMana: 30 },
    description: '-8 dmg. +60 HP. +30 Mana.',
  },

  // ── Boots ────────────────────────────────────────────────────
  {
    id: 'leather_boots', name: 'Leather Boots', slot: 'boots',
    price: 25, levelReq: 1, tier: 1, emoji: '👢',
    bonus: { maxHp: 10 },
    description: '+10 Max HP. Light and durable.',
  },
  {
    id: 'steel_boots', name: 'Steel Boots', slot: 'boots',
    price: 180, levelReq: 8, tier: 2, emoji: '🦶',
    bonus: { defense: 3, maxHp: 20 },
    description: '-3 incoming damage. +20 Max HP.',
  },
  {
    id: 'boots_of_haste', name: 'Boots of Haste', slot: 'boots',
    price: 550, levelReq: 20, tier: 3, emoji: '⚡',
    bonus: { defense: 5, maxHp: 40, minDmg: 2 },
    description: 'Speed amplifies your strikes. +40 HP, +2 min dmg.',
  },

  // ── Amulets ──────────────────────────────────────────────────
  {
    id: 'mana_amulet', name: 'Mana Amulet', slot: 'amulet',
    price: 70, levelReq: 1, tier: 1, emoji: '📿',
    bonus: { maxMana: 25, manaRegen: 1 },
    description: '+25 Max Mana. +1 mana regen/tick.',
  },
  {
    id: 'energy_ring', name: 'Energy Ring', slot: 'amulet',
    price: 250, levelReq: 7, tier: 2, emoji: '💍',
    bonus: { maxMana: 55, manaRegen: 2, maxHp: 20 },
    description: '+55 Mana. +2 regen/tick. +20 HP.',
  },
  {
    id: 'blessed_pendant', name: 'Blessed Pendant', slot: 'amulet',
    price: 700, levelReq: 18, tier: 3, emoji: '🔮',
    bonus: { maxMana: 100, manaRegen: 4, maxHp: 50, defense: 3 },
    description: 'Holy enchantment. +100 Mana, +4 regen, +50 HP, -3 dmg.',
  },
  // ── Task Rewards (Grizzly Adams Shop) ──
  {
    id: 'demon_shield', name: 'Demon Shield', slot: 'shield',
    price: 9999, levelReq: 25, tier: 3, emoji: '🛡️',
    bonus: { defense: 18, maxHp: 40 },
    description: 'A legendary crimson shield. +18 def, +40 Max HP.',
    taskReward: true,
  },
  {
    id: 'stone_skin_amulet', name: 'Stone Skin Amulet', slot: 'amulet',
    price: 9999, levelReq: 15, tier: 3, emoji: '🗿',
    bonus: { defense: 10, maxHp: 80 },
    description: 'Ancient protective carvings. +10 def, +80 Max HP.',
    taskReward: true,
  },
  {
    id: 'grizzly_plushie', name: 'Grizzly Plushie', slot: 'amulet',
    price: 9999, levelReq: 10, tier: 3, emoji: '🧸',
    bonus: { maxHp: 30, maxMana: 30 },
    description: 'A soft plush toy of Grizzly Adams. Grants +10% EXP gain.',
    taskReward: true,
  }
];

export const SHOP_ITEMS_BY_ID: Record<string, ShopItem> =
  Object.fromEntries(SHOP_ITEMS.map(i => [i.id, i]));

export interface SupplyItem {
  id: string;
  name: string;
  price: number;
  emoji: string;
  description: string;
}

export const SUPPLY_ITEMS: SupplyItem[] = [
  { id: 'healthPotion', name: 'Health Potion', price: 20, emoji: '🧪', description: 'Restores 60 HP. Automatically consumed when HP drops below 35%.' },
  { id: 'manaPotion', name: 'Mana Potion', price: 20, emoji: '🧪', description: 'Restores 40 Mana. Automatically consumed when Mana drops below 20%.' },
  { id: 'meat', name: 'Meat', price: 10, emoji: '🍖', description: 'Restores +2 HP/Mana per tick for 20s. Automatically consumed when hungry.' },
  { id: 'ham', name: 'Ham', price: 22, emoji: '🥩', description: 'Restores +4 HP/Mana per tick for 30s. Automatically consumed when hungry.' },
  { id: 'blankRune', name: 'Blank Rune', price: 10, emoji: '⚪', description: 'Required by Sorcerers and Druids to conjure runes. Consumed during crafting.' },
  { id: 'hmmRune', name: 'HMM Rune', price: 35, emoji: '🟣', description: 'Deals 25-45 energy damage in combat. Requires level 12 to throw.' },
  { id: 'gfbRune', name: 'GFB Rune', price: 65, emoji: '🟠', description: 'Deals 40-75 fire damage in combat. Requires level 18 to throw.' },
  { id: 'sdRune', name: 'SD Rune', price: 150, emoji: '⚫', description: 'Deals 80-140 death damage in combat. Requires level 25 to throw.' }
];

export const SUPPLY_ITEMS_BY_ID: Record<string, SupplyItem> =
  Object.fromEntries(SUPPLY_ITEMS.map(i => [i.id, i]));

export const MATERIAL_ITEMS: Record<string, { sellValue: number; emoji: string }> = {
  'worm gut': { sellValue: 15, emoji: '🪱' },
  'carrion worm fang': { sellValue: 25, emoji: '🦷' },
  'lump of dirt': { sellValue: 3, emoji: '💩' },
  'bear paw': { sellValue: 15, emoji: '🐾' },
  'bear fur': { sellValue: 30, emoji: '🧥' },
  'wolf paw': { sellValue: 10, emoji: '🐾' },
  'wolf tooth': { sellValue: 25, emoji: '🦷' },
  'vial of blood': { sellValue: 60, emoji: '🧪' },
  'iron ore': { sellValue: 20, emoji: '🪨' },
  'piece of marble': { sellValue: 35, emoji: '💎' },
  'dwarven pickaxe': { sellValue: 150, emoji: '⛏️' },
  'axe ring': { sellValue: 50, emoji: '💍' }
};
