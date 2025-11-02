# Remoção da Página Route

## Objetivo
Remover a página Route que não faz mais sentido no projeto, incluindo componentes relacionados e configurações de rota.

## Mudanças Realizadas

### Arquivos Removidos
- `src/app/pages/route/route.component.ts`
- `src/app/pages/route/route.component.html`
- `src/app/pages/route/route.component.spec.ts`
- Diretório `src/app/pages/route/`

### Configurações Removidas
- Remoção das rotas `/route` e `/route/:skip` em `src/app/app.module.ts`
- Remoção do link "Roteirizar" do menu lateral (`src/app/ui/left-menu/left-menu.component.html`)

## Endpoints do Backend que Podem Ser Removidos

Os seguintes endpoints foram identificados como sendo usados exclusivamente pela página Route:

1. **GET** `/list-filter/{skip}` - Lista filtros com paginação
2. **GET** `/list-multi-router` - Lista rotas múltiplas
3. **GET** `/download/{filterId}/{accessToken}` - Download de filtro individual
4. **GET** `/download-multi-router/{uploadId}/{accessToken}` - Download de multi-router
5. **GET** `/delete-filter-by-id/{id}` - Deleta um filtro por ID

## Observações

- `MultiRouterService` é usado em `new-map.component.ts` e deve ser mantido
- `DeleteFilterService` era usado apenas no componente removido
- Os componentes `create-route` e `route-detail` permanecem no projeto, pois são componentes distintos

## Data
2025-01-27

