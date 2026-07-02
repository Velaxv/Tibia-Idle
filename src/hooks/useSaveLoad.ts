// ============================================================
// useSaveLoad — Persist game state v3
// Includes Bestiary and Offline Progress calculation
// ============================================================

import type { Player, LootHistoryEntry } from '../types/game';
import { SAVE_VERSION } from '../types/game';
import type { Achievement } from '../types/achievements';
import type { PrestigeState } from '../types/prestige';
import type { BestiaryEntry } from '../types/bestiary';
import { INITIAL_PLAYER, expToNextLevel } from '../constants/gameData';
import { buildInitialBestiary } from '../engine/bestiary';
import { calculateOfflineProgress } from '../engine/offline';
import { MONSTERS } from '../constants/gameData';

const SAVE_KEY = 'idle_tibia_save';

export interface SaveData {
  version: number;
  player: Player;
  totalKills: number;
  killsByMonster: Record<string, number>;
  doubleHits: number;
  lootHistory: LootHistoryEntry[];
  sessionTime: number;
  totalGoldEarned: number;
  currentZoneId: string;
  currentMonsterId: string;
  achievements: Achievement[];
  prestige: PrestigeState;
  bestiary: Record<string, BestiaryEntry>;
  savedAt: number;
}

export function getInitialSave(): Omit<SaveData, 'version' | 'savedAt'> {
  return {
    player: { ...INITIAL_PLAYER },
    totalKills: 0,
    killsByMonster: {},
    doubleHits: 0,
    lootHistory: [],
    sessionTime: 0,
    totalGoldEarned: 0,
    currentZoneId: 'rotworms_darashia',
    currentMonsterId: 'rotworm_liberty',
    achievements: [],
    prestige: { count: 0, points: 0, totalPointsEarned: 0, bonuses: {} },
    bestiary: buildInitialBestiary(),
  };
}

export function saveGame(data: Omit<SaveData, 'version' | 'savedAt'>): void {
  try {
    const save: SaveData = { ...data, version: SAVE_VERSION, savedAt: Date.now() };
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch (e) {
    console.warn('Save failed:', e);
  }
}

export function loadGame(): { save: SaveData | null, offlineReport: any } {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { save: null, offlineReport: null };
    
    let save = JSON.parse(raw) as SaveData;
    
    // Check version compatibility. If it's an old save (e.g., version 2 or missing bestiary),
    // we either discard or migrate. For this MVP, we will migrate gently by adding missing fields.
    if (!save.version || save.version < 3) {
      console.warn(`Upgrading save from version ${save.version || 1} to ${SAVE_VERSION}`);
      save.version = SAVE_VERSION;
      if (!save.bestiary) save.bestiary = buildInitialBestiary();
      // Ensure player has new fields
      if (save.player.soulPoints === undefined) {
        save.player.soulPoints = 0;
        save.player.maxSoulPoints = 100;
        save.player.activeMantraId = null;
        save.player.mantraTicksRemaining = 0;
      }
      if (save.player.spellCooldowns === undefined) {
        save.player.spellCooldowns = {};
      }
      if (save.player.supplies === undefined) {
        save.player.supplies = { healthPotion: 0, manaPotion: 0, meat: 0, ham: 0, blankRune: 0, hmmRune: 0, gfbRune: 0, sdRune: 0 };
        save.player.foodTicksRemaining = 0;
        save.player.foodRegenBonus = 0;
      } else {
        if (save.player.supplies.blankRune === undefined) save.player.supplies.blankRune = 0;
        if (save.player.supplies.hmmRune === undefined) save.player.supplies.hmmRune = 0;
        if (save.player.supplies.gfbRune === undefined) save.player.supplies.gfbRune = 0;
        if (save.player.supplies.sdRune === undefined) save.player.supplies.sdRune = 0;
      }
      if (save.player.activeRuneId === undefined) {
        save.player.activeRuneId = null;
      }
      if (save.player.runeCooldown === undefined) {
        save.player.runeCooldown = 0;
      }
      if (save.player.materials === undefined) {
        save.player.materials = {};
      }
      if (save.player.imbuements === undefined) {
        save.player.imbuements = { weapon: null, armor: null, helmet: null, shield: null };
      }
      if (save.player.activeTaskId === undefined) {
        save.player.activeTaskId = null;
      }
      if (save.player.taskKills === undefined) {
        save.player.taskKills = 0;
      }
      if (save.player.taskPoints === undefined) {
        save.player.taskPoints = 0;
      }
      if (save.player.completedTasks === undefined) {
        save.player.completedTasks = {};
      }
      if (save.player.blessings === undefined) {
        save.player.blessings = [false, false, false, false, false];
      }
      if (!save.player.vocation) {
        save.player.vocation = 'Monk';
      }
    }

    // Unconditional equipment shield migration
    if (save.player?.equipment && save.player.equipment.shield === undefined) {
      save.player.equipment.shield = null;
    }

    let offlineReport = null;

    // Calculate offline progress
    if (save.savedAt) {
      const result = calculateOfflineProgress(save.player, save.currentZoneId, MONSTERS, save.savedAt);
      if (result) {
        // Apply offline progress to save data instantly
        save.player.exp += result.expGained;
        save.player.gold += result.goldGained;
        
        while (save.player.exp >= save.player.expToNext) {
          save.player.exp -= save.player.expToNext;
          save.player.level++;
          result.levelsGained++;
          save.player.expToNext = expToNextLevel(save.player.level);
        }

        save.player.skills.fistProgress += result.skillsGained.fist;
        save.player.skills.swordProgress += result.skillsGained.sword;
        save.player.skills.distanceProgress += result.skillsGained.distance;
        save.player.skills.shieldingProgress += result.skillsGained.shielding;
        save.player.skills.magicLevelProgress += result.skillsGained.magicLevel;

        const handleSkillUp = (skill: string) => {
          const progKey = `${skill}Progress` as keyof typeof save.player.skills;
          const valKey = skill as keyof typeof save.player.skills;
          while ((save.player.skills[progKey] as number) >= 100) {
             (save.player.skills as any)[progKey] -= 100;
             (save.player.skills as any)[valKey]++;
          }
        };

        handleSkillUp('fist');
        handleSkillUp('sword');
        handleSkillUp('distance');
        handleSkillUp('shielding');
        handleSkillUp('magicLevel');

        save.totalGoldEarned += result.goldGained;
        offlineReport = result;
      }
    }

    return { save, offlineReport };
  } catch (e) {
    console.warn('Load failed:', e);
    return { save: null, offlineReport: null };
  }
}

export function resetGame(): void {
  localStorage.removeItem(SAVE_KEY);
  localStorage.clear();
}

export function hasSave(): boolean {
  return localStorage.getItem(SAVE_KEY) !== null;
}
