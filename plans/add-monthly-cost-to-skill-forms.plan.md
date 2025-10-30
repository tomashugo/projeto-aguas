# Add Monthly Cost Field to Skill Forms

## Overview

Added the `monthlyCost` field (number | null) to the Skill model and implemented it in both create and edit skill forms, including API payloads.

## Changes Made

### 1. Interface Updates

#### `src/app/interfaces/skill-model.ts`

- Added `monthlyCost: number | null` to `SkillModel` interface

#### `src/app/interfaces/skill-data.ts`

- Added `monthlyCost: number | null` to `SkillData` interface (used for create/update payloads)

### 2. Create Skill Component

#### `src/app/pages/create-skill/create-skill.component.ts`

- Added `monthlyCost: null as number | null` to the `model` object initialization
- Updated `onSubmit()` method to include `monthlyCost` in the payload when calling `skillService.create()`

#### `src/app/pages/create-skill/create-skill.component.html`

- Added a number input field for `monthlyCost` positioned after the "Nome" field
- Field is optional (not required)
- Uses `type="number"` with `step="0.01"` for decimal value support
- Styled consistently with other form fields

### 3. Edit Skill Component

#### `src/app/pages/edit-skill/edit-skill.component.ts`

- Added `monthlyCost: null as number | null` to the `model` object initialization
- Updated `ngOnInit()` to load `monthlyCost` from API response: `this.model.monthlyCost = skill.monthlyCost ?? null`
- Updated `onSubmit()` method to include `monthlyCost` in the payload when calling `skillService.update()`

#### `src/app/pages/edit-skill/edit-skill.component.html`

- Added a number input field for `monthlyCost` positioned after the "Nome" field
- Field is optional (not required)
- Uses `type="number"` with `step="0.01"` for decimal value support
- Styled consistently with other form fields

## Technical Details

- **Field Type**: `number | null` - allows numeric values or null
- **Form Field Type**: HTML number input with step="0.01"
- **Placement**: Positioned after "Nome" field, before "Contrato" field
- **Validation**: Optional field (no required attribute)
- **API Integration**: Included in both create and update skill endpoints

## Files Modified

1. `src/app/interfaces/skill-model.ts`
2. `src/app/interfaces/skill-data.ts`
3. `src/app/pages/create-skill/create-skill.component.ts`
4. `src/app/pages/create-skill/create-skill.component.html`
5. `src/app/pages/edit-skill/edit-skill.component.ts`
6. `src/app/pages/edit-skill/edit-skill.component.html`

## Testing Recommendations

- Verify that monthlyCost can be created with a numeric value
- Verify that monthlyCost can be created as null/empty
- Verify that monthlyCost can be updated from null to a value
- Verify that monthlyCost can be updated from a value to null
- Verify decimal values are handled correctly (e.g., 100.50)
- Verify API payloads include monthlyCost field in both create and update requests
