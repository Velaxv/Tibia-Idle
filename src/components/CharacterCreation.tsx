import React, { useState } from 'react';
import { VOCATIONS_CONFIG, VOCATION_ORDER } from '../constants/vocationsData';
import type { Vocation } from '../types/game';

interface CharacterCreationProps {
  onComplete: (name: string, vocation: Vocation, weaponId?: string) => void;
}

const CharacterCreation: React.FC<CharacterCreationProps> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [selectedVocation, setSelectedVocation] = useState<Vocation | null>(null);
  const [selectedKnightWeapon, setSelectedKnightWeapon] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !selectedVocation) return;
    if (selectedVocation === 'Knight' && !selectedKnightWeapon) return;
    onComplete(name.trim(), selectedVocation, selectedKnightWeapon || undefined);
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Create Your Character</h1>
        <p style={styles.subtitle}>Choose your name and your destiny.</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Character Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter name..."
              style={styles.input}
              maxLength={15}
              required
            />
          </div>

          <div style={styles.grid}>
            {VOCATION_ORDER.map((voc) => {
              const def = VOCATIONS_CONFIG[voc];
              const isSelected = selectedVocation === voc;
              return (
                <div
                  key={voc}
                  onClick={() => {
                    setSelectedVocation(voc);
                    if (voc !== 'Knight') setSelectedKnightWeapon(null);
                  }}
                  style={{
                    ...styles.vocCard,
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
                  <div style={{ color: def.color, fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem' }}>{def.tagline}</div>
                  <p style={styles.cardDesc}>{def.description}</p>
                </div>
              );
            })}
          </div>

          {selectedVocation === 'Knight' && (
            <div style={styles.weaponSelection}>
              <h3 style={{ margin: '0 0 1rem 0', color: '#e2e8f0', textAlign: 'center' }}>Choose Your Weapon Path</h3>
              <div style={styles.weaponGrid}>
                <div 
                  onClick={() => setSelectedKnightWeapon('wooden_sword')}
                  style={{...styles.weaponBtn, borderColor: selectedKnightWeapon === 'wooden_sword' ? '#ef4444' : 'var(--border-dim)'}}
                >
                  🗡️ Sword
                </div>
                <div 
                  onClick={() => setSelectedKnightWeapon('hand_axe')}
                  style={{...styles.weaponBtn, borderColor: selectedKnightWeapon === 'hand_axe' ? '#ef4444' : 'var(--border-dim)'}}
                >
                  🪓 Axe
                </div>
                <div 
                  onClick={() => setSelectedKnightWeapon('club')}
                  style={{...styles.weaponBtn, borderColor: selectedKnightWeapon === 'club' ? '#ef4444' : 'var(--border-dim)'}}
                >
                  🏏 Club
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={!name.trim() || !selectedVocation || (selectedVocation === 'Knight' && !selectedKnightWeapon)}
            style={{
              ...styles.submitBtn,
              opacity: (!name.trim() || !selectedVocation || (selectedVocation === 'Knight' && !selectedKnightWeapon)) ? 0.5 : 1,
              cursor: (!name.trim() || !selectedVocation || (selectedVocation === 'Knight' && !selectedKnightWeapon)) ? 'not-allowed' : 'pointer',
            }}
          >
            Enter the World
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    padding: '2rem',
    background: 'var(--bg-base)',
  },
  card: {
    background: 'var(--bg-panel)',
    border: '1px solid var(--border-dim)',
    borderRadius: '12px',
    padding: '3rem',
    width: '100%',
    maxWidth: '900px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
  },
  title: {
    margin: '0 0 0.5rem 0',
    fontSize: '2rem',
    textAlign: 'center' as const,
    color: '#e2e8f0',
  },
  subtitle: {
    margin: '0 0 2rem 0',
    textAlign: 'center' as const,
    color: 'var(--text-muted)',
  },
  form: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '2rem',
    width: '100%',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem',
    alignItems: 'center',
  },
  label: {
    fontSize: '0.875rem',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.05em',
    color: 'var(--text-muted)',
  },
  input: {
    background: 'var(--bg-base)',
    border: '1px solid var(--border-dim)',
    color: '#fff',
    padding: '0.75rem 1rem',
    borderRadius: '6px',
    fontSize: '1.25rem',
    width: '100%',
    maxWidth: '300px',
    textAlign: 'center' as const,
    outline: 'none',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1rem',
  },
  vocCard: {
    padding: '1rem',
    borderRadius: '8px',
    border: '2px solid var(--border-dim)',
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'flex',
    flexDirection: 'column' as const,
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
  },
  weaponSelection: {
    background: 'rgba(0,0,0,0.2)',
    padding: '1.5rem',
    borderRadius: '8px',
    border: '1px dashed var(--border-dim)',
  },
  weaponGrid: {
    display: 'flex',
    justifyContent: 'center',
    gap: '1rem',
  },
  weaponBtn: {
    padding: '0.75rem 1.5rem',
    borderRadius: '6px',
    border: '2px solid var(--border-dim)',
    background: 'var(--bg-base)',
    color: '#e2e8f0',
    cursor: 'pointer',
    fontWeight: 'bold',
    transition: 'all 0.2s',
  },
  submitBtn: {
    background: 'var(--accent-color)',
    color: '#fff',
    border: 'none',
    padding: '1rem 2rem',
    fontSize: '1.25rem',
    fontWeight: 'bold',
    borderRadius: '8px',
    alignSelf: 'center',
    transition: 'opacity 0.2s',
  },
};

export default CharacterCreation;
