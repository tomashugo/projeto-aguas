# Add Vehicle Plate Badge to Control Center

## Overview
Added a blue badge to display vehicle plates in the control center table, improving visual distinction and readability.

## Changes Made

### 1. Control Center Table (`src/app/pages/control-center/control-center.component.html`)
- Replaced plain text vehicle plate display with a styled blue badge
- Badge shows only when a valid plate exists (not "—")
- Uses blue-600 background with white text for clear visibility
- Includes dark mode support (blue-500 in dark theme)

## Implementation Details
- Conditional rendering: badge only for valid plates, plain "—" text for missing plates
- Styling: rounded-md, blue background, white semibold text with ring effect
- Responsive: maintains table layout and column width

## Files Modified
- `src/app/pages/control-center/control-center.component.html`

## Benefits
- Better visual distinction of vehicle plates in the table
- Improved readability with contrast
- Consistent with modern badge design patterns

