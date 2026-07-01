# Tibia Idle RPG MVP

## What This Is

A browser-based React + TypeScript Idle/Incremental game inspired by the classic MMORPG Tibia. The game features character creation, vocation-specific stats and combat passives, an automated 2-second combat loop, and a classic Tibia-style combat log.

## Core Value

An engaging idle combat loop that starts immediately after character selection, correctly executing unique vocation mechanics and simulating authentic Tibia combat messages.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] **REQ-CHAR-01**: Character Selection screen with 5 vocations (Knight, Paladin, Sorcerer, Druid, Monk) mapping to initial attributes, main skills, and custom passives.
- [ ] **REQ-GAME-01**: Master game loop that transitions state from 'SELECTION' to 'PLAYING' upon character choice.
- [ ] **REQ-COMBAT-01**: Automated combat loop (setInterval running every 2 seconds) against a Rat monster.
- [ ] **REQ-KNIGHT-01**: Knight vocation definition: High starting HP, Melee skill, capacity passive.
- [ ] **REQ-PALADIN-01**: Paladin vocation definition: Balanced HP/Mana, Distance skill, increased base damage passive.
- [ ] **REQ-SORCERER-01**: Sorcerer vocation definition: High starting Mana, Magic Level skill, offensive area/turn spell passive.
- [ ] **REQ-DRUID-01**: Druid vocation definition: High starting Mana, Magic Level skill, passive HP regeneration during combat passive.
- [ ] **REQ-MONK-01**: Monk vocation definition: Medium HP/Mana, Fist Fighting skill, 20% chance for "Double Hit" passive.
- [ ] **REQ-LOG-01**: Tibia-style scrolling combat log showing damage dealt and lost (e.g. "You lose 15 hitpoints due to an attack by a rat", "You deal 20 damage to a rat").
- [ ] **REQ-UI-01**: Dashboard showing current Player stats, level, health, mana, and skills.

### Out of Scope

- **Multiplayer/Online Backend** — The game runs entirely client-side in the browser to maintain a lightweight, standalone MVP.
- **Open World Tile Movement** — Classic Tibia grid movement is omitted; the game focuses purely on idle combat simulator progression.
- **Equipable Item Inventory System** — Deferred to future milestones; v1 focuses entirely on basic vocation attributes and combat loop.

## Context

- The application is a React single-page app utilizing TypeScript for type safety.
- The project is designed with modular React components (`App.tsx`, `CharacterSelection.tsx`, `CombatSimulator.tsx`) to maintain clean separation of concerns.

## Constraints

- **Tech Stack**: React + TypeScript (Vanilla CSS styling) — hard requirement for local dev compatibility.
- **Combat Loop Rate**: 2-second interval — combat turns must tick precisely every 2000ms.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Vocation Passives | Knight (Cap), Paladin (+Base Dmg), Sorcerer (AOE Spell Dmg), Druid (Regen), Monk (Double Hit) | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-07-01 after initialization*
