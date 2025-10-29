# Update Consumer Unit Pages: Contract Prefill, Disable, and Partner Filtering

Apply the same logic used in Team pages to Consumer Unit pages.

## Files Changed

- `src/app/pages/create-consumer-unit/create-consumer-unit.component.ts`
- `src/app/pages/create-consumer-unit/create-consumer-unit.component.html`
- `src/app/pages/edit-consumer-unit/edit-consumer-unit.component.ts`
- `src/app/pages/edit-consumer-unit/edit-consumer-unit.component.html`

## Implementation Details

### TypeScript Changes

**create-consumer-unit.component.ts:**

- Imported `UserService`
- Added `isRootUser: boolean = false` property
- Added `filteredBusinessPartners: BusinessPartnerModel[] = []` array
- Injected `UserService` in constructor
- Modified `ngOnInit()`:
  - Check if user is root
  - If root: load all contracts as usual
  - If non-root: pre-fill contract from `accountData.contractId`
  - After partners load, filter them by selected contract
- Added `onContractChange()` method to filter partners when contract changes

**edit-consumer-unit.component.ts:**

- Same changes as create component
- Added `filterPartnersByContract(contractId: string)` method
- After loading consumer unit data, filter partners by the contract
- Clear partner selection if it's not valid for the new contract

### HTML Changes

**Both create and edit components:**

- Added `[disabled]="!isRootUser"` to contract select field
- Added `(change)="onContractChange()"` to contract select field
- Added disabled styling classes: `disabled:bg-gray-100 disabled:cursor-not-allowed dark:disabled:bg-gray-900`
- Changed partner select to use `filteredBusinessPartners` instead of `businessPartnerData`

## Result

- Non-root users: contract is pre-filled and disabled, partners are automatically filtered
- Root users: can select any contract, partners filter dynamically based on selection
