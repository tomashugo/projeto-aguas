---
name: Persistir alarmes de localização no frontend
overview: Integrar o AlarmService com o backend para persistir alarmes de localização, incluindo carregamento inicial, criação/atualização, finalização e marcação de leitura.
todos:
  - id: update-alarm-interface
    content: Atualizar interface Alarm em alarm-model.ts para incluir contractId, createdAt e updatedAt (opcionais)
    status: completed
  - id: add-http-client-alarm-service
    content: Adicionar HttpClient ao AlarmService e criar método getHttpOptions() privado
    status: completed
  - id: implement-load-alarms
    content: Implementar método loadAlarms() para carregar alarmes do backend
    status: completed
    dependencies:
      - add-http-client-alarm-service
  - id: implement-create-update-alarm
    content: Implementar método createOrUpdateAlarm() para persistir alarmes no backend
    status: completed
    dependencies:
      - add-http-client-alarm-service
  - id: implement-end-alarm
    content: Implementar método endAlarm() para finalizar alarmes no backend
    status: completed
    dependencies:
      - add-http-client-alarm-service
  - id: implement-update-read-status
    content: Implementar método updateReadStatus() para atualizar status de leitura no backend
    status: completed
    dependencies:
      - add-http-client-alarm-service
  - id: modify-check-operator-alarms
    content: Modificar checkOperatorAlarms() para persistir alarmes detectados no backend
    status: completed
    dependencies:
      - implement-create-update-alarm
      - implement-end-alarm
  - id: modify-mark-read-unread
    content: Modificar markAlarmAsRead() e markAlarmAsUnread() para persistir no backend
    status: completed
    dependencies:
      - implement-update-read-status
  - id: add-initialize-alarms
    content: Adicionar método initializeAlarms() e chamar no ControlCenterComponent.ngOnInit
    status: completed
    dependencies:
      - implement-load-alarms
---

# Persistir Alarmes de Localização no Frontend

## Objetivo
Integrar o `AlarmService` com os endpoints do backend para persistir alarmes de localização, garantindo que os alarmes sejam salvos, carregados e atualizados no banco de dados.

## Arquivos a Modificar

### 1. Atualizar Interface de Alarme
**Arquivo**: `src/app/interfaces/alarm-model.ts`

Adicionar campos opcionais para dados do backend:
- `contractId?: string` - ID do contrato (opcional)
- `createdAt?: Date | string` - Data de criação do registro
- `updatedAt?: Date | string` - Data de última atualização

### 2. Atualizar AlarmService
**Arquivo**: `src/app/services/alarm/alarm.service.ts`

#### 2.1. Adicionar Dependências
- Injetar `HttpClient` no construtor
- Importar `environment` e `httpOptions` (ou criar método privado `getHttpOptions()`)

#### 2.2. Adicionar Métodos HTTP

**`loadAlarms(contractId?: string): Observable<Alarm[]>`**
- GET `/api/location-alarms?contractId={contractId}&active=true`
- Carrega alarmes ativos do backend
- Converte datas de string para Date
- Atualiza `alarmsSubject` com os alarmes carregados

**`createOrUpdateAlarm(alarm: Alarm, contractId?: string): Observable<Alarm>`**
- POST `/api/location-alarms`
- Cria ou atualiza alarme no backend
- Inclui `contractId` no payload se fornecido
- Retorna o alarme persistido com ID do backend

**`endAlarm(alarmId: string): Observable<Alarm>`**
- PATCH `/api/location-alarms/:id/end`
- Finaliza um alarme (define `endedAt`)
- Atualiza o alarme local após sucesso

**`updateReadStatus(alarmId: string, isRead: boolean): Observable<Alarm>`**
- PATCH `/api/location-alarms/:id/read-status`
- Atualiza status de leitura
- Atualiza o alarme local após sucesso

**`getActiveUnreadCount(contractId?: string): Observable<number>`**
- GET `/api/location-alarms/count/active-unread?contractId={contractId}`
- Retorna contagem de alarmes ativos não lidos

