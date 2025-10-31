# Corrigir Linha do Horário Atual Sobrepondo o Header da Tabela

## Data
31/10/2025

## Descrição
Correção do problema onde a linha vermelha do horário atual estava aparecendo por cima do header da tabela no Centro de Controle. A solução foi implementada sem usar `overflow: hidden` ou `z-index`, apenas ajustando o posicionamento da linha.

## Mudanças Implementadas

### Arquivos Modificados
- `src/app/pages/control-center/control-center.component.html`

### Alterações

#### 1. Ajuste do Posicionamento da Linha do Horário Atual
- **Container da linha**: Ajustado o `top` de `0` para `12px` (equivalente ao padding `p-3` da célula)
- **Resultado**: A linha agora começa apenas dentro do conteúdo da célula do tbody, não no topo absoluto
- **Remoção de z-index**: Removidos todos os `z-index` do header e da linha, já que não são mais necessários

#### 2. Limpeza de Estilos
- Removido `z-index: 50` e `position: relative` do `<thead>`
- Removido `z-index: 10` e `z-index: 20` do container da linha e do label
- Mantido `overflow: visible` no `<td>` para permitir que tooltips não sejam cortados

## Solução Técnica

A solução funciona ajustando o ponto inicial da linha vermelha para começar dentro do conteúdo da célula (após o padding de 12px), em vez de começar no topo absoluto da célula. Isso garante que:

1. A linha começa apenas dentro do tbody (não ultrapassa o header)
2. A linha ainda corta todas as linhas da tabela corretamente
3. Não há necessidade de usar `overflow: hidden` ou manipular `z-index`
4. A solução é simples e não afeta outros elementos

## Resultado
- A linha vermelha do horário atual não aparece mais sobre o header da tabela
- A linha continua funcionando corretamente em todas as linhas do tbody
- Solução limpa sem necessidade de manipulação complexa de camadas (z-index) ou overflow

