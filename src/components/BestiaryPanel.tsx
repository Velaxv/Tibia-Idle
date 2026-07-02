// ============================================================
// BestiaryPanel.tsx — Bestiary & Charm System Modal
// ============================================================
import React, { useState } from 'react';
import type { BestiaryEntry } from '../types/bestiary';
import { MONSTERS, ZONES } from '../constants/gameData';
import { CHARM_DEFS, CHARM_DEFS_BY_ID } from '../constants/bestiaryData';
import { getTotalCharmPoints, assignCharm, milestoneProgress } from '../engine/bestiary';
import { MILESTONES } from '../types/bestiary';
import '../styles/BestiaryPanel.css';

interface Props {
  bestiary: Record<string, BestiaryEntry>;
  onUpdateBestiary: (updated: Record<string, BestiaryEntry>) => void;
  onClose: () => void;
}

const BestiaryPanel: React.FC<Props> = ({ bestiary, onUpdateBestiary, onClose }) => {
  const [selectedMonsterId, setSelectedMonsterId] = useState<string>(Object.keys(MONSTERS)[0]);

  // Calculate Spent points
  const spentPoints = Object.values(bestiary).reduce((sum, entry) => {
    if (entry.assignedCharmId) {
      const charm = CHARM_DEFS_BY_ID[entry.assignedCharmId];
      if (charm) return sum + charm.cost;
    }
    return sum;
  }, 0);

  const totalPoints = getTotalCharmPoints(bestiary);
  const availablePoints = totalPoints - spentPoints;

  const selectedMonster = MONSTERS[selectedMonsterId];
  const selectedEntry = bestiary[selectedMonsterId] || {
    monsterId: selectedMonsterId,
    kills: 0,
    milestone1Done: false,
    milestone2Done: false,
    milestone3Done: false,
    assignedCharmId: null,
  };

  const isCompleted = selectedEntry.kills >= MILESTONES[2];

  const handleAssignCharm = (charmId: string) => {
    const charm = CHARM_DEFS_BY_ID[charmId];
    if (!charm || charm.cost > availablePoints) return;
    const updated = assignCharm(bestiary, selectedMonsterId, charmId);
    onUpdateBestiary(updated);
  };

  const handleRemoveCharm = () => {
    const updated = assignCharm(bestiary, selectedMonsterId, null);
    onUpdateBestiary(updated);
  };

  return (
    <div className="bestiary-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="bestiary-modal" id="bestiary-modal">
        {/* Header */}
        <div className="bestiary-header">
          <div className="bestiary-title">
            📖 Bestiary & Charms
            <span className="bestiary-points-summary">
              Available Charm Points: <span>{availablePoints}</span> / {totalPoints}
            </span>
          </div>
          <button className="bestiary-close-btn" onClick={onClose} id="btn-close-bestiary">✕</button>
        </div>

        {/* Layout */}
        <div className="bestiary-layout">
          {/* Left Column: Monster List */}
          <div className="bestiary-list-column">
            <div className="bestiary-column-label">Creatures</div>
            <div className="bestiary-list">
              {Object.values(MONSTERS).map(monster => {
                const entry = bestiary[monster.id] || { kills: 0 };
                const isSelected = monster.id === selectedMonsterId;
                const zone = ZONES[monster.zoneId];

                // Progress count
                let completedMilestones = 0;
                if (entry.kills >= MILESTONES[0]) completedMilestones++;
                if (entry.kills >= MILESTONES[1]) completedMilestones++;
                if (entry.kills >= MILESTONES[2]) completedMilestones++;

                return (
                  <button
                    key={monster.id}
                    className={`bestiary-item ${isSelected ? 'active' : ''} ${completedMilestones === 3 ? 'completed' : ''}`}
                    onClick={() => setSelectedMonsterId(monster.id)}
                    id={`bestiary-item-${monster.id}`}
                  >
                    <span className="bestiary-item-sprite">
                      {monster.sprite.includes('.') || monster.sprite.startsWith('/') ? (
                        <img src={monster.sprite} alt={monster.name} />
                      ) : (
                        monster.sprite
                      )}
                    </span>
                    <div className="bestiary-item-info">
                      <div className="bestiary-item-name-row">
                        <span className="bestiary-item-name">{monster.name}</span>
                        {entry.assignedCharmId && (
                          <span className="bestiary-item-charm-indicator" title={`Charm assigned: ${CHARM_DEFS_BY_ID[entry.assignedCharmId]?.name}`}>
                            {CHARM_DEFS_BY_ID[entry.assignedCharmId]?.emoji}
                          </span>
                        )}
                      </div>
                      <div className="bestiary-item-meta">
                        <span>{zone?.name || 'Unknown Zone'}</span>
                        <span>{entry.kills} kills</span>
                      </div>
                    </div>
                    <div className="bestiary-item-milestones">
                      <span className={`milestone-dot ${completedMilestones >= 1 ? 'done' : ''}`} />
                      <span className={`milestone-dot ${completedMilestones >= 2 ? 'done' : ''}`} />
                      <span className={`milestone-dot ${completedMilestones >= 3 ? 'done' : ''}`} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Creature details & Charm Slot */}
          <div className="bestiary-details-column">
            {selectedMonster ? (
              <div className="bestiary-details-page">
                {/* Header Card */}
                <div className="creature-header-card" style={{ '--creature-color': selectedMonster.color } as React.CSSProperties}>
                  <div className="creature-sprite-box">
                    {selectedMonster.sprite.includes('.') || selectedMonster.sprite.startsWith('/') ? (
                      <img src={selectedMonster.sprite} alt={selectedMonster.name} className="creature-big-sprite" />
                    ) : (
                      <span className="creature-big-emoji">{selectedMonster.sprite}</span>
                    )}
                  </div>
                  <div className="creature-identity">
                    <div className="creature-name">{selectedMonster.name}</div>
                    <div className="creature-kills-total">Total Kills: <span>{selectedEntry.kills}</span></div>
                  </div>
                </div>

                {/* Progress Indicators */}
                <div className="milestones-progress-section">
                  <div className="section-label">Bestiary Milestones</div>
                  <div className="milestones-bars">
                    {MILESTONES.map((target, idx) => {
                      const done = selectedEntry.kills >= target;
                      const progress = done ? 100 : Math.round(milestoneProgress(selectedEntry.kills, idx as any) * 100);
                      
                      return (
                        <div key={target} className={`milestone-progress-row ${done ? 'done' : ''}`}>
                          <div className="milestone-label-row">
                            <span className="milestone-desc">Milestone {idx + 1} ({target} kills)</span>
                            <span className="milestone-points">+{idx === 0 ? 1 : idx === 1 ? 2 : 3} Charm Points</span>
                          </div>
                          <div className="milestone-bar-track">
                            <div className="milestone-bar-fill" style={{ width: `${progress}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Creature Stats (requires Milestone 1) */}
                <div className="creature-stats-section">
                  <div className="section-label">Creature Stats</div>
                  {selectedEntry.kills >= MILESTONES[0] ? (
                    <div className="creature-stats-grid">
                      <div className="creature-stat-box">
                        <span className="val">{selectedMonster.hp}</span>
                        <span className="lbl">HP</span>
                      </div>
                      <div className="creature-stat-box">
                        <span className="val">{selectedMonster.minDmg}-{selectedMonster.maxDmg}</span>
                        <span className="lbl">Damage</span>
                      </div>
                      <div className="creature-stat-box">
                        <span className="val">{selectedMonster.expReward}</span>
                        <span className="lbl">EXP</span>
                      </div>
                      <div className="creature-stat-box">
                        <span className="val">{selectedMonster.lootTable.length}</span>
                        <span className="lbl">Loot Count</span>
                      </div>
                    </div>
                  ) : (
                    <div className="locked-details-warning">
                      🔒 Defeat this creature <span>{MILESTONES[0] - selectedEntry.kills}</span> more times to unlock statistics.
                    </div>
                  )}
                </div>

                {/* Charm Assignment (requires Milestone 3 / completed bestiary) */}
                <div className="creature-charms-section">
                  <div className="section-label">Assigned Charm</div>
                  {!isCompleted ? (
                    <div className="locked-details-warning">
                      🔒 Complete all milestones (250 kills) to unlock Charm assignment for this creature.
                    </div>
                  ) : (
                    <div className="charm-slot-management">
                      {selectedEntry.assignedCharmId ? (
                        <div className="assigned-charm-card">
                          <span className="charm-card-emoji">{CHARM_DEFS_BY_ID[selectedEntry.assignedCharmId]?.emoji}</span>
                          <div className="charm-card-info">
                            <div className="charm-card-name">{CHARM_DEFS_BY_ID[selectedEntry.assignedCharmId]?.name}</div>
                            <div className="charm-card-desc">{CHARM_DEFS_BY_ID[selectedEntry.assignedCharmId]?.description}</div>
                          </div>
                          <button className="remove-charm-btn" onClick={handleRemoveCharm}>Remove</button>
                        </div>
                      ) : (
                        <div className="charms-assigner">
                          <div className="assigner-instructions">Select a charm to assign to this creature:</div>
                          <div className="charms-list-selection">
                            {CHARM_DEFS.map(charm => {
                              const canAfford = availablePoints >= charm.cost;
                              return (
                                <button
                                  key={charm.id}
                                  className={`charm-select-btn ${!canAfford ? 'disabled' : ''}`}
                                  disabled={!canAfford}
                                  onClick={() => handleAssignCharm(charm.id)}
                                  title={charm.description}
                                >
                                  <span className="emoji">{charm.emoji}</span>
                                  <div className="info">
                                    <div className="name">{charm.name}</div>
                                    <div className="cost">{charm.cost} CP</div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="empty-details-state">Select a creature from the list.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BestiaryPanel;
