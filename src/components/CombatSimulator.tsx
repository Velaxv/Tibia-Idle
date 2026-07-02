// ============================================================
// CombatSimulator.tsx — Master orchestrator v3
// Integrates: 5 vocations, bestiary, offline progress, mantras
// ============================================================
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

import type { Player, Monster, CombatLogEntry, LootHistoryEntry, AchievementStats } from '../types/game';
import type { Achievement } from '../types/achievements';
import type { PrestigeState } from '../types/prestige';
import type { EquipmentSlot } from '../types/equipment';
import type { BestiaryEntry } from '../types/bestiary';
import type { FloatEvent } from './FloatingNumbers';

import {
  INITIAL_PLAYER, INITIAL_MONSTER, MONSTERS, ZONES, expToNextLevel
} from '../constants/gameData';
import { SHOP_ITEMS_BY_ID, SUPPLY_ITEMS_BY_ID, MATERIAL_ITEMS } from '../constants/shopData';
import { VOCATIONS_CONFIG } from '../constants/vocationsData';
import { INITIAL_PRESTIGE_STATE, computePrestigeMultipliers } from '../engine/prestige';
import { resolveCombatTick, appendLogs, getEquipmentBonuses } from '../engine/combat';
import { buildInitialAchievements, checkAchievements } from '../engine/achievements';
import { buildInitialBestiary, processBestiaryKill } from '../engine/bestiary';
import { saveGame, loadGame, resetGame } from '../hooks/useSaveLoad';
import { useToasts } from '../hooks/useToasts';
import { MANTRA_DEFS_BY_ID } from '../constants/mantrasData';
import { RUNES_BY_ID } from '../constants/runesData';
import { HUNT_TASKS_BY_ID, TASK_SHOP_ITEMS_BY_ID } from '../constants/tasksData';
import { getBlessingCost, BLESSINGS_DATA } from '../constants/blessingsData';

import PlayerPanel   from './PlayerPanel';
import CombatArena   from './CombatArena';
import RightPanel    from './RightPanel';
import ShopPanel     from './ShopPanel';
import AchievementsPanel from './AchievementsPanel';
import BestiaryPanel from './BestiaryPanel';
import PrestigeModal from './PrestigeModal';
import ForgePanel from './ForgePanel';
import TasksPanel from './TasksPanel';
import ToastContainer from './ToastContainer';

import '../styles/CombatSimulator.css';

const TICK_MS      = 2000;
const SAVE_EVERY_S = 30;

interface CombatSimulatorProps {
  onReset: () => void;
}

