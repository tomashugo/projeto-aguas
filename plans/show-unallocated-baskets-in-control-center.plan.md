# Mostrar Cestas Não Alocadas no Centro de Controle

## Resumo
Melhoria na página "Centro de Controle" para exibir também as cestas de serviço não alocadas, com ordenação que prioriza as alocadas e estilos visuais diferenciados.

## Funcionalidades Implementadas

### 1. Exibição de Cestas Não Alocadas
- Tabela agora exibe todas as cestas do dia (alocadas e não alocadas)
- Anteriormente mostrava apenas cestas despachadas (com `accountId` ou `account.id`)

### 2. Ordenação
- Cestas alocadas aparecem primeiro na tabela
- Cestas não alocadas aparecem após as alocadas
- Mantém ordem original dentro de cada grupo

### 3. Estilos Visuais Diferenciados

#### Cestas Não Alocadas:
- Fundo levemente amarelado (`amber-50/30` no modo claro, `amber-900/10` no modo escuro)
- Borda laranja à esquerda (`border-l-4 border-amber-400`)
- Hover com destaque amarelo mais intenso

#### Coluna Operador:
- **Operadores alocados**: 
  - Cor indigo (`text-indigo-700` modo claro / `text-indigo-400` modo escuro)
  - Fonte semibold (`font-semibold`)
- **Cestas não alocadas**:
  - Texto "Não alocada"
  - Cor cinza (`text-slate-500` modo claro / `text-slate-400` modo escuro)
  - Fonte medium (`font-medium`)

### 4. Métodos Adicionados
- `isBasketAllocated(basket)`: Verifica se uma cesta está alocada
- `getAccountName(basket)`: Retorna "Não alocada" quando não houver operador

## Arquivos Modificados
- `src/app/pages/control-center/control-center.component.ts`
- `src/app/pages/control-center/control-center.component.html`

## Versão
1.12.1 (enhancement - melhoria na visualização de cestas)

