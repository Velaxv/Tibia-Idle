import React, { useState } from 'react';
import type { Player } from '../types/game';
import { MATERIAL_ITEMS } from '../constants/shopData';
import '../styles/ForgePanel.css';

interface Props {
  player: Player;
  onClose: () => void;
  onSellMaterial: (materialName: string, quantity: number) => void;
  onApplyImbuement: (slot: 'weapon' | 'armor' | 'helmet' | 'shield', type: 'vampirism' | 'void' | 'strike' | 'protection') => void;
}

type ImbType = 'vampirism' | 'void' | 'strike' | 'protection';
type ImbSlot = 'weapon' | 'armor' | 'helmet' | 'shield';

interface Recipe {
  name: string;
  desc: string;
  goldCost: number;
  allowedSlots: ImbSlot[];
  mats: Record<string, number>;
}

const IMBUEMENT_RECIPES: Record<ImbType, Recipe> = {
  vampirism: {
    name: 'Vampirism (Life Leech)',
    desc: 'Heals for +4% of all physical and spell damage dealt.',
    goldCost: 200,
    allowedSlots: ['weapon', 'armor'],
    mats: { 'carrion worm fang': 5 }
  },
  void: {
    name: 'Void (Mana Leech)',
    desc: 'Restores +3% of all damage dealt as mana.',
    goldCost: 200,
    allowedSlots: ['weapon', 'helmet'],
    mats: { 'worm gut': 10 }
  },
  strike: {
    name: 'Strike (Critical Hit)',
    desc: '+10% chance to land a critical strike dealing +50% extra damage.',
    goldCost: 400,
    allowedSlots: ['weapon'],
    mats: { 'wolf tooth': 5, 'iron ore': 5 }
  },
  protection: {
    name: 'Protection (Defense Bonus)',
    desc: 'Mitigates an additional +5 damage flat from incoming hits.',
    goldCost: 300,
    allowedSlots: ['armor', 'shield'],
    mats: { 'bear paw': 5, 'piece of marble': 5 }
  }
};

