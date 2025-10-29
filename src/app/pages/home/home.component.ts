import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';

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
  imports: [CommonModule, LucideAngularModule],
})
export class HomeComponent implements OnInit {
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

  vehiclesBreakdown = { light: 12, trucks: 12 };
  uninspectedBreakdown = { notFound: 9, customerBlocked: 3 };

  ngOnInit(): void {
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
      vehiclesInField: 24,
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
      activeTeams: 24,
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
}
