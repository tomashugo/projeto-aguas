# Populate Vehicles in Field from Service Baskets

## Overview

Update the "Veículos em Campo" (Vehicles in Field) card to dynamically calculate vehicle counts based on teams that have active service baskets for the selected date. Replace the hardcoded `vehiclesBreakdown` object with data calculated from service baskets.

Podem haver Cestas de Serviço sem nenhum team vinculado, pra esse caso não será incrementado o número de equipe.

## Implementation Steps

### 1. Create Vehicle Type Detection Logic

- Add a method `isLightVehicle(team: TeamModel): boolean` that:
- Checks the team's skill name to determine vehicle type
- Returns `true` for light vehicles, `false` for trucks
- Default assumption: skills named "Serviços Leves" or "Leiturista" = light vehicles, others (like "Linha Viva") = trucks ok
- Handle edge cases: null skill, unknown skill names

### 2. Calculate Vehicle Breakdown from Service Baskets

- Add a method `calculateVehiclesBreakdown()` that:
- Iterates through `allocatedTeamIds` (teams with service baskets for selected date)
- Finds corresponding teams from `teams` array by ID
- Counts light vehicles vs trucks using `isLightVehicle()`
- Updates `vehiclesBreakdown` object with calculated values

### 3. Update vehiclesBreakdown Property

- Change `vehiclesBreakdown` from hardcoded `{ light: 6, trucks: 6 }` to a getter or computed property
- Or make it a property that's recalculated when teams or service baskets change
- Initialize with `{ light: 0, trucks: 0 }` as default

### 4. Trigger Recalculation

- Call `calculateVehiclesBreakdown()` in `processEconomicData()` method (after teams and service baskets are loaded)
- Ensure it runs when:
- Contract changes (teams reload)
- Date changes (service baskets filter changes)

### 5. Update metrics.vehiclesInField

- Update `metrics.vehiclesInField` to use the calculated total: `vehiclesBreakdown.light + vehiclesBreakdown.trucks`
- Or create a getter that calculates dynamically

### 6. Update metrics.activeTeams

- Update `metrics.activeTeams` to match the calculated total (should be same as `teamsInFieldQty` getter)

## Files Modified

- `src/app/pages/home/home.component.ts` - Add vehicle breakdown calculation logic
- `src/app/pages/home/home.component.html` - No changes needed (already uses `vehiclesBreakdown` properties)

## Technical Considerations

- Vehicle type detection: Using skill name matching (may need adjustment based on actual skill names in the system)
- Edge cases: Teams without skills, skills with unexpected names should default to a category
- Performance: Calculation runs after data loads, should be fast for typical number of teams
- Data dependency: Calculation depends on teams and service baskets being loaded first

## Questions for User

- How should vehicle type be determined? Is skill name matching the correct approach, or is there another field/criteria?
- If skill names vary, what are the exact skill names that indicate "light vehicles" vs "trucks"?


