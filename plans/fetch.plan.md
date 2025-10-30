<!-- e2774a38-ef51-4574-87b1-91df10650f21 110ea5e2-d662-418f-8234-2c0d8fa6b01d -->
# Atualizar Card "Não Inspecionadas" com dados do backend

## Objetivo

Ler do backend a quantidade de notas não inspecionadas do dia selecionado (apenas cestas com `accountId` e `status.name = 'Não Inspecionado'`) e calcular o percentual sobre o total de notas despachadas no dia. Atualizar o card existente sem alterar o layout.

## Arquivos principais

- `src/app/pages/home/home.component.ts`
- (se já existir) `src/app/services/service-basket.service.ts` (apenas uso)

## Passos

1. Dados necessários

   - `contractId` selecionado no header (mesma origem usada nos outros cards)
   - `selectedDate` (formato YYYY-MM-DD)
   - Total de notas despachadas do dia (já exibido no card "Notas de Serviço"). Reutilizar a mesma fonte/cálculo que alimenta esse total.

2. Carregar cestas do backend

   - Usar o serviço existente de cestas (ex.: `ServiceBasketService.listServiceBaskets(...)`).
   - Filtros: `contractId`, `plannedDate = selectedDate`, `accountId != null`.
   - Client-side: filtrar `status?.name === 'Não Inspecionado'` caso o backend não aceite filtro por status.

3. Calcular métricas do card

   - `notInspectedQty = baskets.filter(b => b.accountId && b.status?.name === 'Não Inspecionado').length`
   - `notInspectedPct = totalDispatched > 0 ? Math.round((notInspectedQty / totalDispatched) * 100) : 0`

4. Atualizações no ciclo de vida

   - Recalcular quando: contrato muda, data muda, ou quando o total de despachadas for atualizado.
   - Integrar com o fluxo já existente (onde buscamos times/cestas para outros cards) para evitar chamadas duplicadas.

5. Bindings no template

   - Reutilizar as propriedades já usadas no card: título e subtítulo "Finalizadas sem inspeção" permanecem.
   - Atualizar apenas as fontes: `{{ metrics.notInspectedQty }}` e `{{ metrics.notInspectedPct }}%`.

## Snippet essencial (esboço focado)

```ts
// em home.component.ts
private async loadNotInspectedMetrics(): Promise<void> {
  const baskets = await this.serviceBasketService.listServiceBaskets({ contractId: this.selectedContractId, plannedDate: this.selectedDate });
  const notInspectedQty = baskets.filter(b => !!b.accountId && b.status?.name === 'Não Inspecionado').length;
  this.metrics.notInspectedQty = notInspectedQty;
  this.metrics.notInspectedPct = this.totalDispatched > 0 ? Math.round((notInspectedQty / this.totalDispatched) * 100) : 0;
}
```

## Considerações

- Sem paginação adicional conforme informado.
- Tratar nulos de `status` com encadeamento opcional.
- Garantir que `totalDispatched` usado aqui é o mesmo do card "Notas de Serviço" para consistência.

### To-dos

- [ ] Conectar list-service-baskets filtrando por contractId e plannedDate
- [ ] Calcular notInspectedQty filtrando accountId e status.name
- [ ] Calcular percentual sobre total de notas despachadas
- [ ] Recalcular métricas ao mudar contrato, data e total despachadas
- [ ] Garantir bindings do card usam metrics.notInspectedQty e metrics.notInspectedPct