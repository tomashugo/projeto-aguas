---
name: Integrar endpoint de localizações na inclusão de ordem avulsa
overview: Integrar o endpoint GET /api/app/team-locations/latest-by-date para obter localizações reais dos operadores logados e usar essas informações para calcular distâncias reais na análise de inclusão de ordem avulsa nos services baskets, substituindo os valores mockados atuais.
todos:
  - id: create-team-location-service
    content: "Criar TeamLocationService com método getLatestByDate(date: string) para chamar o endpoint /api/app/team-locations/latest-by-date"
    status: pending
  - id: inject-service-component
    content: Injetar TeamLocationService no ControlCenterComponent e importar no construtor
    status: pending
  - id: modify-recommendations-method
    content: Modificar getOperatorRecommendations() para chamar o endpoint de localizações e aguardar resposta antes de calcular recomendações
    status: pending
  - id: implement-distance-calculation
    content: Implementar cálculo de distância real usando fórmula de Haversine entre coordenadas da ordem e localização do operador
    status: pending
  - id: map-locations-to-baskets
    content: Mapear localizações retornadas por accountId (extrair teamLocations da resposta) e associar às cestas correspondentes usando basket.accountId ou basket.account?.id
    status: pending
  - id: filter-baskets-without-location
    content: Filtrar cestas que não têm localização correspondente - excluir da análise em vez de usar valores mockados
  - id: add-error-handling
    content: Adicionar tratamento de erros - se endpoint falhar, retornar array vazio de recomendações
    status: pending
---

# Integrar Endpoint de Localizações na Inclusão de Ordem Avulsa

## Resumo

Integrar o endpoint `GET /api/app/team-locations/latest-by-date?date=YYYY-MM-DD` para obter as últimas localizações dos operadores logados e usar essas informações para calcular distâncias reais entre a ordem selecionada e os operadores, substituindo os valores mockados no método `getOperatorRecommendations`.

## Arquivos a Modificar/Criar

### 1. Criar Serviço de Localizações de Equipe

- **Arquivo**: `src/app/services/team-location/team-location.service.ts`
- Criar novo serviço para chamar o endpoint de localizações
- Método: `getLatestByDate(date: string): Observable<TeamLocationsResponse>`
- Endpoint: `GET ${environment.API_URL}/app/team-locations/latest-by-date?date=${date}`
- Seguir padrão dos outros serviços (HttpClient, HttpHeaders, environment.API_URL)
- Retornar Observable com estrutura `{ teamLocations: TeamLocation[] }`

### 2. Modificar ControlCenterComponent

- **Arquivo**: `src/app/pages/control-center/control-center.component.ts`
- Importar e injetar o novo `TeamLocationService`
- Modificar `getOperatorRecommendations()` para:
  - Chamar o endpoint de localizações antes de calcular recomendações
  - Extrair array `teamLocations` da resposta
  - Mapear localizações retornadas por `accountId`
  - Calcular distância real usando coordenadas da ordem (`order.consumerUnit.latitude/longitude`) e localização do operador
  - Substituir valores mockados de `distanceKm` e `estimatedTimeMinutes` por cálculos reais
- Tornar o método assíncrono ou usar Observable para aguardar resposta do endpoint

### 3. Estrutura de Dados da API

O endpoint retorna localizações dos operadores na seguinte estrutura:

**Resposta da API:**
```json
{
  "teamLocations": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "accountId": "123e4567-e89b-12d3-a456-426614174000",
      "latitude": -23.5505,
      "longitude": -46.6333,
      "timestamp": "2025-12-14T10:30:00.000Z",
      "createdAt": "2025-12-14T10:30:00.000Z",
      "updatedAt": "2025-12-14T10:30:00.000Z"
    }
  ]
}
```

**Interface TypeScript:**
```typescript
interface TeamLocation {
  id: string;
  accountId: string;
  latitude: number;
  longitude: number;
  timestamp: string;
  createdAt: string;
  updatedAt: string;
}

interface TeamLocationsResponse {
  teamLocations: TeamLocation[];
}
```

