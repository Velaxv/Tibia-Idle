// ============================================================
// COMBAT ENGINE v3 — Idle Tibia
// Includes: 5 Vocations, Soul Points, Mantras, Bestiary Charms
// ============================================================

import { v4 as uuidv4 } from 'uuid';
import type { Player, Monster, CombatLogEntry } from '../types/game';
import type { PrestigeMultipliers } from '../types/prestige';
import type { BestiaryEntry } from '../types/bestiary';
import { SHOP_ITEMS_BY_ID } from '../constants/shopData';
import { VOCATIONS_CONFIG, getPlayerPrimarySkillKey } from '../constants/vocationsData';
import { MANTRA_DEFS_BY_ID } from '../constants/mantrasData';
import { CHARM_DEFS_BY_ID } from '../constants/bestiaryData';
import { SPELLS_BY_ID } from '../constants/spellsData';
import { RUNES_BY_ID } from '../constants/runesData';
import { getAssignedCharm } from './bestiary';
import {
  FIST_PROGRESS_PER_HIT,
  SHIELDING_PROGRESS_PER_HIT,
  expToNextLevel,
  MAX_LOG_ENTRIES,
} from '../constants/gameData';
import type { EquipmentBonus } from '../types/equipment';

// ── Helpers ──────────────────────────────────────────────────
export function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function chance(prob: number): boolean {
  return Math.random() < prob; // probability from 0.0 to 1.0
}

function logEntry(
  message: string,
  type: CombatLogEntry['type']
): CombatLogEntry {
  return { id: uuidv4(), timestamp: Date.now(), message, type };
}

// ── Aggregate equipment bonuses ───────────────────────────────
export function getEquipmentBonuses(player: Player): EquipmentBonus {
  const totals: EquipmentBonus = {
    minDmg: 0, maxDmg: 0, defense: 0,
    maxHp: 0, maxMana: 0, manaRegen: 0,
  };
  for (const itemId of Object.values(player.equipment)) {
    if (!itemId) continue;
    const item = SHOP_ITEMS_BY_ID[itemId];
    if (!item) continue;
    totals.minDmg!    += item.bonus.minDmg    ?? 0;
    totals.maxDmg!    += item.bonus.maxDmg    ?? 0;
    totals.defense!   += item.bonus.defense   ?? 0;
    totals.maxHp!     += item.bonus.maxHp     ?? 0;
    totals.maxMana!   += item.bonus.maxMana   ?? 0;
    totals.manaRegen! += item.bonus.manaRegen ?? 0;
  }
  return totals;
}

// ── Skill level-up check ─────────────────────────────────────
function advanceSkill(
  current: number,
  progress: number,
  gain: number
): [number, number, boolean] {
  const newProgress = progress + gain;
  if (newProgress >= 100) return [current + 1, newProgress - 100, true];
  return [current, newProgress, false];
}

// ── Damage formula ───────────────────────────────────────────
function calculatePlayerDamage(player: Player, eqBonus: EquipmentBonus, mantraDmgMult: number, charmDmgMult: number, isSpecial: boolean): number {
  const primarySkillKey = getPlayerPrimarySkillKey(player);
  const primarySkillVal = player.skills[primarySkillKey as keyof typeof player.skills] as number;
  
  const skillBonus = Math.floor(primarySkillVal / 5);
  const min = player.baseMinDmg + skillBonus + (eqBonus.minDmg ?? 0);
  const max = player.baseMaxDmg + skillBonus + (eqBonus.maxDmg ?? 0);
  
  let raw = rand(min, max);

  // Apply Special Modifiers
  if (isSpecial) {
    if (player.vocation === 'Sorcerer') raw = Math.floor(raw * 2.5);
  }

  // Apply multipliers
  raw = Math.floor(raw * mantraDmgMult * charmDmgMult);
  
  return Math.max(1, raw);
}

// ── Main combat tick ─────────────────────────────────────────
export interface CombatResult {
  playerDelta: Partial<Player>;
  monsterHp: number;
  newEntries: CombatLogEntry[];
  monsterDied: boolean;
  lootGold: number;
  lootItems: { name: string; rarity: 'common'|'uncommon'|'rare'; sellValue: number }[];
  damageDealt: number[];
  healAmount: number;
}

export const MANA_REGEN_PER_TICK = 2; // base
export const HP_REGEN_PER_TICK = 1;   // base

