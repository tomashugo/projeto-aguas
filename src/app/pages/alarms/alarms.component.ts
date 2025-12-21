import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AlarmService } from '../../services/alarm/alarm.service';
import { Alarm, AlarmType } from '../../interfaces/alarm-model';
import { UserService } from '../../services/user/user.service';

type FilterState = 'all' | 'active' | 'inactive';

@Component({
  standalone: true,
  templateUrl: './alarms.component.html',
  imports: [CommonModule],
})
export class AlarmsComponent implements OnInit, OnDestroy {
  alarms: Alarm[] = [];
  filteredAlarms: Alarm[] = [];

  // Filtro: 'all' | 'active' | 'inactive'
  filterState: FilterState = 'all';

  // Filtros individuais (botões toggle)
  showActive = true;
  showInactive = true;

  private alarmSubscription: Subscription | null = null;

  constructor(
    private readonly alarmService: AlarmService,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef,
    private readonly userService: UserService
  ) {}

  ngOnInit(): void {
    // Subscribe to alarm updates
    this.alarmSubscription = this.alarmService.alarms$.subscribe((alarms) => {
      this.alarms = alarms;
      this.applyFilters();
      this.cdr.detectChanges();
    });

    // Carrega alarmes do backend
    // IMPORTANTE: Usar o mesmo contractId que está selecionado no control-center (localStorage)
    let contractId: string | undefined;
    const savedContractId = localStorage.getItem('dashboardSelectedContractId');
    
    if (savedContractId) {
      contractId = savedContractId;
    } else {
      // Fallback: pegar do userService
      const account = this.userService.getAccountData();
      contractId = account?.contractId ? String(account.contractId) : undefined;
    }
    
    this.alarmService.loadAlarms(contractId).subscribe({
      error: (error) => {
        console.error('[AlarmsComponent] Erro ao carregar alarmes:', error);
      },
    });
  }

  ngOnDestroy(): void {
    if (this.alarmSubscription) {
      this.alarmSubscription.unsubscribe();
      this.alarmSubscription = null;
    }
  }

  /**
   * Toggle filtro de alarmes ativos
   */
  toggleActiveFilter(): void {
    this.showActive = !this.showActive;
    this.updateFilterState();
    this.applyFilters();
    // Força detecção de mudanças para atualizar a UI
    this.cdr.detectChanges();
  }

  /**
   * Toggle filtro de alarmes inativos
   */
  toggleInactiveFilter(): void {
    this.showInactive = !this.showInactive;
    this.updateFilterState();
    this.applyFilters();
    // Força detecção de mudanças para atualizar a UI
    this.cdr.detectChanges();
  }

  /**
   * Atualiza o estado do filtro baseado nos toggles
   */
  private updateFilterState(): void {
    if (this.showActive && this.showInactive) {
      this.filterState = 'all';
    } else if (this.showActive && !this.showInactive) {
      this.filterState = 'active';
    } else if (!this.showActive && this.showInactive) {
      this.filterState = 'inactive';
    } else {
      // Nenhum selecionado = mostra todos
      this.showActive = true;
      this.showInactive = true;
      this.filterState = 'all';
    }
  }

  /**
   * Aplica os filtros na lista de alarmes
   */
  private applyFilters(): void {
    // Filtra baseado nos estados dos botões showActive e showInactive
    // Apenas alarmes que iniciaram hoje são exibidos
    this.filteredAlarms = this.alarms.filter((alarm) => {
      // Primeiro verifica se o alarme iniciou hoje (UTC-3)
      // Alarmes de dias anteriores são ignorados
      if (!this.alarmService.isAlarmStartedToday(alarm)) {
        return false;
      }

      // Verifica se o alarme está ativo (endedAt é null ou undefined)
      const isActive = this.isAlarmActive(alarm);
      
      if (isActive && this.showActive) {
        return true;
      }
      if (!isActive && this.showInactive) {
        return true;
      }
      return false;
    });

    // Ordena: ativos primeiro, depois por data de início (mais recente primeiro)
    this.filteredAlarms.sort((a, b) => {
      // Verifica se os alarmes estão ativos
      const aIsActive = this.isAlarmActive(a);
      const bIsActive = this.isAlarmActive(b);
      
      // Ativos primeiro
      if (aIsActive && !bIsActive) return -1;
      if (!aIsActive && bIsActive) return 1;

      // Depois por data de início (mais recente primeiro)
      const aStartedAt = a.startedAt instanceof Date ? a.startedAt : new Date(a.startedAt);
      const bStartedAt = b.startedAt instanceof Date ? b.startedAt : new Date(b.startedAt);
      return bStartedAt.getTime() - aStartedAt.getTime();
    });
  }

