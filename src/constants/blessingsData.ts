export interface BlessingDef {
  id: number;
  name: string;
  emoji: string;
  description: string;
}

export const BLESSINGS_DATA: BlessingDef[] = [
  { id: 0, name: 'Spiritual Shielding', emoji: '🪨', description: 'The Dwarven blessing from Kazordoon. Reduces loss by 20%.' },
  { id: 1, name: 'Embrace of Tibia', emoji: '🌿', description: 'The Druid blessing from Cormaya. Reduces loss by 20%.' },
  { id: 2, name: 'Fire of the Suns', emoji: '☀️', description: 'The Elven blessing from Ab Dendriel. Reduces loss by 20%.' },
  { id: 3, name: 'Spark of the Phoenix', emoji: '🔥', description: 'The Phoenix blessing from Kazordoon Mountain. Reduces loss by 20%.' },
  { id: 4, name: 'Solfire Blessing', emoji: '🕊️', description: 'The Solfire blessing from Carlin. Reduces loss by 20%.' }
];

export function getBlessingCost(level: number): number {
  // Scaling blessing cost based on player level (Tibia classic formula):
  // Min 1000g, scales up to level 120+, capped at 20,000 gold per blessing.
  return Math.min(20000, 1000 + Math.max(0, level - 1) * 200);
}