### 4. Cálculo de Distância

- Usar fórmula de Haversine para calcular distância em linha reta entre coordenadas
- Converter distância em km
- Estimar tempo baseado em distância (ex: 1.2 min/km ou usar dados reais de tráfego se disponível)

### 5. Filtragem e Tratamento de Erros

- **Filtragem obrigatória**: Se um operador de uma cesta não tiver localização para a data de hoje, essa cesta **não deve ser incluída** na análise de recomendações
- Filtrar cestas antes de processar: apenas incluir cestas cujo `accountId` tenha localização correspondente no array `teamLocations`
- Se ordem não tiver coordenadas válidas (`consumerUnit.latitude/longitude`), excluir da análise (ou retornar array vazio)
- Se endpoint falhar completamente, retornar array vazio de recomendações (não usar valores mockados)

### 6. Data para o Endpoint

- Usar `getTodayDateString()` para obter data no formato YYYY-MM-DD
- Passar essa data como parâmetro `date` no endpoint

## Fluxo de Implementação

1. Criar `TeamLocationService` com método `getLatestByDate(date: string)`
2. Injetar serviço no `ControlCenterComponent`
3. Modificar `getOperatorRecommendations()` para:
   - Chamar `teamLocationService.getLatestByDate(todayDate)` 
   - Aguardar resposta (usar `forkJoin`, `combineLatest` ou `switchMap` conforme necessário)
   - Extrair array `teamLocations` da resposta
   - Criar Map<string, TeamLocation> indexado por `accountId` para busca rápida
   - Criar Map<string, TeamLocation> indexado por `accountId` para busca rápida
   - **Filtrar cestas**: apenas processar cestas cujo `accountId` (ou `basket.account?.id`) tenha localização correspondente no Map
   - Para cada cesta filtrada, buscar localização correspondente usando `basket.accountId` ou `basket.account?.id`
   - Verificar se ordem tem coordenadas válidas (`order.consumerUnit.latitude` e `order.consumerUnit.longitude`)
   - Calcular distância real entre coordenadas da ordem e localização do operador
   - Usar distância real para calcular `distanceKm` e `estimatedTimeMinutes`
4. Adicionar tratamento de erros: se endpoint falhar, retornar array vazio
5. Testar com dados reais e verificar cálculos

## Detalhes Técnicos

### Cálculo de Distância (Haversine)

```typescript
private calculateDistance(
  lat1: number, 
  lng1: number, 
  lat2: number, 
  lng2: number
): number {
  const R = 6371; // Raio da Terra em km
  const dLat = this.toRad(lat2 - lat1);
  const dLng = this.toRad(lng2 - lng1);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

private toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}
```

### Mapeamento e Filtragem de Localizações

- A resposta da API tem estrutura `{ teamLocations: [...] }`
- Criar Map<string, TeamLocation> indexado por `accountId` para busca rápida
- **Filtragem obrigatória**: Filtrar `dispatchedBaskets` para incluir apenas cestas cujo `accountId` (ou `basket.account?.id`) exista no Map de localizações
- As cestas alocadas têm `accountId` ou `account.id` quando um operador está atribuído
- **Importante**: Se uma cesta não tiver localização correspondente, ela deve ser **excluída completamente** da análise, não incluída com valores mockados

## Considerações

- O endpoint retorna localizações dos operadores logados na data especificada
- Apenas cestas com operadores alocados (dispatched) terão localizações disponíveis
- **Regra importante**: Operadores sem localização para a data de hoje **não devem aparecer** na análise de recomendações
- Ordem deve ter `consumerUnit` com `latitude` e `longitude` válidos para cálculo real
- Se ordem não tiver coordenadas válidas, não incluir na análise
- O mapeamento é feito por `accountId`, não `teamId`, pois a resposta da API contém `accountId`
- Se nenhuma cesta tiver localização disponível, retornar array vazio de recomendações
