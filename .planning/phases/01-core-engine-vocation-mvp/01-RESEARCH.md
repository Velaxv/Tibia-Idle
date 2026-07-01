# Fase 01: Core Engine & Vocation MVP - Pesquisa

**Pesquisado:** 2026-07-01
**Domínio:** React TypeScript Idle Game Engine & Zustand
**Confiança:** HIGH

<user_constraints>
## Restrições do Usuário (de CONTEXT.md)

### Decisões Bloqueadas (Locked Decisions)
- **D-01**: Uso de Zustand para gerenciar o estado global de jogo (dados do Player, do Rat e o log), garantindo atualizações rápidas fora do ciclo de renderização padrão do React.
- **D-02**: Temporizador de combate de 2 segundos utilizando delta-time (timestamp atual - do último tick) para evitar o travamento do setInterval quando a aba está em segundo plano.
- **D-03**: Constante de configuração estática no TypeScript para as 5 vocações com seus atributos iniciais, skills e passivas.
- **D-04**: Combat Log colorido retrô com rolagem automática (autoscroll).
- **D-05**: Limite estrito de 50 registros de mensagens no log do DOM.
- **D-06**: HUD exibindo HP/Mana, Progresso de Experiência/Nível e progresso de Skill.

### Discrição do Desenvolvedor (Developer's Discretion)
- Estilo estético dos cards de seleção e design do HUD.
- Fórmulas exatas de balanceamento de dano físico e cura.
- Layout das barras de progresso de vida, mana e experiência.

### Ideias Postergadas (OUT OF SCOPE)
- Sistema de persistência de save state localmente (Fase 2).
- Sistema de progresso offline / offline progress (Fase 2).

</user_constraints>

<architectural_responsibility_map>
## Mapa de Responsabilidade Arquitetural

Single-tier application — todas as capacidades residem no Browser/Client (React/Zustand no frontend).
</architectural_responsibility_map>

<research_summary>
## Resumo

A pesquisa foca na criação de motores de jogo Idle de alta performance no navegador utilizando React e Zustand. O principal gargalo em jogos idle é a renderização excessiva induzida por loops de tempo frequentes. O Zustand resolve isso permitindo que componentes React assinem fatias específicas do estado (selectors) e evitando re-renderizações em cascata que ocorrem com Context ou Redux convencional.

Para evitar que navegadores modernos congelem ou diminuam a frequência do loop de combate quando a aba do jogo é colocada em segundo plano (tab throttling), utilizaremos verificação de delta de tempo baseada no timestamp do sistema (`Date.now()`).

**Recomendação principal:** Criar uma store Zustand centralizada para o estado do jogo (incluindo status do jogador, monstro atual e mensagens de log) e implementar um loop de intervalo corrigido por delta-time dentro do componente de simulação de combate.
</research_summary>

<standard_stack>
## Stack Padrão

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| react | 19.0.0 | UI rendering | Declarative component UI and lifecycle management |
| typescript | 5.5.0 | Type safety | Static type checking for game entities and state structure |
| zustand | 5.0.14 | State management | Fast, selector-based global state mutations outside React loop |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| bignumber.js | 11.1.0 | Arbitrary-precision math | Prevent JS float inaccuracies for level progression calculations |
| lucide-react | 0.450.0 | SVG Icons | Display indicators for stats, vocations, and actions |

### Alternativas Consideradas
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Zustand | React Context | Context triggers re-renders on the entire tree, choking performance during 2s ticks. |
| bignumber.js | standard JS Numbers | Normal numbers suffer from float precision drift (e.g. `0.1 + 0.2 = 0.3000000004`). |

**Instalação:**
```bash
npm install zustand bignumber.js lucide-react
```
</standard_stack>

<architecture_patterns>
## Padrões de Arquitetura

### Diagrama do Fluxo de Dados de Combate
```mermaid
graph TD
    A[UI: CharacterSelection] -->|Define vocação e inicia| B(Zustand Store: gameState 'PLAYING')
    B -->|Inicia 2s Loop| C(CombatSimulator Component)
    C -->|Tick 2s Delta Time Check| D{Tempo decorrido >= 2000ms?}
    D -->|Sim| E[Execute Combat Turn in store]
    D -->|Não| F[Aguarde próximo frame]
    E -->|1. Calcula Dano Player| G[Aplica no HP do Rat]
    E -->|2. Aplica Passiva Vocação| H[Ex: Double Hit / Heal / Spell]
    E -->|3. Calcula Dano Rat| I[Aplica no HP do Player]
    E -->|4. Adiciona Mensagens| J[Log Store Array]
    J -->|Capped at 50| K[UI: CombatLog Autoscroll]
    G & H & I -->|Atualiza Stats| L[UI: HUD Dashboard]
```

