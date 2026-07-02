export interface HuntTask {
  id: string;
  name: string;
  monsterId: string; // The target monster ID, or a matching name check
  killsRequired: number;
  expReward: number;
  goldReward: number;
  pointsReward: number;
  description: string;
  emoji: string;
}

export const HUNT_TASKS: HuntTask[] = [
  {
    id: 'rotworms',
    name: 'Rotworm Exterminator',
    monsterId: 'rotworm', // Also matches 'carrion_worm' if we want it to be flexible, but let's match exact monsterId or monsterId prefix!
    killsRequired: 100,
    expReward: 500,
    goldReward: 200,
    pointsReward: 1,
    description: 'Darashia and the sewers are infested with Rotworms. Purge 100 of them.',
    emoji: '🪱'
  },
  {
    id: 'bears',
    name: 'Bear Hunter',
    monsterId: 'bear',
    killsRequired: 80,
    expReward: 1000,
    goldReward: 400,
    pointsReward: 2,
    description: 'The Dark Forest is home to dangerous wild Bears. Cuddle-time is over: hunt 80 Bears.',
    emoji: '🐻'
  },
  {
    id: 'dwarves',
    name: 'Dwarven Mine Patrol',
    monsterId: 'dwarf',
    killsRequired: 120,
    expReward: 2000,
    goldReward: 800,
    pointsReward: 3,
    description: 'Patrol the Dwarven Mines and clear out 120 rogue Dwarves.',
    emoji: '⛏️'
  },
  {
    id: 'stone_golems',
    name: 'Golem Cracker',
    monsterId: 'stone_golem',
    killsRequired: 50,
    expReward: 3000,
    goldReward: 1200,
    pointsReward: 4,
    description: 'Shatter 50 Stone Golems in the deepest mine shafts to gather rock shards.',
    emoji: '🗿'
  },
  {
    id: 'skeletons',
    name: 'Undead Purger',
    monsterId: 'skeleton',
    killsRequired: 100,
    expReward: 1500,
    goldReward: 600,
    pointsReward: 2,
    description: 'Put 100 restless Skeletons back to their graves.',
    emoji: '💀'
  }
];

export const HUNT_TASKS_BY_ID = Object.fromEntries(HUNT_TASKS.map(t => [t.id, t]));

export interface TaskShopItem {
  id: string;
  name: string;
  slot: 'weapon' | 'shield' | 'armor' | 'helmet' | 'boots' | 'amulet';
  cost: number;
  emoji: string;
  description: string;
  levelReq: number;
}

export const TASK_SHOP_ITEMS: TaskShopItem[] = [
  {
    id: 'grizzly_plushie',
    name: 'Grizzly Adams Plushie',
    slot: 'amulet',
    cost: 12,
    emoji: '🧸',
    description: 'A cozy plush toy. Grants +10% Experience reward when equipped.',
    levelReq: 10
  },
  {
    id: 'stone_skin_amulet',
    name: 'Stone Skin Amulet',
    slot: 'amulet',
    cost: 15,
    emoji: '🗿',
    description: 'Carved runes shield you. Grants +10 Defense and +80 Max HP.',
    levelReq: 15
  },
  {
    id: 'demon_shield',
    name: 'Demon Shield',
    slot: 'shield',
    cost: 25,
    emoji: '🛡️',
    description: 'Forged in hellfire. Grants a massive +18 Defense and +40 Max HP.',
    levelReq: 25
  }
];

export const TASK_SHOP_ITEMS_BY_ID = Object.fromEntries(TASK_SHOP_ITEMS.map(i => [i.id, i]));
