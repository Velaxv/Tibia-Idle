// ============================================================
// RightPanel.tsx v2 — Sell loot, achievements link
// ============================================================
import React from 'react';
import type { Player, LootHistoryEntry } from '../types/game';
import type { Achievement } from '../types/achievements';
import type { PrestigeState } from '../types/prestige';
import { PRESTIGE_LEVEL_REQ } from '../constants/gameData';
import '../styles/RightPanel.css';

const ITEM_IMAGES: Record<string, string> = {
  'gold coin': '/items/gold_coin.gif',
  'cheese': '/items/cheese.gif',
  'meat': '/items/meat.gif',
  'carrion worm fang': '/items/carrion_worm_fang.gif',
  'carrion fang': '/items/carrion_worm_fang.gif',
};

const RARITY_COLORS = {
  common:   'var(--text-muted)',
  uncommon: 'var(--indigo-400)',
  rare:     'var(--violet-400)',
};

const RARITY_DOTS = { common: '🟤', uncommon: '🔵', rare: '🟣' };

function formatDuration(secs: number): string {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

interface Props {
  player: Player;
  totalKills: number;
  doubleHits: number;
  lootHistory: LootHistoryEntry[];
  sessionTime: number;
  totalGoldEarned: number;
  achievements: Achievement[];
  prestige: PrestigeState;
  onSellLoot: () => void;
  onOpenAchievements: () => void;
  onOpenBestiary: () => void;
  onOpenPrestige: () => void;
  onOpenForge: () => void;
  onOpenTasks: () => void;
}

const RightPanel: React.FC<Props> = ({
  player, totalKills, doubleHits, lootHistory, sessionTime,
  totalGoldEarned, achievements, prestige,
  onSellLoot, onOpenAchievements, onOpenBestiary, onOpenPrestige, onOpenForge, onOpenTasks,
}) => {
  const kph = sessionTime > 0 ? Math.round((totalKills / sessionTime) * 3600) : 0;
  const goldPerHour = sessionTime > 0 ? Math.round((totalGoldEarned / sessionTime) * 3600) : 0;
  const unlockedAch = achievements.filter(a => a.unlocked).length;

  // Pending sell value
  const unsoldItems = lootHistory.filter(e => !e.sold);
  const pendingSellValue = unsoldItems.reduce(
    (sum, e) => sum + e.items.reduce((s, i) => s + i.sellValue, 0), 0
  );

  return (
    <div className="right-panel">
      {/* Kill tracker */}
      <div className="side-card glass-card">
        <div className="side-card-title"><span className="side-card-title-icon">☠️</span>Kill Tracker</div>
        <div className="kill-count">{totalKills}</div>
        <div className="kill-label">Total Kills</div>
        <div className="kills-per-hour">⚡ {kph.toLocaleString()} kills/hour</div>
      </div>

      {/* Double hit */}
      <div className="side-card glass-card">
        <div className="side-card-title"><span className="side-card-title-icon">⚡</span>Double Hit Procs</div>
        <div className="double-hit-section">
          <div className="double-hit-count">{doubleHits}</div>
          <div className="double-hit-sublabel">
            20%+ chance · {totalKills > 0 ? Math.round((doubleHits / totalKills) * 100) : 0}% of kills
          </div>
        </div>
      </div>

      {/* Session stats */}
      <div className="side-card glass-card">
        <div className="side-card-title"><span className="side-card-title-icon">📊</span>Session Stats</div>
        <div className="session-stats">
          {[
            { icon: '⏱️', label: 'Duration',   value: formatDuration(sessionTime), color: '' },
            { icon: '⭐', label: 'Gold Earned', value: totalGoldEarned.toLocaleString() + 'g', color: 'var(--amber-400)' },
            { icon: '💰', label: 'Gold/hour',  value: goldPerHour.toLocaleString() + 'g', color: 'var(--amber-400)' },
            { icon: '♾️', label: 'Prestiges',  value: String(prestige.count), color: 'var(--indigo-400)' },
          ].map(row => (
            <div className="session-stat-row" key={row.label}>
              <div className="session-stat-label">
                <span className="session-stat-label-icon">{row.icon}</span>{row.label}
              </div>
              <div className="session-stat-value" style={row.color ? { color: row.color } : {}}>{row.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Loot feed */}
      <div className="side-card glass-card">
        <div className="side-card-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span><span className="side-card-title-icon">🎁</span>Recent Loot</span>
          {pendingSellValue > 0 && (
            <button className="sell-all-btn" onClick={onSellLoot} id="btn-sell-all">
              Sell All +{pendingSellValue}g
            </button>
          )}
        </div>
        <div className="loot-feed" id="loot-feed">
          {lootHistory.length === 0 && (
            <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: '12px 0' }}>
              No loot yet. Start combat!
            </div>
          )}
          {lootHistory.slice(0, 20).map(entry => (
            <div key={entry.id} className={`loot-entry ${entry.sold ? 'sold' : ''}`}>
              <span className="loot-entry-icon">{entry.sold ? '✅' : '🪤'}</span>
              <span className="loot-entry-text">
                {entry.items.length > 0
                  ? entry.items.map(i => {
                      const imgUrl = ITEM_IMAGES[i.name.toLowerCase()];
                      return (
                        <span key={i.name} style={{ color: RARITY_COLORS[i.rarity], marginRight: 6, display: 'inline-flex', alignItems: 'center' }}>
                          {imgUrl ? (
                            <img src={imgUrl} alt={i.name} style={{ width: 14, height: 14, marginRight: 2, imageRendering: 'pixelated' }} />
                          ) : (
                            <span style={{ marginRight: 2 }}>{RARITY_DOTS[i.rarity]}</span>
                          )}
                          {i.name}
                        </span>
                      );
                    })
                  : 'nothing'
                }
              </span>
              {entry.gold > 0 && (
                <span className="loot-entry-gold" style={{ display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                  +{entry.gold}
                  <img src="/items/gold_coin.gif" alt="g" style={{ width: 12, height: 12, imageRendering: 'pixelated' }} />
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Achievements */}
      <div className="side-card glass-card">
        <div className="side-card-title"><span className="side-card-title-icon">🏆</span>Achievements</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 700, color: 'var(--amber-400)' }}>
            {unlockedAch}<span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 400 }}>/{achievements.length}</span>
          </div>
          <button className="ach-open-btn" onClick={onOpenAchievements} id="btn-open-achievements">
            View All →
          </button>
        </div>
        <div style={{ height: 6, borderRadius: 99, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
          <div style={{
            height: '100%', borderRadius: 99,
            background: 'linear-gradient(90deg, var(--amber-500), var(--amber-400))',
            width: `${achievements.length > 0 ? (unlockedAch / achievements.length) * 100 : 0}%`,
            transition: 'width 0.5s ease',
          }} />
        </div>
      </div>

      {/* Bestiary */}
      <div className="side-card glass-card">
        <div className="side-card-title"><span className="side-card-title-icon">📖</span>Bestiary</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            Track kills & unlock charms
          </div>
          <button className="ach-open-btn" onClick={onOpenBestiary} id="btn-open-bestiary">
            View →
          </button>
        </div>
      </div>

      {/* Forge */}
      <div className="side-card glass-card">
        <div className="side-card-title"><span className="side-card-title-icon">🔨</span>Depot Forge</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            Imbue equipment & sell materials
          </div>
          <button className="ach-open-btn" onClick={onOpenForge} id="btn-open-forge">
            Forge →
          </button>
        </div>
      </div>

      {/* Hunt Tasks */}
      <div className="side-card glass-card">
        <div className="side-card-title">
          <span className="side-card-title-icon">📋</span>Hunt Tasks
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            {player.activeTaskId ? `Active task: ${player.taskKills} kills` : 'Accept Grizzly Adams tasks'}
          </div>
          <button className="ach-open-btn" onClick={onOpenTasks} id="btn-open-tasks">
            Tasks →
          </button>
        </div>
      </div>

      {/* Prestige */}
      <div className="side-card glass-card" style={{
        background: player.level >= PRESTIGE_LEVEL_REQ
          ? 'rgba(99,102,241,0.08)'
          : undefined,
        borderColor: player.level >= PRESTIGE_LEVEL_REQ
          ? 'rgba(99,102,241,0.4)'
          : undefined,
      }}>
        <div className="side-card-title"><span className="side-card-title-icon">♾️</span>Prestige</div>
        <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12, lineHeight: 1.5 }}>
          {player.level >= PRESTIGE_LEVEL_REQ
            ? '✨ You can Prestige! Reset and gain permanent bonuses.'
            : `Reach level ${PRESTIGE_LEVEL_REQ} to unlock Prestige. (Lv.${player.level}/${PRESTIGE_LEVEL_REQ})`
          }
        </div>
        <button
          className={`prestige-open-btn ${player.level >= PRESTIGE_LEVEL_REQ ? 'ready' : ''}`}
          onClick={onOpenPrestige}
          id="btn-open-prestige"
        >
          {player.level >= PRESTIGE_LEVEL_REQ ? '⚡ Open Prestige' : `🔒 Level ${PRESTIGE_LEVEL_REQ} required`}
        </button>
      </div>
    </div>
  );
};

export default RightPanel;
