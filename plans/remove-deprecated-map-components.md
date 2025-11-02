# Remoção dos Componentes de Mapa Depreciados

## Objetivo
Remover os componentes de mapa `/map` e `/new-map` que não fazem mais sentido no projeto, incluindo componentes relacionados e configurações de rota.

## Mudanças Realizadas

### Arquivos Removidos
**MapComponent (/map):**
- `src/app/pages/map/map.component.ts`
- `src/app/pages/map/map.component.html`
- `src/app/pages/map/map.component.spec.ts`
- `src/app/pages/map/colors.ts`
- `src/app/pages/map/layers.ts`
- Diretório `src/app/pages/map/`

**NewMapComponent (/new-map):**
- `src/app/pages/new-map/new-map.component.ts`
- `src/app/pages/new-map/new-map.component.html`
- `src/app/pages/new-map/new-map.component.spec.ts`
- `src/app/pages/new-map/colors.ts`
- Diretório `src/app/pages/new-map/`

**Componentes Auxiliares:**
- `src/app/ui/map-topbar/map-topbar.component.ts`
- `src/app/ui/map-topbar/map-topbar.component.html`
- `src/app/ui/map-topbar/map-topbar.component.spec.ts`
- Diretório `src/app/ui/map-topbar/`

- `src/app/ui/modal/modal.component.ts`
- `src/app/ui/modal/modal.component.html`
- `src/app/ui/modal/modal.component.spec.ts`
- Diretório `src/app/ui/modal/`

### Configurações Removidas

**src/app/app.module.ts:**
- Remoção dos imports: `MapComponent`, `MapTopbarComponent`, `ModalComponent`
- Remoção das declarações no `@NgModule`
- Remoção das rotas `/map`, `/new-map` e `/new-map/:id`

**src/app/ui/left-menu/left-menu.component.html:**
- Remoção do link "Mapa" que apontava para `/new-map`

## Endpoints do Backend que Podem Ser Removidos

### MapComponent (/map) usava:
1. **GET** `${API_URL}/list-filter` - Lista filtros de cidades e BDIs
2. **GET** `${API_URL}/load-base-filter/${id}` - Carrega dados de polígonos, clientes e rotas
3. **GET** `${API_OSRM}/route/v1/driving/${coordinatesPath}?overview=full&geometries=geojson` - Obtém caminho de rota via RouterPathService

### NewMapComponent (/new-map) usava:
1. **GET** `${API_URL}/list-multi-router` - Lista rotas multi-router
2. **GET** `${API_OSRM}/route/v1/driving/${coordinatesPath}?overview=full&geometries=geojson` - Obtém caminho de rota via MultiRouterService

## Serviços Afetados

### Serviços Exclusivamente Usados (Podem ser removidos se não houver outro uso):
- **RouterPathService** - Usado apenas pelo MapComponent
- **MultiRouterService** - Usado apenas pelo NewMapComponent

## Observações

- A funcionalidade de mapas de rotas foi consolidada no `/control-center` que permanece ativo
- Os componentes removidos eram duplicações/código legado que não estavam mais sendo utilizados
- Build passando sem erros após remoção
- Sem erros de linter após as mudanças

## Data
2025-02-11

