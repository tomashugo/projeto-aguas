import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { debounceTime } from 'rxjs';
import { CurrencyBrDirective } from '../../ui/currency/currency-br.directive';

interface DashboardMetrics {
  vehiclesInField: number;
  serviceNotes: {
    dispatched: number;
    executed: number;
    executionPace: 'on-track' | 'behind';
    pacePercentage: number;
  };
  uninspectedFinished: number;
  averageFirstServiceTime: string;
  averageKmPerTeam: number;
  // Métricas adicionais
  executionRate: number;
  averageExecutionTime: string;
  uninspectedRate: number;
  activeTeams: number;
  inspectionSuccessRate: number;
}

@Component({
  templateUrl: './home.component.html',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    ReactiveFormsModule,
    CurrencyBrDirective,
  ],
})
export class HomeComponent implements OnInit {
  isParamsCollapsed = false;
  // Economic filters form
  form = this.fb.group({
    monthlyCostLight: [0, [Validators.min(0)]],
    monthlyCostTruck: [0, [Validators.min(0)]],
    avgProductiveServiceRevenue: [0, [Validators.min(0)]],
  });

  metrics: DashboardMetrics = {
    vehiclesInField: 0,
    serviceNotes: {
      dispatched: 0,
      executed: 0,
      executionPace: 'on-track',
      pacePercentage: 0,
    },
    uninspectedFinished: 0,
    averageFirstServiceTime: '',
    averageKmPerTeam: 0,
    executionRate: 0,
    averageExecutionTime: '',
    uninspectedRate: 0,
    activeTeams: 0,
    inspectionSuccessRate: 0,
  };

  vehiclesBreakdown = { light: 6, trucks: 6 };
  uninspectedBreakdown = { notFound: 9, customerBlocked: 3 };

  constructor(private readonly fb: FormBuilder) {}

  ngOnInit(): void {
    this.restoreEconomicForm();
    this.restoreCollapseState();
    this.autoPersistEconomicForm();
    this.loadMockData();
  }

  private loadMockData(): void {
    // Dados mockados realistas
    const dispatched = 142;
    const executed = 118;
    const executionRate = Math.round((executed / dispatched) * 100);
    const pacePercentage = 83; // 83% do esperado
    const isOnTrack = pacePercentage >= 80;
    const uninspected = 15;

    this.metrics = {
      vehiclesInField: 12,
      serviceNotes: {
        dispatched: dispatched,
        executed: executed,
        executionPace: isOnTrack ? 'on-track' : 'behind',
        pacePercentage: pacePercentage,
      },
      uninspectedFinished: uninspected,
      averageFirstServiceTime: '07:45',
      averageKmPerTeam: 87.5,
      executionRate: executionRate,
      averageExecutionTime: '2h 35min',
      uninspectedRate: Math.round((uninspected / executed) * 100),
      activeTeams: 12,
      inspectionSuccessRate: Math.round(
        ((executed - uninspected) / executed) * 100
      ),
    };
  }

  formatPercentage(value: number): string {
    return `${value}%`;
  }

  formatKm(value: number): string {
    return `${value.toFixed(1)} km`;
  }

  getPaceStatusClass(): string {
    return this.metrics.serviceNotes.executionPace === 'on-track'
      ? 'text-green-600 dark:text-green-400'
      : 'text-red-600 dark:text-red-400';
  }

  getPaceBadgeClass(): string {
    return this.metrics.serviceNotes.executionPace === 'on-track'
      ? 'bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-400/10 dark:text-green-300 dark:ring-green-400/30'
      : 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-400/10 dark:text-red-300 dark:ring-red-400/30';
  }

  getPaceIcon(): string {
    return this.metrics.serviceNotes.executionPace === 'on-track'
      ? 'arrow-up'
      : 'arrow-down';
  }

  // Derived economic values
  get dailyCostLight(): number {
    const value = this.form.value.monthlyCostLight ?? 0;
    return (Number(value) || 0) / 21;
  }

  get dailyCostTruck(): number {
    const value = this.form.value.monthlyCostTruck ?? 0;
    return (Number(value) || 0) / 21;
  }

  get productiveServicesQty(): number {
    return this.metrics?.serviceNotes?.executed ?? 0;
  }

  get teamsLight(): number {
    return this.vehiclesBreakdown?.light ?? 0;
  }

  get teamsTruck(): number {
    return this.vehiclesBreakdown?.trucks ?? 0;
  }

  get teamsInFieldQty(): number {
    return (this.teamsLight || 0) + (this.teamsTruck || 0);
  }

  get weightedDailyTeamCost(): number {
    const totalTeams = this.teamsInFieldQty || 1;
    return (
      (this.teamsLight * this.dailyCostLight +
        this.teamsTruck * this.dailyCostTruck) /
      totalTeams
    );
  }

  get dailyFinancialResult(): number {
    const avgRevenue = Number(this.form.value.avgProductiveServiceRevenue) || 0;
    const revenue = (this.productiveServicesQty || 0) * avgRevenue;
    const cost = (this.teamsInFieldQty || 0) * this.weightedDailyTeamCost;
    return revenue - cost;
  }

  toggleParamsCollapsed(): void {
    this.isParamsCollapsed = !this.isParamsCollapsed;
    try {
      localStorage.setItem(
        'homeEconomicParamsCollapsed',
        String(this.isParamsCollapsed)
      );
    } catch {
      // ignore storage errors
    }
  }

  private restoreCollapseState(): void {
    try {
      const raw = localStorage.getItem('homeEconomicParamsCollapsed');
      this.isParamsCollapsed = raw === 'true';
    } catch {
      this.isParamsCollapsed = false;
    }
  }

  private restoreEconomicForm(): void {
    try {
      const raw = localStorage.getItem('homeEconomicForm');
      if (!raw) return;
      const parsed = JSON.parse(raw);
      this.form.patchValue(
        {
          monthlyCostLight: Number(parsed.monthlyCostLight) || 0,
          monthlyCostTruck: Number(parsed.monthlyCostTruck) || 0,
          avgProductiveServiceRevenue:
            Number(parsed.avgProductiveServiceRevenue) || 0,
        },
        { emitEvent: false }
      );
    } catch {
      // ignore parse errors
    }
  }

  private autoPersistEconomicForm(): void {
    this.form.valueChanges.pipe(debounceTime(300)).subscribe((value) => {
      try {
        localStorage.setItem('homeEconomicForm', JSON.stringify(value));
      } catch {
        // ignore storage errors
      }
    });
  }
}