export function resolveCombatTick(
  player: Player,
  monster: Monster,
  prestige: PrestigeMultipliers,
  bestiary: Record<string, BestiaryEntry>
): CombatResult {
  const entries: CombatLogEntry[] = [];
  let {
    hp: playerHp, maxHp: baseMaxHp, mana: playerMana, maxMana: baseMaxMana, gold, exp, expToNext, level,
    soulPoints, activeMantraId, mantraTicksRemaining, spellCooldowns
  } = player;
  const skills = { ...player.skills };
  const newSupplies = { ...player.supplies };
  
  let monsterHp = monster.hp;
  let monsterDied = false;
  let lootGold = 0;
  const lootItems: any[] = [];
  const damageDealt: number[] = [];
  let healAmount = 0;

  const eqBonus = getEquipmentBonuses(player);
  const vocation = VOCATIONS_CONFIG[player.vocation];
  
  // ── 0. Evaluate Mantra & Charms ──────────────────────────────
  let mantra = activeMantraId ? MANTRA_DEFS_BY_ID[activeMantraId] : null;
  if (mantraTicksRemaining <= 0) {
    mantra = null;
    activeMantraId = null;
  }
  
  const mBonuses = mantra?.bonuses ?? {};
  
  const assignedCharmId = getAssignedCharm(bestiary, monster.id);
  const charm = assignedCharmId ? CHARM_DEFS_BY_ID[assignedCharmId] : null;

  let mantraDmgMult = mBonuses.dmgMultiplier ?? 1.0;
  let charmDmgMult = 1.0;
  let mantraDmgReduction = mBonuses.dmgReduction ?? 0.0;
  let charmDmgReduction = 0.0;
  let charmExpMult = 1.0;
  let charmGoldMult = 1.0;
  let charmDodgeChance = 0;

  if (charm) {
    if (charm.id === 'enflame' && chance(0.12)) charmDmgMult = 1.6;
    if (charm.id === 'weaken') charmDmgReduction = 0.12;
    if (charm.id === 'scholar') charmExpMult = 1.2;
    if (charm.id === 'bounty') charmGoldMult = 1.25;
    if (charm.id === 'dodge') charmDodgeChance = 0.10;
  }

  let totalDmgDealtThisTurn = 0;

  // ── Active Rune usage check (Etapa 5 - Runas) ──
  let runeCooldown = player.runeCooldown;
  if (runeCooldown > 0) runeCooldown--;

  if (player.activeRuneId && runeCooldown === 0 && playerHp > 0 && monsterHp > 0) {
    const rune = RUNES_BY_ID[player.activeRuneId];
    const count = newSupplies[player.activeRuneId as keyof typeof newSupplies] ?? 0;
    if (rune && count > 0 && player.level >= rune.levelReq) {
      newSupplies[player.activeRuneId as keyof typeof newSupplies] = count - 1;
      runeCooldown = rune.cooldownTicks;

      let runeDmg = rand(rune.dmgMin, rune.dmgMax);
      runeDmg = Math.floor(runeDmg * mantraDmgMult * charmDmgMult);

      monsterHp = Math.max(0, monsterHp - runeDmg);
      damageDealt.push(runeDmg);
      totalDmgDealtThisTurn += runeDmg;
      entries.push(logEntry(`✨ You throw a ${rune.name}! It deals ${runeDmg} damage to a ${monster.name.toLowerCase()}.`, 'special'));
    }
  }

  // ── 1. Vocation Specials & Player Attack ─────────────────────
  let attackCount = 1;
  let isSpecial = false;

  // Check double hit for Monk
  if (player.vocation === 'Monk') {
    const dhChance = 0.20 + prestige.doubleHitBonus + (mBonuses.doubleHitBonus ?? 0);
    if (chance(dhChance)) {
      attackCount = 2;
      entries.push(logEntry(`⚡ Double Hit activated!`, 'double-hit'));
    }
  }

  // Check specials for others
  if (player.vocation === 'Paladin') {
    if (mBonuses.guaranteedSpecial || chance(0.10)) {
      attackCount = 3;
      entries.push(logEntry(`🏹 Arrow Volley!`, 'special'));
    }
  } else if (player.vocation === 'Sorcerer') {
    if (chance(0.25)) {
      isSpecial = true;
      entries.push(logEntry(`🔥 Spellburst!`, 'special'));
    }
  }



  for (let i = 0; i < attackCount; i++) {
    if (monsterHp <= 0) break;
    
    // Knight counter-strike happens on defense, not attack.
    // Druid poison happens here.
    
    let dmg = calculatePlayerDamage(player, eqBonus, mantraDmgMult, charmDmgMult, isSpecial);

    // Check Critical Hit imbuement (Strike)
    let isCrit = false;
    if (player.imbuements?.weapon?.type === 'strike' && chance(0.10)) {
      dmg = Math.floor(dmg * 1.5);
      isCrit = true;
    }

    monsterHp = Math.max(0, monsterHp - dmg);
    damageDealt.push(dmg);
    totalDmgDealtThisTurn += dmg;

    if (isCrit) {
      entries.push(logEntry(`💥 CRITICAL STRIKE! You deal ${dmg} damage to a ${monster.name.toLowerCase()}.`, 'special'));
    } else {
      entries.push(logEntry(`You deal ${dmg} damage to a ${monster.name.toLowerCase()}.`, 'damage-monster'));
    }

    // Druid Nature's Wrath poison
    if (player.vocation === 'Druid' && (mBonuses.guaranteedSpecial || chance(0.20))) {
      // Simplified: Just add extra damage instantly or log it
      const poisonDmg = 15;
      monsterHp = Math.max(0, monsterHp - poisonDmg);
      damageDealt.push(poisonDmg);
      entries.push(logEntry(`🌿 Nature's Wrath poisons for ${poisonDmg} damage!`, 'poison'));
    }

    // Charm: Poison
    if (charm?.id === 'poison' && chance(0.18)) {
      monsterHp = Math.max(0, monsterHp - 15);
      damageDealt.push(15);
      entries.push(logEntry(`☠️ Venom charm hits for 15 damage!`, 'poison'));
    }

    // Advance primary skill
    const primarySkillKey = getPlayerPrimarySkillKey(player);
    const primarySkillLabel = player.vocation === 'Knight'
      ? (primarySkillKey === 'sword' ? 'Sword Fighting' : primarySkillKey === 'axe' ? 'Axe Fighting' : 'Club Fighting')
      : vocation.primarySkillLabel;

    const progSpeed = player.vocation === 'Knight' ? FIST_PROGRESS_PER_HIT * 1.5 : FIST_PROGRESS_PER_HIT;
    const [ns, nsp, sLvl] = advanceSkill(skills[primarySkillKey as keyof typeof skills] as number, skills[`${primarySkillKey}Progress` as keyof typeof skills] as number, progSpeed);
    
    (skills as any)[primarySkillKey] = ns;
    (skills as any)[`${primarySkillKey}Progress`] = nsp;
    
    if (sLvl) entries.push(logEntry(`🔔 Your ${primarySkillLabel} advanced to level ${ns}!`, 'skill-up'));
  }

  // Charm Leech
  if (charm?.id === 'leech_hp' && totalDmgDealtThisTurn > 0) {
    const lHp = Math.floor(totalDmgDealtThisTurn * 0.04);
    if (lHp > 0) {
      playerHp = Math.min(player.maxHp + (eqBonus.maxHp ?? 0), playerHp + lHp);
      healAmount += lHp;
    }
  }
  if (charm?.id === 'leech_mana' && totalDmgDealtThisTurn > 0) {
    const lMp = Math.floor(totalDmgDealtThisTurn * 0.03);
    if (lMp > 0) {
      playerMana = Math.min(player.maxMana + (eqBonus.maxMana ?? 0), playerMana + lMp);
    }
  }

  // ── Imbuement Leech (Vampirism & Void) ──
  if (totalDmgDealtThisTurn > 0) {
    let vampLeechPct = 0;
    if (player.imbuements?.weapon?.type === 'vampirism') vampLeechPct += 0.04;
    if (player.imbuements?.armor?.type === 'vampirism') vampLeechPct += 0.04;
    if (vampLeechPct > 0) {
      const vHp = Math.floor(totalDmgDealtThisTurn * vampLeechPct);
      if (vHp > 0) {
        playerHp = Math.min(player.maxHp + (eqBonus.maxHp ?? 0), playerHp + vHp);
        healAmount += vHp;
        entries.push(logEntry(`🧛 Vampirism imbuement leech restores ${vHp} HP.`, 'heal'));
      }
    }

    let voidLeechPct = 0;
    if (player.imbuements?.weapon?.type === 'void') voidLeechPct += 0.03;
    if (player.imbuements?.helmet?.type === 'void') voidLeechPct += 0.03;
    if (voidLeechPct > 0) {
      const vMp = Math.floor(totalDmgDealtThisTurn * voidLeechPct);
      if (vMp > 0) {
        playerMana = Math.min(player.maxMana + (eqBonus.maxMana ?? 0), playerMana + vMp);
        entries.push(logEntry(`🌌 Void imbuement leech restores ${vMp} Mana.`, 'heal'));
      }
    }
  }

  // ── 2. Monster dies ──────────────────────────────────────────
  if (monsterHp <= 0) {
    monsterDied = true;
    
    let plushieExpBonus = 1.0;
    if (player.equipment.amulet === 'grizzly_plushie') {
      plushieExpBonus = 1.10;
    }

    const expBase = monster.expReward * (mBonuses.expMultiplier ?? 1.0) * charmExpMult * prestige.expMultiplier * plushieExpBonus;
    const expGain = Math.round(expBase);
    exp += expGain;
    
    entries.push(logEntry(`${monster.name} dies. You gained ${expGain} experience points.`, 'death'));

    // Loot roll
    const goldMult = (mBonuses.goldMultiplier ?? 1.0) * charmGoldMult * prestige.goldMultiplier;
    
    for (const item of monster.lootTable) {
      if (chance(item.chance)) {
        if (item.gold > 0) {
          const goldAmt = Math.round(item.gold * goldMult);
          lootGold += goldAmt;
        } else {
          lootItems.push({ name: item.name, rarity: item.rarity, sellValue: item.sellValue });
        }
      }
    }

    const lootStr = [
      lootGold > 0 ? `${lootGold} gold coin${lootGold > 1 ? 's' : ''}` : '',
      ...lootItems.map(i => i.name),
    ].filter(Boolean).join(', ') || 'nothing';

    entries.push(logEntry(`Loot of a ${monster.name.toLowerCase()}: ${lootStr}.`, 'loot'));
    gold += lootGold;

    // Level up
    while (exp >= expToNext) {
      exp -= expToNext;
      level++;
      expToNext = expToNextLevel(level);
      
      // Apply level up stats
      const levelStats = vocation.levelUpStats;
      baseMaxHp += levelStats.hp;
      baseMaxMana += levelStats.mana;
      playerHp += levelStats.hp; // heal the gained amount
      playerMana += levelStats.mana;
      
      entries.push(logEntry(`🎉 You advanced from level ${level - 1} to level ${level}!`, 'level-up'));
    }

    // Soul Points gain (1 SP per kill, up to max)
    if (player.soulPoints < player.maxSoulPoints) {
      soulPoints = Math.min(player.maxSoulPoints, soulPoints + 1);
    }

  } else {
    // ── 3. Monster counter-attacks ───────────────────────────────
    let hitLanded = true;
    if (chance(charmDodgeChance)) {
      hitLanded = false;
      entries.push(logEntry(`💨 You dodged the attack!`, 'info'));
    }

    if (hitLanded) {
      let rawDmg = rand(monster.minDmg, monster.maxDmg);
      
      // Damage reduction
      const totalReduction = mantraDmgReduction + charmDmgReduction; // e.g. 0.35 + 0.12 = 0.47
      rawDmg = Math.floor(rawDmg * (1 - totalReduction));

      let extraDefense = 0;
      if (player.imbuements?.armor?.type === 'protection') extraDefense += 5;
      if (player.imbuements?.shield?.type === 'protection') extraDefense += 5;

      const defense = (eqBonus.defense ?? 0) + extraDefense;
      let monsterDmg = Math.max(1, rawDmg - defense);

      // Knight counter-strike
      if (player.vocation === 'Knight' && chance(0.15)) {
        entries.push(logEntry(`🛡️ Counter Strike! You block and retaliate instantly.`, 'special'));
        const retaliateDmg = calculatePlayerDamage(player, eqBonus, mantraDmgMult, charmDmgMult, false);
        monsterHp = Math.max(0, monsterHp - retaliateDmg);
        damageDealt.push(retaliateDmg);
        monsterDmg = Math.floor(monsterDmg / 2); // Reduced dmg taken
      }

      playerHp = Math.max(0, playerHp - monsterDmg);
      entries.push(logEntry(`You lose ${monsterDmg} hitpoints due to an attack by a ${monster.name.toLowerCase()}.`, 'damage-player'));

      // Shielding progress
      const [ns, nsp, sLvl] = advanceSkill(skills.shielding, skills.shieldingProgress, SHIELDING_PROGRESS_PER_HIT);
      skills.shielding = ns; skills.shieldingProgress = nsp;
      if (sLvl) entries.push(logEntry(`🔔 Your Shielding skill advanced to level ${ns}!`, 'skill-up'));
    }
  }

  // ── 4. Regeneration & Healing ────────────────────────────────
  const maxHp = baseMaxHp + (eqBonus.maxHp ?? 0);
  const maxMana = baseMaxMana + (eqBonus.maxMana ?? 0);

  // ── Potion Auto-Use (Etapa 5 - Suprimentos) ──
  
  if (playerHp / maxHp <= 0.35 && newSupplies.healthPotion > 0) {
    newSupplies.healthPotion--;
    const healAmt = 60;
    playerHp = Math.min(maxHp, playerHp + healAmt);
    entries.push(logEntry(`🧪 You consume a Health Potion, recovering ${healAmt} HP.`, 'heal'));
  }
  
  if (playerMana / maxMana <= 0.20 && newSupplies.manaPotion > 0) {
    newSupplies.manaPotion--;
    const manaAmt = 40;
    playerMana = Math.min(maxMana, playerMana + manaAmt);
    entries.push(logEntry(`🧪 You consume a Mana Potion, recovering ${manaAmt} Mana.`, 'heal'));
  }

  // ── Food Buff Auto-Use (Etapa 5 - Suprimentos) ──
  let foodTicks = player.foodTicksRemaining;
  let foodRegen = player.foodRegenBonus;
  
  if (foodTicks > 0) {
    foodTicks--;
    if (foodTicks === 0) {
      foodRegen = 0;
      entries.push(logEntry(`🍗 The effects of your food have worn off.`, 'info'));
    }
  }
  
  if (foodTicks <= 0) {
    if (newSupplies.ham > 0) {
      newSupplies.ham--;
      foodTicks = 15; // 30 seconds (15 ticks)
      foodRegen = 4; // +4 hp/mana per tick
      entries.push(logEntry(`🥩 You eat a delicious Ham. You feel full.`, 'info'));
    } else if (newSupplies.meat > 0) {
      newSupplies.meat--;
      foodTicks = 10; // 20 seconds (10 ticks)
      foodRegen = 2; // +2 hp/mana per tick
      entries.push(logEntry(`🍖 You eat a piece of Meat. You feel full.`, 'info'));
    }
  }

  // Passive regen
  const totalHpRegen = HP_REGEN_PER_TICK + (mBonuses.hpRegenBonus ?? 0) + foodRegen;
  const totalManaRegen = MANA_REGEN_PER_TICK + (eqBonus.manaRegen ?? 0) + (mBonuses.manaRegenBonus ?? 0) + foodRegen;

  playerHp = Math.min(maxHp, playerHp + totalHpRegen);
  playerMana = Math.min(maxMana, playerMana + totalManaRegen);

  // Tick cooldowns
  const newCooldowns = { ...spellCooldowns };
  for (const spellId in newCooldowns) {
    if (newCooldowns[spellId] > 0) newCooldowns[spellId]--;
  }

  // Active spells
  const hpPct = playerHp / maxHp;
  
  // Heal spell logic (exura)
  const healSpell = SPELLS_BY_ID['exura'];
  if (healSpell && hpPct <= 0.50 && playerMana >= healSpell.manaCost && (newCooldowns['exura'] || 0) === 0) {
    const hAmount = rand(healSpell.healMin!, healSpell.healMax!);
    playerHp = Math.min(maxHp, playerHp + hAmount);
    playerMana -= healSpell.manaCost;
    healAmount += hAmount;
    newCooldowns['exura'] = healSpell.cooldownTicks;
    entries.push(logEntry(`✨ Exura! You are healed for ${hAmount} hitpoints.`, 'heal'));
  }

  // Attack spell logic
  let attackSpellId: string | null = null;
  if (player.vocation === 'Knight') attackSpellId = 'exori_infir';
  else if (player.vocation === 'Paladin') attackSpellId = 'exori_con';
  else if (player.vocation === 'Sorcerer') attackSpellId = 'exori_vis';
  else if (player.vocation === 'Druid') attackSpellId = 'exori_tera';
  else if (player.vocation === 'Monk') attackSpellId = 'exori_punch';

  if (attackSpellId && monsterHp > 0) {
    const atkSpell = SPELLS_BY_ID[attackSpellId];
    if (atkSpell && playerMana >= atkSpell.manaCost && (newCooldowns[attackSpellId] || 0) === 0) {
      // Cast it
      let sDmg = rand(atkSpell.baseDmgMin!, atkSpell.baseDmgMax!);
      // Mages scale much better with magic level
      const ml = skills.magicLevel;
      if (player.vocation === 'Sorcerer' || player.vocation === 'Druid') {
        sDmg += Math.floor(ml * 1.5);
      } else {
        sDmg += Math.floor(ml * 0.5);
      }
      
      monsterHp = Math.max(0, monsterHp - sDmg);
      damageDealt.push(sDmg);
      playerMana -= atkSpell.manaCost;
      newCooldowns[attackSpellId] = atkSpell.cooldownTicks;
      entries.push(logEntry(`✨ ${atkSpell.name}! You hit the ${monster.name.toLowerCase()} for ${sDmg} damage.`, 'special'));

      // If spell killed it, handle death on next tick (to keep logic simple) or let next turn handle it.
      // But we can just let next turn handle it or we can instantly resolve if we want.
      // Easiest is to let the next loop handle it, since monsterHp is updated.
    }
  }

  // ── Rune Conjuring (Sorcerers and Druids) (Etapa 5 - Runas) ──
  if ((player.vocation === 'Sorcerer' || player.vocation === 'Druid') && newSupplies.blankRune > 0) {
    let conjureRuneId: string | null = null;
    let manaCost = 0;
    let soulCost = 0;
    let spellText = '';

    if (level >= 25) {
      conjureRuneId = 'sdRune';
      manaCost = 220;
      soulCost = 3;
      spellText = 'Adori Vita Vis';
    } else if (level >= 18) {
      conjureRuneId = 'gfbRune';
      manaCost = 120;
      soulCost = 2;
      spellText = 'Adori Mas Flam';
    } else if (level >= 12) {
      conjureRuneId = 'hmmRune';
      manaCost = 70;
      soulCost = 1;
      spellText = 'Adori Vis';
    }

    if (conjureRuneId && playerMana >= manaCost && soulPoints >= soulCost) {
      playerMana -= manaCost;
      soulPoints -= soulCost;
      newSupplies.blankRune--;
      newSupplies[conjureRuneId as keyof typeof newSupplies] = (newSupplies[conjureRuneId as keyof typeof newSupplies] ?? 0) + 1;

      const runeName = conjureRuneId === 'sdRune' ? 'Sudden Death Rune (SD)' : conjureRuneId === 'gfbRune' ? 'Great Fireball Rune (GFB)' : 'Heavy Magic Missile Rune (HMM)';
      entries.push(logEntry(`✨ You speak: "${spellText}" and conjure a ${runeName}!`, 'special'));
    }
  }

  // Tick mantra
  if (mantraTicksRemaining > 0) {
    mantraTicksRemaining--;
    if (mantraTicksRemaining === 0) {
      entries.push(logEntry(`Your mantra ${mantra?.name} has worn off.`, 'info'));
    }
  }

  // ── Tick Imbuements (Etapa 5 - Forja) ──
  const newImbuements = { ...player.imbuements };
  for (const slot in newImbuements) {
    const key = slot as keyof typeof newImbuements;
    const imb = newImbuements[key];
    if (imb && imb.ticksRemaining > 0) {
      const nextTicks = imb.ticksRemaining - 1;
      if (nextTicks === 0) {
        newImbuements[key] = null;
        entries.push(logEntry(`🔨 Your imbuement of ${imb.type} on your ${key} has worn off.`, 'info'));
      } else {
        newImbuements[key] = { ...imb, ticksRemaining: nextTicks };
      }
    }
  }

  const playerDelta: Partial<Player> = {
    hp: playerHp, maxHp: baseMaxHp, mana: playerMana, maxMana: baseMaxMana, gold, exp, expToNext, level,
    skills, soulPoints, activeMantraId, mantraTicksRemaining,
    spellCooldowns: newCooldowns,
    supplies: newSupplies,
    foodTicksRemaining: foodTicks,
    foodRegenBonus: foodRegen,
    activeRuneId: player.activeRuneId,
    runeCooldown: runeCooldown,
    imbuements: newImbuements
  };

  return { playerDelta, monsterHp, newEntries: entries, monsterDied, lootGold, lootItems, damageDealt, healAmount };
}

// ── Log helpers ───────────────────────────────────────────────
export function appendLogs(
  existing: CombatLogEntry[],
  incoming: CombatLogEntry[]
): CombatLogEntry[] {
  return [...incoming, ...existing].slice(0, MAX_LOG_ENTRIES);
}
