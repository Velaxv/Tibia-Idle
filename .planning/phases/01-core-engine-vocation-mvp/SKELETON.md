# Walking Skeleton — Tibia Idle RPG MVP

**Phase:** 1
**Generated:** 2026-07-01

## Capability Proven End-to-End

O usuário consegue escolher uma vocação a partir de cards visuais, iniciar o motor idle de simulação de combate de 2 segundos contra o Rat, ver os status de HP/Mana atualizados em tempo real no HUD e ler logs de combate coloridos estilizados como no Tibia clássico.

## Architectural Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Framework | React (Vite) | Escolhido para uma aplicação web SPA de alta reatividade |
| State Management | Zustand (v5) | Estado reativo performático fora do ciclo padrão do React para o loop de 2s |
| Math library | bignumber.js | Precisão matemática para progressão de níveis, skills e XP |
| Icon Library | lucide-react | Ícones leves para representar vocações e estatísticas |
| Styling | Vanilla CSS | Sem bibliotecas pesadas para manter total flexibilidade e controle estético |
| Directory layout | src/components, src/store, src/types, src/utils | Estrutura limpa e padrão de projeto React + TS |

## Stack Touched in Phase 1

- [ ] Project scaffold (Scaffold com Vite + React + TS e configuração de pacotes)
- [ ] Estado do Jogo (Configuração da store Zustand contendo `player`, `monster` e `logs`)
- [ ] Seleção de Personagem (Componente `CharacterSelection.tsx` com 5 classes)
- [ ] Motor Idle (Componente `CombatSimulator.tsx` executando a cada 2000ms corrigido por delta-time)
- [ ] Feedback Visual (HUD de status e console de log clássico com autoscroll)

## Out of Scope (Deferred to Later Slices)

- Persistência com localForage/localStorage (postergada para a Fase 2)
- Progresso de inatividade offline (postergado para a Fase 2)
- Inventário de Equipamentos (Planejado para Milestone v2)

## Subsequent Slice Plan

- **Phase 2**: Persistence & Offline Progress (salvar progresso e processar ticks offline)
