# Fix Home Dashboard Icons and Refine Complementary Indicators

## Overview

This plan documents fixes to the home dashboard icons that were not displaying and refines the complementary indicators by removing redundant cards.

## Issues Fixed

### 1. Missing Icons

**Problem:**
- Icons for "Veículos Ociosos" (`circle-slash`) and "Notas Não Despachadas" (`file-minus`) were not appearing on the dashboard

**Root Cause:**
- The Lucide icons were correctly named but the component was importing `LucideAngularModule` incorrectly

**Solution:**
- For standalone components, `LucideAngularModule` should be imported directly (not using `.pick()`)
- The `.pick()` method returns a `ModuleWithProviders` which cannot be used in component imports
- Verified that icons `circle-slash` and `file-minus` exist in the lucide-angular library

### 2. Redundant Indicators

**Problem:**
- Two cards in "Indicadores Complementares" section were redundant:
  - "Equipes Ativas" - duplicated "Veículos em Campo" data
  - "Taxa Não Inspecionadas" - duplicated "Não Inspecionadas" data from main indicators

**Solution:**
- Removed both redundant cards from the complementary indicators section
- Section now contains only 2 cards: "Tempo Médio" and "Taxa de Sucesso da Inspeção"

### 3. Taxa de Sucesso da Inspeção Calculation

**Problem:**
- Previous calculation was based on executed notes: `(executed - notInspected) / executed * 100`
- This created confusion as it didn't align with the "Não Inspecionadas" metric

**Solution:**
- Changed calculation to: `100% - Taxa Não Inspecionadas`
- Formula: `100 - (notInspected / dispatched * 100)`
- Uses the same base as "Não Inspecionadas" indicator for consistency
- If no notes dispatched, shows 100% success rate

## Files Modified

1. `src/app/pages/home/home.component.ts`
   - Removed unnecessary icon imports
   - Fixed LucideAngularModule import to use direct import (not `.pick()`)
   - Updated `inspectionSuccessRate` calculation logic

2. `src/app/pages/home/home.component.html`
   - Removed "Equipes Ativas" card
   - Removed "Taxa Não Inspecionadas" card
   - Kept icons as `circle-slash` and `file-minus` (now working correctly)

## Technical Details

### Icon Import Strategy

**In AppModule (for NgModules):**
```typescript
LucideAngularModule.pick({ FileText, Truck, ... })
```

**In Standalone Components:**
```typescript
imports: [LucideAngularModule]  // Imports all icons automatically
```

### Metrics Calculation

**Taxa de Sucesso da Inspeção:**
```typescript
inspectionSuccessRate = dispatched > 0 
  ? 100 - Math.round((notInspected / dispatched) * 100)
  : 100
```

Where:
- `dispatched` = total service notes dispatched (from baskets with accountId)
- `notInspected` = notes with status "Não Inspecionado"

## Benefits

- ✅ Icons now display correctly
- ✅ Removed redundant information from dashboard
- ✅ More consistent metric calculations
- ✅ Cleaner UI with only 2 complementary indicators
- ✅ Better alignment between related metrics

## Testing

- Build completed successfully without errors
- No linter errors
- Bundle size remains acceptable (711.61 kB initial)

