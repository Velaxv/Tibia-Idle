// ============================================================
// ACHIEVEMENTS DATA — Idle Tibia
// ============================================================

import type { AchievementDefinition } from '../types/achievements';

export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  // ── Combat ───────────────────────────────────────────────────
  {
    id: 'first_blood', name: 'First Blood', category: 'combat',
    emoji: '🩸', rewardGold: 10, progressMax: 1,
    description: 'Land your first kill.',
    rewardDesc: '+10 gold',
    predicate: s => s.totalKills >= 1,
    getProgress: s => Math.min(1, s.totalKills),
  },
  {
    id: 'kills_10', name: 'Warrior', category: 'combat',
    emoji: '⚔️', rewardGold: 25, progressMax: 10,
    description: 'Defeat 10 monsters.',
    rewardDesc: '+25 gold',
    predicate: s => s.totalKills >= 10,
    getProgress: s => Math.min(10, s.totalKills),
  },
  {
    id: 'kills_50', name: 'Slayer', category: 'combat',
    emoji: '🗡️', rewardGold: 75, progressMax: 50,
    description: 'Defeat 50 monsters.',
    rewardDesc: '+75 gold',
    predicate: s => s.totalKills >= 50,
    getProgress: s => Math.min(50, s.totalKills),
  },
  {
    id: 'kills_100', name: 'Rat Exterminator', category: 'combat',
    emoji: '☠️', rewardGold: 150, progressMax: 100,
    description: 'Defeat 100 monsters.',
    rewardDesc: '+150 gold',
    predicate: s => s.totalKills >= 100,
    getProgress: s => Math.min(100, s.totalKills),
  },
  {
    id: 'kills_500', name: 'Centurion', category: 'combat',
    emoji: '🛡️', rewardGold: 500, progressMax: 500,
    description: 'Defeat 500 monsters.',
    rewardDesc: '+500 gold',
    predicate: s => s.totalKills >= 500,
    getProgress: s => Math.min(500, s.totalKills),
  },
  {
    id: 'kills_1000', name: 'Champion of Tibia', category: 'combat',
    emoji: '🏆', rewardGold: 1500, progressMax: 1000,
    description: 'Defeat 1000 monsters.',
    rewardDesc: '+1500 gold',
    predicate: s => s.totalKills >= 1000,
    getProgress: s => Math.min(1000, s.totalKills),
  },

  // ── Double Hit ───────────────────────────────────────────────
  {
    id: 'double_hit_1', name: 'Quick Hands', category: 'combat',
    emoji: '⚡', rewardGold: 20, progressMax: 1,
    description: 'Trigger your first Double Hit.',
    rewardDesc: '+20 gold',
    predicate: s => s.doubleHits >= 1,
    getProgress: s => Math.min(1, s.doubleHits),
  },
  {
    id: 'double_hit_50', name: 'Flurry Strike', category: 'combat',
    emoji: '💥', rewardGold: 100, progressMax: 50,
    description: 'Trigger 50 Double Hits.',
    rewardDesc: '+100 gold',
    predicate: s => s.doubleHits >= 50,
    getProgress: s => Math.min(50, s.doubleHits),
  },

  // ── Skills ───────────────────────────────────────────────────
  {
    id: 'fist_15', name: 'Iron Knuckles', category: 'skill',
    emoji: '👊', rewardGold: 50, progressMax: 15,
    description: 'Reach Fist Fighting level 15.',
    rewardDesc: '+50 gold',
    predicate: s => s.fistSkill >= 15,
    getProgress: s => Math.min(15, s.fistSkill),
  },
  {
    id: 'fist_20', name: 'Iron Fists', category: 'skill',
    emoji: '🥊', rewardGold: 150, progressMax: 20,
    description: 'Reach Fist Fighting level 20.',
    rewardDesc: '+150 gold',
    predicate: s => s.fistSkill >= 20,
    getProgress: s => Math.min(20, s.fistSkill),
  },
  {
    id: 'fist_30', name: 'Grandmaster Monk', category: 'skill',
    emoji: '🧘', rewardGold: 400, progressMax: 30,
    description: 'Reach Fist Fighting level 30.',
    rewardDesc: '+400 gold',
    predicate: s => s.fistSkill >= 30,
    getProgress: s => Math.min(30, s.fistSkill),
  },
  {
    id: 'shielding_15', name: 'Iron Guard', category: 'skill',
    emoji: '🛡️', rewardGold: 60, progressMax: 15,
    description: 'Reach Shielding level 15.',
    rewardDesc: '+60 gold',
    predicate: s => s.shieldingSkill >= 15,
    getProgress: s => Math.min(15, s.shieldingSkill),
  },

  // ── Progression ──────────────────────────────────────────────
  {
    id: 'level_5', name: 'Apprentice', category: 'progression',
    emoji: '⭐', rewardGold: 30, progressMax: 5,
    description: 'Reach level 5.',
    rewardDesc: '+30 gold',
    predicate: s => s.playerLevel >= 5,
    getProgress: s => Math.min(5, s.playerLevel),
  },
  {
    id: 'level_10', name: 'Veteran', category: 'progression',
    emoji: '🌟', rewardGold: 100, progressMax: 10,
    description: 'Reach level 10.',
    rewardDesc: '+100 gold',
    predicate: s => s.playerLevel >= 10,
    getProgress: s => Math.min(10, s.playerLevel),
  },
  {
    id: 'level_20', name: 'Elder', category: 'progression',
    emoji: '💫', rewardGold: 300, progressMax: 20,
    description: 'Reach level 20.',
    rewardDesc: '+300 gold',
    predicate: s => s.playerLevel >= 20,
    getProgress: s => Math.min(20, s.playerLevel),
  },
  {
    id: 'level_30', name: 'Ascendant', category: 'progression',
    emoji: '🔱', rewardGold: 800, progressMax: 30,
    description: 'Reach level 30 and unlock Prestige.',
    rewardDesc: '+800 gold',
    predicate: s => s.playerLevel >= 30,
    getProgress: s => Math.min(30, s.playerLevel),
  },
  {
    id: 'zone_forest', name: 'Forest Wanderer', category: 'progression',
    emoji: '🌲', rewardGold: 80, progressMax: 5,
    description: 'Reach level 5 and enter the Dark Forest.',
    rewardDesc: '+80 gold',
    predicate: s => s.playerLevel >= 5,
    getProgress: s => Math.min(5, s.playerLevel),
  },
  {
    id: 'zone_mines', name: 'Deep Delver', category: 'progression',
    emoji: '🪨', rewardGold: 200, progressMax: 12,
    description: 'Reach level 12 and explore the Dwarf Mines.',
    rewardDesc: '+200 gold',
    predicate: s => s.playerLevel >= 12,
    getProgress: s => Math.min(12, s.playerLevel),
  },
  {
    id: 'zone_fiery', name: 'Hell Raider', category: 'progression',
    emoji: '🔥', rewardGold: 600, progressMax: 20,
    description: 'Reach level 20 and descend into the Fiery Depths.',
    rewardDesc: '+600 gold',
    predicate: s => s.playerLevel >= 20,
    getProgress: s => Math.min(20, s.playerLevel),
  },

  // ── Economy ──────────────────────────────────────────────────
  {
    id: 'gold_100', name: 'Coin Collector', category: 'economy',
    emoji: '🪙', rewardGold: 0, progressMax: 100,
    description: 'Accumulate 100 total gold earned.',
    rewardDesc: 'Badge only',
    predicate: s => s.totalGoldEarned >= 100,
    getProgress: s => Math.min(100, s.totalGoldEarned),
  },
  {
    id: 'gold_1000', name: 'Millionaire', category: 'economy',
    emoji: '💰', rewardGold: 0, progressMax: 1000,
    description: 'Earn 1000 total gold.',
    rewardDesc: 'Badge only',
    predicate: s => s.totalGoldEarned >= 1000,
    getProgress: s => Math.min(1000, s.totalGoldEarned),
  },
  {
    id: 'fully_equipped', name: 'Full Gear', category: 'economy',
    emoji: '⚙️', rewardGold: 200, progressMax: 5,
    description: 'Equip items in all 5 slots simultaneously.',
    rewardDesc: '+200 gold',
    predicate: s => s.equippedItems >= 5,
    getProgress: s => Math.min(5, s.equippedItems),
  },

  // ── Special ──────────────────────────────────────────────────
  {
    id: 'first_prestige', name: 'Reborn', category: 'special',
    emoji: '♾️', rewardGold: 0, progressMax: 1,
    description: 'Perform your first Prestige.',
    rewardDesc: '+1 Prestige Point',
    predicate: s => s.prestigeCount >= 1,
    getProgress: s => Math.min(1, s.prestigeCount),
  },
  {
    id: 'prestige_3', name: 'Eternal Monk', category: 'special',
    emoji: '🌀', rewardGold: 0, progressMax: 3,
    description: 'Prestige 3 times.',
    rewardDesc: 'Exclusive title',
    predicate: s => s.prestigeCount >= 3,
    getProgress: s => Math.min(3, s.prestigeCount),
  },
];
