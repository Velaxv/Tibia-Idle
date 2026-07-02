// ============================================================
// OFFLINE PROGRESS ENGINE
// ============================================================

import type { Player, Monster } from '../types/game';


export interface OfflineResult {
  secondsOffline: number;
  expGained: number;
  goldGained: number;
  skillsGained: {
    fist: number;
    sword: number;
    distance: number;
    shielding: number;
    magicLevel: number;
  };
  levelsGained: number;
  killsSimulated: number;
}

export function calculateOfflineProgress(
  player: Player,
  currentZoneId: string,
  monstersDict: Record<string, Monster>,
  lastSaveTime: number
): OfflineResult | null {
  const now = Date.now();
  const msOffline = now - lastSaveTime;
  const secondsOffline = Math.floor(msOffline / 1000);

  // Se ficou menos de 1 minuto offline, ignora.
  if (secondsOffline < 60) {
    return null;
  }

  // Cap de 12 horas (43200 segundos) para offline progress
  const effectiveSeconds = Math.min(secondsOffline, 43200);

  // Calcula "ticks" (1 tick = 2 segundos no jogo)
  const ticks = Math.floor(effectiveSeconds / 2);

  // Pega um monstro médio da zona atual pra simular
  // (Num jogo real seria baseado na chance de spawn, aqui simplificamos pro primeiro ou médio)
  const monsterIds = Object.keys(monstersDict).filter(id => monstersDict[id].zoneId === currentZoneId);
  const targetMonsterId = monsterIds.length > 0 ? monsterIds[0] : null;
  
  if (!targetMonsterId) return null;

  const monster = monstersDict[targetMonsterId];
  
  // Simulação muito simplificada:
  // Assumimos que o jogador mata 1 monstro a cada 5 ticks (10 segundos) em média
  const simulatedKills = Math.floor(ticks / 5);

  let expGained = simulatedKills * monster.expReward * 0.5; // 50% de eficiência offline
  const goldItem = monster.lootTable.find(l => l.name === 'gold coin');
  const goldBase = goldItem ? goldItem.gold : 0;
  let goldGained = simulatedKills * goldBase * 0.5; // Assumindo drop base

  // Simulação de ganho de skills (bem lento offline)
  const skillsGained = { fist: 0, sword: 0, distance: 0, shielding: 0, magicLevel: 0 };
  
  const skillKey = player.vocation === 'Knight' ? 'sword' : 
                   player.vocation === 'Paladin' ? 'distance' : 
                   player.vocation === 'Monk' ? 'fist' : 'magicLevel';

  // 1 progresso por kill, capado pelo maxTicks
  const skillProgressTotal = simulatedKills * 0.2; // 20% efficiency for skills

  return {
    secondsOffline: effectiveSeconds,
    expGained: Math.floor(expGained),
    goldGained: Math.floor(goldGained),
    skillsGained: {
      ...skillsGained,
      [skillKey]: skillProgressTotal,
      shielding: skillProgressTotal * 0.5 // Shielding sobe mais devagar
    },
    levelsGained: 0, // Será calculado ao aplicar no estado principal
    killsSimulated: simulatedKills
  };
}
