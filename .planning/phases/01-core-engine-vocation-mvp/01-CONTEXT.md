# Fase 01: Core Engine & Vocation MVP - Contexto

**Coletado:** 2026-07-01
**Status:** Pronto para planejamento

<domain>
## Limites da Fase

Esta fase inicial entrega a tela de seleção de personagem com as 5 vocações (Knight, Paladin, Sorcerer, Druid, Monk) configurando seus atributos e habilidades, o loop principal de combate idle de 2 segundos contra o Rat, e a interface do Combat Log clássico com HUD de status do jogador.

</domain>

<decisions>
## Decisões de Implementação

### Engine de Combate (Game Loop)
- **D-01**: Uso de Zustand para gerenciar o estado global de jogo (dados do Player, do Rat e o log), garantindo atualizações rápidas fora do ciclo de renderização padrão do React.
- **D-02**: Implementação do temporizador de 2 segundos de combate utilizando delta-time (calculado pela diferença entre o timestamp atual e o do último tick) para mitigar o travamento do `setInterval` quando o navegador está em segundo plano.

### Atributos e Passivas das Vocações
- **D-03**: Mapeamento dos atributos e habilidades iniciais das 5 vocações através de uma constante estática estruturada no TypeScript:
  - **Knight**: HP Inicial Alto (150 HP, 20 Mana). Skill Principal: Melee. Passiva: Multiplicador de capacidade (Cap) aumentado (1.5x).
  - **Paladin**: Atributos equilibrados (100 HP, 50 Mana). Skill Principal: Distance. Passiva: Dano base aumentado em +20%.
  - **Sorcerer**: Alta Mana, Baixo HP (50 HP, 150 Mana). Skill Principal: Magic Level. Passiva: Dano de área ofensivo automático a cada 3 turnos (6 segundos), gerando um ataque extra mágico.
  - **Druid**: Alta Mana, Baixo HP (50 HP, 150 Mana). Skill Principal: Magic Level. Passiva: Regeneração passiva de HP (cura baseada em 10% do Magic Level por turno de combate).
  - **Monk**: Atributos médios (80 HP, 30 Mana). Skill Principal: Fist Fighting. Passiva: 20% de chance de ativar um Double Hit (dois ataques físicos na mesma rodada).

### Combat Log e HUD de Status
- **D-04**: O Combat Log usará as cores retrô do Tibia (amarelo para dano causado pelo jogador, vermelho para dano sofrido, branco/verde para mensagens de sistema e magias) e terá rolagem automática (autoscroll).
- **D-05**: Limite estrito de 50 registros de mensagens no log do DOM para manter o consumo de memória e CPU baixos.
- **D-06**: Exibição em tempo real de Vocações, HP/Mana, Progresso de Experiência/Nível e Progresso de Habilidade principal no HUD do jogador.

### Discrição do Desenvolvedor (Flexível)
- Estilo e design visual dos cards de vocação na tela de seleção.
- Fórmulas de cálculo de dano físico e mágico exatas (arredondando valores para evitar floats JavaScript quebrados como `14.99999`).
- O layout das barras de progresso (vida, mana e experiência) no dashboard.

</decisions>

<specifics>
## Ideias Específicas

- A estética da interface do jogo deve adotar um tema escuro moderno com elementos que evoquem a interface retrô do Tibia (uso de bordas limpas e cores sólidas de feedback).
- O combate deve iniciar automaticamente assim que o jogador escolher a vocação e a tela transicionar para a área de jogo.

</specifics>

<canonical_refs>
## Referências Canônicas

**Os agentes downstream DEVEM ler estes arquivos antes de planejar ou implementar:**

### Escopo e Requisitos
- `GEMINI.md` — Regras gerais de workflow e constraints do projeto.
- `.planning/PROJECT.md` — Descrição do MVP e das vocações de Tibia.
- `.planning/REQUIREMENTS.md` — Lista de requisitos mapeados para a Fase 1.

</canonical_refs>

<code_context>
## Informações do Código Existente

### Ativos Reutilizáveis
- **Nenhum**: Greenfield (repositório vazio).

</code_context>

<deferred>
## Ideias Postergadas

- Salvamento local do progresso do jogador (`localStorage` / `localForage`) — Fase 2.
- Progresso offline de XP por tempo de inatividade — Fase 2.

</deferred>

---

*Fase: 01-core-engine-vocation-mvp*
*Contexto coletado: 2026-07-01*
