<!-- d465f74d-cc5b-4599-abe9-3c43359c9633 c649668a-ab69-4c1b-9828-1797631efe2b -->
# Implement average “Primeiro Serviço (Média)” from baskets

## What we’ll do

- Add logic in `src/app/pages/home/home.component.ts` to compute the average first service time from today’s service baskets.
- Filter orders to those with seq = 1 and `status.name === 'Finalizado'`.
- Use `closedAt` timestamps, convert from UTC (Z) to UTC-3 (São Paulo) before averaging.
- Format as HH:mm and bind to `metrics.averageFirstServiceTime` (already on the template).

## Key edits

1) In `HomeComponent`:

- Add a helper `getOrderSequence(order: any): number | null` that safely reads `order.seq` with fallbacks (`sequence`, `sequenceNumber`, `position`, `routeSeq`).
- Add `toMinutesOfDayUtcMinus3(iso: string): number` that converts `closedAt` to minutes-of-day for UTC-3 using UTC fields: `(hours-3)*60 + minutes`, normalized to 0..1439.
- Add `computeAverageFirstServiceTime(): string` that:
 - Flattens `this.serviceBaskets` orders for the selected day.
 - Filters: sequence === 1, `status?.name === 'Finalizado'`, and `closedAt` present.
 - Maps to minutes-of-day via `toMinutesOfDayUtcMinus3`.
 - Returns formatted HH:mm from averaged minutes; returns '-' if none.
- Call this method at the end of `loadServiceBasketsData(...)` (both success and error paths) and inside `updateMetricsFromData()` to set `this.metrics.averageFirstServiceTime`.

## Display/format

- Keep the existing template binding (`metrics.averageFirstServiceTime`).
- If no data, show `-`.

## Notes

- Does not change backend APIs.
- Date filtering already done in `loadServiceBasketsData` (by `plannedDate`).
- We use only orders in baskets from the selected date. No dependency on shift start.

### To-dos

- [ ] Add sequence/time helpers to `home.component.ts`
- [ ] Compute average first service time from baskets' orders
- [ ] Set `metrics.averageFirstServiceTime` after baskets load/update