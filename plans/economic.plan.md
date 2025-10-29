<!-- dcb2253c-678d-4f8f-88ae-7eecee560eb7 39152952-8674-4252-8926-3f3655b91465 -->
# Add economic filters on Home (/home)

## Scope

Add input filters at the top of `Home` to capture monthly costs per team type and average revenue per productive service, derive daily costs (21 working days), and compute Daily Financial Result using the provided formula.

## Files to change

- `src/app/pages/home/home.component.ts`
- `src/app/pages/home/home.component.html`

## Implementation steps

1. Import form utilities into Home

   - Add `ReactiveFormsModule` to the component `imports`.
   - In `HomeComponent`, create a `FormGroup` with controls:
     - `monthlyCostLight` (number)
     - `monthlyCostTruck` (number)
     - `avgProductiveServiceRevenue` (number)
   - Seed with sensible defaults (e.g., 0) and load/save from `localStorage`.

2. Derive computed values in TS

   - Add getters:
     - `dailyCostLight = monthlyCostLight / 21`
     - `dailyCostTruck = monthlyCostTruck / 21`
     - `productiveServicesQty` sourced from `metrics.serviceNotes.executed` (unless user overrides later)
     - `teamsInFieldQty` sourced from `metrics.activeTeams` (or sum of `vehiclesBreakdown`)
   - Compute `dailyFinancialResult`:
     - `productiveServicesQty * avgProductiveServiceRevenue - teamsInFieldQty * weightedDailyTeamCost`
     - For weighted cost, use mix by team count:
       - `weightedDailyTeamCost = (vehiclesBreakdown.light * dailyCostLight + vehiclesBreakdown.trucks * dailyCostTruck) / (vehiclesBreakdown.light + vehiclesBreakdown.trucks || 1)`

3. UI: Add filters section at the top of Home

   - Above the existing title, add a card with three inputs:
     - "Custo mensal Equipe Leve (R$)"
     - "Custo mensal Caminhão (R$)"
     - "Retorno médio serviço produtivo (R$)"
   - Show derived read-only chips:
     - "Custo diário Equipe Leve (R$)" and "Custo diário Caminhão (R$)".
   - Show the computed "Resultado financeiro diário (R$)" with positive/negative color.

4. Formatting and UX

   - Use currency formatting `pt-BR` in view; keep number values in form.
   - Auto-save form changes to `localStorage` (debounced) and load on init.
   - Add simple validation (>= 0) and input type `number` with step `0.01`.

5. Non-invasive defaults

   - If counts are unavailable, fall back to `0`.
   - Do not change existing metrics logic; only read it for default counts.

## Key snippets (illustrative)

- Add imports to the standalone component:
```24:31:src/app/pages/home/home.component.ts
@Component({
  templateUrl: './home.component.html',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, ReactiveFormsModule],
})
```

- Define form and getters:
```29:49:src/app/pages/home/home.component.ts
form = this.fb.group({
  monthlyCostLight: [0],
  monthlyCostTruck: [0],
  avgProductiveServiceRevenue: [0],
});

get dailyCostLight() { return (this.form.value.monthlyCostLight || 0) / 21; }
get dailyCostTruck() { return (this.form.value.monthlyCostTruck || 0) / 21; }
get productiveServicesQty() { return this.metrics.serviceNotes.executed; }
get teamsLight() { return this.vehiclesBreakdown.light || 0; }
get teamsTruck() { return this.vehiclesBreakdown.trucks || 0; }
get teamsInFieldQty() { return this.teamsLight + this.teamsTruck; }
get weightedDailyTeamCost() {
  const total = this.teamsInFieldQty || 1;
  return (
    this.teamsLight * this.dailyCostLight + this.teamsTruck * this.dailyCostTruck
  ) / total;
}
get dailyFinancialResult() {
  return (
    this.productiveServicesQty * (this.form.value.avgProductiveServiceRevenue || 0)
  ) - (this.teamsInFieldQty * this.weightedDailyTeamCost);
}
```

- HTML filters block (top of template):
```1:34:src/app/pages/home/home.component.html
<div class="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
  <label class="block">
    <span class="text-sm text-gray-600">Custo mensal Equipe Leve (R$)</span>
    <input type="number" step="0.01" class="mt-1 input"
      [formControl]="form.controls.monthlyCostLight" />
    <div class="text-xs text-gray-500 mt-1">Custo diário: {{ dailyCostLight | number:'1.2-2' }}</div>
  </label>
  <label class="block">
    <span class="text-sm text-gray-600">Custo mensal Caminhão (R$)</span>
    <input type="number" step="0.01" class="mt-1 input"
      [formControl]="form.controls.monthlyCostTruck" />
    <div class="text-xs text-gray-500 mt-1">Custo diário: {{ dailyCostTruck | number:'1.2-2' }}</div>
  </label>
  <label class="block">
    <span class="text-sm text-gray-600">Retorno médio serviço produtivo (R$)</span>
    <input type="number" step="0.01" class="mt-1 input"
      [formControl]="form.controls.avgProductiveServiceRevenue" />
  </label>
</div>

<div class="mb-6 p-4 rounded-lg bg-white shadow">
  <div class="text-sm text-gray-600">Resultado financeiro diário (R$)</div>
  <div [ngClass]="dailyFinancialResult >= 0 ? 'text-green-600' : 'text-red-600'" class="text-2xl font-semibold">
    {{ dailyFinancialResult | number:'1.2-2' }}
  </div>
  <div class="text-xs text-gray-500 mt-1">
    Fórmula: Serviços produtivos ({{ productiveServicesQty }}) x Retorno médio - Equipes ({{ teamsInFieldQty }}) x Custo diário médio
  </div>
</div>
```


## Notes

- No API changes; purely client-side filters and calculations.
- If later you need a different definition for “serviço produtivo” or “equipes em campo”, we can add explicit inputs to override defaults.

### To-dos

- [ ] Add ReactiveForms and form controls to Home component
- [ ] Add getters to compute daily costs and daily financial result
- [ ] Add filters UI and result card at top of Home template
- [ ] Persist and load form values via localStorage with debounced save
- [ ] Add currency formatting, numeric steps, and non-negative validation