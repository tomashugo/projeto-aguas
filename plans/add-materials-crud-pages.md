# Módulo de Gestão de Material - Almoxarifado e Materiais

## Resumo

Implementação completa do módulo de gestão de material com sistema de tabs e CRUD completo para Almoxarifados (Warehouses) e Materiais (Materials).

## Funcionalidades Implementadas

### 1. Menu Lateral

- Adicionado item "Materiais" entre "Configurações" e "Administração"
- Ícone Package do lucide-angular
- Rota `/warehouses` configurada

### 2. Componente de Tabs

- Criado `MaterialsTabsComponent` com três abas:
  - **Almoxarifado** (/warehouses) - Lista e gerencia almoxarifados
  - **Materiais** (/materials/list) - Lista e gerencia materiais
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

### 4. CRUD de Materiais

#### Listagem (`/materials/list`)

- Tabela com colunas: Nome, Descrição, Unidade, Contrato, Criado Em, Atualizado Em
- Exibição de contrato formatado: `{{ contract.number }} - {{ contract.contractor }}`
- Botão "Criar novo" que navega para criação
- Botão "Editar" em cada linha

#### Criação (`/materials/create`)

- Formulário com campos:
  - Nome (obrigatório)
  - Descrição (opcional)
  - Unidade (opcional)
  - Contrato (obrigatório, pré-selecionado para não-root users)
- Validação de formulário
- Toast messages para feedback
- Navegação automática após sucesso

#### Edição (`/materials/edit/:id`)

- Formulário pré-preenchido com dados do material
- Mesmos campos da criação
- Validação e atualização
- Toast messages para feedback

### 5. Arquivos Criados

**Interfaces:**

- `src/app/interfaces/warehouse-model.ts`
- `src/app/interfaces/warehouse-data.ts`
- `src/app/interfaces/material-model.ts`
- `src/app/interfaces/material-data.ts`

**Serviços:**

- `src/app/services/warehouse/warehouse.service.ts`
  - `create()` - Criar warehouse
  - `list()` - Listar warehouses
  - `getById()` - Buscar por ID
  - `update()` - Atualizar warehouse
- `src/app/services/material/material.service.ts`
  - `create()` - Criar material
  - `list()` - Listar materiais
  - `getById()` - Buscar por ID
  - `update()` - Atualizar material

**Componentes:**

- `src/app/ui/materials-tabs/` - Componente de tabs para materiais
- `src/app/pages/materials/` - Página principal de materiais (placeholder)
- `src/app/pages/materials-list/` - Listagem de materiais
- `src/app/pages/create-material/` - Criação de material
- `src/app/pages/edit-material/` - Edição de material
- `src/app/pages/warehouses/` - Listagem de warehouses
- `src/app/pages/create-warehouse/` - Criação de warehouse
- `src/app/pages/edit-warehouse/` - Edição de warehouse

### 6. Rotas Adicionadas

- `/materials` - Página principal (placeholder)
- `/materials/list` - Listagem de materiais
- `/materials/create` - Criação de material
- `/materials/edit/:id` - Edição de material
- `/warehouses` - Listagem de warehouses
- `/warehouses/create` - Criação de warehouse
- `/warehouses/edit/:id` - Edição de warehouse

## Padrões Seguidos

- Componentes standalone com lazy loading
- Formatação de datas BR (formatDateBR)
- Suporte a usuários root e não-root
- Integração com ContractService para exibição de contratos
- Toast messages para feedback de ações
- Estilos consistentes com o resto da aplicação

## Melhorias Futuras

- Adicionar paginação nas listagens
- Adicionar filtros e busca
- Implementar exclusão de warehouses e materiais

## Atualizações Posteriores

- ✅ Implementada aba "Utilização" - Ver `add-material-usage-page.md`
