# Migrar Centro de Controle para Angular Control Flow e Corrigir Tooltip Cortado

## Data
31/10/2025

## Descrição
Migração das diretivas estruturais antigas (`*ngIf`, `*ngFor`) para a sintaxe moderna de control flow do Angular (`@if`, `@for`) no componente do Centro de Controle, além da correção do problema de tooltip cortado na timeline.

## Mudanças Implementadas

### Arquivos Modificados
- `src/app/pages/control-center/control-center.component.html`

### Alterações

#### 1. Migração para Angular Control Flow
- **Substituição de `*ngIf` por `@if`**: Todas as 16 ocorrências de `*ngIf` foram substituídas pela sintaxe moderna `@if (condição) { ... }`
- **Substituição de `*ngFor` por `@for`**: Todas as 6 ocorrências de `*ngFor` foram substituídas pela sintaxe moderna `@for (item of items; track expression) { ... }`
- **Track expressions apropriadas**:
  - `track $index` para arrays sem ID único (markers, attachments)
  - `track hourMarker.label` para marcadores de hora (usando label única)
  - `track marker.order?.id || $index` para marcadores de ordem (usando ID quando disponível)

#### 2. Correção do Tooltip Cortado
- **Overflow no `<td>`**: Alterado de `overflow-hidden` para `overflow: visible` para permitir que o tooltip apareça além das bordas da célula
- **Z-index alto**: Adicionado `z-index: 9999` no tooltip para garantir que fique acima de todos os outros elementos
- **Posicionamento dinâmico**: Ajustado o posicionamento do tooltip baseado na posição do marcador:
  - Marcadores nas primeiras 10% da timeline: tooltip alinhado à esquerda (`left: 0px`, `transform: translateX(0)`)
  - Marcadores nas últimas 10%: tooltip alinhado à direita (`right: 0px`, `transform: translateX(-100%)`)
  - Marcadores no meio: tooltip centralizado (`left: 50%`, `transform: translateX(-50%)`)
- **Container pai**: Adicionado `overflow-y: visible` no container da tabela

## Resultado
- Código atualizado para usar a sintaxe moderna do Angular (mais legível e performática)
- Tooltip não é mais cortado, especialmente no primeiro marcador da timeline
- Melhor experiência do usuário ao visualizar informações dos serviços na timeline

## Benefícios
- **Performance**: O control flow do Angular (`@if`, `@for`) é mais eficiente que as diretivas estruturais antigas
- **Legibilidade**: Sintaxe mais clara e moderna
- **UX**: Tooltip sempre visível e completo, sem cortes nas bordas

