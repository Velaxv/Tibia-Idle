// ============================================================
// ShopPanel.tsx — Equipment store modal
// ============================================================
import React, { useState } from 'react';
import type { Player } from '../types/game';
import type { EquipmentSlot } from '../types/equipment';
import { SHOP_ITEMS } from '../constants/shopData';
import { getEquipmentBonuses } from '../engine/combat';
import '../styles/ShopPanel.css';

const SLOT_LABELS: Record<EquipmentSlot, string> = {
  weapon: '⚔️ Weapon',
  shield: '🛡️ Shield',
  armor:  '🧥 Armor',
  helmet: '⛑️ Helmet',
  boots:  '👢 Boots',
  amulet: '📿 Amulet',
};
const TIER_LABELS = { 1: 'Common', 2: 'Uncommon', 3: 'Rare' };

interface Props {
  player: Player;
  onClose: () => void;
  onBuy: (itemId: string, slot: EquipmentSlot) => void;
}

const ShopPanel: React.FC<Props> = ({ player, onClose, onBuy }) => {
  const [activeSlot, setActiveSlot] = useState<EquipmentSlot | 'all'>('all');

  const filtered = activeSlot === 'all'
    ? SHOP_ITEMS
    : SHOP_ITEMS.filter(i => i.slot === activeSlot);

  const isEquipped  = (id: string) => Object.values(player.equipment).includes(id);
  const canAfford   = (price: number) => player.gold >= price;
  const meetsLevel  = (lvl: number) => player.level >= lvl;

  const eqBonus = getEquipmentBonuses(player);

  return (
    <div className="shop-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="shop-modal" id="shop-modal">
        {/* Header */}
        <div className="shop-header">
          <div className="shop-title">🏪 Shop</div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div className="shop-gold-display">🪙 {player.gold.toLocaleString()} gold</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {eqBonus.defense ? `-${eqBonus.defense} def` : ''}
              {eqBonus.maxHp ? ` +${eqBonus.maxHp}hp` : ''}
              {eqBonus.minDmg ? ` +${eqBonus.minDmg}/${eqBonus.maxDmg}dmg` : ''}
            </div>
            <button className="shop-close-btn" onClick={onClose} id="shop-close-btn">✕</button>
          </div>
        </div>

        {/* Slot tabs */}
        <div className="shop-slot-tabs">
          <button
            className={`slot-tab ${activeSlot === 'all' ? 'active' : ''}`}
            onClick={() => setActiveSlot('all')}
          >All</button>
          {(Object.entries(SLOT_LABELS) as [EquipmentSlot, string][]).map(([slot, label]) => (
            <button
              key={slot}
              className={`slot-tab ${activeSlot === slot ? 'active' : ''}`}
              onClick={() => setActiveSlot(slot)}
              id={`slot-tab-${slot}`}
            >{label}</button>
          ))}
        </div>

        {/* Items grid */}
        <div className="shop-items-grid">
          {filtered.map(item => {
            const equipped   = isEquipped(item.id);
            const affordable = canAfford(item.price);
            const levelOk    = meetsLevel(item.levelReq);
            const locked     = !levelOk;

            return (
              <div
                key={item.id}
                className={`shop-item-card ${equipped ? 'equipped-card' : ''} ${locked ? 'locked-item' : ''}`}
                id={`shop-item-${item.id}`}
              >
                {equipped && <div className="equipped-badge">Equipped</div>}
                {locked && !equipped && (
                  <div className="level-req-badge">Lv.{item.levelReq}</div>
                )}

                <div className="shop-item-top">
                  <div className={`shop-item-emoji tier-${item.tier}`}>{item.emoji}</div>
                  <div className="shop-item-meta">
                    <div className="shop-item-name">{item.name}</div>
                    <div className="shop-item-tier">{TIER_LABELS[item.tier]} · {SLOT_LABELS[item.slot]}</div>
                  </div>
                </div>

                <div className="shop-item-desc">{item.description}</div>

                <div className="shop-item-footer">
                  <div className={`shop-item-price ${!affordable && !equipped ? 'cant-afford' : ''}`}>
                    🪙 {item.price.toLocaleString()}
                  </div>
                  {equipped ? (
                    <button className="shop-buy-btn equipped" disabled>✓ Equipped</button>
                  ) : locked ? (
                    <button className="shop-buy-btn disabled" disabled>🔒 Locked</button>
                  ) : (
                    <button
                      className={`shop-buy-btn ${affordable ? 'can-buy' : 'disabled'}`}
                      disabled={!affordable}
                      onClick={() => affordable && onBuy(item.id, item.slot)}
                      id={`buy-btn-${item.id}`}
                    >
                      {affordable ? 'Buy' : 'No gold'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ShopPanel;
