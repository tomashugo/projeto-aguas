# Plans Documentation

This directory contains documentation of development plans and implementations.

## Plans

### Contract Restrictions for Non-Root Users

These plans implement access control restrictions for non-root users, ensuring they can only work with their assigned contracts.

1. **update-skill-pages-contract-restrictions.md** - Skills pages implementation

   - Pre-fill and disable contract field for non-root users
   - Applied to create and edit skill pages

2. **update-team-pages-contract-restrictions.md** - Teams/Vehicles pages implementation

   - Pre-fill and disable contract field for non-root users
   - Filter skills by selected contract
   - Applied to create and edit team pages

3. **update-consumer-unit-contract-restrictions.md** - Consumer Units pages implementation
   - Pre-fill and disable contract field for non-root users
   - Filter business partners by selected contract
   - Applied to create and edit consumer unit pages

## Implementation Pattern

All implementations follow the same pattern:

- **Non-root users**: Contract is automatically filled from their account data and cannot be changed
- **Root users**: Can select any contract from the full list
- **Data filtering**: Related entities (skills, partners) are filtered based on the selected/preselected contract

## Benefits

- Enhanced security and access control
- Improved UX with automatic data filtering
- Consistent behavior across all entity management pages
- Prevents data leakage between contracts
