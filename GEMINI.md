<!-- GSD:project-start source:PROJECT.md -->
## Project

**Tibia Idle RPG MVP**

A browser-based React + TypeScript Idle/Incremental game inspired by the classic MMORPG Tibia. The game features character creation, vocation-specific stats and combat passives, an automated 2-second combat loop, and a classic Tibia-style combat log.

**Core Value:** An engaging idle combat loop that starts immediately after character selection, correctly executing unique vocation mechanics and simulating authentic Tibia combat messages.

### Constraints

- **Tech Stack**: React + TypeScript (Vanilla CSS styling) — hard requirement for local dev compatibility.
- **Combat Loop Rate**: 2-second interval — combat turns must tick precisely every 2000ms.
<!-- GSD:project-end -->

<!-- GSD:stack-start source:research/STACK.md -->
## Technology Stack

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
# Core
# Supporting
# Dev dependencies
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
- Use a `lastSavedTimestamp` field stored in the game state.
- Because when the player reloads the game, the system can compute the delta (`Date.now() - lastSavedTimestamp`), simulate the combat ticks that would have occurred during that downtime, and grant experience and loot retroactively.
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
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->
## Project Skills

No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
