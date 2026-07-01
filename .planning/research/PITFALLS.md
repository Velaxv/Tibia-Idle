# Pitfalls Research

**Domain:** React TypeScript Idle Game Loops and State Management
**Researched:** 2026-07-01
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Stale Closures in the 2-Second Combat Loop

**What goes wrong:**
In `CombatSimulator.tsx` (or similar), a `setInterval` is initialized to trigger combat updates every 2 seconds. When the callback function attempts to read player stats (like HP, levels, and items) from the React state directly, it accesses stale data from the rendering cycle in which the interval was mounted. As a result, character stats do not update during combat, and the loop operates on outdated information.

**Why it happens:**
JavaScript closures capture variables from their outer scope at the time of creation. React state variables are recreated during every re-render. Since `setInterval` continues to run its original callback without re-binding to the newly created state variables, the callback remains tethered to the stale initial state references.

**How to avoid:**
Implement a custom interval hook (e.g., Dan Abramov's `useInterval`) that updates a mutable ref containing the latest tick callback on every render. Alternatively, use functional state updates (`setPlayer(prev => ...)`), or store fast-mutating simulation state in a mutable `useRef` and sync it to the UI selectively.

**Warning signs:**
- The combat log displays the exact same initial damage figures repeatedly.
- Player HP resets to max at every turn or does not decrease.
- Skill increases do not trigger or compile correctly.

**Phase to address:**
Phase 1: Game Loop and Combat Setup

---

### Pitfall 2: UI Thread Blocking by Uncapped Scrolling Combat Logs

**What goes wrong:**
Classic Tibia combat generates a rapid flow of text updates (damage dealt, damage taken, spell casts, healing, misses). Appending these to a React state array without bounds causes the array to grow indefinitely. In a long-running session, the browser struggles to reconcile and paint thousands of DOM elements, leading to severe visual stuttering, UI responsiveness degradation, and eventually crash errors.

**Why it happens:**
React performs virtual DOM comparison (reconciliation) on lists when state changes. If the log array is not truncated, the time complexity of the list update scales linearly (`O(N)`) with the session length.

**How to avoid:**
Enforce a strict cap on the maximum number of logs kept in memory (e.g., limit to the last 50-100 entries using `logs.slice(-100)` before committing the state). Use virtualized lists if a long log history is desired, or separate log rendering from the primary game loop state updates.

**Warning signs:**
- The scrolling of the log container feels slow or choppy after 10-15 minutes.
- Button clicks (such as changing vocations or closing panels) suffer from noticeable input lag.
- Chrome Task Manager shows rising memory and CPU usage for the game's browser tab.

**Phase to address:**
Phase 2: Combat Log & Vocation Passives

---

### Pitfall 3: Inactive Tab Timer Throttling (Background Progress Freezing)

**What goes wrong:**
Idle games are built with the expectation that progression continues while the player is looking at another window or has minimized the browser. However, modern browsers aggressively throttle or entirely freeze `setInterval` tasks in background tabs. When the player returns to the game after a long period, they find that almost no ticks have occurred, breaking the core "idle" progression.

**Why it happens:**
Operating systems and browsers limit resource consumption for background processes to optimize battery life and CPU usage. Background tabs are often restricted to only 1 tick per second or per minute.

**How to avoid:**
Do not use `setInterval` execution count to measure game time. Instead, record the timestamp of the last executed tick. On the subsequent active tick, calculate `deltaTime = Date.now() - lastTickTime`. If `deltaTime` exceeds the 2-second rate, calculate the number of elapsed cycles (`Math.floor(deltaTime / 2000)`), batch-simulate those cycles in a single step (fast-forwarding), and set the next baseline timestamp. Store the timestamp in `localStorage` to compute offline catch-up.

**Warning signs:**
- Backgrounding the tab for 5 minutes yields only a couple of combat rounds in the log instead of 150 rounds.
- Progress completely halts when the browser window is minimized.

**Phase to address:**
Phase 1: Automated Combat Loop setup

---

### Pitfall 4: Floating Point Accuracy Loss in Vocation Passive Calculations

**What goes wrong:**
Passives such as the Druid's passive HP regeneration (e.g., regenerating a fraction of hitpoints per tick) require decimal arithmetic. Over time, floating-point math introduces rounding errors (e.g., HP reaches `149.9999999996` instead of `150`). This causes exact state validations like `hp === maxHp` to fail, allowing regeneration to exceed max health or run indefinitely.

**Why it happens:**
JavaScript standard numbers are IEEE 754 double-precision floats, which cannot precisely represent certain base-10 fractional values.

**How to avoid:**
Avoid using strict equality comparison operators (`===`) for decimal variables. Use range checks or threshold checks (e.g., `hp >= maxHp`). Keep raw stats stored as integers (e.g., tracking HP in cents/fractions of 100) and round them down using `Math.floor()` or `Math.round()` prior to rendering.

**Warning signs:**
- The player HP bar renders fractional values (e.g., `HP: 149.99999994/150`).
- Passive skills run infinitely or fail to stop when full health is reached.

**Phase to address:**
Phase 2: Vocation Attributes and Combat Loop

---

## Technical Debt Patterns

Shortcuts that seem reasonable but create long-term problems.

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Storing combat log in simple component state array | Fast implementation using standard React state hook | Memory bloat and rendering lag when session duration grows | Only during Phase 1 (MVP Setup) with a strict cap of 50 logs. |
| Hardcoding vocation data and combat formulas in loop | Quick loop setup without abstracting data and mechanics | Difficult to refactor when adding new monsters, equipment, or passives | Acceptable only in Phase 1; must be modularized in Phase 2. |
| Running combat calculations inside React event handlers or useEffect | Avoids setting up separate engine/math utility modules | Multi-trigger bugs from React's StrictMode rendering and untestable combat math | Never. Combat mathematics must reside in a pure, testable utility function. |

## Integration Gotchas

Common mistakes when connecting to external services.

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Browser `localStorage` for Game Saves | Saving the active combat state directly, restoring invalid states (e.g., restoring dead state or mid-tick status) | Save only the raw character stats, selected vocation, and the `lastSavedTimestamp`. Re-initialize the active combat environment on load. |
| Browser Visibility API (`visibilitychange`) | Relying on `setInterval` to pick up immediately when tab is active | Detect tab visibility changes, calculate elapsed time since `lastSavedTimestamp` and fast-forward state using a deterministic offline catch-up. |
| HTML5 Audio API (for classic Tibia sounds) | Playing audio files directly inside state rendering cycles, causing UI blocks and overlapping sounds | Use a dedicated, debounced audio controller class or custom hook that manages active sound channels and limits overlapping. |

## Performance Traps

Patterns that work at small scale but fail as usage grows.

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Re-rendering the Entire Dashboard on Combat Tick | Input delay on character selection screen, button clicks lag | Wrap layout components in `React.memo` or use Zustand selectors to update only changed components (e.g., HP bar). | Breaks at ~500ms tick rate or high layout complexity. |
| Unbounded Array Accumulation in Combat Log | Browser memory consumption rises; UI animations stutter | Limit log state array length (`logs.slice(-100)`) and use key-stable identifiers for list rendering. | Breaks after ~1000 logged combat turns. |
| Nested Object State Updates for Character Sheet | Sub-components re-render because object reference changes, even if target value did not change | Keep flat state structures or memoize dependencies using custom comparison functions. | Breaks as soon as 10+ sub-widgets are added to HUD. |

## Security Mistakes

Domain-specific security issues beyond general web security.

| Mistake | Risk | Prevention |
|---------|------|------------|
| Trusting local system clock for offline progress | Cheating by shifting the computer system clock forward to level up instantly | For client-side offline MVP, document this as an accepted behavior. For competitive/network versions, query a NTP/server clock on load. |
| Storing player save data in plaintext `localStorage` | Easy cheating by editing storage values directly in DevTools | Use base64 encoding/decoding or a simple hash checksum key to discourage casual modification. |
| Raw HTML injection in Combat Logs | XSS vulnerability if logs ever display dynamic user names or external inputs | Always render logs as plain text strings (`textContent` or standard JSX `{log}`) rather than using `dangerouslySetInnerHTML`. |

## UX Pitfalls

Common user experience mistakes in this domain.

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Lack of visual feedback for combat round pacing | Player feels the game has frozen during the 2-second interval | Add a visual progress/cooldown bar representing the active 2-second combat tick timer. |
| Missing scroll anchor in Combat Log | Log updates off-screen and player has to manually scroll down to read updates | Auto-scroll to bottom of log component on new entries using `Element.scrollIntoView()` or custom hook. |
| Immediate death without notice | Player tab is backgrounded, they return to see selection screen without knowing why | Add a "Death Recap" summary showing how they died and log the fatal damage event clearly in red. |

## "Looks Done But Isn't" Checklist

Things that appear complete but are missing critical pieces.

- [ ] **Game Loop:** Often missing offline catch-up — verify that minimization / backgrounding doesn't stop or slow progression.
- [ ] **Combat Log:** Often missing DOM truncation — verify that log size is strictly capped (e.g., at 50-100 entries) to prevent lag.
- [ ] **Death Loop:** Often missing cleanup — verify that if the player dies, the combat interval is cleared and does not run in the background.
- [ ] **Level Up:** Often missing stat synchronizations — verify that upgrading attributes immediately reflects in active HP/Mana pools.

## Recovery Strategies

When pitfalls occur despite prevention, how to recover.

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Stale closure freezes game ticks | LOW | Wrap the tick handler in a `useRef` callback or use `useInterval` that keeps the reference fresh. |
| Memory bloat due to log accumulation | LOW | Add a `log.slice(-100)` truncation inside the `setLogs` state modifier. |
| Tab backgrounding timer desync | MEDIUM | Implement timestamp delta time tracking and process accumulated ticks in a fast-forward loop. |

## Pitfall-to-Phase Mapping

How roadmap phases should address these pitfalls.

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Stale closures in loop | Phase 1 (Game Loop and Combat Setup) | Verify combat log prints different damage values and player health decreases. |
| Combat log DOM bloat | Phase 2 (Combat Log & Vocation Passives) | Keep the page open for 10 minutes, verify the log array size stays <= 100 entries. |
| Inactive tab throttling | Phase 1 (Automated Combat Loop setup) | Minimize the window for 1 minute, maximize, and verify that 30 combat cycles were simulated. |

## Sources

- [React documentation on state closures and Dan Abramov's useInterval](https://overreacted.io/making-setinterval-declarative-with-react-hooks/)
- [MDN Page Visibility API docs](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API)
- [Incremental Game Dev community discussions on offline progress](https://reddit.com/r/incremental_games/)
- [Chrome DevTools performance guide on layout thrashing and DOM count](https://developer.chrome.com/docs/devtools/performance/)

---
*Pitfalls research for: React TypeScript Idle Game Loops and State Management*
*Researched: 2026-07-01*
