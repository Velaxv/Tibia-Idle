// ============================================================
// ACHIEVEMENTS ENGINE — Idle Tibia
// ============================================================

import type { Achievement } from '../types/achievements';
import type { AchievementStats } from '../types/game';
import { ACHIEVEMENT_DEFINITIONS } from '../constants/achievementsData';

// ── Build the initial achievements list ───────────────────────
export function buildInitialAchievements(): Achievement[] {
  return ACHIEVEMENT_DEFINITIONS.map(def => ({
    id: def.id,
    name: def.name,
    description: def.description,
    emoji: def.emoji,
    rewardGold: def.rewardGold,
    rewardDesc: def.rewardDesc,
    category: def.category,
    progressMax: def.progressMax,
    unlocked: false,
    progress: 0,
  }));
}

// ── Check which achievements newly unlocked this tick ────────
export interface AchievementCheckResult {
  updatedAchievements: Achievement[];
  newlyUnlocked: Achievement[];
  goldRewarded: number;
}

export function checkAchievements(
  current: Achievement[],
  stats: AchievementStats
): AchievementCheckResult {
  const newlyUnlocked: Achievement[] = [];
  let goldRewarded = 0;

  const updatedAchievements = current.map(ach => {
    // Already unlocked — just update progress display
    if (ach.unlocked) {
      const def = ACHIEVEMENT_DEFINITIONS.find(d => d.id === ach.id);
      return def ? { ...ach, progress: def.getProgress(stats) } : ach;
    }

    const def = ACHIEVEMENT_DEFINITIONS.find(d => d.id === ach.id);
    if (!def) return ach;

    const progress = def.getProgress(stats);
    const shouldUnlock = def.predicate(stats);

    if (shouldUnlock) {
      const unlocked: Achievement = {
        ...ach,
        unlocked: true,
        unlockedAt: Date.now(),
        progress: ach.progressMax,
      };
      newlyUnlocked.push(unlocked);
      goldRewarded += ach.rewardGold;
      return unlocked;
    }

    return { ...ach, progress };
  });

  return { updatedAchievements, newlyUnlocked, goldRewarded };
}
