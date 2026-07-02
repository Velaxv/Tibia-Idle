import { useState } from 'react';
import CombatSimulator from './components/CombatSimulator';
import CharacterCreation from './components/CharacterCreation';
import { hasSave, saveGame, getInitialSave, resetGame } from './hooks/useSaveLoad';
import { VOCATIONS_CONFIG } from './constants/vocationsData';
import type { Vocation } from './types/game';
import './index.css';

function App() {
  const [hasCharacter, setHasCharacter] = useState<boolean>(() => hasSave());

  const handleCharacterCreated = (name: string, vocation: Vocation, weaponId?: string) => {
    const initialData = getInitialSave();
    const vocDef = VOCATIONS_CONFIG[vocation];
    
    // Apply vocation specifics
    initialData.player = {
      ...initialData.player,
      ...vocDef.initialPlayer,
      name,
      vocation,
    };

    // If knight selected a weapon, override primary skill and equipment
    if (vocation === 'Knight' && weaponId) {
      initialData.player.equipment.weapon = weaponId;
      if (weaponId === 'wooden_sword') {
        initialData.player.skills.sword = 10;
        vocDef.primarySkillKey = 'sword';
        vocDef.primarySkillLabel = 'Sword Fighting';
      } else if (weaponId === 'hand_axe') {
        initialData.player.skills.axe = 10;
        vocDef.primarySkillKey = 'axe';
        vocDef.primarySkillLabel = 'Axe Fighting';
      } else if (weaponId === 'club') {
        initialData.player.skills.club = 10;
        vocDef.primarySkillKey = 'club';
        vocDef.primarySkillLabel = 'Club Fighting';
      }
    }

    saveGame(initialData);
    setHasCharacter(true);
  };

  const handleReset = () => {
    resetGame();
    window.location.reload();
  };

  if (!hasCharacter) {
    return <CharacterCreation onComplete={handleCharacterCreated} />;
  }

  return <CombatSimulator onReset={handleReset} />;
}

export default App;
