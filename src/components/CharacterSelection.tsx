import React, { useState } from 'react';
import { useGameStore } from '../store/useGameStore';
import { VocationType, VOCATION_CONFIGS } from '../types/game';
import { Shield, Target, Flame, Heart, Zap } from 'lucide-react';
import './CharacterSelection.css';

const VOCATION_ICONS: Record<VocationType, React.ComponentType<any>> = {
  KNIGHT: Shield,
  PALADIN: Target,
  SORCERER: Flame,
  DRUID: Heart,
  MONK: Zap,
};

export const CharacterSelection: React.FC = () => {
  const [selectedVocation, setSelectedVocation] = useState<VocationType | null>(null);
  const selectVocation = useGameStore((state) => state.selectVocation);

  const handleSelect = () => {
    if (selectedVocation) {
      selectVocation(selectedVocation);
    }
  };

  return (
    <div className="selection-container">
      <header className="selection-header">
        <h1 className="display-title">Tibia Idle RPG</h1>
        <p className="subtitle">
          Inicie sua jornada automática no mundo retrô de Tibia. Escolha uma vocação para começar.
        </p>
      </header>

      <div className="cards-grid">
        {(Object.keys(VOCATION_CONFIGS) as VocationType[]).map((type) => {
          const config = VOCATION_CONFIGS[type];
          const IconComponent = VOCATION_ICONS[type];
          const isSelected = selectedVocation === type;

          return (
            <div
              key={type}
              className={`vocation-card ${isSelected ? 'selected' : ''}`}
              onClick={() => setSelectedVocation(type)}
            >
              <div className="card-icon-wrapper">
                <IconComponent className="vocation-icon" size={32} />
              </div>
              <h2 className="vocation-name">{config.name}</h2>
              
              <div className="vocation-stats">
                <div className="stat-row">
                  <span className="stat-label">HP Inicial:</span>
                  <span className="stat-value hp">{config.baseHp}</span>
                </div>
                <div className="stat-row">
                  <span className="stat-label">Mana Inicial:</span>
                  <span className="stat-value mana">{config.baseMana}</span>
                </div>
                <div className="stat-row">
                  <span className="stat-label">Capacidade:</span>
                  <span className="stat-value cap">
                    {type === 'KNIGHT' ? `${config.baseCap * 1.5} oz` : `${config.baseCap} oz`}
                  </span>
                </div>
                <div className="stat-row">
                  <span className="stat-label">Skill Principal:</span>
                  <span className="stat-value skill">
                    {config.primarySkill === 'magicLevel' ? 'Magic Level' : config.primarySkill}
                  </span>
                </div>
              </div>

              <div className="passive-info">
                <h3 className="passive-title">{config.passiveName}</h3>
                <p className="passive-desc">{config.passiveDescription}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="selection-footer">
        {selectedVocation ? (
          <div className="selection-summary">
            <p className="summary-text">
              Você está prestes a selecionar a vocação:{' '}
              <strong className="highlight">{VOCATION_CONFIGS[selectedVocation].name}</strong>
            </p>
            <button className="cta-button animate-pulse" onClick={handleSelect}>
              Select Vocation
            </button>
          </div>
        ) : (
          <div className="empty-state">
            <h3 className="empty-title">No Character Active</h3>
            <p className="empty-body">
              Choose a vocation from the list below to begin your automated idle adventure.
            </p>
            <button className="cta-button disabled" disabled>
              Select Vocation
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
