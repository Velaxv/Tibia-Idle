import React, { useState } from 'react';
import type { Player } from '../types/game';
import type { EquipmentSlot } from '../types/equipment';
import { SHOP_ITEMS, SUPPLY_ITEMS } from '../constants/shopData';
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
  onBuySupply: (supplyId: string, quantity: number) => void;
}

const ShopPanel: React.FC<Props> = ({ player, onClose, onBuy, onBuySupply }) => {
  const [shopMode, setShopMode] = useState<'equipment' | 'supplies'>('equipment');
  const [activeSlot, setActiveSlot] = useState<EquipmentSlot | 'all'>('all');

  const filtered = (activeSlot === 'all'
    ? SHOP_ITEMS
    : SHOP_ITEMS.filter(i => i.slot === activeSlot)
  ).filter(i => !(i as any).taskReward);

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

        {/* Shop Mode Tabs */}
        <div className="shop-mode-tabs" style={{ display: 'flex', gap: 10, marginBottom: 12, paddingBottom: 8, borderBottom: '1px solid var(--border-dim)' }}>
          <button
            className={`mode-tab ${shopMode === 'equipment' ? 'active' : ''}`}
            onClick={() => setShopMode('equipment')}
            style={{
              padding: '6px 14px',
              borderRadius: '6px',
              border: '1px solid var(--border-dim)',
              background: shopMode === 'equipment' ? 'rgba(99,102,241,0.2)' : 'transparent',
              color: shopMode === 'equipment' ? 'var(--indigo-400)' : 'var(--text-secondary)',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '12px'
            }}
          >
            🛡️ Equipment
          </button>
          <button
            className={`mode-tab ${shopMode === 'supplies' ? 'active' : ''}`}
            onClick={() => setShopMode('supplies')}
            style={{
              padding: '6px 14px',
              borderRadius: '6px',
              border: '1px solid var(--border-dim)',
              background: shopMode === 'supplies' ? 'rgba(99,102,241,0.2)' : 'transparent',
              color: shopMode === 'supplies' ? 'var(--indigo-400)' : 'var(--text-secondary)',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '12px'
            }}
          >
            🧪 Supplies
          </button>
        </div>

        {shopMode === 'equipment' ? (
          <>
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
          </>
        ) : (
          /* Supplies Grid */
          <div className="shop-items-grid">
            {SUPPLY_ITEMS.map(item => {
              const currentStock = player.supplies?.[item.id as keyof typeof player.supplies] ?? 0;
              const canBuy1 = canAfford(item.price);
              const canBuy10 = canAfford(item.price * 10);
              const canBuy100 = canAfford(item.price * 100);

              return (
                <div key={item.id} className="shop-item-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div className="shop-item-top">
                      <div className="shop-item-emoji tier-1" style={{ filter: item.id === 'manaPotion' ? 'hue-rotate(220deg)' : 'none' }}>
                        {item.emoji}
                      </div>
                      <div className="shop-item-meta">
                        <div className="shop-item-name">{item.name}</div>
                        <div className="shop-item-tier">Consumable · Stock: {currentStock}</div>
                      </div>
                    </div>
                    <div className="shop-item-desc" style={{ marginTop: 8 }}>{item.description}</div>
                  </div>

                  <div className="shop-item-footer" style={{ flexDirection: 'column', gap: 8, marginTop: 12 }}>
                    <div className="shop-item-price" style={{ alignSelf: 'flex-start' }}>
                      🪙 {item.price} each
                    </div>
                    <div className="buy-supply-buttons" style={{ display: 'flex', gap: 6, width: '100%' }}>
                      <button
                        className={`shop-buy-btn ${canBuy1 ? 'can-buy' : 'disabled'}`}
                        disabled={!canBuy1}
                        onClick={() => canBuy1 && onBuySupply(item.id, 1)}
                        style={{ flex: 1, padding: '6px 0', fontSize: '11px' }}
                      >
                        +1
                      </button>
                      <button
                        className={`shop-buy-btn ${canBuy10 ? 'can-buy' : 'disabled'}`}
                        disabled={!canBuy10}
                        onClick={() => canBuy10 && onBuySupply(item.id, 10)}
                        style={{ flex: 1, padding: '6px 0', fontSize: '11px' }}
                      >
                        +10
                      </button>
                      <button
                        className={`shop-buy-btn ${canBuy100 ? 'can-buy' : 'disabled'}`}
                        disabled={!canBuy100}
                        onClick={() => canBuy100 && onBuySupply(item.id, 100)}
                        style={{ flex: 1, padding: '6px 0', fontSize: '11px' }}
                      >
                        +100
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShopPanel;