const CombatSimulator: React.FC<CombatSimulatorProps> = ({ onReset }) => {
  // ── Core state ───────────────────────────────────────────────
  const [player,   setPlayer]   = useState<Player>(() => ({ ...INITIAL_PLAYER }));
  const [monster,  setMonster]  = useState<Monster>(() => ({ ...INITIAL_MONSTER }));
  const [combatLog, setCombatLog] = useState<CombatLogEntry[]>([]);
  const [isRunning, setIsRunning] = useState(true);

  // ── Zone / monster selection ─────────────────────────────────
  const [currentZoneId,    setCurrentZoneId]    = useState('rotworms_darashia');
  const [currentMonsterId, setCurrentMonsterId] = useState('rotworm_liberty');

  // ── Stats tracking ───────────────────────────────────────────
  const [totalKills,      setTotalKills]      = useState(0);
  const [killsByMonster,  setKillsByMonster]  = useState<Record<string, number>>({});
  const [doubleHits,      setDoubleHits]      = useState(0);
  const [sessionTime,     setSessionTime]     = useState(0);
  const [totalGoldEarned, setTotalGoldEarned] = useState(0);
  const [lootHistory,     setLootHistory]     = useState<LootHistoryEntry[]>([]);

  // ── Meta-progression ─────────────────────────────────────────
  const [achievements, setAchievements] = useState<Achievement[]>(() => buildInitialAchievements());
  const [prestige,     setPrestige]     = useState<PrestigeState>(() => INITIAL_PRESTIGE_STATE);
  const [bestiary,     setBestiary]     = useState<Record<string, BestiaryEntry>>(() => buildInitialBestiary());

  // ── UI modals ────────────────────────────────────────────────
  const [showShop,         setShowShop]         = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [showBestiary,     setShowBestiary]     = useState(false);
  const [showPrestige,     setShowPrestige]     = useState(false);
  const [showForge,        setShowForge]        = useState(false);
  const [showTasks,        setShowTasks]        = useState(false);
  const [saveToast,        setSaveToast]        = useState('');

  // ── Floating numbers ─────────────────────────────────────────
  const [floatEvents, setFloatEvents] = useState<FloatEvent[]>([]);

  // ── Toasts ───────────────────────────────────────────────────
  const { toasts, addToast, removeToast } = useToasts();

  // ── Refs (for interval closures) ─────────────────────────────
  const playerRef      = useRef(player);
  const monsterRef     = useRef(monster);
  const prestigeRef    = useRef(prestige);
  const bestiaryRef    = useRef(bestiary);
  const isRunningRef   = useRef(isRunning);
  const tkRef          = useRef(totalKills);
  const kbmRef         = useRef(killsByMonster);
  const dhRef          = useRef(doubleHits);
  const stRef          = useRef(sessionTime);
  const tgeRef         = useRef(totalGoldEarned);
  const lhRef          = useRef(lootHistory);
  const achRef         = useRef(achievements);
  const zoneidRef      = useRef(currentZoneId);
  const monsteridRef   = useRef(currentMonsterId);

  // Sync refs every render
  useEffect(() => { playerRef.current    = player; },    [player]);
  useEffect(() => { monsterRef.current   = monster; },   [monster]);
  useEffect(() => { prestigeRef.current  = prestige; },  [prestige]);
  useEffect(() => { bestiaryRef.current  = bestiary; },  [bestiary]);
  useEffect(() => { isRunningRef.current = isRunning; }, [isRunning]);
  useEffect(() => { tkRef.current        = totalKills; }, [totalKills]);
  useEffect(() => { kbmRef.current       = killsByMonster; }, [killsByMonster]);
  useEffect(() => { dhRef.current        = doubleHits; }, [doubleHits]);
  useEffect(() => { stRef.current        = sessionTime; }, [sessionTime]);
  useEffect(() => { tgeRef.current       = totalGoldEarned; }, [totalGoldEarned]);
  useEffect(() => { lhRef.current        = lootHistory; }, [lootHistory]);
  useEffect(() => { achRef.current       = achievements; }, [achievements]);
  useEffect(() => { zoneidRef.current    = currentZoneId; }, [currentZoneId]);
  useEffect(() => { monsteridRef.current = currentMonsterId; }, [currentMonsterId]);

  // ── Load game on mount ───────────────────────────────────────
  useEffect(() => {
    const { save, offlineReport } = loadGame();
    if (!save) return;

    setPlayer(save.player);
    setTotalKills(save.totalKills);
    setKillsByMonster(save.killsByMonster || {});
    setDoubleHits(save.doubleHits || 0);
    setLootHistory(save.lootHistory || []);
    setSessionTime(save.sessionTime || 0);
    setTotalGoldEarned(save.totalGoldEarned || 0);
    const loadedZoneId = save.currentZoneId && ZONES[save.currentZoneId] ? save.currentZoneId : 'rotworms_darashia';
    const loadedMonsterId = save.currentMonsterId && MONSTERS[save.currentMonsterId] ? save.currentMonsterId : 'rotworm_liberty';

    setCurrentZoneId(loadedZoneId);
    setCurrentMonsterId(loadedMonsterId);
    setPrestige(save.prestige || INITIAL_PRESTIGE_STATE);
    setBestiary(save.bestiary || buildInitialBestiary());
    
    if (save.achievements && save.achievements.length > 0) {
      setAchievements(save.achievements);
    }

    const savedMonster = MONSTERS[loadedMonsterId];
    if (savedMonster) setMonster({ ...savedMonster });

    addToast('💾 Save loaded!', 'info');

    if (offlineReport) {
      const hours = Math.floor(offlineReport.secondsOffline / 3600);
      const mins = Math.floor((offlineReport.secondsOffline % 3600) / 60);
      setTimeout(() => {
        addToast(`🌙 Welcome back! You were offline for ${hours}h ${mins}m.`, 'info');
        setCombatLog(prev => appendLogs(prev, [{
          id: uuidv4(), timestamp: Date.now(),
          type: 'info',
          message: `🌙 Offline Progress Report: Simulated ${offlineReport.killsSimulated} kills. Gained ${offlineReport.expGained} EXP and ${offlineReport.goldGained} Gold. You advanced ${offlineReport.levelsGained} levels.`
        }]));
      }, 500);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Auto-save every SAVE_EVERY_S seconds ─────────────────────
  useEffect(() => {
    const id = setInterval(() => {
      if (!isRunningRef.current) return;
      doSave();
      setSaveToast('💾 Auto-saved');
      setTimeout(() => setSaveToast(''), 2000);
    }, SAVE_EVERY_S * 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save on tab close
  useEffect(() => {
    const handleBeforeUnload = () => {
      doSave();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  function doSave() {
    saveGame({
      player: playerRef.current,
      totalKills: tkRef.current,
      killsByMonster: kbmRef.current,
      doubleHits: dhRef.current,
      lootHistory: lhRef.current,
      sessionTime: stRef.current,
      totalGoldEarned: tgeRef.current,
      currentZoneId: zoneidRef.current,
      currentMonsterId: monsteridRef.current,
      achievements: achRef.current,
      prestige: prestigeRef.current,
      bestiary: bestiaryRef.current,
    });
  }

  // ── Session timer ─────────────────────────────────────────────
  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => setSessionTime(s => s + 1), 1000);
    return () => clearInterval(id);
  }, [isRunning]);

  // ── Spawn fresh monster ───────────────────────────────────────
  const spawnMonster = useCallback((monsterId: string) => {
    const def = MONSTERS[monsterId];
    if (!def) return;
    setMonster({ ...def, hp: def.maxHp });
  }, []);

  // ── Zone / monster selection ──────────────────────────────────
  const handleSelectZone = useCallback((zoneId: string) => {
    const zone = ZONES[zoneId];
    if (!zone) return;
    const firstMonster = zone.monsterIds[0];
    setCurrentZoneId(zoneId);
    setCurrentMonsterId(firstMonster);
    spawnMonster(firstMonster);
    addToast(`🗺️ Entering ${zone.name}`, 'info');
  }, [spawnMonster, addToast]);

  const handleSelectMonster = useCallback((monsterId: string) => {
    setCurrentMonsterId(monsterId);
    spawnMonster(monsterId);
  }, [spawnMonster]);

  // ── Achievement check helper ──────────────────────────────────
  const runAchievementCheck = useCallback((
    currentAch: Achievement[],
    p: Player,
    kills: number,
    kbm: Record<string, number>,
    dh: number,
    st: number,
    tge: number,
    prest: PrestigeState,
    equipped: number
  ) => {
    const stats: AchievementStats = {
      totalKills: kills,
      killsByMonster: kbm,
      playerLevel: p.level,
      fistSkill: p.skills.fist,
      shieldingSkill: p.skills.shielding,
      totalGoldEarned: tge,
      doubleHits: dh,
      sessionTime: st,
      prestigeCount: prest.count,
      equippedItems: equipped,
    };
    const { updatedAchievements, newlyUnlocked, goldRewarded } = checkAchievements(currentAch, stats);
    return { updatedAchievements, newlyUnlocked, goldRewarded };
  }, []);

  // ── Combat loop ───────────────────────────────────────────────
  useEffect(() => {
    if (!isRunning) return;

    const intervalId = setInterval(() => {
      const p       = playerRef.current;
      const m       = monsterRef.current;
      const prest   = prestigeRef.current;
      const bst     = bestiaryRef.current;
      
      const mults   = computePrestigeMultipliers(prest);
      const result = resolveCombatTick(p, m, mults, bst);

      // Floating numbers
      const floats: FloatEvent[] = [
        ...result.damageDealt.map((d, i): FloatEvent => ({ value: d, kind: i > 0 ? 'dmg2' : 'dmg' })),
        ...(result.healAmount > 0 ? [{ value: result.healAmount, kind: 'heal' as const }] : []),
      ];
      if (floats.length > 0) setFloatEvents(floats);

      // Automatically stash creature products
      const updatedMaterials = { ...p.materials };
      let nextTaskKills = p.taskKills;

      if (result.monsterDied) {
        // Materials stashing
        result.lootItems.forEach(item => {
          const lowerName = item.name.toLowerCase();
          if (lowerName in MATERIAL_ITEMS) {
            updatedMaterials[lowerName] = (updatedMaterials[lowerName] ?? 0) + 1;
          }
        });

        // Hunt Task progress
        if (p.activeTaskId) {
          const task = HUNT_TASKS_BY_ID[p.activeTaskId];
          if (task && (m.id.includes(task.monsterId) || m.name.toLowerCase().includes(task.monsterId))) {
            if (p.taskKills < task.killsRequired) {
              nextTaskKills = p.taskKills + 1;
              if (nextTaskKills === task.killsRequired) {
                addToast(`📋 Task completed: ${task.name}! Claim your reward in the Hunt Tasks panel.`, 'achievement');
              }
            }
          }
        }
      }

      // Apply player delta
      const updatedPlayer: Player = { 
        ...p, 
        ...result.playerDelta, 
        materials: updatedMaterials,
        taskKills: nextTaskKills
      };

      // Check level-up toasts
      if (updatedPlayer.level > p.level) {
        addToast(`🎉 Level Up! You are now level ${updatedPlayer.level}!`, 'level-up');
      }
      // Check skill-up toasts
      result.newEntries.forEach(e => {
        if (e.type === 'skill-up') addToast(e.message, 'skill-up');
        if (e.type === 'double-hit') addToast('⚡ Double Hit!', 'double-hit');
      });

      setPlayer(updatedPlayer);
      setCombatLog(prev => appendLogs(prev, result.newEntries));

      let newKills = tkRef.current;
      let newKbm   = { ...kbmRef.current };
      let newDh    = dhRef.current;
      let newTge   = tgeRef.current;

      if (result.monsterDied) {
        newKills++;
        newKbm[m.id] = (newKbm[m.id] ?? 0) + 1;
        newTge += result.lootGold;

        // Count double hit from entries
        const hadDouble = result.newEntries.some(e => e.type === 'double-hit');
        if (hadDouble) newDh++;

        setTotalKills(newKills);
        setKillsByMonster(newKbm);
        if (hadDouble) setDoubleHits(newDh);
        setTotalGoldEarned(newTge);

        // Process Bestiary
        const bestResult = processBestiaryKill(bst, m.id);
        if (bestResult.newMilestones.length > 0) {
          bestResult.newMilestones.forEach(ms => {
            addToast(`📖 Bestiary Milestone ${ms} reached for ${m.name}!`, 'achievement');
          });
        }
        setBestiary(bestResult.updated);

        // Loot history
        if (result.lootItems.length > 0 || result.lootGold > 0) {
          const entry: LootHistoryEntry = {
            id: uuidv4(),
            monsterName: m.name,
            monsterId: m.id,
            items: result.lootItems,
            gold: result.lootGold,
            ts: Date.now(),
            sold: false,
          };
          setLootHistory(prev => [entry, ...prev].slice(0, 50));
        }

        // Respawn
        spawnMonster(monsteridRef.current);

        // Achievement check on kill
        const equippedCount = Object.values(updatedPlayer.equipment).filter(Boolean).length;
        const { updatedAchievements, newlyUnlocked, goldRewarded } = runAchievementCheck(
          achRef.current, updatedPlayer, newKills, newKbm,
          newDh, stRef.current, newTge, prest, equippedCount
        );
        if (newlyUnlocked.length > 0) {
          setAchievements(updatedAchievements);
          newlyUnlocked.forEach(ach => {
            addToast(`🏆 Achievement: ${ach.name}!`, 'achievement');
          });
          if (goldRewarded > 0) {
            setPlayer(prev => ({ ...prev, gold: prev.gold + goldRewarded }));
          }
        }
      } else {
        // Update monster HP in state
        setMonster(prev => ({ ...prev, hp: result.monsterHp }));
      }

      // Check player death unconditionally
      if (updatedPlayer.hp <= 0) {
        // Calculate penalty based on active blessings
        const activeBlessingsCount = updatedPlayer.blessings.filter(Boolean).length;
        const penaltyFactor = 1 - (activeBlessingsCount * 0.20);
        
        const expLoss = Math.floor(updatedPlayer.expToNext * 0.08 * penaltyFactor);
        const progressLoss = 15 * penaltyFactor;

        let nextExp = Math.max(0, updatedPlayer.exp - expLoss);
        
        // Decrement skill progress (fist, sword, axe, club, distance, shielding)
        const nextSkills = { ...updatedPlayer.skills };
        const skillProgressKeys = ['fistProgress', 'swordProgress', 'axeProgress', 'clubProgress', 'distanceProgress', 'shieldingProgress'];
        skillProgressKeys.forEach(k => {
          const currentProg = nextSkills[k as keyof typeof nextSkills] || 0;
          nextSkills[k as keyof typeof nextSkills] = Math.max(0, currentProg - progressLoss);
        });

        // Reset blessings
        const nextBlessings = [false, false, false, false, false];

        // Format message
        let deathLogMessage = '💀 You are dead.';
        if (activeBlessingsCount === 5) {
          deathLogMessage += ' Your 5 blessings protected you from all EXP and Skill progress loss! All blessings were consumed.';
        } else if (activeBlessingsCount > 0) {
          deathLogMessage += ` You lost ${expLoss} EXP and ${progressLoss.toFixed(0)}% skill progress. Your ${activeBlessingsCount} blessings protected you from further loss. All blessings were consumed.`;
        } else {
          deathLogMessage += ` You lost ${expLoss} EXP and 15% skill progress. You had no blessings to protect you.`;
        }

        updatedPlayer.exp = nextExp;
        updatedPlayer.skills = nextSkills;
        updatedPlayer.blessings = nextBlessings;

        setIsRunning(false);
        setPlayer(updatedPlayer);
        setCombatLog(prev => appendLogs(prev, [{
          id: uuidv4(), timestamp: Date.now(),
          message: deathLogMessage,
          type: 'death',
        }]));
        addToast(activeBlessingsCount === 5 ? '💀 You died! Blessings saved your EXP.' : '💀 You died and lost EXP/Skills!', 'info');
      }
    }, TICK_MS);

    return () => clearInterval(intervalId);
  }, [isRunning, spawnMonster, addToast, runAchievementCheck]);

  // ── Controls ─────────────────────────────────────────────────
  const handleToggleCombat = () => {
    if (!isRunning && player.hp <= 0) {
      // Restore player HP before starting
      setPlayer(prev => ({ ...prev, hp: prev.maxHp }));
    }
    setIsRunning(prev => !prev);
  };

  // ── Shop: buy equipment ───────────────────────────────────────
  const handleBuy = useCallback((itemId: string, slot: EquipmentSlot) => {
    const item = SHOP_ITEMS_BY_ID[itemId];
    if (!item) return;

    setPlayer(prev => {
      if (prev.level < item.levelReq) return prev;
      if (prev.gold < item.price) return prev;
      const newEquip = { ...prev.equipment, [slot]: itemId };
      const newEqBonus = getEquipmentBonuses({ ...prev, equipment: newEquip });
      return {
        ...prev,
        gold: prev.gold - item.price,
        equipment: newEquip,
        maxHp:   INITIAL_PLAYER.maxHp   + (newEqBonus.maxHp  ?? 0),
        maxMana: INITIAL_PLAYER.maxMana  + (newEqBonus.maxMana ?? 0),
      };
    });
    addToast(`⚙️ Equipped ${item.name}!`, 'info');
  }, [addToast]);

  // ── Shop: buy supplies ────────────────────────────────────────
  const handleBuySupply = useCallback((supplyId: string, quantity: number) => {
    const item = SUPPLY_ITEMS_BY_ID[supplyId];
    if (!item) return;

    const totalPrice = item.price * quantity;
    setPlayer(prev => {
      if (prev.gold < totalPrice) return prev;
      return {
        ...prev,
        gold: prev.gold - totalPrice,
        supplies: {
          ...prev.supplies,
          [supplyId]: (prev.supplies[supplyId as keyof typeof prev.supplies] ?? 0) + quantity
        }
      };
    });
    addToast(`🛒 Purchased ${quantity}x ${item.name}!`, 'info');
  }, [addToast]);

  // ── Sell all loot ─────────────────────────────────────────────
  const handleSellAll = useCallback(() => {
    let totalValue = 0;
    setLootHistory(prev => prev.map(e => {
      if (e.sold) return e;
      const sellable = e.items.filter(i => !(i.name.toLowerCase() in MATERIAL_ITEMS));
      totalValue += sellable.reduce((s, i) => s + i.sellValue, 0);
      return { ...e, sold: true };
    }));
    if (totalValue > 0) {
      setPlayer(prev => ({ ...prev, gold: prev.gold + totalValue }));
      setTotalGoldEarned(prev => prev + totalValue);
      addToast(`💰 Sold loot for ${totalValue} gold!`, 'sell');
    }
  }, [addToast]);

  // ── Activate Mantra ───────────────────────────────────────────
  const handleActivateMantra = useCallback((mantraId: string) => {
    const mantra = MANTRA_DEFS_BY_ID[mantraId];
    if (!mantra) return;

    if (player.soulPoints < mantra.soulCost) {
      addToast(`⚠️ Not enough Soul Points! (Need ${mantra.soulCost} SP)`, 'warning');
      return;
    }

    setPlayer(prev => ({
      ...prev,
      soulPoints: prev.soulPoints - mantra.soulCost,
      activeMantraId: mantraId,
      mantraTicksRemaining: mantra.durationTicks,
    }));

    addToast(`🔮 Active Mantra: ${mantra.name}!`, 'mantra');
    
    setCombatLog(prev => appendLogs(prev, [{
      id: uuidv4(),
      timestamp: Date.now(),
      message: `🔮 You activate the mantra: ${mantra.name}!`,
      type: 'mantra',
    }]));
  }, [player.soulPoints, addToast]);

  // ── Select Rune (Etapa 5 - Runas) ────────────────────────────
  const handleSelectRune = useCallback((runeId: string | null) => {
    setPlayer(prev => ({ ...prev, activeRuneId: runeId }));
    if (runeId) {
      const rune = RUNES_BY_ID[runeId];
      addToast(`✨ Active Rune set: ${rune?.name.split(' (')[0]}!`, 'info');
    } else {
      addToast(`✨ Active Rune cleared.`, 'info');
    }
  }, [addToast]);

  // ── Forge: Sell Material (Etapa 5 - Forja) ────────────────────
  const handleSellMaterial = useCallback((materialName: string, quantity: number) => {
    const item = MATERIAL_ITEMS[materialName];
    if (!item) return;

    setPlayer(prev => {
      const current = prev.materials[materialName] ?? 0;
      if (current < quantity) return prev;
      const val = item.sellValue * quantity;
      return {
        ...prev,
        gold: prev.gold + val,
        materials: {
          ...prev.materials,
          [materialName]: current - quantity
        }
      };
    });
    addToast(`💰 Sold ${quantity}x ${materialName} for ${item.sellValue * quantity} gold!`, 'sell');
  }, [addToast]);

  // ── Forge: Apply Imbuement (Etapa 5 - Forja) ─────────────────
  const handleApplyImbuement = useCallback((slot: 'weapon' | 'armor' | 'helmet' | 'shield', type: 'vampirism' | 'void' | 'strike' | 'protection') => {
    const recipes = {
      vampirism: { gold: 200, mats: { 'carrion worm fang': 5 } },
      void: { gold: 200, mats: { 'worm gut': 10 } },
      strike: { gold: 400, mats: { 'wolf tooth': 5, 'iron ore': 5 } },
      protection: { gold: 300, mats: { 'bear paw': 5, 'piece of marble': 5 } }
    };

    const recipe = recipes[type];
    if (!recipe) return;

    setPlayer(prev => {
      if (!prev.equipment[slot]) {
        addToast(`⚠️ You must equip an item in the ${slot} slot first!`, 'warning');
        return prev;
      }

      if (prev.gold < recipe.gold) {
        addToast(`⚠️ Not enough gold! (Need ${recipe.gold}g)`, 'warning');
        return prev;
      }
      
      for (const mat in recipe.mats) {
        const req = recipe.mats[mat as keyof typeof recipe.mats];
        const owned = prev.materials[mat] ?? 0;
        if (owned < req) {
          addToast(`⚠️ Not enough materials! (Need ${req}x ${mat})`, 'warning');
          return prev;
        }
      }

      const newMats = { ...prev.materials };
      for (const mat in recipe.mats) {
        const req = recipe.mats[mat as keyof typeof recipe.mats];
        newMats[mat] = (newMats[mat] ?? 0) - req;
      }

      const newImbs = {
        ...prev.imbuements,
        [slot]: { type, ticksRemaining: 1000 }
      };

      addToast(`🔨 Successfully imbued ${slot} with ${type}!`, 'info');
      return {
        ...prev,
        gold: prev.gold - recipe.gold,
        materials: newMats,
        imbuements: newImbs
      };
    });
  }, [addToast]);

  // ── Hunt Tasks: Accept Task (Etapa 5 - Grizzly Adams) ──────────
  const handleAcceptTask = useCallback((taskId: string) => {
    const task = HUNT_TASKS_BY_ID[taskId];
    if (!task) return;
    setPlayer(prev => ({
      ...prev,
      activeTaskId: taskId,
      taskKills: 0
    }));
    addToast(`📋 Task accepted: Hunt ${task.killsRequired} ${task.name.split(' ')[0]}s!`, 'info');
  }, [addToast]);

  // ── Hunt Tasks: Cancel Task (Etapa 5 - Grizzly Adams) ──────────
  const handleCancelTask = useCallback(() => {
    setPlayer(prev => ({
      ...prev,
      activeTaskId: null,
      taskKills: 0
    }));
    addToast(`📋 Active task cancelled.`, 'info');
  }, [addToast]);

  // ── Hunt Tasks: Claim Reward (Etapa 5 - Grizzly Adams) ──────────
  const handleClaimTaskReward = useCallback(() => {
    setPlayer(prev => {
      if (!prev.activeTaskId) return prev;
      const task = HUNT_TASKS_BY_ID[prev.activeTaskId];
      if (!task || prev.taskKills < task.killsRequired) return prev;

      const nextCompleted = { ...prev.completedTasks };
      nextCompleted[task.id] = (nextCompleted[task.id] ?? 0) + 1;

      addToast(`🏆 Reward Claimed: +${task.expReward} EXP, +${task.goldReward}g, +${task.pointsReward} TP!`, 'achievement');

      let exp = prev.exp + task.expReward;
      let level = prev.level;
      let expToNext = prev.expToNext;
      let maxHp = prev.maxHp;
      let maxMana = prev.maxMana;
      let hp = prev.hp;
      let mana = prev.mana;

      const vocDef = VOCATIONS_CONFIG[prev.vocation];
      if (vocDef) {
        const levelStats = vocDef.levelUpStats;
        while (exp >= expToNext) {
          exp -= expToNext;
          level++;
          expToNext = expToNextLevel(level);
          maxHp += levelStats.hp;
          maxMana += levelStats.mana;
          hp += levelStats.hp;
          mana += levelStats.mana;
        }
      }

      return {
        ...prev,
        exp,
        level,
        expToNext,
        maxHp,
        maxMana,
        hp,
        mana,
        gold: prev.gold + task.goldReward,
        taskPoints: prev.taskPoints + task.pointsReward,
        activeTaskId: null,
        taskKills: 0,
        completedTasks: nextCompleted
      };
    });
  }, [addToast]);

  // ── Hunt Tasks: Buy Shop Item (Etapa 5 - Grizzly Adams) ─────────
  const handleBuyTaskShopItem = useCallback((itemId: string) => {
    const item = TASK_SHOP_ITEMS_BY_ID[itemId];
    if (!item) return;

    setPlayer(prev => {
      if (prev.taskPoints < item.cost) {
        addToast(`⚠️ Not enough Task Points! (Need ${item.cost} TP)`, 'warning');
        return prev;
      }

      addToast(`🛒 Purchased and equipped ${item.name}!`, 'info');
      return {
        ...prev,
        taskPoints: prev.taskPoints - item.cost,
        equipment: {
          ...prev.equipment,
          [item.slot]: itemId
        }
      };
    });
  }, [addToast]);

  // ── Blessings: Buy Blessing (Etapa 5 - Blessings) ──────────────
  const handleBuyBlessing = useCallback((blessingId: number) => {
    setPlayer(prev => {
      const cost = getBlessingCost(prev.level);
      if (prev.gold < cost) {
        addToast(`⚠️ Not enough gold! (Need ${cost}g)`, 'warning');
        return prev;
      }
      if (prev.blessings[blessingId]) return prev;

      const nextBlessings = [...prev.blessings];
      nextBlessings[blessingId] = true;

      addToast(`✨ Received the blessing of ${BLESSINGS_DATA[blessingId]?.name}!`, 'info');
      return {
        ...prev,
        gold: prev.gold - cost,
        blessings: nextBlessings
      };
    });
  }, [addToast]);

  // ── Blessings: Buy All Blessings (Etapa 5 - Blessings) ──────────
  const handleBuyAllBlessings = useCallback(() => {
    setPlayer(prev => {
      const cost = getBlessingCost(prev.level);
      const missingCount = prev.blessings.filter(b => !b).length;
      const totalCost = cost * missingCount;

      if (prev.gold < totalCost) {
        addToast(`⚠️ Not enough gold! (Need ${totalCost}g)`, 'warning');
        return prev;
      }

      addToast(`✨ Received all 5 blessings! You are fully protected against death.`, 'info');
      return {
        ...prev,
        gold: prev.gold - totalCost,
        blessings: [true, true, true, true, true]
      };
    });
  }, [addToast]);

  // ── Prestige ─────────────────────────────────────────────────
  const handlePrestige = useCallback(() => {
    const newPrestige: PrestigeState = {
      ...prestige,
      count: prestige.count + 1,
      points: prestige.points + 1,
      totalPointsEarned: prestige.totalPointsEarned + 1,
    };
    const mults = computePrestigeMultipliers(newPrestige);

    // Reset player
    const resetPlayer: Player = {
      ...INITIAL_PLAYER,
      maxHp: INITIAL_PLAYER.maxHp + mults.hpBonus,
      hp: INITIAL_PLAYER.maxHp + mults.hpBonus,
    };

    setPrestige(newPrestige);
    setPlayer(resetPlayer);
    setCurrentZoneId('rotworms_darashia');
    setCurrentMonsterId('rotworm_liberty');
    spawnMonster('rotworm_liberty');
    setIsRunning(false);
    setShowPrestige(false);
    addToast(`♾️ Prestige #${newPrestige.count}! You gained 1 Prestige Point.`, 'prestige');

    // Add prestige log
    setCombatLog(prev => appendLogs(prev, [{
      id: uuidv4(), timestamp: Date.now(),
      message: `♾️ PRESTIGE! You have been reborn for the ${newPrestige.count}. time. Permanent bonuses carry over.`,
      type: 'prestige',
    }]));
  }, [prestige, spawnMonster, addToast]);

  const handleSpendPrestigePoint = useCallback((newState: PrestigeState) => {
    setPrestige(newState);
  }, []);

  // ── New Game ────────────────────────────────────────────────
  const handleNewGame = () => {
    resetGame();
    if (typeof onReset === 'function') {
      onReset();
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="simulator-root">
      {/* Save indicator */}
      {saveToast && (
        <div className="save-indicator">{saveToast}</div>
      )}

      {/* Action bar */}
      <div className="action-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="game-logo">⚔️ Idle Tibia</span>
          <span style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 4 }}>
            {player.name} · {player.vocation} · Level {player.level}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button className="bar-btn" onClick={() => { doSave(); setSaveToast('💾 Saved!'); setTimeout(() => setSaveToast(''), 2000); }} id="btn-manual-save">
            💾 Save
          </button>
          <button className="bar-btn danger" onClick={handleNewGame} id="btn-reset">
            🔄 New Game
          </button>
        </div>
      </div>

      <div className="simulator-grid">
        <PlayerPanel
          player={player}
          onOpenShop={() => setShowShop(true)}
        />
        <CombatArena
          player={player}
          monster={monster}
          combatLog={combatLog}
          isRunning={isRunning}
          totalKills={totalKills}
          currentZoneId={currentZoneId}
          currentMonsterId={currentMonsterId}
          playerLevel={player.level}
          floatEvents={floatEvents}
          onToggleCombat={handleToggleCombat}
          onSelectZone={handleSelectZone}
          onSelectMonster={handleSelectMonster}
          onActivateMantra={handleActivateMantra}
          onSelectRune={handleSelectRune}
        />
        <RightPanel
          player={player}
          totalKills={totalKills}
          doubleHits={doubleHits}
          lootHistory={lootHistory}
          sessionTime={sessionTime}
          totalGoldEarned={totalGoldEarned}
          achievements={achievements}
          prestige={prestige}
          onSellLoot={handleSellAll}
          onOpenAchievements={() => setShowAchievements(true)}
          onOpenBestiary={() => setShowBestiary(true)}
          onOpenPrestige={() => setShowPrestige(true)}
          onOpenForge={() => setShowForge(true)}
          onOpenTasks={() => setShowTasks(true)}
        />
      </div>

      {/* Modals */}
      {showShop && (
        <ShopPanel
          player={player}
          onClose={() => setShowShop(false)}
          onBuy={handleBuy}
          onBuySupply={handleBuySupply}
          onBuyBlessing={handleBuyBlessing}
          onBuyAllBlessings={handleBuyAllBlessings}
        />
      )}
      {showAchievements && (
        <AchievementsPanel
          achievements={achievements}
          onClose={() => setShowAchievements(false)}
        />
      )}
      {showBestiary && (
        <BestiaryPanel
          bestiary={bestiary}
          onUpdateBestiary={setBestiary}
          onClose={() => setShowBestiary(false)}
        />
      )}
      {showPrestige && (
        <PrestigeModal
          prestige={prestige}
          playerLevel={player.level}
          onClose={() => setShowPrestige(false)}
          onPrestige={handlePrestige}
          onSpendPoint={handleSpendPrestigePoint}
        />
      )}
      {showForge && (
        <ForgePanel
          player={player}
          onClose={() => setShowForge(false)}
          onSellMaterial={handleSellMaterial}
          onApplyImbuement={handleApplyImbuement}
        />
      )}
      {showTasks && (
        <TasksPanel
          player={player}
          onClose={() => setShowTasks(false)}
          onAcceptTask={handleAcceptTask}
          onCancelTask={handleCancelTask}
          onClaimReward={handleClaimTaskReward}
          onBuyShopItem={handleBuyTaskShopItem}
        />
      )}

      {/* Toast notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
};

export default CombatSimulator;