#### 2.3. Modificar Métodos Existentes

**`checkOperatorAlarms(contractId?: string): void`**
- Após detectar/atualizar alarmes localmente, persistir no backend:
  - Para cada alarme novo: chamar `createOrUpdateAlarm()`
  - Para cada alarme atualizado: chamar `createOrUpdateAlarm()`
  - Para cada alarme finalizado: chamar `endAlarm()`
- Usar `forkJoin` ou `mergeMap` para processar múltiplas requisições
- Tratar erros com `catchError` para não quebrar o fluxo
- Atualizar `alarmsSubject` apenas após sucesso das requisições

**`markAlarmAsRead(alarmId: string): void`**
- Chamar `updateReadStatus(alarmId, true)`
- Atualizar estado local após sucesso

**`markAlarmAsUnread(alarmId: string): void`**
- Chamar `updateReadStatus(alarmId, false)`
- Atualizar estado local após sucesso

#### 2.4. Adicionar Método de Inicialização

**`initializeAlarms(contractId?: string): void`**
- Carrega alarmes do backend ao inicializar
- Chamado no `ngOnInit` do `ControlCenterComponent` ou automaticamente no serviço

### 3. Atualizar ControlCenterComponent
**Arquivo**: `src/app/pages/control-center/control-center.component.ts`

#### 3.1. Carregar Alarmes ao Inicializar
- No `ngOnInit`, após configurar o timer de alarmes, chamar `alarmService.initializeAlarms(contractId)`
- Garantir que os alarmes sejam carregados antes da primeira verificação

#### 3.2. Passar contractId para Verificação
- O `contractId` já é passado para `checkOperatorAlarms()` via `runAlarmCheck()`
- Garantir que seja propagado para as chamadas de persistência

## Fluxo de Dados

```mermaid
graph TD
    A[ControlCenterComponent] -->|ngOnInit| B[AlarmService.initializeAlarms]
    B -->|GET /api/location-alarms| C[Backend]
    C -->|alarms[]| B
    B -->|alarmsSubject.next| D[BehaviorSubject]
    
    A -->|runAlarmCheck| E[AlarmService.checkOperatorAlarms]
    E -->|detecta alarmes| F[Alarmes Locais]
    F -->|novos/atualizados| G[POST /api/location-alarms]
    F -->|finalizados| H[PATCH /api/location-alarms/:id/end]
    G -->|alarme persistido| B
    H -->|alarme finalizado| B
    B -->|atualiza alarmsSubject| D
    
    I[AlarmsComponent] -->|markAsRead| J[AlarmService.markAlarmAsRead]
    J -->|PATCH /api/location-alarms/:id/read-status| K[Backend]
    K -->|alarme atualizado| J
    J -->|atualiza alarmsSubject| D
```

## Tratamento de Erros

- Todas as chamadas HTTP devem usar `catchError` para não quebrar o fluxo
- Em caso de erro na persistência, manter o estado local (fallback)
- Logar erros no console para debug
- Não bloquear a verificação de alarmes se a persistência falhar

## Considerações

1. **Sincronização**: O backend já trata a lógica de criar/atualizar baseado em alarme ativo existente, então o frontend pode sempre chamar `createOrUpdateAlarm`
2. **IDs**: Alarmes novos gerados localmente terão IDs temporários até serem persistidos. Após persistência, usar o ID retornado pelo backend
3. **Datas**: Converter strings ISO do backend para objetos Date ao carregar
4. **ContractId**: Obter do `selectedContractId` do `ControlCenterComponent` ou do `UserService.getAccountData()?.contractId`

## Ordem de Implementação

1. Atualizar interface `Alarm` com campos opcionais
2. Adicionar `HttpClient` e métodos HTTP no `AlarmService`
3. Modificar `checkOperatorAlarms` para persistir alarmes
4. Modificar `markAlarmAsRead/Unread` para persistir
5. Adicionar carregamento inicial no `ControlCenterComponent`
6. Testar fluxo completo de criação, atualização e finalização