  /**
   * Retorna se o alarme está ativo
   */
  isAlarmActive(alarm: Alarm): boolean {
    // Um alarme está ativo se endedAt for null ou undefined
    if (alarm.endedAt === null || alarm.endedAt === undefined) {
      return true;
    }
    // Se endedAt for uma Date inválida, considera como ativo
    if (alarm.endedAt instanceof Date && isNaN(alarm.endedAt.getTime())) {
      return true;
    }
    // Caso contrário, está inativo
    return false;
  }

  /**
   * Retorna a classe CSS baseada no tipo de alarme
   */
  getAlarmTypeClass(type: AlarmType): string {
    switch (type) {
      case 'no_location':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      case 'outdated_location':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'off_route':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300';
      default:
        return 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300';
    }
  }

  /**
   * Retorna o label do tipo de alarme
   */
  getAlarmTypeLabel(type: AlarmType): string {
    switch (type) {
      case 'no_location':
        return 'Sem Localização';
      case 'outdated_location':
        return 'Localização Desatualizada';
      case 'off_route':
        return 'Fora da Rota';
      default:
        return 'Desconhecido';
    }
  }

  /**
   * Retorna o ícone do tipo de alarme
   */
  getAlarmTypeIcon(type: AlarmType): string {
    switch (type) {
      case 'no_location':
        return 'M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636';
      case 'outdated_location':
        return 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z';
      case 'off_route':
        return 'M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7';
      default:
        return 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z';
    }
  }

  /**
   * Formata data/hora
   */
  formatDateTime(date: Date | string | null): string {
    if (!date) return '—';
    try {
      const d = new Date(date);
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      const hours = String(d.getHours()).padStart(2, '0');
      const minutes = String(d.getMinutes()).padStart(2, '0');
      return `${day}/${month}/${year} ${hours}:${minutes}`;
    } catch {
      return '—';
    }
  }

  /**
   * Calcula a duração do alarme
   */
  getAlarmDuration(alarm: Alarm): string {
    const start = new Date(alarm.startedAt);
    const end = alarm.endedAt ? new Date(alarm.endedAt) : new Date();
    const diffMs = end.getTime() - start.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));

    if (diffMinutes < 60) {
      return `${diffMinutes} min`;
    }

    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;

    if (hours < 24) {
      return `${hours}h ${minutes}min`;
    }

    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;
    return `${days}d ${remainingHours}h`;
  }

  /**
   * Retorna contagem de alarmes ativos que iniciaram hoje (UTC-3)
   */
  get activeCount(): number {
    return this.alarms.filter((a) => {
      // Verifica se iniciou hoje
      if (!this.alarmService.isAlarmStartedToday(a)) {
        return false;
      }
      // Verifica se endedAt é null, undefined ou não é uma instância válida de Date
      return a.endedAt === null || a.endedAt === undefined;
    }).length;
  }

  /**
   * Retorna contagem de alarmes inativos que iniciaram hoje (UTC-3)
   */
  get inactiveCount(): number {
    return this.alarms.filter(a => {
      // Verifica se iniciou hoje
      if (!this.alarmService.isAlarmStartedToday(a)) {
        return false;
      }
      return !this.isAlarmActive(a);
    }).length;
  }

  /**
   * Navega de volta ao Centro de Controle
   */
  goBack(): void {
    this.router.navigate(['/control-center']);
  }

  /**
   * Retorna a data de hoje formatada
   */
  get todayBr(): string {
    const t = new Date();
    const d = String(t.getDate()).padStart(2, '0');
    const m = String(t.getMonth() + 1).padStart(2, '0');
    const y = t.getFullYear();
    return `${d}/${m}/${y}`;
  }

  /**
   * Retorna se o alarme está lido
   */
  isAlarmRead(alarm: Alarm): boolean {
    return alarm.isRead;
  }

  /**
   * Marca um alarme como lido
   */
  markAsRead(alarm: Alarm): void {
    this.alarmService.markAlarmAsRead(alarm.id);
  }

  /**
   * Marca um alarme como não lido
   */
  markAsUnread(alarm: Alarm): void {
    this.alarmService.markAlarmAsUnread(alarm.id);
  }
}

