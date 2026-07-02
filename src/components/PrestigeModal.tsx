// ============================================================
// PrestigeModal.tsx — Prestige & bonus spending UI
// ============================================================
import React from 'react';
import type { PrestigeState } from '../types/prestige';
import { PRESTIGE_BONUSES, computePrestigeMultipliers, spendPrestigePoint } from '../engine/prestige';
import { PRESTIGE_LEVEL_REQ } from '../constants/gameData';
import '../styles/AchievementsPanel.css';

interface Props {
  prestige: PrestigeState;
  playerLevel: number;
  onClose: () => void;
  onPrestige: () => void;
  onSpendPoint: (newState: PrestigeState) => void;
}

const PrestigeModal: React.FC<Props> = ({
  prestige, playerLevel, onClose, onPrestige, onSpendPoint,
}) => {
  const canPrestige = playerLevel >= PRESTIGE_LEVEL_REQ;
  const mults = computePrestigeMultipliers(prestige);

  const handleSpend = (bonusId: string) => {
    const next = spendPrestigePoint(prestige, bonusId);
    if (next) onSpendPoint(next);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box prestige-modal-box" id="prestige-modal">
        <div className="modal-header">
          <div className="modal-title">♾️ Prestige</div>
          <button className="modal-close-btn" onClick={onClose} id="prestige-close-btn">✕</button>
        </div>

        <div className="prestige-warning">
          ⚠️ Prestiging resets your <strong>level, EXP, skills, gold and equipment</strong> back to Level 1.
          You will gain <strong>1 Prestige Point</strong> to spend on permanent bonuses.
          Requires Level {PRESTIGE_LEVEL_REQ}.
        </div>

        <div className="prestige-content">
          {/* Points display */}
          <div className="prestige-points-display">
            <div>
              <div className="prestige-points-count">{prestige.points}</div>
              <div className="prestige-points-label">Unspent Prestige Points</div>
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: 12, lineHeight: 1.6 }}>
              Prestiges: <strong style={{ color: 'var(--indigo-400)' }}>{prestige.count}</strong><br/>
              EXP ×{mults.expMultiplier.toFixed(2)}<br/>
              Gold ×{mults.goldMultiplier.toFixed(2)}<br/>
              +{(mults.doubleHitBonus * 100).toFixed(0)}% Double Hit
            </div>
          </div>

          {/* Do prestige button */}
          <button
            className="prestige-do-btn"
            disabled={!canPrestige}
            onClick={onPrestige}
            id="btn-do-prestige"
          >
            {canPrestige
              ? `✨ Prestige Now (Level ${playerLevel}/${PRESTIGE_LEVEL_REQ})`
              : `🔒 Requires Level ${PRESTIGE_LEVEL_REQ} (currently ${playerLevel})`
            }
          </button>

          {/* Spend points */}
          <div className="prestige-spend-section">
            <div className="prestige-spend-title">Spend Prestige Points</div>
            <div className="prestige-bonuses-grid">
              {PRESTIGE_BONUSES.map(bonus => {
                const currentLevel = prestige.bonuses[bonus.id] ?? 0;
                const isMaxed = currentLevel >= bonus.maxLevel;
                const canBuy  = prestige.points >= bonus.costPerLevel && !isMaxed;

                return (
                  <div className="prestige-bonus-card" key={bonus.id} id={`prestige-bonus-${bonus.id}`}>
                    <div className="prestige-bonus-top">
                      <span className="prestige-bonus-emoji">{bonus.emoji}</span>
                      <div className="prestige-bonus-info">
                        <div className="prestige-bonus-name">{bonus.name}</div>
                        <div className="prestige-bonus-desc">{bonus.description}</div>
                      </div>
                      <div className="prestige-bonus-level">
                        {currentLevel}/{bonus.maxLevel}
                      </div>
                    </div>
                    <button
                      className={`prestige-bonus-buy-btn ${isMaxed ? 'maxed' : canBuy ? 'can-buy' : 'disabled'}`}
                      disabled={!canBuy}
                      onClick={() => handleSpend(bonus.id)}
                      id={`spend-btn-${bonus.id}`}
                    >
                      {isMaxed ? '★ Max' : `${bonus.costPerLevel} pt`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrestigeModal;
