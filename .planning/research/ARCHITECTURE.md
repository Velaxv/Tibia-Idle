# Architecture Research

**Domain:** React TypeScript Tibia-like Idle Game
**Researched:** 2026-07-01
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                          UI Layer                           │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────┐  ┌────────────────────┐  ┌──────────────────┐  │
│  │ App.tsx │  │CharSelection.tsx   │  │CombatSimulator   │  │
│  └────┬────┘  └─────────┬──────────┘  └────────┬─────────┘  │
│       │                 │                      │            │
├───────┴─────────────────┴──────────────────────┴────────────┤
│                         Game Engine                         │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────┐    │
│  │              Vocation Strategy Pattern              │    │
│  └─────────────────────────────────────────────────────┘    │
├─────────────────────────────────────────────────────────────┤
│                         State Layer                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                   │
│  │Char State│  │CombatTick│  │Log Buffer│                   │
│  └──────────┘  └──────────┘  └──────────┘                   │
└─────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| App.tsx | Global state coordinator, handles view swapping ('SELECTION' vs 'PLAYING'), manages shared Player, Monster, and Combat Log states. | React functional component with local useState/useReducer, passing down callbacks to children. |
| CharacterSelection.tsx | Displays list of available vocations (Knight, Paladin, Sorcerer, Druid, Monk) and their distinct starting stats, and handles character creation/selection. | Presentational React component with click handlers triggering player selection callbacks. |
| CombatSimulator.tsx | Executes the game loop, orchestrates combat turns, manages monster spawns, triggers passive vocation skills, and renders stats and the scrolling combat log. | React component using useEffect-driven setInterval (ticks every 2s) to invoke calculations. |

## Recommended Project Structure

```
src/
├── components/          # React Presentation & UI Components
│   ├── CharacterSelection.tsx # Vocation selection interface
│   ├── CombatSimulator.tsx  # Interactive dashboard and battle arena
│   └── CombatLog.tsx        # Tibia-style scrolling logs
├── types/              # TypeScript type models and definitions
│   └── game.ts          # Vocation, Character, Monster, and Log definitions
├── constants/          # Static configurations and balance data
│   └── vocations.ts     # Initial attributes, scaling metrics, and formulas
└── utils/              # Pure game mechanics and logic
    └── combatEngine.ts  # Deterministic combat calculators & passives
```

### Structure Rationale

- **components/:** Separates presentation logic from pure data and calculations. This allows for high-quality styling iterations without risk of breaking core combat rules.
- **types/:** Establishes strong static contracts across the app, ensuring that vocation statistics, character variables, and logs remain consistent.
- **constants/:** Holds static parameters like starting attributes and monster properties, separating game balance adjustments from implementation logic.
- **utils/:** Encapsulates core combat math and passive trigger logic as pure, easily testable functions, removing stateful clutter from React components.

## Architectural Patterns

### Pattern 1: Vocation Strategy Map

**What:** A configuration map or strategy pattern defining attribute structures, attack formulas, and unique passives for each vocation.
**When to use:** When processing different calculations dynamically in the main combat engine without multiple complex if/else trees.
**Trade-offs:** Adds minor upfront design structure but ensures clean extensibility when scaling or adding vocations.

**Example:**
```typescript
export interface VocationStrategy {
  vocation: 'Knight' | 'Paladin' | 'Sorcerer' | 'Druid' | 'Monk';
  baseHp: number;
  baseMana: number;
  primarySkill: string;
  calculateDamage: (level: number, skillVal: number) => number;
  triggerPassive: (combatState: CombatState) => CombatStateUpdate;
}
```

### Pattern 2: Interval-Driven Combat Loop (React Hook)

**What:** A cleanly encapsulated setInterval loop ticking every 2 seconds, invoking state updates on the active playing screen.
**When to use:** When driving the incremental progress of idle battle loops.
**Trade-offs:** Relies on correct cleanup to avoid memory leaks or duplicate timers when changing screens or resetting.

**Example:**
```typescript
useEffect(() => {
  if (gameState !== 'PLAYING') return;
  const timer = setInterval(() => {
    tickCombat();
  }, 2000);
  return () => clearInterval(timer);
}, [gameState, activeCharacter]);
```

### Pattern 3: Rolling Log Buffer

