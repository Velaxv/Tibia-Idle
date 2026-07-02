---
phase: 01-core-engine-vocation-mvp
plan: "02"
type: execute
completed_at: "2026-07-01T16:27:00-03:00"
requirements: [COMB-01, MONS-01, LOG-01, DASH-01]
---

# Phase 1 Plan 2 — Summary

Toda a infraestrutura do motor de combate reativo, passivas de vocações, console de logs coloridos e dashboard de HUD de status foi implementada com sucesso no Tibia Idle RPG MVP.

## Entregáveis

1. **Motor Matemático de Combate (`src/utils/combatEngine.ts`)**:
   - Implementação de cálculos de dano com arredondamento clássico para inteiros.
   - Fórmulas de passivas integradas:
     - **Monk**: 20% de chance de Double Hit (dois hits físicos na mesma rodada com logs separados).
     - **Paladin**: +20% de dano físico base.
     - **Sorcerer**: feitiço mágico ofensivo de área a cada 3 turnos (6s).
     - **Druid**: Regeneração de HP base baseada em 10% do Magic Level por turno.
   - Cálculo de contra-ataque do Rat com mitigação física proporcional ao Shielding do jogador.

2. **Gerenciador de Estado do Combate (`src/store/useGameStore.ts`)**:
   - Criação da ação `runCombatTurn` que executa o combate de forma transacional a cada tick.
   - Gerenciamento de regeneração passiva de mana e atualização de progresso de skills (primária da vocação a 8% e shielding a 5% por turno, subindo nível ao atingir 100%).
   - Sistema de XP e Ouro cumulativos baseados em `bignumber.js` com detecção inteligente de Level Up e aumento proporcional de atributos baseado na vocação.
   - Controle estrito de logs de combate coloridos (amarelo para ataque, vermelho para dano sofrido, verde para spells/heals e branco para sistema/morte do monstro), limitando a lista a no máximo 50 registros.
   - Detecção do estado de derrota do jogador (`isDefeated`), suspendendo os loops e disparando mensagens correspondentes.

3. **Console de Logs (`src/components/CombatLog.tsx`)**:
   - Componente React para renderizar a lista de logs de combate do Zustand.
   - Auto-scroll automático implementado via `useRef` e `useEffect` disparado a cada atualização no array de logs.
   - Estilização Vanilla CSS utilizando as cores retrô clássicas do console do Tibia.

4. **Painel do Simulador de Combate (`src/components/CombatSimulator.tsx`)**:
   - Painel contendo o status HUD do jogador (HP bar, Mana bar, XP bar com cálculo de progresso percentual, skill principal, shielding, capacidade e gold) e o HP bar do Rat.
   - Implementação do timer de combate idle de 2 segundos precisos usando um loop de animação `requestAnimationFrame` corrigido com delta-time de timestamp real (`Date.now() - lastTickRef.current`) para mitigar atrasos causados pelo throttling de segundo plano do navegador.
   - Tela de derrota com copywriting contratado e botão para retornar à tela de seleção de vocações.
   - Botão de reset de progresso com caixa de diálogo de confirmação (`Reset Character: Are you sure you want to delete your progress?`).

5. **Integração Principal (`src/App.tsx` e `src/index.css`)**:
   - Remoção do placeholder estático e renderização do `<CombatSimulator />` real quando o jogador escolhe um personagem.
   - Inclusão de todas as folhas de estilos CSS Vanilla no `src/index.css` de acordo com os Design Tokens do UI-SPEC.md, com suporte a responsividade (grid de duas colunas em telas maiores, coluna única em telas móveis) e animações suaves de fade-in e pulse de status.

## Verificação e Critérios de Aceitação

- [x] O loop de simulação executa a cada 2000ms de forma confiável (delta-time correction).
- [x] Cálculos de dano são inteiros e não quebram em floats JavaScript.
- [x] Passivas específicas de cada uma das 5 vocações são executadas corretamente e registradas no console com as cores clássicas de Tibia.
- [x] O log do console de combate mantém um limite máximo de 50 mensagens no DOM e rola automaticamente para o fim.
- [x] O progresso de XP do jogador utiliza cálculos precisos via `bignumber.js`.
- [x] A tela de derrota é disparada caso a vida do jogador zere, interrompendo o loop.
- [x] O layout de dashboard responsivo com barras de progresso (HP/Mana/XP) segue rigorosamente o contrato de design do UI-SPEC.md.
