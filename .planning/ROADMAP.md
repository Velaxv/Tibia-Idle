# Roadmap: Tibia Idle RPG MVP

## Overview

A two-phase journey to build a high-fidelity client-side browser Idle RPG inspired by Tibia. Phase 1 focuses on character selection, core combat ticks (2-second interval), vocation definitions (with Monk's double-hit passive), and a scrolling log. Phase 2 introduces state persistence and background catch-up (offline progress) mechanics.

## Phases

- [x] **Phase 1: Core Engine & Vocation MVP** - Setup character selection, 2s combat engine, vocation-specific skills/passives, and a scrolling log.
- [x] **Phase 2: Persistence & Offline Progress** - Implement state saving/loading and offline progress delta calculations.
- [x] **Phase 3: Vocation Spells, Mantras & Cooldowns** - Implement active combat spells, Soul Point-based mantras, and cooldown management with UI displays.
- [x] **Phase 4: Equipment Stats, Expanded Shop & Loot Drops** - Implement weapon/armor defense stats, purchase and equip gear, and scale combat stats based on equipment.
- [x] **Phase 5: Bestiary, Achievements & Prestige Panel** - Add bestiary UI panel with kill-count bonuses, achievements, and prestige upgrades (+XP/+Dmg).
- [ ] **Phase 6: Advanced Hunting Grounds & Boss Spawns** - Add classic Tibia areas (Cyclopolis, Dragon Lair, PoI) and rare boss encounters.

## Phase Details

### Phase 1: Core Engine & Vocation MVP

**Goal:** Setup the character selection and core 2-second combat simulator with 5 vocations and Tibia combat logging.
**Mode:** mvp
**Depends on:** Nothing (first phase)
**Requirements:** [GAME-01, CHAR-01, KNIGHT-01, PALADIN-01, SORCERER-01, DRUID-01, MONK-01, COMB-01, MONS-01, LOG-01, DASH-01]
**Success Criteria** (what must be TRUE):

  1. User can choose a vocation on character selection card interface.
  2. Game transitions to combat view immediately post-selection.
  3. Idle combat simulator executes Rat combat turns precisely every 2 seconds.
  4. Monk vocation correctly triggers 20% double-hit passive.
  5. Scrolling combat log renders Tibia-styled combat messages.

**Plans:** 2 plans

Plans:
**Wave 1**

- [x] 01-01: Types, Vocation Strategy & Character Selection UI

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 01-02: Combat Engine Loop, Monk passive, Tibia Log & Stats HUD

### Phase 2: Persistence & Offline Progress

**Goal:** Implement state persistence and background catch-up mechanics.
**Mode:** mvp
**Depends on:** Phase 1
**Requirements:** [SAVE-01, OFFL-01]
**Success Criteria** (what must be TRUE):

  1. Character level and combat state persists across page reload.
  2. Time-delta calculation computes progress catch-up offline ticks.

**Plans:** 1 plan

Plans:

- [x] 02-01: localStorage saving & delta-time catch up handler

### Phase 3: Vocation Spells, Mantras & Cooldowns

**Goal:** Implement active combat spells, Soul Point-based mantras, and cooldown management with UI displays.
**Mode:** standard
**Depends on:** Phase 2
**Success Criteria** (what must be TRUE):
  1. Players cast vocation spells (e.g. *Exura*, *Exori*) when mana is sufficient and cooldown is up.
  2. Mantras are activated using Soul Points, granting temporary buffs (exp, mana reg, etc.).
  3. Spell cooldowns tick down correctly in the combat loop and show visual radial/numeric indicators in the UI.

**Plans:** 1 plan

- [x] 03-01: Spell and Mantra system logic, cooldown indicators in UI

### Phase 4: Equipment Stats, Expanded Shop & Loot Drops

**Goal:** Implement weapon/armor defense stats, purchase and equip gear, and scale combat stats based on equipment.
**Mode:** standard
**Depends on:** Phase 3
**Success Criteria** (what must be TRUE):
  1. Equipment slots (weapon, armor, shield, helmet, boots, amulet) calculate stats (damage, defense, health).
  2. Expanded Shop where players buy weapons/armor with gold.
  3. Player takes reduced damage from monsters depending on armor/shield stats.

**Plans:** 1 plan

- [x] 04-01: Combat defense formula, shop purchases, and equipping mechanics

### Phase 5: Bestiary, Achievements & Prestige Panel

**Goal:** Add bestiary UI panel with kill-count bonuses, achievements, and prestige upgrades (+XP/+Dmg).
**Mode:** standard
**Depends on:** Phase 4
**Success Criteria** (what must be TRUE):
  1. Bestiary tracks monster kills and grants permanent charm bonuses (e.g. +damage against that mob).
  2. Achievements unlock dynamically and grant rewards.
  3. Prestige resets player level for permanent multipliers using Prestige Points.

**Plans:** 1 plan

- [x] 05-01: Bestiary, Achievement checklist, and Prestige Shop panels

### Phase 6: Advanced Hunting Grounds & Boss Spawns

**Goal:** Add classic Tibia areas (Cyclopolis, Dragon Lair, PoI) and rare boss encounters.
**Mode:** standard
**Depends on:** Phase 5
**Success Criteria** (what must be TRUE):
  1. Multiple zones mapped with classic Tibia creatures and level requirements.
  2. Random rare boss encounters (e.g. Orshabaal) with high difficulty and epic drops.

**Plans:** 1 plan

- [ ] 06-01: Advanced zones definition and boss spawn combat events

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Core Engine & Vocation MVP | 2/2 | Complete | 2026-07-01 |
| 2. Persistence & Offline Progress | 1/1 | Complete | 2026-07-02 |
| 3. Vocation Spells, Mantras & Cooldowns | 1/1 | Complete | 2026-07-02 |
| 4. Equipment Stats, Expanded Shop & Loot Drops | 1/1 | Complete | 2026-07-02 |
| 5. Bestiary, Achievements & Prestige Panel | 1/1 | Complete | 2026-07-02 |
| 6. Advanced Hunting Grounds & Boss Spawns | 0/1 | Pending | - |
