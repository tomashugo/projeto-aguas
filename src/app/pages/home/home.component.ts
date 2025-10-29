import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { debounceTime } from 'rxjs';
import { CurrencyBrDirective } from '../../ui/currency/currency-br.directive';
import { ContractService } from '../../services/contract/contract.service';
import { UserService } from '../../services/user/user.service';
import { ContractModel } from '../../interfaces/contract-model';
import { DashboardDateService } from '../../services/dashboard-date.service';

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
    FormsModule,
    ReactiveFormsModule,
    CurrencyBrDirective,
  ],
})
export class HomeComponent implements OnInit {
  isParamsCollapsed = false;
  isRootUser = false;
  selectedDate: string = '';
  readonly enableHistoricalDashboard = false;

  // Contract selection state
  contractData: ContractModel[] = [];
  selectedContractId: string | null = null;
  currentContract?: ContractModel;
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

  constructor(
    private readonly fb: FormBuilder,
    private readonly contractService: ContractService,
    private readonly userService: UserService,
    private readonly dashboardDate: DashboardDateService
  ) {}

  ngOnInit(): void {
    console.log('[Home] ngOnInit');
    this.restoreEconomicForm();
    this.restoreCollapseState();
    this.autoPersistEconomicForm();
    this.initializeContractSelection();
    // Date filter wiring
    this.dashboardDate.selectedDate$.subscribe((d) => {
      this.selectedDate = d;
      // whenever date changes, refetch metrics when backend supports it
      if (this.selectedContractId) {
        this.reloadDashboardMetrics(this.selectedContractId);
      }
    });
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

  // --- Contract selection & metrics reload wiring ---
  private initializeContractSelection(): void {
    this.isRootUser = this.userService.isRootUser();

    // Preselect from localStorage as early feedback while contracts load
    const preSaved = this.safeGetSavedContractId();
    if (preSaved) {
      this.selectedContractId = String(preSaved);
    }

    if (this.isRootUser) {
      this.contractService.list().subscribe({
        next: (res: any) => {
          const contracts: ContractModel[] = res.contracts || [];
          this.contractData = contracts;

          // Decide seleção inicial com prioridade: selectedContractId (pré-carregado) > saved > fallback > primeiro da lista
          const saved = this.safeGetSavedContractId();
          const savedNumber = this.safeGetSavedContractNumber();
          const fallback =
            this.userService.getAccountData()?.contractId || null;
          const currentPre = this.selectedContractId;
          const initialId = this.pickValidContractId(
            currentPre || saved,
            fallback,
            savedNumber
          );

          if (initialId) {
            // aplicar sem disparar persistência
            this.onContractChanged(initialId, /*skipPersist*/ true);
          }
          this.loadMockData();
        },
        error: () => {
          // Fallback to showing mock data even if contract list fails
          this.loadMockData();
        },
      });
    } else {
      const accountData = this.userService.getAccountData();
      const contractObj: any = accountData?.contract;
      const contractId: string | null =
        (contractObj?.id != null ? String(contractObj.id) : null) ||
        (accountData?.contractId != null
          ? String(accountData.contractId)
          : null) ||
        null;

      if (contractId) {
        this.selectedContractId = contractId;
        if (contractObj) {
          this.currentContract = contractObj as ContractModel;
        } else {
          // Fallback: display minimal info using contractId while avoiding root-only requests
          this.currentContract = {
            id: contractId,
            number: contractId,
            contractor: contractId,
            cnpj: '',
            cpf: '',
            alias: '',
            startValidity: '',
            endValidity: '',
            statusText: '',
            planId: '',
            plan: undefined as any,
            createdAt: '',
            updatedAt: '',
          } as ContractModel;
        }
        this.reloadDashboardMetrics(contractId);
      }
      this.loadMockData();

      // Enrich header later if full contract arrives via userService stream
      this.userService.accountData$.subscribe((acc) => {
        const accContract = acc?.contract;
        const accContractId: string | null =
          (accContract?.id != null ? String(accContract.id) : null) ||
          (acc?.contractId != null ? String(acc.contractId) : null) ||
          null;
        if (
          accContract &&
          accContractId &&
          accContractId === this.selectedContractId
        ) {
          this.currentContract = accContract as ContractModel;
        }
      });
    }
  }

  private safeGetSavedContractId(): string | null {
    try {
      const raw = localStorage.getItem('dashboardSelectedContractId');
      return raw != null ? String(raw).trim() : null;
    } catch {
      return null;
    }
  }

  private safeGetSavedContractNumber(): string | null {
    try {
      const raw = localStorage.getItem('dashboardSelectedContractNumber');
      return raw != null ? String(raw).trim() : null;
    } catch {
      return null;
    }
  }

  private pickValidContractId(
    savedId: string | null,
    fallbackId: string | null,
    savedNumber?: string | null
  ): string | null {
    const ids = new Set(this.contractData.map((c) => String(c.id)));
    const savedIdStr = savedId != null ? String(savedId) : null;
    const fallbackIdStr = fallbackId != null ? String(fallbackId) : null;
    if (savedIdStr && ids.has(savedIdStr)) return savedIdStr;
    if (fallbackIdStr && ids.has(fallbackIdStr)) return fallbackIdStr;
    if (savedNumber) {
      const byNumber = this.contractData.find(
        (c) => String(c.number) === String(savedNumber)
      );
      if (byNumber) return String(byNumber.id);
    }
    return this.contractData.length ? String(this.contractData[0].id) : null;
  }

  onContractChanged(id: string, skipPersist = false): void {
    const idStr = String(id);
    if (!idStr) {
      return;
    }
    // Resolver por id, ou por number caso id não corresponda
    let found = this.contractData.find((c) => String(c.id) === idStr);
    if (!found) {
      found = this.contractData.find((c) => String(c.number) === idStr);
    }
    if (found) {
      this.selectedContractId = String(found.id);
      this.currentContract = found;
    } else {
      this.selectedContractId = idStr;
      this.currentContract = this.contractData.find(
        (c) => String(c.id) === idStr
      );
    }

    if (!skipPersist && this.currentContract) {
      try {
        const persistId = this.selectedContractId || idStr;
        const persistNumber = this.currentContract?.number || '';
        localStorage.setItem('dashboardSelectedContractId', persistId);
        if (persistNumber) {
          localStorage.setItem(
            'dashboardSelectedContractNumber',
            String(persistNumber)
          );
        }
      } catch {
        // ignore storage errors
      }
    }
    this.reloadDashboardMetrics(this.selectedContractId || idStr);
  }

  private reloadDashboardMetrics(contractId: string): void {
    // Stub: when endpoints are ready, replace mock with real request using contractId
    // this.dashboardService.getMetrics(contractId).subscribe(metrics => this.metrics = metrics);
  }

  onDateChanged(value: string): void {
    this.dashboardDate.setDate(value);
  }

  get selectedDateBr(): string {
    // display as DD/MM/YYYY
    const [y, m, d] = (this.selectedDate || '').split('-');
    if (!y || !m || !d) return '';
    return `${d}/${m}/${y}`;
  }

  get isHistoricalDate(): boolean {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    const todayStr = `${y}-${m}-${d}`;
    return !!this.selectedDate && this.selectedDate !== todayStr;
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
