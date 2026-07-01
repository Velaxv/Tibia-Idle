import React, { useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';
import { CombatLog } from './CombatLog';
import { Heart, Zap, Sparkles, Coins, Backpack, Trophy, Skull } from 'lucide-react';
import BigNumber from 'bignumber.js';

export const CombatSimulator: React.FC = () => {
  const player = useGameStore((state) => state.player);
  const monster = useGameStore((state) => state.monster);
  const isDefeated = useGameStore((state) => state.isDefeated);
  const runCombatTurn = useGameStore((state) => state.runCombatTurn);
  const resetGame = useGameStore((state) => state.resetGame);

  const lastTickRef = useRef<number>(Date.now());
  const requestRef = useRef<number | null>(null);

  // Loop de Combate delta-time com requestAnimationFrame (2000ms)
  useEffect(() => {
    if (isDefeated || !player) {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
        requestRef.current = null;
      }
      return;
    }

    lastTickRef.current = Date.now();

    const loop = () => {
      const now = Date.now();
      const delta = now - lastTickRef.current;

      if (delta >= 2000) {
        runCombatTurn();
        // Corrige drift mantendo qualquer excedente de tempo
        lastTickRef.current = now - (delta % 2000);
      }

      requestRef.current = requestAnimationFrame(loop);
    };

    requestRef.current = requestAnimationFrame(loop);

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [runCombatTurn, isDefeated, player]);

  if (!player) return null;

  // Calculo de porcentagem de HP e Mana do Player
  const hpPercent = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
  const manaPercent = Math.max(0, Math.min(100, (player.mana / player.maxMana) * 100));

  // Calculo de porcentagem de HP do Rat
  const monsterHpPercent = monster
    ? Math.max(0, Math.min(100, (monster.hp / monster.maxHp) * 100))
    : 0;

  // Calculo do progresso de XP do Player
  const getXpProgress = () => {
    const lvl = player.level;
    const currentXp = new BigNumber(player.exp);
    const startXp = new BigNumber(50).multipliedBy(lvl).multipliedBy(lvl - 1);
    const endXp = new BigNumber(50).multipliedBy(lvl + 1).multipliedBy(lvl);
    const totalRequired = endXp.minus(startXp);
    const currentProgress = currentXp.minus(startXp);
    
    if (totalRequired.isZero()) return 0;
    const percent = currentProgress.dividedBy(totalRequired).multipliedBy(100).toNumber();
    return Math.max(0, Math.min(100, percent));
  };

  const xpProgress = getXpProgress();

  // Mapeamento de Skills
  const getVocationSkillDetails = () => {
    switch (player.vocation) {
      case 'KNIGHT':
        return { name: 'Melee Fighting', skill: player.skills.melee };
      case 'PALADIN':
        return { name: 'Distance Fighting', skill: player.skills.distance };
      case 'SORCERER':
      case 'DRUID':
        return { name: 'Magic Level', skill: player.skills.magicLevel };
      case 'MONK':
        return { name: 'Fist Fighting', skill: player.skills.fist };
      default:
        return { name: 'Melee Fighting', skill: player.skills.melee };
    }
  };

  const primarySkillDetails = getVocationSkillDetails();
  const shieldingSkill = player.skills.shielding;

  // Handler para confirmacao de reset
  const handleResetClick = () => {
    const confirmed = window.confirm('Reset Character: Are you sure you want to delete your progress?');
    if (confirmed) {
      resetGame();
    }
  };

  return (
    <div className="combat-simulator-container">
      {isDefeated ? (
        <div className="defeat-screen">
          <div className="defeat-card">
            <Skull className="defeat-icon" size={64} />
            <h1 className="defeat-title">Character Defeated</h1>
            <p className="defeat-text">You have been defeated. Choose a new vocation to start over.</p>
            <button className="select-vocation-btn" onClick={resetGame}>
              Select Vocation
            </button>
          </div>
        </div>
      ) : (
        <div className="simulator-grid">
          {/* LADO ESQUERDO: HUD PANELS */}
          <div className="hud-column">
            {/* CHARACTER PANEL */}
            <div className="hud-card character-card animate-fade-in">
              <div className="card-header">
                <div className="char-name-voc">
                  <h2>{player.name}</h2>
                  <span className="voc-badge">{player.vocation}</span>
                </div>
                <div className="level-badge">
                  <Trophy size={16} />
                  <span>Level {player.level}</span>
                </div>
              </div>

              <div className="card-body">
                {/* HP BAR */}
                <div className="stat-row">
                  <div className="stat-label">
                    <span className="stat-name">
                      <Heart size={16} className="text-red" /> Health
                    </span>
                    <span className="stat-values">{player.hp} / {player.maxHp}</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div 
                      className="progress-bar-fill bg-red transition-all" 
                      style={{ width: `${hpPercent}%` }}
                    />
                  </div>
                </div>

                {/* MANA BAR */}
                <div className="stat-row">
                  <div className="stat-label">
                    <span className="stat-name">
                      <Zap size={16} className="text-blue" /> Mana
                    </span>
                    <span className="stat-values">{player.mana} / {player.maxMana}</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div 
                      className="progress-bar-fill bg-blue transition-all" 
                      style={{ width: `${manaPercent}%` }}
                    />
                  </div>
                </div>

                {/* XP BAR */}
                <div className="stat-row">
                  <div className="stat-label">
                    <span className="stat-name">
                      <Sparkles size={16} className="text-yellow" /> Experience Progress
                    </span>
                    <span className="stat-values">{Math.round(xpProgress)}%</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div 
                      className="progress-bar-fill bg-yellow transition-all" 
                      style={{ width: `${xpProgress}%` }}
                    />
                  </div>
                  <div className="xp-raw-text">
                    Total XP: {player.exp}
                  </div>
                </div>
              </div>
            </div>

            {/* SKILLS PANEL */}
            <div className="hud-card skills-card animate-fade-in">
              <h3>Habilidades</h3>
              <div className="skills-grid">
                {/* PRIMARY SKILL */}
                <div className="skill-item">
                  <div className="skill-info">
                    <span className="skill-name">{primarySkillDetails.name}</span>
                    <span className="skill-lvl">Lvl {primarySkillDetails.skill.level}</span>
                  </div>
                  <div className="progress-bar-bg compact">
                    <div 
                      className="progress-bar-fill bg-yellow" 
                      style={{ width: `${primarySkillDetails.skill.progress}%` }}
                    />
                  </div>
                </div>

                {/* SHIELDING */}
                <div className="skill-item">
                  <div className="skill-info">
                    <span className="skill-name">Shielding</span>
                    <span className="skill-lvl">Lvl {shieldingSkill.level}</span>
                  </div>
                  <div className="progress-bar-bg compact">
                    <div 
                      className="progress-bar-fill bg-yellow" 
                      style={{ width: `${shieldingSkill.progress}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* AUXILIARY INFORMATION */}
              <div className="aux-info-grid">
                <div className="aux-item">
                  <Coins size={16} className="text-yellow" />
                  <span className="aux-label">Gold:</span>
                  <span className="aux-value">{player.gold} gp</span>
                </div>
                <div className="aux-item">
                  <Backpack size={16} className="text-muted" />
                  <span className="aux-label">Cap:</span>
                  <span className="aux-value">{player.capacity} oz</span>
                </div>
              </div>
            </div>

            {/* MONSTER PANEL */}
            {monster && (
              <div className="hud-card monster-card animate-fade-in">
                <div className="card-header">
                  <h3>Target: {monster.name}</h3>
                  <span className="monster-badge">Threat</span>
                </div>
                <div className="card-body">
                  <div className="stat-row">
                    <div className="stat-label">
                      <span className="stat-name">Health Bar</span>
                      <span className="stat-values">{monster.hp} / {monster.maxHp}</span>
                    </div>
                    <div className="progress-bar-bg">
                      <div 
                        className="progress-bar-fill bg-red transition-all" 
                        style={{ width: `${monsterHpPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* CONTROLS */}
            <div className="controls-panel">
              <button className="reset-button-danger" onClick={handleResetClick}>
                Reset Character
              </button>
            </div>
          </div>

          {/* LADO DIREITO: LOG DE COMBATE */}
          <div className="log-column">
            <CombatLog />
          </div>
        </div>
      )}
    </div>
  );
};