const ForgePanel: React.FC<Props> = ({ player, onClose, onSellMaterial, onApplyImbuement }) => {
  const [selectedSlot, setSelectedSlot] = useState<ImbSlot>('weapon');
  const [selectedType, setSelectedType] = useState<ImbType>('vampirism');

  const recipe = IMBUEMENT_RECIPES[selectedType];
  const equippedItem = player.equipment[selectedSlot];

  // Helper to check if player meets mats
  const checkMats = () => {
    for (const mat in recipe.mats) {
      const owned = player.materials[mat] ?? 0;
      const req = recipe.mats[mat];
      if (owned < req) return false;
    }
    return player.gold >= recipe.goldCost;
  };

  const canCraft = checkMats() && equippedItem !== null;

  return (
    <div className="forge-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="forge-modal">
        {/* Header */}
        <div className="forge-header">
          <div className="forge-title">🔨 Depot Forge & Stash</div>
          <button className="forge-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="forge-layout">
          {/* Left Panel: Depot Stash */}
          <div className="forge-depot">
            <div className="forge-subtitle">📦 Depot Chest (Creature Products)</div>
            <div className="depot-list">
              {(Object.entries(MATERIAL_ITEMS) as [string, { sellValue: number; emoji: string }][]).map(([id, info]) => {
                const count = player.materials[id] ?? 0;
                return (
                  <div key={id} className="depot-item-row">
                    <div className="depot-item-left">
                      <span className="depot-item-emoji">{info.emoji}</span>
                      <div className="depot-item-meta">
                        <span className="depot-item-name">{id}</span>
                        <span className="depot-item-qty">Stashed: {count}</span>
                      </div>
                    </div>
                    <div className="depot-item-actions">
                      <button
                        className="depot-sell-btn"
                        disabled={count < 1}
                        onClick={() => onSellMaterial(id, 1)}
                      >
                        Sell 1 (🪙{info.sellValue})
                      </button>
                      <button
                        className="depot-sell-btn"
                        disabled={count < 5}
                        onClick={() => onSellMaterial(id, 5)}
                      >
                        Sell 5
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Panel: Imbue Station */}
          <div className="forge-imbue">
            <div className="forge-subtitle">⚙️ Imbuing Shrine</div>

            {/* Select Slot */}
            <div className="shrine-section">
              <label className="shrine-label">Select Equipment Slot:</label>
              <div className="shrine-slots-grid">
                {(['weapon', 'shield', 'armor', 'helmet'] as ImbSlot[]).map(slot => {
                  const active = selectedSlot === slot;
                  const item = player.equipment[slot];
                  const imb = player.imbuements[slot];

                  return (
                    <button
                      key={slot}
                      className={`shrine-slot-card ${active ? 'active' : ''}`}
                      onClick={() => setSelectedSlot(slot)}
                    >
                      <span className="shrine-slot-icon">
                        {slot === 'weapon' ? '⚔️' : slot === 'shield' ? '🛡' : slot === 'armor' ? '🧥' : '⛑️'}
                      </span>
                      <div className="shrine-slot-info">
                        <span className="shrine-slot-name">{slot.toUpperCase()}</span>
                        <span className="shrine-slot-equipped">
                          {item ? item.replace(/_/g, ' ') : 'Empty'}
                        </span>
                        {imb && (
                          <span className="shrine-slot-imb">
                            ({imb.type} · {imb.ticksRemaining * 2}s)
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Select Imbuement Type */}
            <div className="shrine-section" style={{ marginTop: '16px' }}>
              <label className="shrine-label">Select Imbuement Type:</label>
              <div className="shrine-recipes-grid">
                {(Object.keys(IMBUEMENT_RECIPES) as ImbType[]).map(type => {
                  const active = selectedType === type;
                  const r = IMBUEMENT_RECIPES[type];
                  const allowed = r.allowedSlots.includes(selectedSlot);

                  return (
                    <button
                      key={type}
                      className={`shrine-recipe-card ${active ? 'active' : ''} ${!allowed ? 'dimmed' : ''}`}
                      onClick={() => setSelectedType(type)}
                    >
                      <span className="recipe-emoji">
                        {type === 'vampirism' ? '🧛' : type === 'void' ? '🌌' : type === 'strike' ? '💥' : '🛡️'}
                      </span>
                      <div className="recipe-meta">
                        <span className="recipe-name">{r.name}</span>
                        <span className="recipe-desc">{r.desc}</span>
                        {!allowed && (
                          <span className="recipe-warning">⚠️ Cannot apply to {selectedSlot}</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Recipe Details & Craft */}
            <div className="shrine-recipe-details">
              <div className="details-header">Materials Required:</div>
              <div className="details-mats-list">
                <div className="details-mat-row">
                  <span>🪙 Gold Coins</span>
                  <span className={player.gold >= recipe.goldCost ? 'text-green' : 'text-red'}>
                    {player.gold} / {recipe.goldCost}g
                  </span>
                </div>
                {Object.entries(recipe.mats).map(([id, req]) => {
                  const owned = player.materials[id] ?? 0;
                  const ok = owned >= req;
                  const emoji = MATERIAL_ITEMS[id]?.emoji || '📦';
                  return (
                    <div key={id} className="details-mat-row">
                      <span>{emoji} {id}</span>
                      <span className={ok ? 'text-green' : 'text-red'}>
                        {owned} / {req}
                      </span>
                    </div>
                  );
                })}
              </div>

              {!equippedItem && (
                <div className="shrine-error-msg">⚠️ You must equip an item in this slot to imbue it!</div>
              )}

              <button
                className={`shrine-craft-btn ${canCraft ? 'active' : 'disabled'}`}
                disabled={!canCraft}
                onClick={() => onApplyImbuement(selectedSlot, selectedType)}
              >
                🔨 Imbue Equipment
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default ForgePanel;
