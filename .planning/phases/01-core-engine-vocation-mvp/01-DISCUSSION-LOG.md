# Phase 01: Core Engine & Vocation MVP - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-01
**Phase:** 01-core-engine-vocation-mvp
**Areas discussed:** Engine de Combate (Combat Loop), Mecânicas das Passivas, Interface do Combat Log

---

## Engine de Combate (Combat Loop)

| Option | Description | Selected |
|--------|-------------|----------|
| React State + setInterval simples | Renderizações padrão a cada tick de 2s. | |
| Zustand Store + Delta-Time Check | Atualizações rápidas de estado fora do ciclo do React e compensação de inatividade de abas (throttling). | ✓ |

**User's choice:** Zustand Store + Delta-Time Check (Abordagem recomendada)
**Notes:** O usuário optou por utilizar a arquitetura robusta com Zustand e delta-time para garantir estabilidade e performance no loop de 2s.

---

## Mecânicas das Passivas

| Option | Description | Selected |
|--------|-------------|----------|
| Passivas genéricas sem comportamento extra | Apenas valores numéricos simples. | |
| Passivas exclusivas com comportamentos adicionais | Double Hit do Monk com linhas separadas no log, Druid com cura ativada, Sorcerer com ataque mágico extra de área a cada 3 turnos. | ✓ |

**User's choice:** Passivas exclusivas com comportamentos adicionais (Abordagem recomendada)
**Notes:** As passivas terão efeitos gráficos e textuais claros simulados no log e no loop de combate.

---

## Interface do Combat Log

| Option | Description | Selected |
|--------|-------------|----------|
| Log ilimitado simples | Lista padrão em texto sem limites. | |
| Log colorido estruturado com limite de 50 itens | Cores clássicas do Tibia, autoscroll e limite para evitar degradação do DOM. | ✓ |

**User's choice:** Log colorido estruturado com limite de 50 itens (Abordagem recomendada)
**Notes:** Garante a fidelidade visual clássica do Tibia no log sem comprometer o desempenho da aba do navegador.

---

## the agent's Discretion

- Estilo estético dos cards de seleção de vocação.
- As fórmulas precisas de balanceamento de dano físico e cura.
- A estilização detalhada das barras de HP/Mana e de Experiência no HUD.

## Deferred Ideas

- Sistema de persistência de save state localmente com localForage / localStorage (postergado para a Fase 2).
- Sistema de progresso offline / offline progress (postergado para a Fase 2).

---

*Phase: 01-core-engine-vocation-mvp*
*Discussion log generated: 2026-07-01*
