# Fix Warehouse Service Dynamic Token Loading

## Summary
Fixed CORS error in warehouse edit page by making the warehouse service load authentication token dynamically on each request instead of once during initialization.

## Problem
The edit warehouse page was failing with CORS errors when trying to load warehouse data. The error message showed:
- "Access to XMLHttpRequest has been blocked by CORS policy: Response to preflight request doesn't pass access control check"
- "Error loading warehouse: HttpErrorResponse"

## Root Cause
The `WarehouseService` was reading the `accessToken` from localStorage only once during service initialization and storing it in a static `httpOptions` object. This caused issues when:
1. The token was not available at service initialization time
2. The token expired or was updated after service initialization
3. The token value was `null` or `undefined`, causing malformed Authorization headers

## Solution
Refactored the service to use a dynamic `getHttpOptions()` method that:
- Retrieves the `accessToken` from localStorage on every HTTP request
- Ensures fresh token values are always used
- Guarantees proper Authorization header formatting

## Files Modified
- `src/app/services/warehouse/warehouse.service.ts`
  - Removed static `accessToken` and `httpOptions` properties
  - Added private `getHttpOptions()` method
  - Updated all methods (`create`, `list`, `getById`, `update`) to use `getHttpOptions()`

## Testing
Verified that the warehouse edit page now loads correctly without CORS errors, and all warehouse service methods properly authenticate requests.

