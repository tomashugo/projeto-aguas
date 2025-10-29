# Apply Root User Contract Restrictions to Skill Pages

Apply the same root user restrictions to skill create/edit pages: for non-root users, pre-fill contractId from account data and disable the contract select field, matching the business partner pages implementation.

## Files Changed

- `src/app/pages/create-skill/create-skill.component.ts`
- `src/app/pages/create-skill/create-skill.component.html`
- `src/app/pages/edit-skill/edit-skill.component.ts`
- `src/app/pages/edit-skill/edit-skill.component.html`

## Implementation Details

### TypeScript Changes

**Both create and edit components:**

- Imported `UserService` from `src/app/services/user/user.service`
- Added `isRootUser: boolean = false` property
- Injected `UserService` in constructor
- Modified `ngOnInit()`:
  - Check if user is root using `this.userService.isRootUser()`
  - If root: load all contracts from `ContractService.list()`
  - If non-root: get contract info from `userService.getAccountData()`, pre-fill `model.contractId`, populate `contractData`

### HTML Changes

**Both create and edit components:**

- Added `[disabled]="!isRootUser"` attribute to contract select field
- Added disabled styling classes: `disabled:bg-gray-100 disabled:cursor-not-allowed dark:disabled:bg-gray-900`

## Result

Non-root users have their contract pre-filled and cannot change it, ensuring data security and proper access control.
