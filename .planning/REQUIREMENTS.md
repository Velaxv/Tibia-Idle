# Requirements: Tibia Idle RPG MVP

**Defined:** 2026-07-01
**Core Value:** An engaging idle combat loop that starts immediately after character selection, correctly executing unique vocation mechanics and simulating authentic Tibia combat messages.

## v1 Requirements

Requirements for the initial release, mapped to roadmap phases.

### Game State & Selection

- [ ] **GAME-01**: Master game state coordinator in `App.tsx` managing navigation states (`'SELECTION'` vs `'PLAYING'`) and active player records.
- [ ] **CHAR-01**: Character selection screen displaying cards for the 5 vocations and triggering state updates.

### Vocation Attributes & Passives

- [ ] **KNIGHT-01**: Knight starting stats (High HP, low Mana, Melee skill) and passive capacity/Cap multiplier.
- [ ] **PALADIN-01**: Paladin starting stats (Balanced HP/Mana, Distance skill) and increased base damage passive.
- [ ] **SORCERER-01**: Sorcerer starting stats (High Mana, low HP, Magic Level skill) and area/turn offensive spell damage passive.
- [ ] **DRUID-01**: Druid starting stats (High Mana, low HP, Magic Level skill) and passive combat-triggered HP regeneration.
- [ ] **MONK-01**: Monk starting stats (Medium HP/Mana, Fist Fighting skill) and 20% double-hit chance passive.

### Combat Simulator Engine

- [ ] **COMB-01**: Automated combat engine executing calculations at a fixed 2-second tick interval using delta-time checks to prevent stale interval loops.
- [ ] **MONS-01**: Target Rat monster definition with specific HP, damage formulas, and experience yield.
- [ ] **LOG-01**: Tibia-style scrolling combat log showing damage dealt and lost, capped at 50-100 items to avoid UI lag.
- [ ] **DASH-01**: Dashboard rendering Player levels, current HP/Mana, active vocation, and skill levels.

### Persistence & Offline Progress

- [ ] **SAVE-01**: Local state persistence using web storage (`localStorage` or `localForage`) to save and reload character progress.
- [ ] **OFFL-01**: Offline progress calculator computing elapsed ticks on startup based on timestamp deltas to grant catch-up experience/levels.

## v2 Requirements

Deferred to a future release. Tracked but not in the current roadmap.

### Equipment & Inventory
- **EQIP-01**: Item equipment system (weapons, shields, armor) affecting combat stats.
- **EQIP-02**: Loot drop table from monsters to gain equipment.

### World & Monster Progression
- **PROG-01**: Multiple hunting grounds / maps to unlock.
- **PROG-02**: Diverse monster database (Spiders, Orcs, Dragons) with scaling difficulty.

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Multiplayer Interaction | MVP is entirely local and client-side to keep implementation focused. |
| Grid/Tile Movement | Character navigation is purely textual/idle; no graphical map exploration. |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| GAME-01 | Phase 1 | Pending |
| CHAR-01 | Phase 1 | Pending |
| KNIGHT-01 | Phase 1 | Pending |
| PALADIN-01 | Phase 1 | Pending |
| SORCERER-01 | Phase 1 | Pending |
| DRUID-01 | Phase 1 | Pending |
| MONK-01 | Phase 1 | Pending |
| COMB-01 | Phase 1 | Pending |
| MONS-01 | Phase 1 | Pending |
| LOG-01 | Phase 1 | Pending |
| DASH-01 | Phase 1 | Pending |
| SAVE-01 | Phase 2 | Pending |
| OFFL-01 | Phase 2 | Pending |

**Coverage:**
- v1 requirements: 13 total
- Mapped to phases: 13
- Unmapped: 0 ✓

---
*Requirements defined: 2026-07-01*
*Last updated: 2026-07-01 after initial definition*
