// ============================================================
// ZoneSelector.tsx
// ============================================================
import React from 'react';
import { ZONES, ZONE_ORDER, MONSTERS } from '../constants/gameData';
import '../styles/ZoneSelector.css';

interface Props {
  currentZoneId: string;
  currentMonsterId: string;
  playerLevel: number;
  onSelectZone: (zoneId: string) => void;
  onSelectMonster: (monsterId: string) => void;
}

const ZoneSelector: React.FC<Props> = ({
  currentZoneId, currentMonsterId, playerLevel,
  onSelectZone, onSelectMonster,
}) => {
  const currentZone = ZONES[currentZoneId];

  return (
    <div className="zone-selector-wrapper">
      <div className="zone-selector-label">🗺️ Hunt Zone</div>

      {/* Zone cards */}
      <div className="zone-cards">
        {ZONE_ORDER.map(zid => {
          const zone = ZONES[zid];
          const locked = playerLevel < zone.levelReq;
          const active = zid === currentZoneId;

          return (
            <div
              key={zid}
              id={`zone-card-${zid}`}
              className={`zone-card ${active ? 'active' : ''} ${locked ? 'locked' : ''}`}
              style={{
                '--zone-color': zone.color,
                '--zone-gradient': zone.bgGradient,
              } as React.CSSProperties}
              onClick={() => !locked && onSelectZone(zid)}
              title={locked ? `Requires level ${zone.levelReq}` : zone.description}
            >
              {locked && <span className="zone-lock-icon">🔒</span>}
              <span className="zone-card-emoji">{zone.emoji}</span>
              <span className="zone-card-name">{zone.name}</span>
              <span className="zone-card-req">Lv.{zone.levelReq}+</span>
            </div>
          );
        })}
      </div>

      {/* Monster pills for current zone */}
      <div className="zone-monster-list">
        {currentZone.monsterIds.map(mid => {
          const m = MONSTERS[mid];
          if (!m) return null;
          return (
            <button
              key={mid}
              id={`monster-pill-${mid}`}
              className={`monster-pill ${currentMonsterId === mid ? 'active' : ''}`}
              onClick={() => onSelectMonster(mid)}
            >
              <span className="monster-pill-sprite">{m.sprite}</span>
              {m.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ZoneSelector;
