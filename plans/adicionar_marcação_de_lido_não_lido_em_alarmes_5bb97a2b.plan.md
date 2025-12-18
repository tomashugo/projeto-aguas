---
name: Adicionar marcação de lido/não lido em alarmes
overview: Adicionar funcionalidade para marcar alarmes como lido ou não lido na página de alarmes, afetando a contagem exibida no botão de alarmes do centro de controle para considerar apenas alarmes não lidos.
todos: []
---

# Adicionar Marc

ação de Lido/Não Lido em Alarmes

## Objetivo

Permitir que usuários marquem alarmes como lido ou não lido na página `/alarmes`, e fazer com que a contagem no botão de alarmes do centro de controle considere apenas alarmes não lidos.

## Implementação

### 1. Atualizar Interface de Alarm

- **Arquivo**: `src/app/interfaces/alarm-model.ts`

- Adicionar campo `isRead: boolean` na interface `Alarm` (padrão: `false` para alarmes novos)

### 2. Atualizar AlarmService

- **Arquivo**: `src/app/services/alarm/alarm.service.ts`
- Adicionar métodos:

- `markAlarmAsRead(alarmId: string)`: Marca um alarme como lido

- `markAlarmAsUnread(alarmId: string)`: Marca um alarme como não lido

- Modificar `activeAlarmsCount$` para contar apenas alarmes ativos E não lidos:

- Filtrar por `endedAt === null` E `isRead === false`

- Atualizar `getActiveAlarmsCount()` para seguir a mesma lógica

### 3. Atualizar Página de Alarmes

- **Arquivo**: `src/app/pages/alarms/alarms.component.ts`

- Adicionar métodos:

- `markAsRead(alarm: Alarm)`: Chama o serviço para marcar como lido

- `markAsUnread(alarm: Alarm)`: Chama o serviço para marcar como não lido

- `isAlarmRead(alarm: Alarm)`: Retorna se o alarme está lido
- **Arquivo**: `src/app/pages/alarms/alarms.component.html`
- Adicionar botões de ação em cada card de alarme:

- Botão "Marcar como lido" (visível apenas se não lido)

- Botão "Marcar como não lido" (visível apenas se lido)

- Adicionar indicador visual (ex: opacidade reduzida ou badge) para alarmes lidos

### 4. Garantir Persistência

- Os alarmes marcados como lido/não lido devem persistir durante a sessão

- Quando um novo alarme é criado pelo serviço, ele deve ter `isRead: false` por padrão

- Quando um alarme existente é atualizado, manter o estado de `isRead`

## Fluxo de Dados

```mermaid
graph TD
    A[AlarmService] -->|alarms$| B[AlarmsComponent]
    A -->|activeAlarmsCount$| C[ControlCenterComponent]
    B -->|markAsRead/markAsUnread| A
    A -->|atualiza BehaviorSubject| B
    A -->|atualiza contagem| C
    C -->|exibe badge| D[Botão Alarmes]
```



## Considerações

- A contagem no botão deve considerar apenas alarmes **ativos** (endedAt === null) **E não lidos** (isRead === false)

- Alarmes lidos ainda devem aparecer na lista, mas com indicação visual diferente