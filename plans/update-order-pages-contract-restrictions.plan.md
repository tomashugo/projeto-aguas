<!-- 6ebc1c36-15c8-458e-b3bc-03af8e83125a 3c4826d8-381e-4f55-a019-78e806967b6c -->
# Apply Root User Contract Restrictions to Order Pages

Apply the same root user restrictions to order create/edit pages, and filter consumer units and service types by selected contract. Status field remains unfiltered as it's common to all contracts.

## Files to Change

- `src/app/pages/create-order/create-order.component.ts`
- `src/app/pages/create-order/create-order.component.html`
- `src/app/pages/edit-order/edit-order.component.ts`
- `src/app/pages/edit-order/edit-order.component.html`

## Implementation Details

### TypeScript Changes

**create-order.component.ts:**

- Add `isRootUser: boolean = false` property (line ~53)
- Modify `ngOnInit()`:
- Check if user is root using `this.userService.isRootUser()`
- If root: load all contracts as usual (lines 120-128)
- If non-root: get contract from `userService.getAccountData()`, pre-fill `model.contractId` and `selectedContractId`, populate `contractData` and `contractSearchTerm` with either `accountData.contract` or fetch via `ContractService.getById` (with fallback minimal object on error), set `filteredContracts`
- After loading consumer units (line 136): if non-root and `selectedContractId` is set, pre-filter `filteredConsumerUnits` to match contract; otherwise keep empty
- After loading service types (line 146): if non-root and `selectedContractId` is set, pre-filter `filteredServiceTypes` to match contract; otherwise keep empty
- Modify `isContractValid()` (line 292): return true for non-root users (contract is pre-selected and disabled)

**edit-order.component.ts:**

- Add `isRootUser: boolean = false` property
- Add `filteredConsumerUnits: ConsumerUnitModel[] = []` array
- Add `filteredServiceTypes: ServiceTypeModel[] = []` array
- Modify `ngOnInit()`:
- Check if user is root
- If root: load all contracts as usual (lines 101-107)
- If non-root: populate contract data from account data (using `accountData.contract` or fallback minimal object)
- After loading consumer units (line 115): keep all in `consumerUnitData`
- After loading service types (line 124): keep all in `serviceTypeData`
- After loading order data (line 152): filter consumer units and service types by `model.contractId`
- Add `filterConsumerUnitsByContract(contractId: string)` method
- Add `filterServiceTypesByContract(contractId: string)` method
- Add `onContractChange()` to update filtered lists when contract changes (for root users only)

### HTML Changes

**create-order.component.html:**

- Add `[disabled]="!isRootUser"` to contract search input (line 56)
- Add disabled styling classes: `disabled:bg-gray-100 disabled:cursor-not-allowed dark:disabled:bg-gray-900` (line 62)
- Update placeholder to show "Selecione um contrato primeiro..." when disabled for consistency

**edit-order.component.html:**

- Add `[disabled]="!isRootUser"` to contract select field (line 92)
- Add `(change)="onContractChange()"` to contract select field (line 92)
- Change consumer unit select to use `filteredConsumerUnits` instead of `consumerUnitData` (line 125)
- Change service type select to use `filteredServiceTypes` instead of `serviceTypeData` (line 147)
- Keep Status field unfiltered (no changes needed)

## Result

- Non-root users: contract is pre-filled and disabled in both pages, consumer units and service types are filtered by contract
- Root users: can select any contract, consumer units and service types filter dynamically based on selection
- Edit page: all filtered fields are pre-populated with order data
- Status remains unfiltered as it's common to all contracts

### To-dos

- [x] Update create-order.component.ts with user-based contract prefill and filter consumer units/service types
- [x] Disable contract input for non-root in create-order.component.html
- [x] Update edit-order.component.ts with user-based contract prefill and filter consumer units/service types
- [x] Update edit-order.component.html to disable contract field and use filtered arrays