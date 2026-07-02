// ============================================================
// EQUIPMENT TYPES — Idle Tibia
// ============================================================

export interface EquipmentBonus {
  minDmg?:    number;
  maxDmg?:    number;
  defense?:   number; // reduces incoming damage
  maxHp?:     number;
  maxMana?:   number;
  manaRegen?: number; // extra mana per tick
}

export type EquipmentSlot = 'weapon' | 'shield' | 'armor' | 'helmet' | 'boots' | 'amulet';

export interface ShopItem {
  id: string;
  name: string;
  slot: EquipmentSlot;
  price: number;
  bonus: EquipmentBonus;
  description: string;
  emoji: string;
  levelReq: number;
  tier: 1 | 2 | 3; // visual rarity
  taskReward?: boolean;
}
