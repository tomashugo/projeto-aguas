# Apply Root User Contract Restrictions to Team Pages

Apply the same root user restrictions to team create/edit pages, and filter skills by selected contract. The create page uses an autocomplete UX for contracts and skills, while the edit page uses standard selects.

## Files Changed

- `src/app/pages/create-team/create-team.component.ts`
- `src/app/pages/create-team/create-team.component.html`
- `src/app/pages/edit-team/edit-team.component.ts`
- `src/app/pages/edit-team/edit-team.component.html`

## Implementation Details

### TypeScript Changes

**create-team.component.ts:**

- Imported `UserService` and added `isRootUser: boolean = false`
- Injected `UserService` in constructor
- Modified `ngOnInit()`:
  - Check if user is root
  - If root: load all contracts and skills as usual
  - If non-root: pre-fill contract from account data, set search term
  - If non-root and no full contract data: fetch contract details using `ContractService.getById()` to show "number - contractor" format
  - Filter skills by selected contract after loading
- Modified `isContractValid()`: return true for non-root users (contract is pre-selected and disabled)

**edit-team.component.ts:**

- Imported `UserService`, added `isRootUser` and `filteredSkills: SkillModel[] = []`
- Injected `UserService` in constructor
- Modified `ngOnInit()`:
  - Check if user is root
  - If root: load all contracts
  - If non-root: populate contract data from account data
  - Load all skills, then filter after team data loads
- Added `filterSkillsByContract(contractId: string)` method
- Added `onContractChange()` to update filtered skills when contract changes

### HTML Changes

**create-team.component.html:**

- Added `[disabled]="!isRootUser"` to contract search input
- Added disabled styling classes

**edit-team.component.html:**

- Added `[disabled]="!isRootUser"` to contract select
- Added `(change)="onContractChange()"` to contract select
- Changed skill select to use `filteredSkills` instead of `skillData`
- Added disabled styling classes

## Result

- Non-root users: contract is pre-filled and disabled in both pages, skills are filtered
- Root users: can select contracts, skills filter dynamically based on selection
