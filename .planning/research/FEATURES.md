# Feature Research

**Domain:** Idle RPG / Browser Incremental Game
**Researched:** 2026-07-01
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Vocation Selection | Classic Tibia relies heavily on class identity (Knight, Paladin, Sorcerer, Druid). Monk added as a fun custom twist. | MEDIUM | Map vocations to starting stats, level growth rates, and skill multipliers. |
| Automated 2s Combat Round | Tibia combat has a strict 2-second auto-attack rate limit. | LOW | Implement with `setInterval` tracking combat ticks every 2000ms. |
| Vocation Stat Growth | Stats must increase differently per level (e.g., Knights gain more HP/Cap, Mages gain more Mana). | LOW | Implement distinct per-level increases for HP, Mana, and Capacity. |
| Skill Repetition Training | Skills should advance based on combat hits, similar to classic training dummies/monsters. | MEDIUM | Every hit/block increments skill progress; higher skill levels require exponentially more hits. |
| Tibia-Style Combat Log | Text output is the primary visual feedback in classic Tibia. | LOW | Scrolling text log styled with authentic color codes (white/yellow/red). |
| Real-time Stats HUD | Displays Level, Experience bar, HP/Mana bars, and Skills. | LOW | Visual progress bars with tooltip overlays showing exact numbers. |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required, but valuable.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Vocation-Specific Passives | Knight capacity, Paladin distance dmg, Sorcerer AoE spell, Druid regen, Monk double-strike. | MEDIUM | Passives trigger dynamically in the 2s loop (e.g. Monk double-hit executes twice in one tick). |
| Retro Tibia Look & Feel | Modern retro aesthetic honoring the classic gray layout, sidebar columns, and red/blue status bars. | MEDIUM | Custom Vanilla CSS mimicking Tibia's classic UI container grids, pixel borders, and font style. |
| Food Digestion System | Eating food (e.g., meat, bread) adds a timer that slowly recovers HP/Mana over time. | LOW | A passive regeneration tick that consumes remaining "food seconds". |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Grid-based Tile Movement | Players want to walk around Rookgaard/Main map tiles. | Massive complexity: pathfinding, sprite rendering, collision mapping, map design. | Abstracted "Hunting Grounds" menu. Choosing a zone changes the current monster and background illustration. |
| Live Multiplayer Interaction | Chat, trading, and guild systems. | Requires server architecture, database integration, sync protocols, and anti-cheat. | Single-player offline-first focus. Future PvP simulated against static "ghost" players. |

## Feature Dependencies

```
[Vocation Selection (REQ-CHAR-01)]
    └──required by──> [Automated Combat (REQ-COMBAT-01)]
                         └──required by──> [Combat Log (REQ-LOG-01)]

[Vocation Selection (REQ-CHAR-01)]
    └──required by──> [Vocation Passives]

[Stats Dashboard (REQ-UI-01)] ──enhances──> [Automated Combat (REQ-COMBAT-01)]
```

### Dependency Notes

- **Automated Combat requires Vocation Selection:** Attack damage, hit rate, and damage mitigation formulas depend on character selection (attributes and skills).
- **Combat Log requires Automated Combat:** The log displays events directly fired by the combat loop.
- **Vocation Passives requires Vocation Selection:** Passives are class-specific and can only be registered once character selection completes.
- **Stats Dashboard enhances Automated Combat:** Gives players instant visual feedback of the otherwise text-only combat process.

## MVP Definition

### Launch With (v1)

Minimum viable product — what's needed to validate the concept.

- [ ] **Vocation Selection screen (REQ-CHAR-01)** — Map Knight, Paladin, Sorcerer, Druid, Monk to initial attributes.
- [ ] **Master Game State Flow (REQ-GAME-01)** — Transition from 'SELECTION' to 'PLAYING' state.
- [ ] **Automated 2-second Combat Loop (REQ-COMBAT-01)** — Active combat against a Rat.
- [ ] **Vocation Specializations (REQ-KNIGHT-01 through REQ-MONK-01)** — Custom passives like Double Hit, AoE spell, and Regen.
- [ ] **Tibia-Style Scrolling Combat Log (REQ-LOG-01)** — Classic text output detailing HP losses and gains.
- [ ] **Dashboard/HUD (REQ-UI-01)** — Display stats, current health, mana, and skills.

### Add After Validation (v1.x)

Features to add once core is working.

- [ ] **Loot & Inventory System** — Defeating monsters drops gold, food, and basic equipment to equip.
- [ ] **Multiple Hunting Grounds** — Unlock harder zones (Troll Cave, Orc Fort, Cyclops Camp) as player levels up.
- [ ] **Food / Health Regeneration** — Eating meat drops to replenish HP/Mana over time during/after fights.

### Future Consideration (v2+)

Features to defer until product-market fit is established.

- [ ] **Spells & Spellbook Hotkeys** — Mana-spending offensive, defensive, and healing spells.
- [ ] **Offline Progress** — Background calculation of XP and gold gained while browser is closed.
- [ ] **Offline Player Arena** — Combat simulation against snapshots of other player characters.

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Vocation Selection Screen | HIGH | LOW | P1 |
| 2s Combat Sim against Rat | HIGH | MEDIUM | P1 |
| Scrolling Combat Log | HIGH | LOW | P1 |
| Vocation Passives | HIGH | MEDIUM | P1 |
| Player Stats & Skills HUD | HIGH | LOW | P1 |
| Food Digestion System | MEDIUM | LOW | P2 |
| Simple Inventory & Loot | HIGH | HIGH | P2 |
| Hunting Grounds Select | HIGH | MEDIUM | P2 |
| Offline Progress | HIGH | HIGH | P3 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Competitor Feature Analysis

| Feature | Tibia Idle | Tibidler | Our Approach |
|---------|------------|----------|--------------|
| Vocation Systems | Classic Knight, Paladin, Druid, Sorcerer with standard level-ups. | Simplified stats, focus on general level progression. | 5 Vocations including a custom **Monk** class, complete with unique visual identities and passive traits (e.g., Monk Double-Hit). |
| Combat Mechanics | Automated offline hunting zones, manual click to target. | Direct idle fighting, clicker-like actions. | Semi-idle loop with 2-second tick intervals simulating classic Tibia auto-attacks. |
| Game UI | Standard Web interfaces, graphs. | Mobile-friendly simplistic HUD. | Authentic Tibia desktop client simulation UI (gray stone design, sidebar panel console, text log). |

## Sources

- **Tibia Idle Project (`tibiaidle.com`)** — Web-based Tibia 8.0 idle hunting clone.
- **Tibidler Project** — Active r/TibiaMMO development threads on browser-based Tibia incremental mechanics.
- **Tibia Wiki (`tibia.fandom.com`)** — Vocation damage/stat formulas and classic text notification logs.

---
*Feature research for: Tibia Idle RPG MVP*
*Researched: 2026-07-01*
