// ============================================================
// BESTIARY ENGINE — Kill tracking, milestone rewards, charm bonuses
// ============================================================

import type { BestiaryEntry } from '../types/bestiary';
import { MILESTONES, MILESTONE_POINTS } from '../types/bestiary';
import { MONSTERS } from '../constants/gameData';

// ── Initialize bestiary for all monsters ─────────────────────
export function buildInitialBestiary(): Record<string, BestiaryEntry> {
  const result: Record<string, BestiaryEntry> = {};
  for (const id of Object.keys(MONSTERS)) {
    result[id] = {
      monsterId: id,
      kills: 0,
      milestone1Done: false,
      milestone2Done: false,
      milestone3Done: false,
      assignedCharmId: null,
    };
  }
  return result;
}

// ── Process a kill and check milestones ───────────────────────
export function processBestiaryKill(
  bestiary: Record<string, BestiaryEntry>,
  monsterId: string
): { updated: Record<string, BestiaryEntry>; newMilestones: number[]; charmPointsGained: number } {
  const entry = bestiary[monsterId] ?? {
    monsterId, kills: 0,
    milestone1Done: false, milestone2Done: false, milestone3Done: false,
    assignedCharmId: null,
  };

  const newKills = entry.kills + 1;
  const updated = { ...bestiary, [monsterId]: { ...entry, kills: newKills } };
  const newMilestones: number[] = [];
  let charmPointsGained = 0;

  if (!entry.milestone1Done && newKills >= MILESTONES[0]) {
    updated[monsterId].milestone1Done = true;
    newMilestones.push(1);
    charmPointsGained += MILESTONE_POINTS[0];
  }
  if (!entry.milestone2Done && newKills >= MILESTONES[1]) {
    updated[monsterId].milestone2Done = true;
    newMilestones.push(2);
    charmPointsGained += MILESTONE_POINTS[1];
  }
  if (!entry.milestone3Done && newKills >= MILESTONES[2]) {
    updated[monsterId].milestone3Done = true;
    newMilestones.push(3);
    charmPointsGained += MILESTONE_POINTS[2];
  }

  return { updated, newMilestones, charmPointsGained };
}

// ── Assign charm to monster ───────────────────────────────────
export function assignCharm(
  bestiary: Record<string, BestiaryEntry>,
  monsterId: string,
  charmId: string | null
): Record<string, BestiaryEntry> {
  const entry = bestiary[monsterId];
  if (!entry) return bestiary;
  return { ...bestiary, [monsterId]: { ...entry, assignedCharmId: charmId } };
}

// ── Get total charm points earned ─────────────────────────────
export function getTotalCharmPoints(bestiary: Record<string, BestiaryEntry>): number {
  let total = 0;
  for (const entry of Object.values(bestiary)) {
    if (entry.milestone1Done) total += MILESTONE_POINTS[0];
    if (entry.milestone2Done) total += MILESTONE_POINTS[1];
    if (entry.milestone3Done) total += MILESTONE_POINTS[2];
  }
  return total;
}

// ── Get charm assigned to a monster ──────────────────────────
export function getAssignedCharm(
  bestiary: Record<string, BestiaryEntry>,
  monsterId: string
): string | null {
  return bestiary[monsterId]?.assignedCharmId ?? null;
}

// ── Calculate milestone progress % ───────────────────────────
export function milestoneProgress(kills: number, milestoneIdx: 0 | 1 | 2): number {
  const prev = milestoneIdx === 0 ? 0 : MILESTONES[milestoneIdx - 1];
  const curr = MILESTONES[milestoneIdx];
  return Math.min(1, (kills - prev) / (curr - prev));
}
