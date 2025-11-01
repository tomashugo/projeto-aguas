# Módulo de Gestão de Material - Almoxarifado

## Resumo
Implementação completa do módulo de gestão de material com sistema de tabs e CRUD completo para Almoxarifados (Warehouses).

## Funcionalidades Implementadas

### 1. Menu Lateral
- Adicionado item "Materiais" entre "Configurações" e "Administração"
- Ícone Package do lucide-angular
- Rota `/warehouses` configurada

### 2. Componente de Tabs
- Criado `MaterialsTabsComponent` com três abas:
  - **Almoxarifado** (/warehouses) - Lista e gerencia almoxarifados
  - **Materiais** (/materials) - Placeholder para futura implementação
  - **Utilização** (/material-usage) - Placeholder para futura implementação

### 3. CRUD de Almoxarifados

#### Listagem (`/warehouses`)
- Tabela com colunas: Nome, Endereço, Contrato, Criado Em, Atualizado Em
- Exibição de contrato formatado: `{{ contract.number }} - {{ contract.contractor }}`
- Botão "Criar novo" que navega para criação
- Botão "Editar" em cada linha

#### Criação (`/warehouses/create`)
- Formulário com campos:
  - Nome (obrigatório)
  - Endereço (opcional)
  - Contrato (obrigatório, pré-selecionado para não-root users)
- Validação de formulário
- Toast messages para feedback
- Navegação automática após sucesso

#### Edição (`/warehouses/edit/:id`)
- Formulário pré-preenchido com dados do warehouse
- Mesmos campos da criação
- Validação e atualização
- Toast messages para feedback

### 4. Arquivos Criados

**Interfaces:**
- `src/app/interfaces/warehouse-model.ts`
- `src/app/interfaces/warehouse-data.ts`

**Serviço:**
- `src/app/services/warehouse/warehouse.service.ts`
  - `create()` - Criar warehouse
  - `list()` - Listar warehouses
  - `getById()` - Buscar por ID
  - `update()` - Atualizar warehouse

**Componentes:**
- `src/app/ui/materials-tabs/` - Componente de tabs para materiais
- `src/app/pages/materials/` - Página principal de materiais
- `src/app/pages/warehouses/` - Listagem de warehouses
- `src/app/pages/create-warehouse/` - Criação de warehouse
- `src/app/pages/edit-warehouse/` - Edição de warehouse

### 5. Rotas Adicionadas
- `/materials` - Página principal
- `/warehouses` - Listagem
- `/warehouses/create` - Criação
- `/warehouses/edit/:id` - Edição

## Padrões Seguidos
- Componentes standalone com lazy loading
- Formatação de datas BR (formatDateBR)
- Suporte a usuários root e não-root
- Integração com ContractService para exibição de contratos
- Toast messages para feedback de ações
- Estilos consistentes com o resto da aplicação

## Melhorias Futuras
- Implementar abas "Materiais" e "Utilização"
- Adicionar paginação na listagem de warehouses
- Adicionar filtros e busca
- Implementar exclusão de warehouses

