# Stack Research

**Domain:** React TypeScript Idle RPG Game (Tibia-inspired)
**Researched:** 2026-07-01
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| React | ^19.0.0 | Frontend library for building declarative user interfaces. | Standard UI renderer. React 19's performance optimization (including automatic memoization via React Compiler) handles high-frequency rendering updates in dashboard components without UI lag. |
| TypeScript | ^5.5.0 | Statically typed superset of JavaScript. | Critical for game engines: ensures structural type safety of game state, character vocations, statistics calculations, and combat logs. Reduces runtime crashes. |
| Zustand | ^5.0.14 | Minimal, fast, and scalable state management. | Recommended by game developers. It allows state updates outside the React loop and selectively rerenders elements, avoiding re-render cascades typical of Context/Redux. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| bignumber.js | ^11.1.0 | A JavaScript library for arbitrary-precision decimal and non-decimal arithmetic. | Always. Used for tracking player experience points, level formulas, statistics, gold, and monsters stats without precision loss or floating point bugs. |
| Zod | ^4.4.3 | TypeScript-first schema validation with static type inference. | On application load. Used to validate save states retrieved from local storage or file imports to prevent corrupted states or hacking. |
| localForage | ^1.10.0 | Asynchronous offline storage (IndexedDB wrapper). | Always. Auto-saves the game state asynchronously, avoiding UI stuttering caused by the synchronous block in standard `localStorage`. |
| lucide-react | ^0.450.0 | Collection of clean, lightweight SVG icons. | UI Dashboard. Essential for styling dashboard stats, vocation representations (e.g. Knight shield, Paladin bow, Druid heal, Monk fist), and combat controls. |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| Vite | Frontend build tool and local dev server. | Provides instant Hot Module Replacement (HMR) during gameplay testing and highly optimized bundle output. |
| ESLint | Code linting and quality gate. | Ensures standard rules and type safety check passes before builds. Configuration should include typescript-eslint plugins. |

## Installation

```bash
# Core
npm install react@^19.0.0 react-dom@^19.0.0 typescript@^5.5.0 zustand@^5.0.14

# Supporting
npm install bignumber.js@^11.1.0 zod@^4.4.3 localforage@^1.10.0 lucide-react@^0.450.0

# Dev dependencies
npm install -D vite@^5.4.0 @types/react@^19.0.0 @types/react-dom@^19.0.0 eslint@^9.0.0
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Zustand | Redux Toolkit | Use if the game becomes extremely complex with multi-layered state interactions, needing strict action-based dev tools and middleware. |
| bignumber.js | decimal.js | Use if the game relies heavily on advanced mathematical functions (e.g. trigonometry, exponents, logs) which bignumber.js lacks but decimal.js supports. |
| localForage | window.localStorage | Use if state payload is extremely small (under 1-2 MB) and simple JSON parsing overhead does not cause noticeable UI frames drop. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| React Context for game loop state | Causes full-tree UI component re-renders on every game loop tick (every 2s or faster), choking rendering performance. | Zustand (for selective component subscriptions and atomic updates). |
| Standard JS Numbers for game values | Loss of precision over 9,007,199,254,740,991 (`Number.MAX_SAFE_INTEGER`) and common floating-point errors (e.g. `0.1 + 0.2`). | bignumber.js for reliable, arbitrary precision calculations. |
| setInterval without delta-time correction | Browsers throttle setInterval background tasks, leading to game clock drift. | requestAnimationFrame-based loop or time-delta calculations on tick. |

## Stack Patterns by Variant

**If Offline Progress is needed:**
- Use a `lastSavedTimestamp` field stored in the game state.
- Because when the player reloads the game, the system can compute the delta (`Date.now() - lastSavedTimestamp`), simulate the combat ticks that would have occurred during that downtime, and grant experience and loot retroactively.

**If Save File Compression is needed:**
- Use `pako` (v2.1.0) library to gzip the serialized state before writing to storage.
- Because it minimizes the storage footprint (often fitting massive late-game saves into tiny strings) and obfuscates save data to discourage basic local save manipulation.

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| react@^19.0.0 | typescript@^5.5.0 | Ensure `@types/react` is also updated to v19 matching version. |
| zustand@^5.0.14 | react@^19.0.0 | Zustand 5 fully supports React 19 concurrent features and compiler. |
| zod@^4.4.3 | typescript@^5.5.0 | Zod's static type inference leverages TypeScript's advanced type system. |

## Sources

- [Zustand documentation] — verified performance characteristics, state design outside react, and v5.x updates.
- [BigNumber.js documentation] — verified precision arithmetic methods and compatibility with serialization.
- [TypeScript documentation] — verified standard compilation guidelines for React.

---
*Stack research for: React TypeScript Idle RPG Game (Tibia-inspired)*
*Researched: 2026-07-01*
