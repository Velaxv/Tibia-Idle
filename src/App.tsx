import React from 'react'
import { useGameStore } from './store/useGameStore'
import { CharacterSelection } from './components/CharacterSelection'

const App: React.FC = () => {
  const { gameState, player, resetGame } = useGameStore()

  return (
    <div className="app-container">
      {gameState === 'SELECTION' ? (
        <CharacterSelection />
      ) : (
        <div className="combat-placeholder-container">
          <div className="placeholder-card">
            <h1 className="placeholder-title">Combat Simulator</h1>
            <p className="placeholder-subtitle">
              Seu combate automático começará aqui.
            </p>
            
            {player && (
              <div className="player-preview">
                <p><strong>Nome:</strong> {player.name}</p>
                <p><strong>Vocação:</strong> {player.vocation}</p>
                <p><strong>HP:</strong> {player.hp} / {player.maxHp}</p>
                <p><strong>Mana:</strong> {player.mana} / {player.maxMana}</p>
                <p><strong>Capacidade:</strong> {player.capacity} oz</p>
              </div>
            )}

            <div className="actions">
              <button className="reset-button" onClick={resetGame}>
                Reset Character
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
