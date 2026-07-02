import React from 'react';
import type { Player } from '../types/game';
import { HUNT_TASKS, TASK_SHOP_ITEMS } from '../constants/tasksData';
import '../styles/TasksPanel.css';

interface Props {
  player: Player;
  onClose: () => void;
  onAcceptTask: (taskId: string) => void;
  onCancelTask: () => void;
  onClaimReward: () => void;
  onBuyShopItem: (itemId: string) => void;
}

const TasksPanel: React.FC<Props> = ({
  player,
  onClose,
  onAcceptTask,
  onCancelTask,
  onClaimReward,
  onBuyShopItem,
}) => {
  const activeTask = HUNT_TASKS.find(t => t.id === player.activeTaskId);
  const taskProgressPct = activeTask
    ? Math.min(100, (player.taskKills / activeTask.killsRequired) * 100)
    : 0;

  const isCompleted = activeTask && player.taskKills >= activeTask.killsRequired;

  return (
    <div className="tasks-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="tasks-modal">
        {/* Header */}
        <div className="tasks-header">
          <div className="tasks-title">📋 Grizzly Adams Caça & Tasks</div>
          <div className="tasks-points-badge">
            ✨ {player.taskPoints} Task Points (TP)
          </div>
          <button className="tasks-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="tasks-layout">
          {/* Left Column: Tasks Board */}
          <div className="tasks-board">
            <div className="tasks-subtitle">📜 Hunt Task Missions</div>

            {/* Active Task Banner */}
            {activeTask ? (
              <div className={`active-task-card ${isCompleted ? 'completed' : ''}`}>
                <div className="active-task-header">
                  <div className="active-task-meta">
                    <span className="active-task-tag">ACTIVE TASK</span>
                    <span className="active-task-title">{activeTask.name}</span>
                  </div>
                  <span className="active-task-emoji">{activeTask.emoji}</span>
                </div>
                <p className="active-task-desc">{activeTask.description}</p>
                <div className="active-task-progress-row">
                  <span className="progress-text">
                    Kills: {player.taskKills} / {activeTask.killsRequired}
                  </span>
                  <span className="progress-pct">{Math.floor(taskProgressPct)}%</span>
                </div>
                <div className="active-task-bar-container">
                  <div className="active-task-bar" style={{ width: `${taskProgressPct}%` }} />
                </div>
                <div className="active-task-actions">
                  {isCompleted ? (
                    <button className="claim-reward-btn" onClick={onClaimReward}>
                      🏆 Claim Rewards (+{activeTask.pointsReward} TP)
                    </button>
                  ) : (
                    <button className="cancel-task-btn" onClick={onCancelTask}>
                      Cancel Task
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="no-active-task-card">
                <span>No active task! Select one from the list below.</span>
              </div>
            )}

            {/* Tasks List */}
            <div className="tasks-scroll-list">
              {HUNT_TASKS.map(task => {
                const isCurrent = player.activeTaskId === task.id;
                const completedCount = player.completedTasks[task.id] ?? 0;

                return (
                  <div key={task.id} className={`task-row ${isCurrent ? 'current' : ''}`}>
                    <div className="task-row-left">
                      <span className="task-row-emoji">{task.emoji}</span>
                      <div className="task-row-meta">
                        <span className="task-row-name">{task.name}</span>
                        <span className="task-row-desc">{task.description}</span>
                        <div className="task-row-rewards">
                          <span>🪙 {task.goldReward}g</span>
                          <span>🌟 {task.expReward} EXP</span>
                          <span>✨ +{task.pointsReward} TP</span>
                          {completedCount > 0 && (
                            <span className="completed-badge">✓ Done: {completedCount}x</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="task-row-actions">
                      {!player.activeTaskId ? (
                        <button className="accept-task-btn" onClick={() => onAcceptTask(task.id)}>
                          Accept
                        </button>
                      ) : isCurrent ? (
                        <span className="active-status-label">Active</span>
                      ) : (
                        <button className="accept-task-btn disabled" disabled>
                          Locked
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Adams Shop */}
          <div className="tasks-shop">
            <div className="tasks-subtitle">🧸 Grizzly Adams Shop</div>
            <div className="tasks-shop-list">
              {TASK_SHOP_ITEMS.map(item => {
                const isEquipped = Object.values(player.equipment).includes(item.id);
                const canAfford = player.taskPoints >= item.cost;
                const meetsLvl = player.level >= item.levelReq;

                return (
                  <div key={item.id} className="shop-item-card">
                    <div className="shop-item-header">
                      <span className="shop-item-emoji">{item.emoji}</span>
                      <div className="shop-item-meta">
                        <span className="shop-item-name">{item.name}</span>
                        <span className="shop-item-slot">{item.slot.toUpperCase()} slot</span>
                      </div>
                    </div>
                    <p className="shop-item-desc">{item.description}</p>
                    <div className="shop-item-footer">
                      <span className="shop-item-cost">✨ {item.cost} TP</span>
                      {isEquipped ? (
                        <span className="equipped-badge">✓ Equipped</span>
                      ) : (
                        <button
                          className={`buy-task-item-btn ${canAfford && meetsLvl ? 'active' : 'disabled'}`}
                          disabled={!canAfford || !meetsLvl}
                          onClick={() => onBuyShopItem(item.id)}
                        >
                          {!meetsLvl ? `Lvl ${item.levelReq}` : 'Buy & Equip'}
                        </button>
                      )}
                    </div>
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

export default TasksPanel;
