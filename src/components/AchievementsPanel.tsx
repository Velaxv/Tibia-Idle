// ============================================================
// AchievementsPanel.tsx
// ============================================================
import React, { useState } from 'react';
import type { Achievement } from '../types/achievements';
import '../styles/AchievementsPanel.css';

type Category = 'all' | Achievement['category'];

const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'all',         label: '⚡ All' },
  { id: 'combat',      label: '⚔️ Combat' },
  { id: 'skill',       label: '🥊 Skill' },
  { id: 'progression', label: '⭐ Progression' },
  { id: 'economy',     label: '🪙 Economy' },
  { id: 'special',     label: '✨ Special' },
];

interface Props {
  achievements: Achievement[];
  onClose: () => void;
}

const AchievementsPanel: React.FC<Props> = ({ achievements, onClose }) => {
  const [cat, setCat] = useState<Category>('all');

  const filtered = cat === 'all'
    ? achievements
    : achievements.filter(a => a.category === cat);

  const unlocked = achievements.filter(a => a.unlocked).length;

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" id="achievements-modal">
        <div className="modal-header">
          <div className="modal-title">
            🏆 Achievements
            <span style={{ fontSize: 13, fontFamily: 'var(--font-mono)', color: 'var(--amber-400)', fontWeight: 400 }}>
              {unlocked}/{achievements.length}
            </span>
          </div>
          <button className="modal-close-btn" onClick={onClose} id="achievements-close-btn">✕</button>
        </div>

        <div className="ach-cat-tabs">
          {CATEGORIES.map(c => (
            <button
              key={c.id}
              className={`ach-cat-tab ${cat === c.id ? 'active' : ''}`}
              onClick={() => setCat(c.id)}
              id={`ach-cat-${c.id}`}
            >{c.label}</button>
          ))}
        </div>

        <div className="ach-grid">
          {filtered.map(ach => (
            <div key={ach.id} className={`ach-card ${ach.unlocked ? 'unlocked' : 'locked'}`} id={`ach-${ach.id}`}>
              {ach.unlocked && <div className="ach-unlock-check">✅</div>}
              <div className="ach-card-top">
                <div className="ach-emoji">{ach.emoji}</div>
                <div className="ach-info">
                  <div className="ach-name">{ach.name}</div>
                  <div className="ach-desc">{ach.description}</div>
                </div>
              </div>

              <div className="ach-progress-bar">
                <div
                  className="ach-progress-fill"
                  style={{ width: `${Math.round((ach.progress / ach.progressMax) * 100)}%` }}
                />
              </div>

              <div className="ach-footer">
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10 }}>
                  {ach.progress}/{ach.progressMax}
                </span>
                {ach.rewardGold > 0
                  ? <span className="ach-reward">+{ach.rewardGold}g</span>
                  : <span className="ach-reward" style={{ color: 'var(--text-muted)' }}>{ach.rewardDesc}</span>
                }
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AchievementsPanel;
