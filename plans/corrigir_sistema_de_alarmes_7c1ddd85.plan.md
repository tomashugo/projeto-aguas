---
name: Corrigir sistema de alarmes
overview: Implementar verificação de alarmes existentes no backend antes de criar novos, corrigir mesclagem de alarmes locais/backend, e resolver problema de contagem de alarmes inativos.
todos:
  - id: load-backend-first
    content: Refatorar checkOperatorAlarms() para carregar alarmes do backend primeiro usando forkJoin com backendAlarms
    status: pending
  - id: add-alarm-key
    content: Adicionar método getAlarmKey() para identificar alarmes únicos por accountId+type+status
    status: pending
  - id: fix-persist-logic
    content: Corrigir persistAlarms() para verificar IDs do backend e evitar duplicatas
    status: pending
  - id: fix-ended-at-mapping
    content: Corrigir mapAlarmFromBackend() para tratar string vazia no endedAt
    status: pending
  - id: simplify-inactive-count
    content: Simplificar getter inactiveCount() para usar apenas isAlarmActive()
    status: pending
  - id: add-comparison-helper
    content: Adicionar método hasAlarmChanged() para comparar alarmes antes de atualizar
    status: pending
  - id: cleanup-logs
    content: Remover logs de debug excessivos e manter apenas os essenciais
    status: pending
---

# Corrigir Sistema de Alarmes de Localização

## Problema Identificado

O sistema está criando alarmes localmente sem verificar se já existem no banco de dados, causando:

- Duplicação de alarmes
- Contagem incorreta de alarmes inativos (mostra 0 quando existem 2 no backend)
- IDs gerados localmente em vez de usar IDs do backend
- Alarmes do backend não sendo carregados corretamente

## Fluxo Atual (Incorreto)

```mermaid
sequenceDiagram
    participant CC as ControlCenter
    participant AS as AlarmService
    participant BS as BehaviorSubject
    participant API as Backend

    CC->>AS: checkOperatorAlarms()
    AS->>BS: getValue() (pode estar vazio)
    AS->>AS: Cria alarmes locais
    AS->>API: Tenta persistir (pode duplicar)
    AS->>BS: next(alarmes)
```



## Fluxo Correto (A Implementar)

```mermaid
sequenceDiagram
    participant CC as ControlCenter
    participant AS as AlarmService
    participant BS as BehaviorSubject
    participant API as Backend

    CC->>AS: checkOperatorAlarms()
    AS->>API: GET /location-alarms (backend primeiro!)
    API-->>AS: Alarmes existentes
    AS->>AS: Mescla com verificações locais
    AS->>AS: Identifica novos/atualizados
    AS->>API: POST/PATCH apenas necessários
    API-->>AS: Alarmes persistidos com IDs
    AS->>BS: next(alarmes mesclados)
```



## Alterações Necessárias

### 1. Refatorar `checkOperatorAlarms()` em [`src/app/services/alarm/alarm.service.ts`](src/app/services/alarm/alarm.service.ts)

**Problema**: Não carrega alarmes do backend antes de verificar (linha 139-276).**Solução**: Carregar alarmes do backend primeiro usando `loadAlarms()`:

```typescript
checkOperatorAlarms(contractId?: string): void {
  const todayStr = this.getTodayDateString();

  // PRIMEIRO: Carregar alarmes do backend
  forkJoin({
    locations: this.teamLocationService.getLatestByDate(todayStr).pipe(
      catchError(() => of({ teamLocations: [] }))
    ),
    baskets: this.serviceBasketService.listServiceBaskets(contractId).pipe(
      catchError(() => of({ serviceBaskets: [] }))
    ),
    // NOVO: Carregar alarmes do backend
    backendAlarms: this.http.get<any>(
      `${environment.API_URL}/location-alarms${contractId ? `?contractId=${contractId}` : ''}`,
      this.getHttpOptions()
    ).pipe(
      map(response => (response.alarms || []).map(a => this.mapAlarmFromBackend(a))),
      catchError(() => of([]))
    )
  }).subscribe(({ locations, baskets, backendAlarms }) => {
    // Usar backendAlarms em vez de this.alarmsSubject.getValue()
    const currentAlarms = backendAlarms;
    // ... resto da lógica
  });
}
```



### 2. Melhorar lógica de identificação de alarmes duplicados

**Problema**: Usa apenas `id` local para identificar alarmes (linhas 195-200, 267).**Solução**: Criar função auxiliar para identificar alarmes por chave única:

```typescript
private getAlarmKey(alarm: { accountId: string; type: AlarmType; endedAt: Date | null }): string {
  return `${alarm.accountId}_${alarm.type}_${alarm.endedAt ? 'inactive' : 'active'}`;
}
```

Usar essa chave para verificar duplicatas em vez de apenas `id`.

### 3. Corrigir `persistAlarms()` para usar endpoint correto

**Problema**: Usa `createOrUpdateAlarm` para todos os casos (linha 302, 314).**Solução**: Verificar se alarme já tem ID do backend:

```typescript
private persistAlarms(finalAlarms: Alarm[], newAlarms: Alarm[], currentAlarms: Alarm[], contractId?: string): void {
  const requests: Observable<Alarm>[] = [];

  newAlarms.forEach((alarm) => {
    if (alarm.id.startsWith('alarm_')) {
      // ID local - criar novo no backend
      requests.push(this.createOrUpdateAlarm(alarm, contractId));
    } else {
      // ID do backend - verificar se precisa atualizar
      const backendAlarm = currentAlarms.find(ca => ca.id === alarm.id);
      if (backendAlarm && this.hasAlarmChanged(backendAlarm, alarm)) {
        requests.push(this.createOrUpdateAlarm(alarm, contractId));
      }
    }
  });
  
  // ... resto da lógica
}
```



### 4. Corrigir mapeamento de `endedAt` em [`src/app/services/alarm/alarm.service.ts`](src/app/services/alarm/alarm.service.ts)

**Problema**: `endedAt` pode vir como string vazia `""` do backend, que é truthy mas não é uma data válida (linha 914).**Solução**: Verificar string vazia explicitamente:

```typescript
private mapAlarmFromBackend(alarm: any): Alarm {
  let endedAt: Date | null = null;
  
  // Verifica se endedAt existe E não é string vazia
  if (alarm.endedAt && alarm.endedAt !== '') {
    const endedAtDate = new Date(alarm.endedAt);
    if (!isNaN(endedAtDate.getTime())) {
      endedAt = endedAtDate;
    }
  }
  
  // ... resto do mapeamento
}
```



### 5. Atualizar `inactiveCount` em [`src/app/pages/alarms/alarms.component.ts`](src/app/pages/alarms/alarms.component.ts)

**Problema**: Lógica complexa com casos especiais (linhas 266-305).**Solução**: Simplificar usando apenas `isAlarmActive()`:

```typescript
get inactiveCount(): number {
  return this.alarms.filter(a => !this.isAlarmActive(a)).length;
}
```



### 6. Melhorar logs de debug

Remover logs excessivos após correção e manter apenas logs essenciais:

- Log quando alarme é criado
- Log quando alarme é atualizado
- Log quando alarme é finalizado
- Log de erros do backend

### 7. Adicionar método auxiliar para comparação de alarmes

```typescript
private hasAlarmChanged(oldAlarm: Alarm, newAlarm: Alarm): boolean {
  return oldAlarm.message !== newAlarm.message ||
         oldAlarm.minutesSinceLastUpdate !== newAlarm.minutesSinceLastUpdate ||
         oldAlarm.minDistanceFromRoutesKm !== newAlarm.minDistanceFromRoutesKm ||
         oldAlarm.isRead !== newAlarm.isRead ||
         (oldAlarm.endedAt === null) !== (newAlarm.endedAt === null);
}
```



## Arquivos a Modificar

1. **[`src/app/services/alarm/alarm.service.ts`](src/app/services/alarm/alarm.service.ts)**

- Refatorar `checkOperatorAlarms()` para carregar backend primeiro
- Melhorar `persistAlarms()` para evitar duplicatas
- Corrigir `mapAlarmFromBackend()` para tratar string vazia
- Adicionar métodos auxiliares `getAlarmKey()` e `hasAlarmChanged()`

2. **[`src/app/pages/alarms/alarms.component.ts`](src/app/pages/alarms/alarms.component.ts)**

- Simplificar `inactiveCount` getter
- Remover logs excessivos após verificação

## Resultado Esperado

- ✅ Alarmes carregados do backend ANTES de criar novos
- ✅ Sem duplicação de alarmes
- ✅ IDs do backend usados corretamente
- ✅ Contagem de alarmes inativos funcionando (mostra 2 em vez de 0)
- ✅ Mesclagem correta entre alarmes locais e do backend
- ✅ Apenas alarmes novos/modificados são persistidos

## Validação

Após implementação, verificar:

1. Página de alarmes mostra "Inativos (2)" corretamente
2. Logs mostram alarmes sendo carregados do backend
3. Não há duplicação de alarmes no banco