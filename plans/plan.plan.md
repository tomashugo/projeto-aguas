<!-- 78e9b0c8-0e0c-4ea7-9785-54bd3ef53366 2e15be1f-a090-4044-8d9e-88b58e4384fa -->
# Dashboard – Contract Selector in Header

## Scope

Add a contract selector (root users) or a read-only contract display (non-root) on the Dashboard header right side. Store and expose the selected `contractId` to be used by Dashboard metric requests when backend endpoints are available.

## Files to Touch

- `src/app/pages/home/home.component.html` – add right-side container with select/read-only label.
- `src/app/pages/home/home.component.ts` – add state, initialization logic (root vs non-root), persistence, and selection handler.
- Reuse existing services:
  - `src/app/services/user/user.service.ts` – detect root and access account data (already implemented).
  - `src/app/services/contract/contract.service.ts` – list/get contracts (already implemented).

## UI Behavior

- Left side remains:
  - "Dashboard" breadcrumb
  - Title: "Visão Geral Executiva"
  - Subtitle: "Indicadores operacionais em tempo real"
- Right side (respecting existing container padding):
  - If root: a select with options labeled `{{ number }} - {{ contractor }}`.
  - If not root: a compact badge/text showing `{{ number }} - {{ contractor }}`.

## Data/State

- `isRootUser: boolean` via `UserService.isRootUser()`.
- `contractData: ContractModel[]` populated via `ContractService.list()` (root) or `ContractService.getById(contractId)` (non-root).
- `selectedContractId: string | null` restored from:
  - localStorage key `dashboardSelectedContractId`, if present and belongs to the current user's accessible contracts;
  - else fallback: user's `accountData.contractId`.
- Expose `currentContract?: ContractModel` computed from `selectedContractId` for template rendering.

## Interactions

- On change of select (root):
  - Update `selectedContractId` and `currentContract`.
  - Persist to localStorage (`dashboardSelectedContractId`).
  - Trigger `reloadDashboardMetrics(selectedContractId)` (stub for now; wire to endpoints when ready).
- Non-root: only show current account contract; still call `reloadDashboardMetrics(account.contractId)` on init.

## Implementation Notes

- Import `FormsModule` in `HomeComponent` for the bound select, or use a `FormControl` in the existing reactive form. Prefer a dedicated `FormControl` named `contractIdControl` for consistency.
- Mirror the contract-loading patterns already used in `src/app/pages/base/base.component.ts` (`initializeContractSelection`).
- Keep current mock metrics; add a guarded call to a future `DashboardService` when available, passing `contractId`.
- Keep layout by leveraging the existing `md:flex md:items-center md:justify-between` wrapper. Right-side container should be a `div` with a max-width select and proper Tailwind styles.

## Minimal Snippets (illustrative)

Template addition under the header container:

```html
<div class="mt-2 md:flex md:items-center md:justify-between">
  <div class="min-w-0 flex-1"> ... </div>
  <div class="mt-4 md:mt-0 md:ml-4">
    <!-- root: select; non-root: read-only label -->
  </div>
</div>
```

Selection handler outline:

```ts
selectedContractId: string | null = null;
contractData: ContractModel[] = [];

onContractChanged(id: string) {
  this.selectedContractId = id;
  localStorage.setItem('dashboardSelectedContractId', id);
  this.reloadDashboardMetrics(id);
}
```

## Future Wiring

- When dashboard endpoints exist, implement `DashboardService.getMetrics(contractId)` and replace mock data in `loadMockData()` with real call.

## Acceptance Criteria

- Root user sees a select on the Dashboard header right with contracts labeled "number - contractor".
- Non-root sees their current contract in the same spot.
- Selection persists between sessions for root users.
- The selected `contractId` is available for all subsequent Dashboard requests (method stub in place).

### To-dos

- [ ] Add right-side contract select/read-only to home.component.html
- [ ] Add root-vs-non-root state and contract loading in home.component.ts
- [ ] Persist and restore selected contractId via localStorage
- [ ] Create reloadDashboardMetrics(contractId) stub to use in future endpoints