### Estrutura de Pastas Recomendada
```
src/
├── components/
│   ├── CharacterSelection.tsx
│   ├── CombatSimulator.tsx
│   └── CombatLog.tsx
├── store/
│   └── useGameStore.ts
├── types/
│   └── game.ts
└── utils/
    └── combatEngine.ts
```

### Padrão 1: Zustand Store para Estado do Jogo
Gerenciar mutações de combate de forma atômica e limpa.

```typescript
import { create } from 'zustand'

interface GameState {
  gameState: 'SELECTION' | 'PLAYING'
  player: Player | null
  monster: Monster | null
  logs: string[]
  setVocation: (vocation: Vocation) => void
  tickCombat: () => void
}
```

### Padrão 2: Delta-Time Tick Loop
Evita dependência exclusiva de timers imprecisos em segundo plano.

```typescript
import { useEffect, useRef } from 'react'

export function useInterval(callback: () => void, delay: number) {
  const savedCallback = useRef(callback)
  const lastTick = useRef(Date.now())

  useEffect(() => {
    savedCallback.current = callback
  }, [callback])

  useEffect(() => {
    const tick = () => {
      const now = Date.now()
      if (now - lastTick.current >= delay) {
        savedCallback.current()
        lastTick.current = now
      }
    }
    const id = setInterval(tick, 100) // Verifica a cada 100ms
    return () => clearInterval(id)
  }, [delay])
}
```

### Anti-Padrões a Evitar
- **Atualização direta de estado dentro de setInterval**: Causa stale closures (o timer lê valores antigos do estado inicial de montagem). Sempre ler o estado atualizado através do Zustand ou callbacks funcionais.
- **Log sem limites no DOM**: Adicionar itens infinitamente em um array React leva a travamento do navegador após alguns minutos de jogo idle. Exigir fatiamento (`logs.slice(-50)`).
</architecture_patterns>

<dont_hand_roll>
## O que não reinventar

| Problema | O que não construir | O que usar | Por quê |
|---------|-------------|-------------|-----|
| Cálculos de precisão | Fórmulas com floats puros | bignumber.js | JS arredonda incorretamente valores decimais fracionados. |
| Gerenciador de loop | Loops recursivos com setTimeout | useInterval Delta-Time | O setTimeout acumula atrasos (drift) causados pelo ciclo de render do navegador. |
</dont_hand_roll>

<common_pitfalls>
## Armadilhas Comuns

### Armadilha 1: Loop de Combate Travado no Background
- **O que acontece**: O jogo para de rodar quando o usuário muda de aba.
- **Causa**: Browsers modernos reduzem a precisão e frequência do `setInterval` para economizar bateria e CPU.
- **Como evitar**: Usar timestamp deltas para compensar e executar ticks pendentes acumulados ao retornar à aba (usando a Visibility API).

### Armadilha 2: Fechamento de Escopo (Stale Closures) no React
- **O que acontece**: O jogador ataca, mas os pontos de vida do monstro nunca diminuem abaixo do primeiro hit.
- **Causa**: O loop de intervalo captura a referência antiga das variáveis de estado do componente.
- **Como evitar**: Desacoplar a lógica de combate armazenando o estado no Zustand ou usando `useRef`.
</common_pitfalls>

<code_examples>
## Exemplos de Código

### Configuração do Motor de Combate (combatEngine.ts)
```typescript
import BigNumber from 'bignumber.js'
import { Player, Monster } from '../types/game'

export function calculateDamage(attackerSkill: number, defense: number): number {
  const baseDmg = new BigNumber(attackerSkill).multipliedBy(1.2)
  const reducedDmg = baseDmg.minus(defense)
  return Math.max(0, Math.floor(reducedDmg.toNumber()))
}
```
</code_examples>

<sources>
## Fontes

### Primárias (Alta Confiança)
- Documentação Oficial do Zustand (v5) - selectors e persistência.
- Documentação do React 19 - manipulação de hooks e ciclo de vida.
- MDN Web Docs - setTimeout/setInterval background throttling e Visibility API.

---
*Fase: 01-core-engine-vocation-mvp*
*Pesquisa concluída: 2026-07-01*
*Pronto para planejamento: yes*
