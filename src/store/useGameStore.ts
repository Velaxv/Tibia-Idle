import { create } from 'zustand';
import { Player, Monster, VocationType, VOCATION_CONFIGS } from '../types/game';
import { calculateCombatTurn } from '../utils/combatEngine';
import BigNumber from 'bignumber.js';

export interface LogMessage {
  text: string;
  color: 'yellow' | 'red' | 'green' | 'white';
}

interface GameState {
  gameState: 'SELECTION' | 'PLAYING';
  player: Player | null;
  monster: Monster | null;
  logs: LogMessage[];
  turnCount: number;
  isDefeated: boolean;
  selectVocation: (vocation: VocationType) => void;
  resetGame: () => void;
  runCombatTurn: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  gameState: 'SELECTION',
  player: null,
  monster: null,
  logs: [],
  turnCount: 0,
  isDefeated: false,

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
      monster: {
        name: 'Rat',
        hp: 20,
        maxHp: 20,
        expReward: '10',
        goldReward: '2',
      },
      logs: [
        { text: `Welcome to Tibia Idle RPG! You have chosen to be a ${config.name}.`, color: 'white' },
        { text: `Your journey begins now. Good luck, ${initialPlayer.name}!`, color: 'white' }
      ],
      turnCount: 0,
      isDefeated: false,
    });
  },

  resetGame: () => {
    set({
      gameState: 'SELECTION',
      player: null,
      monster: null,
      logs: [],
      turnCount: 0,
      isDefeated: false,
    });
  },

  runCombatTurn: () => {
    const { player, monster, turnCount, isDefeated, logs } = get();
    if (isDefeated || !player) return;

    // 1. Inicializa o monstro Rat se nulo
    const currentMonster = monster || {
      name: 'Rat',
      hp: 20,
      maxHp: 20,
      expReward: '10',
      goldReward: '2',
    };

    const nextTurnCount = turnCount + 1;

    // 2. Executa o combate
    const combatResult = calculateCombatTurn(player, currentMonster, nextTurnCount);

    // 3. Processa danos e curas
    const totalPlayerDmg = combatResult.playerDamage.reduce((sum, dmg) => sum + dmg, 0);
    let nextMonsterHp = Math.max(0, currentMonster.hp - totalPlayerDmg);

    // HP do Player pós-cura
    let nextPlayerHp = Math.min(player.maxHp, player.hp + combatResult.playerHeal);
    // HP do Player pós-dano do monstro
    nextPlayerHp = Math.max(0, nextPlayerHp - combatResult.monsterDamage);

    // Regeneração de Mana
    const manaRegen = player.vocation === 'KNIGHT' ? 1 : (player.vocation === 'SORCERER' || player.vocation === 'DRUID' ? 4 : 2);
    let nextPlayerMana = Math.min(player.maxMana, player.mana + manaRegen);

    // 4. Copia as mensagens de combate
    const turnLogs: LogMessage[] = [...combatResult.logEntries];

    // 5. Atualiza progressão de skills
    const updatedSkills = { ...player.skills };
    const config = VOCATION_CONFIGS[player.vocation];
    const pSkill = config.primarySkill;

    // Incrementa skill primária
    updatedSkills[pSkill] = { ...updatedSkills[pSkill] };
    updatedSkills[pSkill].progress += 8; // 8% por turno
    if (updatedSkills[pSkill].progress >= 100) {
      updatedSkills[pSkill].level += 1;
      updatedSkills[pSkill].progress -= 100;
      
      const skillNameDisplay = pSkill === 'magicLevel' ? 'Magic Level' : pSkill;
      turnLogs.push({
        text: `You advanced in ${skillNameDisplay} to level ${updatedSkills[pSkill].level}.`,
        color: 'white',
      });
    }

    // Incrementa shielding (defesa)
    updatedSkills.shielding = { ...updatedSkills.shielding };
    updatedSkills.shielding.progress += 5; // 5% por turno
    if (updatedSkills.shielding.progress >= 100) {
      updatedSkills.shielding.level += 1;
      updatedSkills.shielding.progress -= 100;
      turnLogs.push({
        text: `You advanced in shielding to level ${updatedSkills.shielding.level}.`,
        color: 'white',
      });
    }

    // 6. Verifica derrota do Player
    let playerDefeated = false;
    if (nextPlayerHp <= 0) {
      playerDefeated = true;
      turnLogs.push({
        text: 'You have been defeated by a rat.',
        color: 'red',
      });
      turnLogs.push({
        text: 'Choose a new vocation to start over.',
        color: 'white',
      });
    }

    // 7. Verifica morte do Rat
    let nextPlayerExp = player.exp;
    let nextPlayerGold = player.gold;
    let nextPlayerLevel = player.level;
    let nextPlayerMaxHp = player.maxHp;
    let nextPlayerMaxMana = player.maxMana;
    let nextPlayerCapacity = player.capacity;

    if (!playerDefeated && nextMonsterHp <= 0) {
      // Rat morreu
      const expReward = new BigNumber(currentMonster.expReward);
      const goldReward = new BigNumber(currentMonster.goldReward);
      
      const newExpBN = new BigNumber(player.exp).plus(expReward);
      const newGoldBN = new BigNumber(player.gold).plus(goldReward);
      
      nextPlayerExp = newExpBN.toString();
      nextPlayerGold = newGoldBN.toString();

      turnLogs.push({
        text: `A rat dies. You gained ${currentMonster.expReward} experience points and ${currentMonster.goldReward} gold.`,
        color: 'white',
      });

      // Reseta o monstro para simular respawn imediato
      nextMonsterHp = currentMonster.maxHp;

      // Lógica de Level Up
      let currentLvl = player.level;
      let tempMaxHp = player.maxHp;
      let tempMaxMana = player.maxMana;
      let tempCap = player.capacity;
      let leveledUp = false;

      let nextLevelXpRequired = new BigNumber(50).multipliedBy(currentLvl).multipliedBy(currentLvl + 1);

      while (newExpBN.gte(nextLevelXpRequired)) {
        currentLvl += 1;
        leveledUp = true;

        // Atributos base por nível
        switch (player.vocation) {
          case 'KNIGHT':
            tempMaxHp += 15;
            tempMaxMana += 5;
            tempCap += 25;
            break;
          case 'PALADIN':
            tempMaxHp += 10;
            tempMaxMana += 10;
            tempCap += 20;
            break;
          case 'SORCERER':
          case 'DRUID':
            tempMaxHp += 5;
            tempMaxMana += 30;
            tempCap += 10;
            break;
          case 'MONK':
            tempMaxHp += 10;
            tempMaxMana += 10;
            tempCap += 15;
            break;
        }

        nextLevelXpRequired = new BigNumber(50).multipliedBy(currentLvl).multipliedBy(currentLvl + 1);
      }

      if (leveledUp) {
        nextPlayerLevel = currentLvl;
        nextPlayerMaxHp = tempMaxHp;
        nextPlayerMaxMana = tempMaxMana;
        nextPlayerCapacity = tempCap;
        
        // Cura completa ao subir de nível
        nextPlayerHp = tempMaxHp;
        nextPlayerMana = tempMaxMana;

        turnLogs.push({
          text: `You advanced from Level ${player.level} to Level ${currentLvl}!`,
          color: 'green',
        });
      }
    }

    // Monta o novo jogador atualizado
    const updatedPlayer: Player = {
      ...player,
      hp: nextPlayerHp,
      maxHp: nextPlayerMaxHp,
      mana: nextPlayerMana,
      maxMana: nextPlayerMaxMana,
      level: nextPlayerLevel,
      exp: nextPlayerExp,
      skills: updatedSkills,
      capacity: nextPlayerCapacity,
      gold: nextPlayerGold,
    };

    // Monta o novo monstro atualizado
    const updatedMonster: Monster = {
      ...currentMonster,
      hp: nextMonsterHp,
    };

    // Junta os novos logs na lista e limita a 50 itens
    const allLogs = [...logs, ...turnLogs];
    const cappedLogs = allLogs.slice(-50);

    set({
      player: updatedPlayer,
      monster: updatedMonster,
      logs: cappedLogs,
      turnCount: nextTurnCount,
      isDefeated: playerDefeated,
    });
  }
}));
