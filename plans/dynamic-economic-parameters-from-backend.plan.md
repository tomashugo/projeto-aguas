# Dynamic Economic Parameters from Backend

## Overview

Replace static economic parameter inputs with dynamic skill-based inputs loaded from backend APIs. The form automatically creates fields for each skill found in teams, displays costs, and calculates metrics based on team allocation to service baskets.

## Implementation Steps

### 1. Update home.component.ts - Add Services and Data Models

- Import `TeamService` and `ServiceBasketService`
- Add properties to store teams, service baskets, and skill aggregations
- Create interfaces for processed data (skill costs, team counts, allocated teams)

### 2. Load Teams Data

- Create method `loadTeamsData(contractId: string)` that:
- Calls `teamService.list()`
- If root user: filters teams by `selectedContractId` from dashboard header
- If non-root: uses `contractId` beadaccount data
- Processes teams to extract unique skills with their monthly costs and counts

### 3. Load Service Baskets Data

- Create method `loadServiceBasketsData(contractId: string)` that:
- Calls `serviceBasketService.listServiceBaskets()` with same contract filtering logic
- Filters service baskets where `plannedDate` matches `selectedDate` (format: YYYY-MM-DD)
- Extracts team IDs that have active service baskets for the selected date only

### 4. Process and Aggregate Data

- Create method `processEconomicData()` that:
- Groups teams by skillId
- Counts total teams per skill
- Identifies which teams are allocated (have service basket)
- Calculates unallocated teams per skill (total - allocated)
- Stores skill metadata (id, name, monthlyCost) for form generation

### 5. Dynamic Form Generation

- Modify form initialization to support dynamic skill cost controls
- Create method `buildSkillCostControls()` that:
- Dynamically adds FormControl for each skill's monthly cost
- Initializes with skill's `monthlyCost` from team data
- Handles adding/removing controls when contract changes
- Update form structure from fixed `monthlyCostLight`/`monthlyCostTruck` to dynamic skill-based controls

### 6. Update home.component.html Template

- Replace static inputs (lines 107-146) with dynamic skill inputs:
- Use `*ngFor` to iterate over skills array
- Display 3 inputs per row using existing `sm:grid-cols-3` grid
- Label: "Custo mensal {skillName}"
- Bind to dynamic form controls
- Show daily cost calculation per skill
- Keep "Retorno médio serviço produtivo" input unchanged

### 7. Update Calculations

- Modify `weightedDailyTeamCost` calculation to:
- Use allocated teams per skill (teams with service baskets)
- Calculate weighted average across all skills
- Update `dailyFinancialResult` calculation to:
- Use allocated teams count for cost calculation
- Include unallocated teams in daily operation cost
- Update `teamsInFieldQty` getter to return allocated teams only
- Add calculation for unallocated teams daily cost

### 8. Handle Contract Changes

- Update `onContractChanged()` to call `loadTeamsData()` and `loadServiceBasketsData()`
- Rebuild form controls when contract changes
- Values always reloaded from backend (no localStorage persistence for skill costs)

### 9. Handle Date Changes

- Update date change handler to reload service baskets (filter by selected date)
- Recalculate allocations based on selected date's service baskets

## Files Modified

- `src/app/pages/home/home.component.ts` - Added data loading, processing, and dynamic form logic
  span>`src/app/pages/home/home.component.html` - Replaced static inputs with dynamic skill-based inputs

## Technical Considerations

- Form controls storage: Dynamic FormControls keyed by skillId pattern `skillCost_{skillId}`
- Form validation works with dynamic controls using Validators.min(0)
- Edge cases handled: no teams, no skills, missing monthlyCost values default to 0
- localStorage persistence: Only `avgProductiveServiceRevenue` is persisted, skill costs always reload from backend

## Implementation Details

### API Integration

- `/list-team`: Returns all teams (filtered by contractId based on user type)
- `/list-service-basket`: Returns service baskets (filtered by contractId and plannedDate)

### Data Flow

1. User selects/changes contract → `loadTeamsData()` and `loadServiceBasketsData()` are called
2. Teams are grouped by skill → `processEconomicData()` aggregates data
3. Form controls are dynamically created → `buildSkillCostControls()` generates controls
4. User changes date → `loadServiceBasketsData()` recalculates allocations
5. Calculations update automatically → Getters compute costs based on current form values

### Key Features

- Dynamic field generation based on skills found in teams
- Automatic cost calculation (monthly cost / 21 for daily cost)
- Separation of allocated vs unallocated teams in financial calculations
- Real-time updates when contract or date changes
- Proper filtering for root vs non-root users
