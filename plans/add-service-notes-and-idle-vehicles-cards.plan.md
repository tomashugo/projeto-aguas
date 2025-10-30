# Add Service Notes and Idle Vehicles Cards

## Overview

Add two new metric cards to the home dashboard:

1. **Notas Não Despachadas** - Service notes from baskets with `accountId === null`
2. **Veículos Ociosos** - Teams not allocated to any service basket with `accountId !== null`

## Current Implementation Context

The home component (`src/app/pages/home/home.component.ts`) already:

- Fetches service baskets filtered by date and contract
- Fetches teams and filters by contract
- Calculates allocated teams from baskets where `accountId != null` (lines 411-414)
- Stores `allocatedTeamIds` as a Set for quick lookup
- Has existing metrics structure for dashboard cards

Service basket filtering logic (lines 396-415):

- Filters by `plannedDate` matching `selectedDate`
- Only includes baskets where shift was started (`accountId != null` or `account.id != null`)

## Implementation Steps

### 1. Update Metrics Interface

Add new fields to `DashboardMetrics` interface (line 23):

- `undispatchedNotes: number` - Count of notes in baskets with `accountId === null`
- `idleVehicles: number` - Count of teams not in `allocatedTeamIds`

### 2. Add Calculation Methods in TypeScript

**Calculate Undispatched Notes:**

- Create getter `get undispatchedNotesQty(): number`
- Fetch all service baskets for the selected date/contract (without accountId filter)
- Filter baskets where `accountId === null` (or `account === null`)
- Sum up the `orders` array length from each undispatched basket
- Alternative: iterate through `orders` arrays to get precise count

**Calculate Idle Vehicles:**

- Create getter `get idleVehiclesQty(): number`
- Return `this.teams.length - this.allocatedTeamIds.size`
- This represents total teams minus those with active service baskets

### 3. Update Service Basket Loading Logic

Modify `loadServiceBasketsData()` method (line 380):

- Currently filters baskets to only include those with `accountId != null`
- Need to store ALL baskets for the date, then separate:
- `dispatchedBaskets`: baskets with `accountId != null` (current logic)
- `undispatchedBaskets`: baskets with `accountId === null`
- Update `this.serviceBaskets` to include all baskets
- Create separate filtering for dispatched vs undispatched in getters

### 4. Update Existing Service Notes Card with Real Data

The existing card (lines 237-285 in HTML) currently shows mocked data (118/142).

**In TypeScript - Add calculation getters:**

Create `get dispatchedNotesQty(): number`:

- Filter `serviceBaskets` where `accountId != null`
- For each basket, iterate through `orders` array
- Return total count of all orders in dispatched baskets

Create `get executedNotesQty(): number`:

- Filter `serviceBaskets` where `accountId != null` (dispatched)
- For each basket, iterate through `orders` array
- Count only orders where `status.name === 'Finalizado'`
- Return total count

**Update `loadMockData()` method (line 141):**

- Remove hardcoded values: `dispatched = 142`, `executed = 118`
- Replace with: `dispatched: this.dispatchedNotesQty`, `executed: this.executedNotesQty`
- Keep the pace calculation logic (pacePercentage, executionRate, etc.)

**Update existing card HTML:**

- The card already uses `metrics.serviceNotes.executed` and `metrics.serviceNotes.dispatched`
- No HTML changes needed - just ensure TypeScript populates these correctly

### 5. Add HTML Cards

Add two new cards in the "Indicadores Principais" section (after line 461 in HTML):

**Card 1: Notas Não Despachadas**

- Icon: `file-x` or `file-minus` (orange/amber color)
- Title: "Notas Não Despachadas"
- Metric: `{{ undispatchedNotesQty }}`
- Footer text: "Aguardando despacho"

**Card 2: Veículos Ociosos**

- Icon: `truck-off` or `circle-slash` (red/gray color)
- Title: "Veículos Ociosos"
- Metric: `{{ idleVehiclesQty }}`
- Footer text: "Sem cesta de serviço"
- Optional breakdown: Show by skill type

## Key Files to Modify

1. `src/app/pages/home/home.component.ts` - Add metrics calculation logic
2. `src/app/pages/home/home.component.html` - Add two new card components

## Technical Considerations

- Ensure proper null checks for `accountId`, `account`, and `orders` arrays
- Handle edge cases where `orders` might be undefined or empty
- Maintain consistency with existing card styling and layout
- Consider grid layout adjustment (currently `lg:grid-cols-3`, may need to expand)
- Update `processEconomicData()` to recalculate when baskets change

## Implementation Summary

Successfully implemented:
- Added `undispatchedNotes` and `idleVehicles` fields to DashboardMetrics interface
- Modified `loadServiceBasketsData()` to store all baskets and separate dispatched/undispatched logic
- Created getters for `undispatchedNotesQty`, `idleVehiclesQty`, `dispatchedNotesQty`, and `executedNotesQty`
- Updated existing Service Notes card to calculate dispatched and executed notes from actual service basket orders data
- Added two new metric cards in the HTML template with proper styling and icons
- Updated grid layout from `lg:grid-cols-3` to `lg:grid-cols-4`

