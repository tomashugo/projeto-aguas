<!-- fe43d606-41ef-4cca-a2da-91fe709ac4ef b77d9e90-ca8c-4b44-bd03-da76be1dfc4f -->
# Add two mini-cards under "Veículos em Campo" on /home

## Files to edit

- `src/app/pages/home/home.component.ts`: add a small breakdown model and mock values (12/12).
- `src/app/pages/home/home.component.html`: render two compact cards in the whitespace area of the "Veículos em Campo" card, above the existing footer ("24 equipes ativas").

## Implementation details

1) Add breakdown data in component

```ts
// src/app/pages/home/home.component.ts
export class HomeComponent implements OnInit {
  vehiclesBreakdown = { light: 12, trucks: 12 };
  // keep existing metrics and logic
}
```

2) Insert the mini-cards below the main number

Place this block right after the main number inside the Veículos card (between the 24 value and the absolute footer div):

```html
<!-- below {{ metrics.vehiclesInField }} -->
<div class="ml-16 mt-4 grid grid-cols-2 gap-3 w-full">
  <div class="flex items-center justify-between rounded-md border border-gray-200 bg-white px-3 py-2 dark:border-gray-700/50 dark:bg-gray-800">
    <span class="text-xs text-gray-500 dark:text-gray-400">Veículos leves</span>
    <span class="text-sm font-semibold text-gray-900 dark:text-white">{{ vehiclesBreakdown.light }}</span>
  </div>
  <div class="flex items-center justify-between rounded-md border border-gray-200 bg-white px-3 py-2 dark:border-gray-700/50 dark:bg-gray-800">
    <span class="text-xs text-gray-500 dark:text-gray-400">Caminhões</span>
    <span class="text-sm font-semibold text-gray-900 dark:text-white">{{ vehiclesBreakdown.trucks }}</span>
  </div>
</div>
```

- The existing `pb-12` padding in the card already accommodates the footer; the mini-cards sit above the absolute footer without overlap.
- Styling matches the dashboard aesthetic (rounded, subtle border, compact typography) and supports dark mode.

## Result

- On `/home`, under "Veículos em Campo 24", two small cards appear: "12 Veículos leves" and "12 Caminhões".

### To-dos

- [ ] Add vehiclesBreakdown (12/12) to HomeComponent
- [ ] Render two compact cards under vehicles-in-field number in template