**What:** A logic buffer that restricts the combat log array to a fixed maximum length (e.g., last 50 entries) on updates.
**When to use:** To prevent browser rendering degradation during long-running idle gameplay sessions.
**Trade-offs:** Old logs are lost, but memory footprints and rendering times remain constant.

## Data Flow

### Request Flow

```
[User Action: Choose Vocation]
    ↓
[CharacterSelection.tsx] → [Set Active Character] → [Transition Screen State]
    ↓
[CombatSimulator.tsx] → [Interval Tick (2s)] → [combatEngine.ts Calculation]
    ↓
[App.tsx State Update] ← [Updated Stats/Logs] ← [Calculate Turn Outcome]
```

### State Management

```
[App State (Player, Monster, Logs, View)]
    ↓ (subscribe)
[Components (CharSelection, CombatSimulator)] ←→ [Event Handlers] → [State Mutators (setPlayer, setLogs)] → [App State]
```

### Key Data Flows

1. **Character Creation Flow:** User clicks a vocation card in CharacterSelection.tsx, executing a callback that loads the vocation template, populates the Player state, sets the active screen to 'PLAYING', and registers the starting log.
2. **Combat Loop Cycle Flow:** The 2-second interval in CombatSimulator.tsx fires, calculating player attacks, monster counterattacks, and passive triggers (e.g. Druid healing, Monk double hits). State is mutated in a single update block, and new log entries are pushed.

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-1k users | Complete client-side architecture is fine. LocalStorage can store characters and state. |
| 1k-100k users | Use Web Workers for the timer loop to keep exact ticks when tab is inactive; optimize asset bundling. |
| 100k+ users | Move calculation to an offline progress delta-time system upon tab reactivation; add server-side validation. |

### Scaling Priorities

1. **First bottleneck:** Browser throttling of timers in background tabs, pausing the 2-second loop. Fix by calculating delta time elapsed on wake and running batch calculations.
2. **Second bottleneck:** Rapid React re-renders from logging. Fix by memoizing components and virtualizing/capping the list of logs.

## Anti-Patterns

### Anti-Pattern 1: Component-Inlined Formulas

**What people do:** Write damage calculations, passive chances, and vocation stats directly in CombatSimulator.tsx.
**Why it's wrong:** Clutters components, mixes UI with mathematical game rules, and makes automated testing difficult.
**Do this instead:** Put all formulas in pure utility files (utils/combatEngine.ts) and reference them.

### Anti-Pattern 2: Infinite Scrolling Logs

**What people do:** Append all combat log text directly to state arrays without limiting the size of the array.
**Why it's wrong:** The browser DOM will swell to thousands of elements, causing memory bloat and eventual tab crashes.
**Do this instead:** Keep the log list length capped at a reasonable limit (e.g., 50 logs) and discard older records.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| LocalStorage API | Synchronous reading on initialization, debounced writing on state mutation. | Simple mechanism for offline client-side persistence of character levels and stats. |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| UI ↔ Vocation Engine | State prop transmission and function execution | Keeps component styling independent of mathematical mechanics. |
| App View Controller | Direct screen status toggles ('SELECTION' to 'PLAYING') | Keeps routing lightweight and single-page. |

## Suggested Build Order

1. **Setup Core Schema & TypeScript Types:** Create interfaces for Player, Vocation, Monster, and CombatLog.
2. **Define Vocation Constants & Utilities:** Map out attributes, scaling, damage logic, and passives for each vocation in a pure math engine.
3. **Build the Layout Component (App.tsx):** Set up routing state ('SELECTION' vs 'PLAYING') and central state containers.
4. **Implement Character Selection Screen:** Build character creation selection cards for the five vocations.
5. **Create combat tick core loop:** Implement the 2-second automated interval cycle.
6. **Implement Combat Simulator Panel:** Create standard dashboard layouts showing player stats, monster details, and battle mechanics.
7. **Integrate Capped scrolling Combat Log:** Build the scrollable list container, applying log truncation limits.
8. **Tune Vocation Passives & Balance:** Verify and test special abilities like Monks' double strikes, Sorcerers' area spells, and Druids' heals.

## Sources

- Classic Tibia combat formula documents (tibiaclaw, tibia wiki).
- React state optimization strategies for idle game architectures.
- Common Web API background tick management techniques.

---
*Architecture research for: React TypeScript Tibia-like Idle Game*
*Researched: 2026-07-01*
