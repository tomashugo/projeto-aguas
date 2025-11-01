# Correção da Exibição de Contrato na Página de Utilização

## Resumo
Correção da exibição do campo Contrato na página de material-usage para usar o contrato através da relação com a ordem de serviço (`order.contract`) em vez do contrato direto do MaterialOrder.

## Problema Identificado
O campo Contrato não estava sendo exibido corretamente porque estava tentando acessar `materialOrder.contract` diretamente, quando na verdade o contrato vem através da relação com a ordem de serviço: `materialOrder.order.contract`.

## Solução Implementada

### 1. Template HTML (`material-usage.component.html`)
- Alterado de `item.contract` para `item.order?.contract`
- Formato de exibição: `{{ item.order.contract.number }} - {{ item.order.contract.contractor }}`
- Adicionado fallback: `item.order?.contractId || item.contractId || '-'`

### 2. Processamento de Dados (`material-usage.component.ts`)
- Garantido que a estrutura `order.contract` seja preservada explicitamente durante o processamento
- Melhorado o tratamento para preservar a estrutura aninhada `order.contract` da resposta da API
- Uso de `any` temporário para evitar problemas de tipagem durante o processamento

## Estrutura da API
A API retorna MaterialOrders com a seguinte estrutura:
```json
{
  "order": {
    "contractId": "...",
    "number": "...",
    "contract": {
      "number": "...",
      "contractor": "..."
    }
  }
}
```

## Arquivos Modificados
- `src/app/pages/material-usage/material-usage.component.html`
- `src/app/pages/material-usage/material-usage.component.ts`

## Resultado
O campo Contrato agora exibe corretamente: `número - contratante` através da relação `order.contract`.

