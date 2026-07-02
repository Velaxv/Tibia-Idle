// ============================================================
// ACHIEVEMENT TYPES — Idle Tibia
// ============================================================

import type { AchievementStats } from './game';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  emoji: string;
  rewardGold: number;
  rewardDesc: string;
  category: 'combat' | 'skill' | 'economy' | 'progression' | 'special';
  unlocked: boolean;
  unlockedAt?: number;
  progress: number;
  progressMax: number;
}

export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  emoji: string;
  rewardGold: number;
  rewardDesc: string;
  category: Achievement['category'];
  progressMax: number;
  predicate: (stats: AchievementStats) => boolean;
  getProgress: (stats: AchievementStats) => number;
}
