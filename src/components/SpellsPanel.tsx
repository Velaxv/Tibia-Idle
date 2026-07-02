// ============================================================
// SpellsPanel.tsx — Spellbook & Mantras HUD
// ============================================================
import React from 'react';
import type { Player } from '../types/game';
import { SPELLS_DATA } from '../constants/spellsData';
import { MANTRA_DEFS } from '../constants/mantrasData';
import { RUNES_DATA } from '../constants/runesData';
import '../styles/SpellsPanel.css';

interface Props {
  player: Player;
  onActivateMantra: (mantraId: string) => void;
  onSelectRune: (runeId: string | null) => void;
}

const SpellsPanel: React.FC<Props> = ({ player, onActivateMantra, onSelectRune }) => {
  const currentVocation = player.vocation;

  // Filter spells: Exura (shared) + Vocation-specific spell
  const relevantSpells = SPELLS_DATA.filter(spell => {
    if (spell.id === 'exura') return true;
    if (currentVocation === 'Knight' && spell.id === 'exori_infir') return true;
    if (currentVocation === 'Paladin' && spell.id === 'exori_con') return true;
    if (currentVocation === 'Sorcerer' && spell.id === 'exori_vis') return true;
    if (currentVocation === 'Druid' && spell.id === 'exori_tera') return true;
    if (currentVocation === 'Monk' && spell.id === 'exori_punch') return true;
    return false;
  });

  // Filter mantras: Shared ('all') + Vocation-specific
  const relevantMantras = MANTRA_DEFS.filter(mantra => {
    if (mantra.vocations === 'all') return true;
    if (Array.isArray(mantra.vocations) && mantra.vocations.includes(currentVocation)) return true;
    return false;
  });

  return (
    <div className="spells-mantras-panel glass-card">
      <div className="panel-title-row">
        <div className="panel-title"><span className="title-icon">🔮</span>Spellbook & Mantras</div>
        <div className="soul-badge" title="Soul Points (used to activate Mantras)">
          ✨ {player.soulPoints} / {player.maxSoulPoints} SP
        </div>
      </div>

      <div className="panel-sections">
        {/* ── Active Spells (Auto-cast) ── */}
        <div className="panel-section">
          <div className="section-header">Active Spells <span className="section-subtitle">(Auto-casts in combat)</span></div>
          <div className="spells-grid">
            {relevantSpells.map(spell => {
              const cooldown = player.spellCooldowns[spell.id] || 0;
              const isReady = cooldown === 0;
              const hasMana = player.mana >= spell.manaCost;

              return (
                <div key={spell.id} className={`spell-card ${!hasMana ? 'no-mana' : ''}`}>
                  <div className="spell-icon-wrapper">
                    <span className="spell-emoji">{spell.type === 'heal' ? '✨' : '💥'}</span>
                    {cooldown > 0 && (
                      <div className="cooldown-overlay" style={{ '--cooldown-pct': `${(cooldown / spell.cooldownTicks) * 100}%` } as React.CSSProperties}>
                        <span className="cooldown-num">{cooldown * 2}s</span>
                      </div>
                    )}
                  </div>
                  <div className="spell-info">
                    <div className="spell-name-row">
                      <span className="spell-name">{spell.name.split(' (')[0]}</span>
                      <span className="spell-cost">{spell.manaCost} MP</span>
                    </div>
                    <div className="spell-desc">{spell.description}</div>
                    <div className="spell-status-row">
                      <span className={`status-badge ${isReady ? 'ready' : 'cooldown'}`}>
                        {isReady ? 'Ready' : `Cooldown: ${cooldown * 2}s`}
                      </span>
                      {!hasMana && <span className="mana-warn">Low Mana</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Mantras (Manual Buffs) ── */}
        <div className="panel-section">
          <div className="section-header">Soul Mantras <span className="section-subtitle">(Click to activate)</span></div>
          <div className="mantras-grid">
            {relevantMantras.map(mantra => {
              const isActive = player.activeMantraId === mantra.id;
              const durationLeft = isActive ? player.mantraTicksRemaining : 0;
              const canAfford = player.soulPoints >= mantra.soulCost;

              return (
                <button
                  key={mantra.id}
                  className={`mantra-card ${isActive ? 'active' : ''} ${!canAfford && !isActive ? 'locked' : ''}`}
                  onClick={() => onActivateMantra(mantra.id)}
                  disabled={isActive}
                  title={isActive ? 'Mantra already active' : `Click to activate for ${mantra.soulCost} Soul Points`}
                >
                  <div className="mantra-icon-wrapper">
                    <span className="mantra-emoji">{mantra.emoji}</span>
                    {isActive && (
                      <div className="active-badge">
                        <span>{durationLeft * 2}s</span>
                      </div>
                    )}
                  </div>
                  <div className="mantra-info">
                    <div className="mantra-name-row">
                      <span className="mantra-name">{mantra.name}</span>
                      <span className="mantra-cost">{mantra.soulCost} SP</span>
                    </div>
                    <div className="mantra-desc">{mantra.description}</div>
                    <div className="mantra-status">
                      {isActive ? (
                        <span className="mantra-duration">Buff Active: {durationLeft * 2}s left</span>
                      ) : (
                        <span className={`mantra-cast-action ${canAfford ? 'ready' : 'cost-warn'}`}>
                          {canAfford ? 'Activate' : 'Need SP'}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Combat Runes (Auto-thrown) ── */}
        <div className="panel-section">
          <div className="section-header">Combat Runes <span className="section-subtitle">(Select one to auto-throw in combat)</span></div>
          <div className="mantras-grid">
            {RUNES_DATA.map(rune => {
              const count = player.supplies?.[rune.id as keyof typeof player.supplies] ?? 0;
              const isActive = player.activeRuneId === rune.id;
              const meetsLvl = player.level >= rune.levelReq;
              const cooldown = isActive ? player.runeCooldown : 0;

              return (
                <button
                  key={rune.id}
                  className={`mantra-card ${isActive ? 'active' : ''} ${!meetsLvl ? 'locked' : ''}`}
                  onClick={() => onSelectRune(isActive ? null : rune.id)}
                  disabled={!meetsLvl}
                  title={meetsLvl ? (isActive ? 'Click to deselect' : 'Click to select') : `Requires level ${rune.levelReq}`}
                >
                  <div className="mantra-icon-wrapper" style={{ filter: rune.id === 'hmmRune' ? 'hue-rotate(220deg)' : 'none' }}>
                    <span className="mantra-emoji">{rune.emoji}</span>
                    {cooldown > 0 && (
                      <div className="cooldown-overlay" style={{ background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'absolute', inset: 0, borderRadius: '50%' }}>
                        <span style={{ fontSize: '10px', color: '#fff', fontWeight: 600 }}>{cooldown * 2}s</span>
                      </div>
                    )}
                  </div>
                  <div className="mantra-info">
                    <div className="mantra-name-row">
                      <span className="mantra-name">{rune.name.split(' Rune')[0]}</span>
                      <span className="mantra-cost" style={{ color: count > 0 ? 'var(--emerald-400)' : 'var(--text-muted)' }}>
                        Stock: {count}
                      </span>
                    </div>
                    <div className="mantra-desc">{rune.description}</div>
                    <div className="mantra-status">
                      {!meetsLvl ? (
                        <span style={{ color: 'var(--red-400)', fontSize: '10px' }}>🔒 Requires Level {rune.levelReq}</span>
                      ) : isActive ? (
                        <span style={{ color: 'var(--amber-400)', fontSize: '10px', fontWeight: 600 }}>
                          {cooldown > 0 ? `⏳ Cooldown: ${cooldown * 2}s` : '✓ Selected'}
                        </span>
                      ) : (
                        <span className="mantra-cast-action ready">Select</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpellsPanel;
