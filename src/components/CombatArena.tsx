// ============================================================
// CombatArena.tsx v2 — FloatingNumbers, ZoneSelector, dynamic HP
// ============================================================
import React, { useRef, useEffect } from 'react';
import type { Player, Monster, CombatLogEntry } from '../types/game';
import { ZONES } from '../constants/gameData';
import ZoneSelector from './ZoneSelector';
import FloatingNumbers from './FloatingNumbers';
import type { FloatEvent } from './FloatingNumbers';
import SpellsPanel from './SpellsPanel';
import '../styles/CombatArena.css';

function formatTime(ms: number): string {
  return new Date(ms).toLocaleTimeString('pt-BR', {
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
}

function hpBarColor(pct: number): string {
  if (pct > 0.6) return 'linear-gradient(90deg, #10b981, #34d399)';
  if (pct > 0.3) return 'linear-gradient(90deg, #f59e0b, #fbbf24)';
  return 'linear-gradient(90deg, #ef4444, #f87171)';
}

interface Props {
  player: Player;
  monster: Monster;
  combatLog: CombatLogEntry[];
  isRunning: boolean;
  totalKills: number;
  currentZoneId: string;
  currentMonsterId: string;
  playerLevel: number;
  floatEvents: FloatEvent[];
  onToggleCombat: () => void;
  onSelectZone: (zoneId: string) => void;
  onSelectMonster: (monsterId: string) => void;
  onActivateMantra: (mantraId: string) => void;
  onSelectRune: (runeId: string | null) => void;
}

const CombatArena: React.FC<Props> = ({
  player, monster, combatLog, isRunning, totalKills,
  currentZoneId, currentMonsterId, playerLevel,
  floatEvents,
  onToggleCombat, onSelectZone, onSelectMonster, onActivateMantra, onSelectRune,
}) => {
  const logRef = useRef<HTMLDivElement>(null);
  const hpPct  = monster.maxHp > 0 ? monster.hp / monster.maxHp : 0;
  const isDying = hpPct < 0.2 && hpPct > 0;

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = 0;
  }, [combatLog]);

  const currentZone = ZONES[currentZoneId];
  const cardStyle: React.CSSProperties = {
    '--monster-glow': monster.color + '22',
  } as React.CSSProperties;

  if (currentZone?.bgImage) {
    cardStyle.backgroundImage = `linear-gradient(rgba(17, 24, 39, 0.88), rgba(17, 24, 39, 0.88)), url(${currentZone.bgImage})`;
    cardStyle.backgroundSize = 'cover';
    cardStyle.backgroundPosition = 'center';
  }

  return (
    <div className="arena-column">
      {/* ── Zone selector ── */}
      <div className="glass-card" style={{ padding: '18px 20px' }}>
        <ZoneSelector
          currentZoneId={currentZoneId}
          currentMonsterId={currentMonsterId}
          playerLevel={playerLevel}
          onSelectZone={onSelectZone}
          onSelectMonster={onSelectMonster}
        />
      </div>

      {/* ── Monster card ── */}
      <div
        className="monster-card glass-card"
        style={cardStyle}
      >
        {/* Floating numbers overlay */}
        <FloatingNumbers events={floatEvents} />

        <div className="monster-header">
          <div className="monster-title-group">
            <div className="monster-name">{monster.name}</div>
            <div className="monster-sub">Target · {currentZone?.name || monster.zoneId}</div>
          </div>
          <div
            className={`monster-sprite ${isDying ? 'dying' : ''}`}
            style={{ '--monster-color': monster.color, display: 'flex', alignItems: 'center', justifyContent: 'center' } as React.CSSProperties}
          >
            {monster.sprite.includes('.') || monster.sprite.startsWith('/') ? (
              <img src={monster.sprite} alt={monster.name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            ) : (
              monster.sprite
            )}
          </div>
        </div>

        <div className="monster-hp-bar">
          <div className="monster-hp-label">
            <span className="monster-hp-name">Hit Points</span>
            <span className="monster-hp-val">{monster.hp} / {monster.maxHp}</span>
          </div>
          <div className="monster-track">
            <div
              className="monster-fill"
              style={{
                width: `${hpPct * 100}%`,
                background: hpBarColor(hpPct),
              }}
            />
          </div>
        </div>
      </div>

      {/* ── Controls ── */}
      <div className="combat-controls">
        <button
          className={isRunning ? 'btn-stop' : 'btn-start'}
          onClick={onToggleCombat}
          id="btn-toggle-combat"
        >
          {isRunning ? '⏹ Stop Combat' : '⚔️ Start Combat'}
        </button>
      </div>

      {/* ── Stats strip ── */}
      <div className="combat-stats-strip">
        <div className="strip-stat">
          <div className="strip-stat-value">{totalKills}</div>
          <div className="strip-stat-label">Kills</div>
        </div>
        <div className="strip-stat">
          <div className="strip-stat-value">
            {isRunning
              ? <span style={{ color: 'var(--emerald-400)' }}>● Live</span>
              : <span style={{ color: 'var(--text-muted)' }}>○ Idle</span>
            }
          </div>
          <div className="strip-stat-label">Status</div>
        </div>
        <div className="strip-stat">
          <div className="strip-stat-value">{monster.expReward}</div>
          <div className="strip-stat-label">EXP/kill</div>
        </div>
      </div>

      {/* ── Spellbook & Mantras ── */}
      <SpellsPanel player={player} onActivateMantra={onActivateMantra} onSelectRune={onSelectRune} />

      {/* ── Combat Log ── */}
      <div className="combat-log-card glass-card">
        <div className="combat-log-header">
          <div className="combat-log-title">
            <span className="log-dot" />
            Combat Log
          </div>
          <div className="log-count-badge">{combatLog.length} entries</div>
        </div>
        <div className="combat-log-body" ref={logRef} id="combat-log-body">
          {combatLog.map(entry => (
            <div key={entry.id} className={`log-entry ${entry.type}`}>
              <span className="log-timestamp">{formatTime(entry.timestamp)}</span>
              <span className="log-text">{entry.message}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CombatArena;
