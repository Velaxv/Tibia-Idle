// ============================================================
// PlayerPanel.tsx v2 — with equipment slots
// ============================================================
import React from 'react';
import type { Player } from '../types/game';
import { SHOP_ITEMS_BY_ID } from '../constants/shopData';
import { getEquipmentBonuses } from '../engine/combat';
import { VOCATIONS_CONFIG, getPlayerPrimarySkillKey } from '../constants/vocationsData';
import '../styles/PlayerPanel.css';

interface Props {
  player: Player;
  onOpenShop: () => void;
}

function ProgressBar({ value, max, className }: { value: number; max: number; className: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="progress-track">
      <div className={`progress-fill ${className}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

const SLOT_ICONS: Record<string, string> = {
  weapon: '⚔️', shield: '🛡️', armor: '🧥', helmet: '⛑️', boots: '👢', amulet: '📿',
};

const PlayerPanel: React.FC<Props> = ({ player, onOpenShop }) => {
  const expPct = ((player.exp / player.expToNext) * 100).toFixed(1);
  const eqBonus = getEquipmentBonuses(player);
  const vocDef = VOCATIONS_CONFIG[player.vocation];

  const primarySkillKey = getPlayerPrimarySkillKey(player);
  const primarySkillVal = player.skills[primarySkillKey as keyof typeof player.skills] as number;
  const skillBonus = Math.floor(primarySkillVal / 5);
  const minDmg = player.baseMinDmg + skillBonus + (eqBonus.minDmg ?? 0);
  const maxDmg = player.baseMaxDmg + skillBonus + (eqBonus.maxDmg ?? 0);

  // Determine skills to render dynamically
  const skillsToRender = [
    { label: '🛡️ Shielding', level: player.skills.shielding, prog: player.skills.shieldingProgress },
    { label: '🔮 Magic Level', level: player.skills.magicLevel, prog: player.skills.magicLevelProgress },
  ];

  if (primarySkillKey === 'sword') {
    skillsToRender.unshift({ label: '🗡️ Sword Fighting', level: player.skills.sword, prog: player.skills.swordProgress });
  } else if (primarySkillKey === 'axe') {
    skillsToRender.unshift({ label: '🪓 Axe Fighting', level: player.skills.axe, prog: player.skills.axeProgress });
  } else if (primarySkillKey === 'club') {
    skillsToRender.unshift({ label: '🏏 Club Fighting', level: player.skills.club, prog: player.skills.clubProgress });
  } else if (primarySkillKey === 'distance') {
    skillsToRender.unshift({ label: '🏹 Distance Fighting', level: player.skills.distance, prog: player.skills.distanceProgress });
  } else {
    skillsToRender.unshift({ label: '👊 Fist Fighting', level: player.skills.fist, prog: player.skills.fistProgress });
  }

  return (
    <div className="player-panel glass-card">
      <div className="vocation-badge" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        <span style={{ display: 'inline-flex', width: '16px', height: '16px', alignItems: 'center', justifyContent: 'center' }}>
          {vocDef && (vocDef.emoji.includes('.') || vocDef.emoji.startsWith('/')) ? (
            <img src={vocDef.emoji} alt={player.vocation} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          ) : (
            vocDef?.emoji || '🥋'
          )}
        </span>
        {player.vocation}
      </div>

      <div className="char-header">
        <div className="char-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {vocDef && (vocDef.emoji.includes('.') || vocDef.emoji.startsWith('/')) ? (
            <img src={vocDef.emoji} alt={player.vocation} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          ) : (
            vocDef?.emoji || '🧘'
          )}
        </div>
        <div className="char-info">
          <div className="char-name">{player.name}</div>
          <div className="char-level" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '120px' }}>
            <span>Level {player.level}</span>
            {player.blessings && player.blessings.some(Boolean) && (
              <span className="char-blessings-dots" style={{ display: 'flex', gap: '3px' }} title={`${player.blessings.filter(Boolean).length} / 5 Blessings Active`}>
                {player.blessings.map((b, idx) => (
                  <span
                    key={idx}
                    style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      background: b ? 'var(--emerald-400)' : 'rgba(255,255,255,0.15)',
                      boxShadow: b ? '0 0 4px var(--emerald-400)' : 'none',
                      transition: 'all 0.2s ease'
                    }}
                  />
                ))}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Vitals */}
      <div>
        <div className="section-label">Vitals</div>
        <div className="vitals-group">
          <div className="vital-row">
            <div className="vital-label-row">
              <div className="vital-label"><span className="vital-icon hp" />Hit Points</div>
              <div className="vital-value">{player.hp} / {player.maxHp}</div>
            </div>
            <ProgressBar value={player.hp} max={player.maxHp} className="hp" />
          </div>
          <div className="vital-row">
            <div className="vital-label-row">
              <div className="vital-label"><span className="vital-icon mana" />Mana</div>
              <div className="vital-value">{player.mana} / {player.maxMana}</div>
            </div>
            <ProgressBar value={player.mana} max={player.maxMana} className="mana" />
          </div>
          <div className="vital-row">
            <div className="vital-label-row">
              <div className="vital-label"><span className="vital-icon soul" />Soul Points</div>
              <div className="vital-value">{player.soulPoints} / {player.maxSoulPoints}</div>
            </div>
            <ProgressBar value={player.soulPoints} max={player.maxSoulPoints} className="soul" />
          </div>
        </div>
      </div>

      {/* Supplies & Food Buff */}
      <div className="supplies-section">
        <div className="section-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Supplies</span>
          {player.foodTicksRemaining > 0 && (
            <span className="food-status-badge">
              🍗 {player.foodTicksRemaining * 2}s (+{player.foodRegenBonus}/tick)
            </span>
          )}
        </div>
        <div className="supplies-grid">
          <div className="supply-item-chip" title="Health Potions">
            <span className="supply-icon">🧪</span>
            <span className="supply-count">{player.supplies?.healthPotion ?? 0}</span>
          </div>
          <div className="supply-item-chip" title="Mana Potions">
            <span className="supply-icon" style={{ filter: 'hue-rotate(220deg)' }}>🧪</span>
            <span className="supply-count">{player.supplies?.manaPotion ?? 0}</span>
          </div>
          <div className="supply-item-chip" title="Meat">
            <span className="supply-icon">🍖</span>
            <span className="supply-count">{player.supplies?.meat ?? 0}</span>
          </div>
          <div className="supply-item-chip" title="Ham">
            <span className="supply-icon">🥩</span>
            <span className="supply-count">{player.supplies?.ham ?? 0}</span>
          </div>
          <div className="supply-item-chip" title="Blank Runes">
            <span className="supply-icon">⚪</span>
            <span className="supply-count">{player.supplies?.blankRune ?? 0}</span>
          </div>
          <div className="supply-item-chip" title="HMM Runes">
            <span className="supply-icon">🟣</span>
            <span className="supply-count">{player.supplies?.hmmRune ?? 0}</span>
          </div>
          <div className="supply-item-chip" title="GFB Runes">
            <span className="supply-icon">🟠</span>
            <span className="supply-count">{player.supplies?.gfbRune ?? 0}</span>
          </div>
          <div className="supply-item-chip" title="SD Runes">
            <span className="supply-icon">⚫</span>
            <span className="supply-count">{player.supplies?.sdRune ?? 0}</span>
          </div>
        </div>
      </div>

      {/* EXP */}
      <div className="exp-section">
        <div className="exp-label-row">
          <span className="exp-label">Experience</span>
          <span className="exp-pct">{expPct}%</span>
        </div>
        <ProgressBar value={player.exp} max={player.expToNext} className="exp" />
      </div>

      {/* Stats */}
      <div>
        <div className="section-label">Base Stats</div>
        <div className="stats-grid">
          <div className="stat-chip">
            <div className="stat-chip-value">
              {minDmg}
            </div>
            <div className="stat-chip-label">Min Dmg</div>
          </div>
          <div className="stat-chip">
            <div className="stat-chip-value">
              {maxDmg}
            </div>
            <div className="stat-chip-label">Max Dmg</div>
          </div>
          <div className="stat-chip">
            <div className="stat-chip-value">{player.maxHp + (eqBonus.maxHp ?? 0)}</div>
            <div className="stat-chip-label">Max HP</div>
          </div>
          <div className="stat-chip">
            <div className="stat-chip-value">{eqBonus.defense ?? 0}</div>
            <div className="stat-chip-label">Defense</div>
          </div>
        </div>
      </div>

      {/* Skills */}
      <div>
        <div className="section-label">Skills</div>
        <div className="skills-list">
          {skillsToRender.map(sk => (
            <div className="skill-row" key={sk.label}>
              <div className="skill-row-header">
                <div className="skill-name">{sk.label}</div>
                <div className="skill-level-badge">{sk.level}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <ProgressBar value={sk.prog} max={100} className="skill" />
                </div>
                <div className="skill-pct">{sk.prog.toFixed(1)}%</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Equipment */}
      <div>
        <div className="section-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Equipment</span>
          <button
            className="open-shop-btn"
            onClick={onOpenShop}
            id="btn-open-shop"
          >🏪 Shop</button>
        </div>
        <div className="equipment-slots">
          {(Object.entries(player.equipment) as [string, string | null][]).map(([slot, itemId]) => {
            const item = itemId ? SHOP_ITEMS_BY_ID[itemId] : null;
            const imb = player.imbuements[slot as keyof typeof player.imbuements];
            return (
              <div className="equip-slot" key={slot} onClick={onOpenShop} title={item?.name ?? `Empty ${slot}`}>
                <div className="equip-slot-icon">{item ? item.emoji : SLOT_ICONS[slot]}</div>
                <div className="equip-slot-info" style={{ width: '100%', overflow: 'hidden' }}>
                  <div className="equip-slot-name-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: '8px' }}>
                    <span className="equip-slot-name" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1 }}>
                      {item ? item.name : `— ${slot.charAt(0).toUpperCase() + slot.slice(1)}`}
                    </span>
                    {imb && (
                      <span className="equip-imb-badge" style={{ fontSize: '10px', background: 'rgba(16,185,129,0.15)', color: 'var(--emerald-400)', padding: '1px 6px', borderRadius: '4px', fontWeight: 600, whiteSpace: 'nowrap' }}>
                        {imb.type === 'vampirism' ? '🧛' : imb.type === 'void' ? '🌌' : imb.type === 'strike' ? '💥' : '🛡️'} {imb.ticksRemaining * 2}s
                      </span>
                    )}
                  </div>
                  {item && (
                    <div className="equip-slot-bonus">
                      {[
                        item.bonus.minDmg ? `+${item.bonus.minDmg}/${item.bonus.maxDmg}dmg` : '',
                        item.bonus.defense ? `-${item.bonus.defense}def` : '',
                        item.bonus.maxHp ? `+${item.bonus.maxHp}hp` : '',
                        item.bonus.maxMana ? `+${item.bonus.maxMana}mp` : '',
                      ].filter(Boolean).join(' ')}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Gold */}
      <div className="gold-row">
        <div className="gold-icon">🪙</div>
        <div className="gold-label">Gold</div>
        <div className="gold-value">{player.gold.toLocaleString()}</div>
      </div>
    </div>
  );
};

export default PlayerPanel;
