# Fix Left Menu Flash on Refresh

## Summary
Fixed visual glitch where menu items would temporarily show dark colors on page refresh due to CSS class duplication and transition delays.

## Problem
Menu items "Base", "Cestas de Serviço", "Materiais", and "Administração" were displaying dark colors briefly during page refresh, while "Início" and "Centro de Controle" behaved correctly.

## Root Cause
1. Duplicate CSS classes (`text-indigo-200`, `hover:text-white`, `hover:bg-indigo-700`) were present in both the static `class` attribute and the dynamic `[ngClass]` binding
2. `transition delay-100` class was causing Angular's `ngClass` to apply styles with a delay during component initialization
3. This created a conflict where the static classes applied first, then were overridden by `ngClass`

## Solution
Removed the duplicate classes and `transition delay-100` from the static `class` attributes in:
- Base menu item (line 77)
- Service Basket menu item (line 99)
- Materials menu item (line 123)
- Administration menu item (line 155)

All menu items now consistently use only the `ngClass` directive to control text and background colors, eliminating the flash effect.

## Files Modified
- `src/app/ui/left-menu/left-menu.component.html`

## Testing
Verified that all menu items maintain consistent styling across page refreshes without color flashing.

