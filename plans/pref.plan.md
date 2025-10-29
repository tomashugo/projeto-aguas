<!-- 395eab45-bb3d-49a0-8ea2-1b9d97e8c9c7 809a804c-f3ce-4047-b750-6a55f3266325 -->
# Implement contract prefill/lock and skill filtering on Service Type pages

## Scope

Apply same behavior from `create-team` and `edit-team` to:

- `src/app/pages/create-service-type/create-service-type.component.ts`
- `src/app/pages/create-service-type/create-service-type.component.html`
- `src/app/pages/edit-service-type/edit-service-type.component.ts`
- `src/app/pages/edit-service-type/edit-service-type.component.html`

## Changes

- TS (both components):
- Inject `UserService` and add `isRootUser: boolean`, `selectedContractId: string`.
- On init: if root → list contracts as today; if not root → set `model.contractId` and `selectedContractId` from `accountData.contractId`, populate `contractData` and `contractSearchTerm` with either `accountData.contract` or fetch via `ContractService.getById` (fallback minimal object on error), then set `filteredContracts`.
- After loading skills: if non-root and `selectedContractId` set, pre-filter `filteredSkills` to those matching the contract; otherwise keep empty until contract chosen.
- In `selectContract`: keep existing behavior; also clear skill fields and filter skills by `selectedContractId` (already present).
- HTML (both components):
- Add `[disabled]="!isRootUser"` to the Contract input, mirroring `create-team` and `edit-team`.
- Keep validation badges; no UX/markup changes beyond disabling and ensuring placeholders remain.

## Notes

- Logic mirrors `create-team` behavior including robust fallbacks when account lacks full `contract` object.
- No API/interface changes.

### To-dos

- [x] Update create-service-type.component.ts with user-based contract prefill/filter
- [x] Disable contract input for non-root in create-service-type.component.html
- [x] Update edit-service-type.component.ts with user-based contract prefill/filter
- [x] Disable contract input for non-root in edit-service-type.component.html
- [x] Run linter on modified files and fix trivial issues


