# Roadmap: Tibia Idle RPG MVP

## Overview

A two-phase journey to build a high-fidelity client-side browser Idle RPG inspired by Tibia. Phase 1 focuses on character selection, core combat ticks (2-second interval), vocation definitions (with Monk's double-hit passive), and a scrolling log. Phase 2 introduces state persistence and background catch-up (offline progress) mechanics.

## Phases

- [x] **Phase 1: Core Engine & Vocation MVP** - Setup character selection, 2s combat engine, vocation-specific skills/passives, and a scrolling log.
- [x] **Phase 2: Persistence & Offline Progress** - Implement state saving/loading and offline progress delta calculations.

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

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Core Engine & Vocation MVP | 2/2 | Complete | 2026-07-01 |
| 2. Persistence & Offline Progress | 1/1 | Complete | 2026-07-02 |
