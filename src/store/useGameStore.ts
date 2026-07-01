import { create } from 'zustand';
import { Player, Monster, VocationType, VOCATION_CONFIGS } from '../types/game';

interface GameState {
  gameState: 'SELECTION' | 'PLAYING';
  player: Player | null;
  monster: Monster | null;
  logs: string[];
  selectVocation: (vocation: VocationType) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameState>((set) => ({
  gameState: 'SELECTION',
  player: null,
  monster: null,
  logs: [],

  selectVocation: (voc) => {
    const config = VOCATION_CONFIGS[voc];
    
    // Knight passive: 1.5x capacity
    const capacity = voc === 'KNIGHT' ? config.baseCap * 1.5 : config.baseCap;

    const initialPlayer: Player = {
      name: 'Hero',
      vocation: voc,
      hp: config.baseHp,
      maxHp: config.baseHp,
      mana: config.baseMana,
      maxMana: config.baseMana,
      level: 1,
      exp: '0',
      skills: {
        melee: { level: 10, progress: 0 },
        distance: { level: 10, progress: 0 },
        magicLevel: { level: 10, progress: 0 },
        fist: { level: 10, progress: 0 },
        shielding: { level: 10, progress: 0 },
      },
      capacity: capacity,
      gold: '0',
    };

    set({
      gameState: 'PLAYING',
      player: initialPlayer,
      monster: null,
      logs: [
        `Welcome to Tibia Idle RPG! You have chosen to be a ${config.name}.`,
        `Your journey begins now. Good luck, ${initialPlayer.name}!`
      ],
    });
  },

  resetGame: () => {
    set({
      gameState: 'SELECTION',
      player: null,
      monster: null,
      logs: [],
    });
  },
}));
