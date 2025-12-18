---
name: Adicionar inclusão de ordem avulsa no centro de controle
overview: Adicionar funcionalidade no centro de controle para incluir ordem de serviço avulsa em cestas de serviço vinculadas a operadores. O sistema mostrará operadores mais próximos, prioridades dos serviços subsequentes e sugerirá o melhor operador, mas a decisão final será do usuário através de checkboxes.
todos:
  - id: add-button-header
    content: Adicionar botão "Incluir Ordem Avulsa" no header do centro de controle
    status: completed
  - id: create-order-search-modal
    content: Criar modal de busca/seleção de ordem de serviço avulsa com autocomplete
    status: completed
    dependencies:
      - add-button-header
  - id: add-mock-recommendations
    content: Implementar função mock que retorna recomendações de operadores com distância, tempo e prioridades
    status: completed
  - id: create-basket-selection-modal
    content: Criar modal de seleção de cesta mostrando operadores, proximidade, prioridades e checkboxes
    status: completed
    dependencies:
      - add-mock-recommendations
  - id: implement-inclusion-logic
    content: Implementar lógica de inclusão da ordem na cesta selecionada (mock do backend)
    status: completed
    dependencies:
      - create-basket-selection-modal
  - id: add-order-service-method
    content: Adicionar método no OrderService para buscar ordens avulsas (filtrar ordens sem cesta)
    status: completed
---

# Adicionar Inclusão de Ordem Avulsa no Centro de Controle

## Resumo

Implementar funcionalidade para incluir ordem de serviço avulsa em cestas de serviço vinculadas a operadores. O sistema mostrará informações sobre operadores próximos e prioridades, sugerindo o melhor operador, mas permitindo que o usuário escolha a cesta através de checkboxes.

## Arquivos a Modificar/Criar

### 1. Componente Control Center

- **Arquivo**: `src/app/pages/control-center/control-center.component.ts`
- **Arquivo**: `src/app/pages/control-center/control-center.component.html`

### 2. Serviço de Ordem (adicionar método para buscar ordens avulsas)

- **Arquivo**: `src/app/services/order/order.service.ts`

## Implementação

### 1. Adicionar Botão no Header

- Adicionar botão "Incluir Ordem Avulsa" no header do centro de controle, ao lado do seletor de contrato
- O botão deve abrir um modal com campo de busca/seleção de ordem

### 2. Modal de Seleção de Ordem

- Criar modal com campo de busca/autocomplete para selecionar ordem de serviço avulsa
- Buscar ordens que não estão vinculadas a nenhuma cesta (usando `OrderService.list()` e filtrando)
- Após seleção da ordem, mostrar informações e abrir modal de seleção de cesta

### 3. Modal de Seleção de Cesta

- Exibir informações da ordem selecionada
- Mostrar lista de operadores/cestas disponíveis com:
  - **Distância/Proximidade**: Baseada em otimização de rota (mock: distância em km e tempo estimado)
  - **Prioridades dos serviços subsequentes**: Lista das próximas ordens na sequência da cesta com suas prioridades
  - **Indicação de melhor opção**: Destacar visualmente a cesta recomendada pelo sistema
- Cada cesta deve ter um checkbox para seleção
- Botão "Confirmar" para incluir a ordem na cesta selecionada

### 4. Mock de Dados

Criar função mock que retorna dados simulados:

```typescript
interface OperatorRecommendation {
  basketId: string;
  operatorName: string;
  teamName: string;
  vehiclePlate: string;
  distanceKm: number;
  estimatedTimeMinutes: number;
  routeImpact: 'low' | 'medium' | 'high';
  subsequentOrders: Array<{
    orderNumber: string;
    priority: number;
    estimatedTime: string;
  }>;
  isRecommended: boolean;
}
```

### 5. Estrutura de Dados Mock

- **Distância**: Valores aleatórios entre 2-50 km
- **Tempo estimado**: Baseado na distância (aproximadamente 1 min/km)
- **Impacto na rota**: Calculado baseado na distância e número de serviços subsequentes
- **Prioridades**: Valores entre 1-100 para cada serviço subsequente
- **Recomendação**: A cesta com menor impacto na rota e menor distância será marcada como recomendada

### 6. Lógica de Inclusão

- Ao confirmar, fazer chamada ao backend (mockada por enquanto) para incluir a ordem na cesta
- Mostrar mensagem de sucesso/erro
- Recarregar dados do centro de controle após inclusão bem-sucedida

## Detalhes de UI/UX

### Modal de Busca de Ordem

- Campo de busca com autocomplete
- Lista de ordens filtradas por número, unidade consumidora, ou contrato
- Mostrar informações básicas: número, contrato, unidade consumidora

### Modal de Seleção de Cesta

- Layout em cards ou lista
- Badge visual indicando a cesta recomendada
- Informações organizadas:
  - Header do card: Operador, Equipe, Placa
  - Seção de proximidade: Distância e tempo estimado
  - Seção de prioridades: Lista de serviços subsequentes com badges de prioridade
  - Checkbox para seleção
- Botões: "Cancelar" e "Confirmar" (habilitado apenas se uma cesta estiver selecionada)

## Estados e Propriedades do Componente

Adicionar ao `ControlCenterComponent`:

- `isAddOrderModalOpen: boolean`
- `isSelectBasketModalOpen: boolean`
- `selectedStandaloneOrder: any | null`
- `orderSearchTerm: string`
- `availableStandaloneOrders: any[]`
- `operatorRecommendations: OperatorRecommendation[]`
- `selectedBasketId: string | null`

## Métodos a Implementar

1. `openAddOrderModal()`: Abre modal de busca de ordem
2. `closeAddOrderModal()`: Fecha modal de busca
3. `searchStandaloneOrders()`: Busca e filtra ordens avulsas
4. `selectOrderForInclusion(order: any)`: Seleciona ordem e busca recomendações
5. `getOperatorRecommendations(orderId: string)`: Retorna mock de recomendações
6. `toggleBasketSelection(basketId: string)`: Alterna seleção de cesta
7. `confirmOrderInclusion()`: Confirma inclusão da ordem na cesta selecionada
8. `closeSelectBasketModal()`: Fecha modal de seleção de cesta

## Estilização

- Seguir padrão visual existente do centro de controle
- Usar cores laranja/indigo para elementos de destaque
- Badge verde/azul para cesta recomendada
- Suporte a dark mode
- Animações suaves para abertura/fechamento de modais