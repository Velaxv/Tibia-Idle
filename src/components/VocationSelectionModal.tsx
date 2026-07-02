import React, { useState } from 'react';
import { VOCATIONS_CONFIG, VOCATION_ORDER } from '../constants/vocationsData';
import type { Vocation } from '../types/game';

interface VocationSelectionModalProps {
  playerName: string;
  onSelect: (vocation: Vocation) => void;
}

const VocationSelectionModal: React.FC<VocationSelectionModalProps> = ({ playerName, onSelect }) => {
  const [selectedVocation, setSelectedVocation] = useState<Vocation | null>(null);

  // Exclude Rookie from the choices
  const choices = VOCATION_ORDER.filter(v => v !== 'Rookie');

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <h2>The Oracle speaks...</h2>
          <p>Ah, {playerName}! You have survived Rookgaard and reached Level 8. It is time to choose your destiny. What path will you follow?</p>
        </div>

        <div style={styles.grid}>
          {choices.map((voc) => {
            const def = VOCATIONS_CONFIG[voc];
            const isSelected = selectedVocation === voc;
            return (
              <div
                key={voc}
                onClick={() => setSelectedVocation(voc)}
                style={{
                  ...styles.card,
                  borderColor: isSelected ? def.color : 'var(--border-dim)',
                  background: isSelected ? def.gradient : 'var(--bg-base)',
                }}
              >
                <div style={styles.cardHeader}>
                  <span style={{ fontSize: '1.5rem', display: 'inline-flex', width: '24px', height: '24px', alignItems: 'center', justifyContent: 'center' }}>
                    {def.emoji.includes('.') || def.emoji.startsWith('/') ? (
                      <img src={def.emoji} alt={voc} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    ) : (
                      def.emoji
                    )}
                  </span>
                  <span style={{ color: '#fff', fontWeight: 'bold' }}>{voc}</span>
                </div>
                <div style={{ color: def.color, fontSize: '0.8rem', fontWeight: 600 }}>{def.tagline}</div>
                <p style={styles.cardDesc}>{def.description}</p>
                <div style={styles.stats}>
                  <div><strong>HP:</strong> +{def.levelUpStats.hp}/lvl</div>
                  <div><strong>MP:</strong> +{def.levelUpStats.mana}/lvl</div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => selectedVocation && onSelect(selectedVocation)}
          disabled={!selectedVocation}
          style={{
            ...styles.btn,
            opacity: selectedVocation ? 1 : 0.5,
            cursor: selectedVocation ? 'pointer' : 'not-allowed',
          }}
        >
          Confirm Destiny
        </button>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed' as const,
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0,0,0,0.85)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    backdropFilter: 'blur(4px)',
  },
  modal: {
    background: 'var(--bg-panel)',
    border: '2px solid var(--border-glow)',
    borderRadius: '12px',
    padding: '2rem',
    width: '90%',
    maxWidth: '800px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1.5rem',
    boxShadow: '0 0 40px rgba(139,92,246,0.3)',
  },
  header: {
    textAlign: 'center' as const,
    color: '#e2e8f0',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
  },
  card: {
    padding: '1rem',
    borderRadius: '8px',
    border: '2px solid var(--border-dim)',
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  cardDesc: {
    margin: 0,
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    lineHeight: 1.4,
    flex: 1,
  },
  stats: {
    fontSize: '0.75rem',
    color: '#94a3b8',
    display: 'flex',
    justifyContent: 'space-between',
    background: 'rgba(0,0,0,0.3)',
    padding: '4px 8px',
    borderRadius: '4px',
  },
  btn: {
    padding: '1rem',
    background: 'var(--accent-color)',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: 'bold',
    marginTop: '1rem',
  },
};

export default VocationSelectionModal;
