# Implementação da Página de Utilização de Materiais

## Resumo
Implementação da página de listagem de MaterialOrder na aba "Utilização" do módulo de gestão de materiais. A página exibe informações sobre a utilização de materiais em formato de tabela, sem funcionalidades de criação ou edição.

## Funcionalidades Implementadas

### 1. Página de Utilização (`/material-usage`)
- Listagem de MaterialOrders em formato de tabela
- Integração com a aba "Utilização" do componente MaterialsTabsComponent
- Exibição apenas para visualização (sem criar/editar)

### 2. Estrutura da Tabela
A tabela exibe as seguintes colunas:
- **Material** - Nome do material utilizado
- **Quantidade** - Quantidade utilizada
- **Almoxarifado** - Almoxarifado de origem
- **Ordem de Serviço** - Ordem de serviço relacionada (se houver)
- **Contrato** - Contrato associado (formatado como "número - contratante")
- **Criado Em** - Data e hora de criação (formato BR)
- **Atualizado Em** - Data e hora de atualização (formato BR)

## Arquivos Criados

### Interfaces:
- `src/app/interfaces/material-order-model.ts`
  - Define a estrutura do MaterialOrder
  - Inclui relações com Material, Warehouse, Order e Contract

### Serviços:
- `src/app/services/material-order/material-order.service.ts`
  - Método `list()` - Lista todos os MaterialOrders
  - Endpoint: `/list-material-order`

### Componentes:
- `src/app/pages/material-usage/material-usage.component.ts`
- `src/app/pages/material-usage/material-usage.component.html`
- `src/app/pages/material-usage/material-usage.component.css`
  - Componente standalone com lazy loading
  - Lista MaterialOrders em tabela
  - Formatação de datas em formato BR
  - Integração com ContractService para exibição de contratos

## Arquivos Modificados

### Rotas:
- `src/app/app.module.ts`
  - Adicionada rota `/material-usage` com lazy loading

## Padrões Seguidos
- Componente standalone com lazy loading
- Formatação de datas BR usando função `formatDateBR`
- Suporte a dark mode
- Integração com ContractService para exibição de contratos formatados
- Tratamento flexível de diferentes formatos de resposta da API
- Estilos consistentes com outras páginas do módulo

## Detalhes Técnicos
- A página não possui botões de ação (criar/editar), apenas visualização
- Suporte a diferentes formatos de resposta da API (`materialOrders`, `material_orders`, ou `data`)
- Exibição de dados relacionados (Material, Warehouse, Order) quando disponíveis
- Fallback para IDs quando objetos relacionados não estão disponíveis

## Atualizações Posteriores
- ✅ Corrigida exibição de Contrato para usar `order.contract` - Ver `fix-material-usage-contract-display.md`

