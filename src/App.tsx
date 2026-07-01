import React from 'react'
import { useGameStore } from './store/useGameStore'
import { CharacterSelection } from './components/CharacterSelection'
import { CombatSimulator } from './components/CombatSimulator'

const App: React.FC = () => {
  const { gameState } = useGameStore()

  return (
    <div className="app-container">
      {gameState === 'SELECTION' ? (
        <CharacterSelection />
      ) : (
        <CombatSimulator />
      )}
    </div>
  )
}

export default App
