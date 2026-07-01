# Project Research Summary

**Project:** Tibia Idle RPG MVP
**Domain:** React TypeScript Idle Game
**Researched:** 2026-07-01
**Confidence:** HIGH

## Executive Summary

This project delivers a single-page React + TypeScript Idle RPG MVP based on Tibia's classic progression system. The game flow starts with character selection from five distinct vocations (Knight, Paladin, Sorcerer, Druid, Monk) and transitions into an automated 2-second combat loop against a Rat. The user interface includes player status displays and a classic scrolling Tibia combat log.

The research recommends utilizing React (v19) with Zustand (v5) for high-performance state management, as Zustand mutates game state outside the standard React rendering tree to avoid performance thrashing. Furthermore, a custom interval hook using delta-time comparisons is recommended to prevent timer throttling in background browser tabs, and a capped log buffer (e.g., maximum 50-100 entries) will prevent DOM slowdown.

Critical risks such as stale closures in `setInterval` and browser tab throttling are identified, with clear mitigation paths (Zustand state selectors, custom interval hooks, and time-delta arithmetic) mapped to Phase 1.

## Key Findings

### Recommended Stack

React combined with Zustand and TypeScript forms the core stack. Zustand is selected over Redux Toolkit for its minimal boilerplate and superior performance during rapid state updates.

**Core technologies:**
- **React (v19)**: UI library — standard component structure and reactivity.
- **Zustand (v5)**: Global State Management — lightweight state mutations with transient updates to prevent UI rendering bottleneck.
- **TypeScript (v5.5+)**: Type Safety — enforces interfaces for Player, Vocation, Monster, and game states.
- **bignumber.js (v11.1)**: Math Precision — avoids JavaScript floating-point errors on level up and exp thresholds.
- **localForage (v1.10)**: Storage — handles asynchronous IndexedDB state saving and loading.

### Expected Features

The MVP features focus strictly on vocation attributes, combat simulation, and feedback logging.

**Must have (table stakes):**
- Character creation/selection screen for 5 vocations.
- Combat simulator with a 2-second tick rate against a Rat.
- Vocation attributes and passive combat skills (Monk double hit, Druid self-regen, etc.).
- Classic Tibia scrolling combat log.
- HUD/Dashboard displaying Player stats and level.

**Should have (differentiating/polish):**
- Local state persistence (saving/loading).
- Offline progress calculation using timestamp deltas.

**Defer (v2+):**
- Multiplayer/online features.
- Grid movement and inventory equipment.

### Architecture Approach

The architecture uses a single-page React model with App.tsx acting as the coordinator and dispatcher. Core math and combat calculations are kept in pure utility functions to ensure ease of testing.

**Major components:**
1. **App (Global Coordinator)**: Controls routing state ('SELECTION' vs 'PLAYING') and manages character storage.
2. **CharacterSelection**: Renders vocation choice cards and triggers initialization callbacks.
3. **CombatSimulator**: Controls the combat cycle, active timers, and updates the combat log state.

### Critical Pitfalls

1. **Stale Closures in setInterval**: Standard React state within intervals retrieves old render data. Avoid by using functional state updates or Zustand.
2. **UI Thread Blocking by Logs**: Unbounded scrolling text lists lead to DOM performance lags. Avoid by capping log arrays at 50-100 entries.
3. **Tab Timer Throttling**: Browsers pause background tab intervals. Avoid by computing time differences (`Date.now() - lastSavedTimestamp`) to fast-forward progress when the tab is reopened.

## Implications for Roadmap

Suggested phase structure based on MVP goals and research findings:

### Phase 1: Core Engine & Vocation MVP
**Rationale:** Standardize the game engine, combat simulator, and vocation models to deliver the core gameplay loop.
**Delivers:** Working App.tsx, CharacterSelection.tsx, CombatSimulator.tsx with 2s tick interval, 5 vocation definitions, Monk's double-hit passive, and a classic Tibia-styled combat log.
**Addresses:** REQ-CHAR-01, REQ-GAME-01, REQ-COMBAT-01, REQ-KNIGHT-01, REQ-PALADIN-01, REQ-SORCERER-01, REQ-DRUID-01, REQ-MONK-01, REQ-LOG-01, REQ-UI-01
**Avoids:** Stale closures in setInterval.

### Phase 2: State Saving, Offline Progress & Polish
**Rationale:** Add quality-of-life enhancements, data persistence, and polish the user interface.
**Delivers:** localForage state saving, delta-time progress catch-up, capped log memory, and clean Tibia-styled theme.
**Uses:** localForage, Zustand, bignumber.js.
**Implements:** State serializer, delta-time calculator, CSS styling.

### Phase Ordering Rationale

- Initializing the core engine in Phase 1 ensures we have a fully testable game loop before introducing saving/loading features in Phase 2.
- Addressing the setInterval stale closure and tab throttling pitfalls first protects the game loop integrity from the start.

### Research Flags

Phases with standard patterns (skip research-phase):
- **Phase 1**: Highly standard React state and interval loop patterns.
- **Phase 2**: Standard web storage and CSS styling patterns.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | React + Zustand is well-established for web games. |
| Features | HIGH | Explicitly scoped in user request. |
| Architecture | HIGH | Simple single-page app components map well. |
| Pitfalls | HIGH | Standard browser behavior and React interval issues. |

**Overall confidence:** HIGH

### Gaps to Address

- **Vocation formulas scaling**: Balancing attributes and damage values will be refined during Phase 1 implementation.

## Sources

### Primary (HIGH confidence)
- Official React docs — hooks and state lifecycles.
- Zustand docs — transient updates and store creation.
- MDN Web Docs — setInterval, Visibility API, and background tab throttling.

---
*Research completed: 2026-07-01*
*Ready for roadmap: yes*
