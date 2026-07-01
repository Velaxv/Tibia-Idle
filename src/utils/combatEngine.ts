import { Player, Monster } from '../types/game';

export interface CombatTurnResult {
  playerDamage: number[];       // Danos causados pelo player (pode ser mais de um, ex: Monk double hit, Sorcerer spell)
  playerHeal: number;          // Cura realizada (ex: Druid passive)
  monsterDamage: number;       // Dano sofrido do monstro
  logEntries: { text: string; color: 'yellow' | 'red' | 'green' | 'white' }[];
}

/**
 * Calcula um turno de combate entre o jogador e o monstro atual.
 * 
 * @param player O jogador atual.
 * @param monster O monstro enfrentado.
 * @param turnCount O contador do turno atual para ativar passivas temporizadas.
 */
export function calculateCombatTurn(
  player: Player,
  monster: Monster,
  turnCount: number
): CombatTurnResult {
  const result: CombatTurnResult = {
    playerDamage: [],
    playerHeal: 0,
    monsterDamage: 0,
    logEntries: [],
  };

  const voc = player.vocation;
  const skills = player.skills;

  // ==========================================
  // 1. ATAQUE DO JOGADOR
  // ==========================================
  let baseDamageMax = 0;

  switch (voc) {
    case 'KNIGHT':
      // Knight usa melee
      baseDamageMax = skills.melee.level * 1.5;
      break;
    case 'PALADIN':
      // Paladin usa distance. Passiva Pontaria Precisa: +20% physical base dmg
      baseDamageMax = skills.distance.level * 1.5 * 1.2;
      break;
    case 'MONK':
      // Monk usa fist
      baseDamageMax = skills.fist.level * 1.5;
      break;
    case 'SORCERER':
    case 'DRUID':
      // Magos usam magicLevel para o dano de wand/rod básico
      baseDamageMax = skills.magicLevel.level * 1.2;
      break;
  }

  // Dano clássico arredondado para inteiros
  const getPhysicalDamage = (maxDmg: number): number => {
    return Math.floor(Math.random() * (maxDmg + 1));
  };

  // Cálculo do dano básico do player
  const normalDmg = getPhysicalDamage(baseDamageMax);
  result.playerDamage.push(normalDmg);

  if (normalDmg > 0) {
    result.logEntries.push({
      text: `You deal ${normalDmg} damage to a ${monster.name.toLowerCase()}.`,
      color: 'yellow',
    });
  } else {
    result.logEntries.push({
      text: `A ${monster.name.toLowerCase()} blocks your attack.`,
      color: 'white',
    });
  }

  // PASSIVA MONK: Golpe Duplo (20% de chance de ativar outro hit físico)
  if (voc === 'MONK') {
    const isDoubleHit = Math.random() < 0.20;
    if (isDoubleHit) {
      const extraDmg = getPhysicalDamage(baseDamageMax);
      result.playerDamage.push(extraDmg);
      if (extraDmg > 0) {
        result.logEntries.push({
          text: `Golpe Duplo! You deal ${extraDmg} damage to a ${monster.name.toLowerCase()}.`,
          color: 'yellow',
        });
      } else {
        result.logEntries.push({
          text: `Golpe Duplo! A ${monster.name.toLowerCase()} blocks your extra attack.`,
          color: 'white',
        });
      }
    }
  }

  // PASSIVA SORCERER: Fúria Elemental (Spell de área a cada 3 turnos, causa dano extra mágico)
  if (voc === 'SORCERER' && turnCount > 0 && turnCount % 3 === 0) {
    // Dano mágico baseado no Magic Level
    const spellDmgMax = skills.magicLevel.level * 2.0;
    const spellDmg = Math.max(1, Math.floor(Math.random() * spellDmgMax) + 5); // Garante dano mínimo de magia
    result.playerDamage.push(spellDmg);
    result.logEntries.push({
      text: `Elemental Fury! You cast an area spell and deal ${spellDmg} fire damage to a ${monster.name.toLowerCase()}.`,
      color: 'green',
    });
  }

  // PASSIVA DRUID: Cura Espiritual (Regeneração passiva de HP baseada em 10% do Magic Level)
  if (voc === 'DRUID') {
    const healAmount = Math.max(1, Math.floor(skills.magicLevel.level * 0.1));
    result.playerHeal = healAmount;
    result.logEntries.push({
      text: `Spiritual Heal! You heal yourself for ${healAmount} hitpoints.`,
      color: 'green',
    });
  }

  // ==========================================
  // 2. ATAQUE DO MONSTRO (RAT)
  // ==========================================
  // O Rat ataca com dano de 0 a 5 bruto
  const ratRawDmg = Math.floor(Math.random() * 6);
  // Defesa do Player baseado no Shielding
  const shieldingMitigation = Math.floor(Math.random() * (skills.shielding.level * 0.1 + 1));
  const finalMonsterDmg = Math.max(0, ratRawDmg - shieldingMitigation);

  result.monsterDamage = finalMonsterDmg;

  if (finalMonsterDmg > 0) {
    result.logEntries.push({
      text: `You lose ${finalMonsterDmg} hitpoints due to an attack by a ${monster.name.toLowerCase()}.`,
      color: 'red',
    });
  } else {
    result.logEntries.push({
      text: `A ${monster.name.toLowerCase()} attacks but you block the hit.`,
      color: 'white',
    });
  }

  return result;
}
