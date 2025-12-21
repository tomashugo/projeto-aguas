import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  FormControl,
} from '@angular/forms';
import { debounceTime } from 'rxjs';
import { CurrencyBrDirective } from '../../ui/currency/currency-br.directive';
import { ContractService } from '../../services/contract/contract.service';
import { UserService } from '../../services/user/user.service';
import { ContractModel } from '../../interfaces/contract-model';
import { DashboardDateService } from '../../services/dashboard-date.service';
import { TeamService } from '../../services/team/team.service';
import { ServiceBasketService } from '../../services/service-basket/service-basket.service';
import { TeamModel } from '../../interfaces/team-model';
import { SkillService } from '../../services/skill/skill.service';
import { SkillModel } from '../../interfaces/skill-model';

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
  undispatchedNotes: number;
  idleVehicles: number;
}

interface SkillEconomicData {
  skillId: string;
  skillName: string;
  monthlyCost: number;
  totalTeams: number;
  allocatedTeams: number;
  unallocatedTeams: number;
}

interface TeamWithAllocation {
  team: TeamModel;
  isAllocated: boolean;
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
  isParamsCollapsed = true;
  isRootUser = false;
  selectedDate: string = '';
  readonly enableHistoricalDashboard = false;

  // Contract selection state
  contractData: ContractModel[] = [];
  selectedContractId: string | null = null;
  currentContract?: ContractModel;

  // Team and service basket data
  teams: TeamModel[] = [];
  serviceBaskets: any[] = [];
  allocatedTeamIds: Set<string> = new Set();
  skillsEconomicData: SkillEconomicData[] = [];
  skillsMap: Map<string, SkillModel> = new Map();

  // Modal de memória de cálculo
  isCalculationMemoryModalOpen = false;
  calculationMemory: ReturnType<typeof this.getCalculationMemory> | null = null;
  isRevenueDetailsExpanded = false;

  // Economic filters form - dynamic based on skills
  form = this.fb.group({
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
    undispatchedNotes: 0,
    idleVehicles: 0,
  };

  vehiclesBreakdown = { light: 0, trucks: 0 };
  uninspectedBreakdown = { notFound: 9, customerBlocked: 3 };

  constructor(
    private readonly fb: FormBuilder,
    private readonly contractService: ContractService,
    private readonly userService: UserService,
    private readonly dashboardDate: DashboardDateService,
    private readonly teamService: TeamService,
    private readonly serviceBasketService: ServiceBasketService,
    private readonly skillService: SkillService
  ) {}

  ngOnInit(): void {
    console.log('[Home] ngOnInit');
    this.restoreCollapseState();
    this.restoreAvgRevenueForm();
    this.autoPersistAvgRevenueForm();

    // Initialize selectedDate from service
    this.selectedDate = this.dashboardDate.selectedDate;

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
    // Initialize metrics with default values
    const uninspected = 15;

    // vehiclesInField will be calculated dynamically, initialize to 0
    this.metrics = {
      vehiclesInField: 0,
      serviceNotes: {
        dispatched: 0,
        executed: 0,
        executionPace: 'on-track',
        pacePercentage: 0,
      },
      uninspectedFinished: uninspected,
      averageFirstServiceTime: '07:45',
      averageKmPerTeam: 87.5,
      executionRate: 0,
      averageExecutionTime: '2h 35min',
      uninspectedRate: 0,
      activeTeams: 12,
      inspectionSuccessRate: 0,
      undispatchedNotes: 0,
      idleVehicles: 0,
    };
  }

  private updateMetricsFromData(): void {
    // Calculate metrics from actual service basket data
    const dispatched = this.dispatchedNotesQty;
    const executed = this.executedNotesQty;
    const notInspected = this.notInspectedNotesQty;
    const executionRate =
      dispatched > 0 ? Math.round((executed / dispatched) * 100) : 0;
    const pacePercentage = executionRate; // Use execution rate as pace percentage
    const isOnTrack = pacePercentage >= 80;

    // Update metrics with calculated values
    this.metrics = {
      ...this.metrics,
      serviceNotes: {
        dispatched: dispatched,
        executed: executed,
        executionPace: isOnTrack ? 'on-track' : 'behind',
        pacePercentage: pacePercentage,
      },
      executionRate: executionRate,
      // Percentual sobre total de notas despachadas do dia
      uninspectedRate:
        dispatched > 0 ? Math.round((notInspected / dispatched) * 100) : 0,
      // Quantidade absoluta mostrada no card
      uninspectedFinished: notInspected,
      // Taxa de Sucesso da Inspeção = 100% - Taxa Não Inspecionadas
      inspectionSuccessRate:
        dispatched > 0
          ? 100 - Math.round((notInspected / dispatched) * 100)
          : 100,
      undispatchedNotes: this.undispatchedNotesQty,
      idleVehicles: this.idleVehiclesQty,
      averageKmPerTeam: this.computeAverageKmPerTeam(),
    };

    // Keep average first service time updated
    this.metrics.averageFirstServiceTime =
      this.computeAverageFirstServiceTime();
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
    // Load teams and service baskets for economic parameters
    if (contractId) {
      this.loadSkillsData(contractId);
      this.loadTeamsData(contractId);
      this.loadServiceBasketsData(contractId);
    }
    // Stub: when endpoints are ready, replace mock with real request using contractId
    // this.dashboardService.getMetrics(contractId).subscribe(metrics => this.metrics = metrics);
  }

  // Helpers for "Primeiro Serviço (Média)"
  private getOrderSequence(order: any): number | null {
    if (!order) return null;
    const candidates = [
      order?.seq,
      order?.sequence,
      order?.sequenceNumber,
      order?.position,
      order?.routeSeq,
    ];
    const chosen = candidates.find((v) => v !== undefined && v !== null);
    const n = Number(chosen);
    return Number.isFinite(n) ? n : null;
  }

  private toMinutesOfDayUtcMinus3(isoString: string): number {
    const d = new Date(isoString);
    const utcH = d.getUTCHours();
    const utcM = d.getUTCMinutes();
    let minutes = (utcH - 3) * 60 + utcM; // shift to UTC-3 (São Paulo)
    const DAY = 24 * 60;
    minutes = ((minutes % DAY) + DAY) % DAY; // normalize 0..1439
    return minutes;
  }

  private formatMinutesAsHHmm(totalMinutes: number): string {
    const h = Math.floor(totalMinutes / 60);
    const m = Math.round(totalMinutes % 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  private computeAverageFirstServiceTime(): string {
    const minutes: number[] = [];
    this.serviceBaskets.forEach((basket) => {
      const orders: any[] = Array.isArray(basket?.orders) ? basket.orders : [];
      orders.forEach((order) => {
        const seq = this.getOrderSequence(order);
        const isFirst = seq === 1;
        const isFinished = order?.status?.name === 'Finalizado';
        const closedAt: string | null = order?.closedAt ?? null;
        if (isFirst && isFinished && closedAt) {
          minutes.push(this.toMinutesOfDayUtcMinus3(closedAt));
        }
      });
    });
    if (minutes.length === 0) return '-';
    const avg = minutes.reduce((a, b) => a + b, 0) / minutes.length;
    return this.formatMinutesAsHHmm(avg);
  }

  private computeAverageKmPerTeam(): number {
    // Consider only dispatched baskets (turn started)
    const dispatched = this.serviceBaskets.filter(
      (basket) => basket?.accountId != null || basket?.account?.id != null
    );

    const kms: number[] = dispatched
      .map((basket) => Number(basket?.distance))
      .filter((meters) => Number.isFinite(meters) && meters >= 0)
      .map((meters) => meters / 1000);

    if (kms.length === 0) return 0;
    const avgKm = kms.reduce((sum, v) => sum + v, 0) / kms.length;
    return avgKm;
  }

  private formatMinutesVerbose(totalMinutes: number): string {
    if (!Number.isFinite(totalMinutes) || totalMinutes <= 0) return '-';
    const minutesRounded = Math.round(totalMinutes);
    const hours = Math.floor(minutesRounded / 60);
    const minutes = minutesRounded % 60;
    if (hours > 0 && minutes > 0) return `${hours}h ${minutes}min`;
    if (hours > 0) return `${hours}h`;
    return `${minutes}min`;
  }

  private computeAverageExecutionTime(): string {
    const minutesList: number[] = [];
    this.serviceBaskets.forEach((basket) => {
      const orders: any[] = Array.isArray(basket?.orders) ? basket.orders : [];
      orders.forEach((order) => {
        const timeSpent = Number(order?.timeSpent);
        if (Number.isFinite(timeSpent) && timeSpent > 0) {
          minutesList.push(timeSpent);
        }
      });
    });

    if (minutesList.length === 0) return '-';
    const avg = minutesList.reduce((a, b) => a + b, 0) / minutesList.length;
    return this.formatMinutesVerbose(avg);
  }

  private loadTeamsData(contractId: string): void {
    this.teamService.list().subscribe({
      next: (res: any) => {
        let allTeams: TeamModel[] = res.teams || [];

        // Filter by contractId
        if (this.isRootUser) {
          // Root user: filter by selectedContractId
          allTeams = allTeams.filter(
            (team) => String(team.contractId) === String(contractId)
          );
        } else {
          // Non-root user: already filtered by backend, but double-check
          allTeams = allTeams.filter(
            (team) => String(team.contractId) === String(contractId)
          );
        }

        this.teams = allTeams;
        this.processEconomicData();
      },
      error: (error) => {
        console.error('Error loading teams:', error);
        this.teams = [];
        this.processEconomicData();
      },
    });
  }

  private loadServiceBasketsData(contractId: string): void {
    const contractIdParam = this.isRootUser ? undefined : contractId;

    this.serviceBasketService.listServiceBaskets(contractIdParam).subscribe({
      next: (res: any) => {
        let allBaskets: any[] = res.serviceBaskets || [];

        // Filter by contractId if root user
        if (this.isRootUser) {
          allBaskets = allBaskets.filter(
            (basket) => String(basket.contractId) === String(contractId)
          );
        }

        // Filter by selectedDate (format: YYYY-MM-DD)
        const selectedDateStr = this.selectedDate || this.getTodayDateString();
        allBaskets = allBaskets.filter((basket) => {
          if (!basket.plannedDate) return false;
          const basketDate = new Date(basket.plannedDate);
          const selectedDate = new Date(selectedDateStr);

          // Compare dates (ignore time)
          const isSameDay =
            basketDate.getFullYear() === selectedDate.getFullYear() &&
            basketDate.getMonth() === selectedDate.getMonth() &&
            basketDate.getDate() === selectedDate.getDate();

          return isSameDay;
        });

        // Store ALL baskets for the selected date
        this.serviceBaskets = allBaskets;

        // Filter dispatched baskets (where shift was started)
        const dispatchedBaskets = allBaskets.filter((basket) => {
          const hasStartedShift =
            basket.accountId != null ||
            (basket.account && basket.account.id != null);
          return !!hasStartedShift;
        });

        // Extract allocated team IDs from dispatched baskets only
        this.allocatedTeamIds = new Set(
          dispatchedBaskets
            .map((basket) => basket.teamId || basket.team?.id)
            .filter((id) => id != null)
            .map((id) => String(id))
        );

        this.processEconomicData();
        // Update metrics after baskets are loaded
        this.updateMetricsFromData();
        this.metrics.averageFirstServiceTime =
          this.computeAverageFirstServiceTime();
        this.metrics.averageKmPerTeam = this.computeAverageKmPerTeam();
        this.metrics.averageExecutionTime = this.computeAverageExecutionTime();
        // Atualiza o valor do form control com a média calculada
        this.form.controls.avgProductiveServiceRevenue.setValue(
          this.averageServiceRevenue,
          { emitEvent: false }
        );
      },
      error: (error) => {
        console.error('Error loading service baskets:', error);
        this.serviceBaskets = [];
        this.allocatedTeamIds = new Set();
        this.processEconomicData();
        // Update metrics even on error
        this.updateMetricsFromData();
        this.metrics.averageFirstServiceTime = '-';
        this.metrics.averageKmPerTeam = 0;
        this.metrics.averageExecutionTime = '-';
        // Atualiza o valor do form control com a média calculada (será 0 se não houver dados)
        this.form.controls.avgProductiveServiceRevenue.setValue(
          this.averageServiceRevenue,
          { emitEvent: false }
        );
      },
    });
  }

  private loadSkillsData(contractId: string): void {
    this.skillService.list().subscribe({
      next: (res: any) => {
        let allSkills: SkillModel[] = res.skills || [];

        // Filter by contractId
        if (this.isRootUser) {
          // Root user: filter by selectedContractId
          allSkills = allSkills.filter(
            (skill) => String(skill.contractId) === String(contractId)
          );
        } else {
          // Non-root user: already filtered by backend, but double-check
          allSkills = allSkills.filter(
            (skill) => String(skill.contractId) === String(contractId)
          );
        }

        // Store skills in Map keyed by skillId for fast lookup
        this.skillsMap = new Map();
        allSkills.forEach((skill) => {
          this.skillsMap.set(String(skill.id), skill);
          console.log(
            `[Home] Loaded skill from API: ${skill.name} (ID: ${skill.id}, Cost: R$ ${skill.monthlyCost})`
          );
        });

        console.log(
          `[Home] Skills loaded from API: ${this.skillsMap.size} skills`
        );

        // Reprocess economic data now that skills are loaded
        if (this.teams.length > 0) {
          this.processEconomicData();
        }
      },
      error: (error) => {
        console.error('Error loading skills:', error);
        this.skillsMap = new Map();
      },
    });
  }

  private getTodayDateString(): string {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  private processEconomicData(): void {
    // Group teams by skill
    const skillMap = new Map<string, SkillEconomicData>();

    console.log(
      `[Home] Processing economic data - Teams: ${this.teams.length}, Skills loaded: ${this.skillsMap.size}`
    );

    this.teams.forEach((team) => {
      if (!team.skillId) {
        return;
      }

      const skillId = String(team.skillId);
      const isAllocated = this.allocatedTeamIds.has(String(team.id));

      if (!skillMap.has(skillId)) {
        // Use skill data from skillsMap (source of truth)
        const skill = this.skillsMap.get(skillId);

        // Fallback to team.skill if not found in skillsMap
        let skillName = 'Unknown';
        let monthlyCost = 0;

        if (skill) {
          skillName = skill.name || 'Unknown';
          monthlyCost = Number(skill.monthlyCost) || 0;
          console.log(
            `[Home] ✓ Using skill from API (SkillService): "${skillName}" - Cost: R$ ${monthlyCost}`
          );
        } else if (team.skill) {
          skillName = team.skill.name || 'Unknown';
          monthlyCost = Number(team.skill.monthlyCost) || 0;
          console.warn(
            `Skill ${skillId} not found in skills list, using team.skill data as fallback`
          );
        } else {
          console.warn(
            `Skill ${skillId} not found in skills list and team.skill is null`
          );
        }

        skillMap.set(skillId, {
          skillId: skillId,
          skillName: skillName,
          monthlyCost: monthlyCost,
          totalTeams: 0,
          allocatedTeams: 0,
          unallocatedTeams: 0,
        });
      }

      const skillData = skillMap.get(skillId)!;
      skillData.totalTeams++;

      if (isAllocated) {
        skillData.allocatedTeams++;
      } else {
        skillData.unallocatedTeams++;
      }
    });

    // Convert map to array
    this.skillsEconomicData = Array.from(skillMap.values());

    // Rebuild form controls based on skills
    this.buildSkillCostControls();

    // Calculate vehicle breakdown from allocated teams
    this.calculateVehiclesBreakdown();
  }

  /**
   * Determines if a team uses a light vehicle based on skill name
   * Default: "Serviços Leves" or "Leiturista" = light vehicles, others = trucks
   */
  private isLightVehicle(team: TeamModel): boolean {
    if (!team.skillId) {
      // If no skill, default to truck (conservative approach)
      return false;
    }

    // Get skill from skillsMap or team.skill
    const skill = this.skillsMap.get(String(team.skillId)) || team.skill;
    if (!skill || !skill.name) {
      // If no skill name, default to truck
      return false;
    }

    const skillName = skill.name.toLowerCase().trim();
    // Skills named "Serviços Leves" or "Leiturista" are light vehicles
    const lightVehicleSkills = ['serviços leves', 'leiturista'];
    return lightVehicleSkills.some((lightSkill) =>
      skillName.includes(lightSkill)
    );
  }

  /**
   * Calculates vehicle breakdown from allocated teams (teams with service baskets)
   */
  private calculateVehiclesBreakdown(): void {
    let lightCount = 0;
    let truckCount = 0;

    // Iterate through allocated team IDs and find corresponding teams
    this.allocatedTeamIds.forEach((teamIdStr) => {
      const team = this.teams.find((t) => String(t.id) === teamIdStr);
      if (!team) {
        // Team not found in teams array, skip
        return;
      }

      if (this.isLightVehicle(team)) {
        lightCount++;
      } else {
        truckCount++;
      }
    });

    // Update breakdown
    this.vehiclesBreakdown = {
      light: lightCount,
      trucks: truckCount,
    };

    // Update metrics to reflect calculated values
    this.metrics.vehiclesInField = lightCount + truckCount;
    this.metrics.activeTeams = this.teamsInFieldQty;
  }

  private buildSkillCostControls(): void {
    // Remove existing skill cost controls
    const skillControlKeys = Object.keys(this.form.controls).filter((key) =>
      key.startsWith('skillCost_')
    );
    skillControlKeys.forEach((key) => {
      (this.form as any).removeControl(key);
    });

    // Add controls for each skill
    this.skillsEconomicData.forEach((skillData) => {
      const controlName = `skillCost_${skillData.skillId}`;
      const monthlyCost = skillData.monthlyCost || 0;

      console.log(
        `[Home] Creating form control for "${skillData.skillName}": ${controlName} = R$ ${monthlyCost}`
      );

      (this.form as any).addControl(
        controlName,
        new FormControl(monthlyCost, [Validators.min(0)])
      );
    });
  }

  getSkillControlName(skillId: string): string {
    return `skillCost_${skillId}`;
  }

  getSkillMonthlyCost(skillId: string): number {
    const controlName = this.getSkillControlName(skillId);
    const control = this.form.get(controlName);
    return Number(control?.value) || 0;
  }

  getSkillDailyCost(skillId: string): number {
    const monthlyCost = this.getSkillMonthlyCost(skillId);
    return monthlyCost / 21;
  }

  trackBySkillId(index: number, skill: SkillEconomicData): string {
    return skill.skillId;
  }

  getSkillFormControl(skillId: string): FormControl {
    const controlName = this.getSkillControlName(skillId);
    return this.form.get(controlName) as FormControl;
  }

  onDateChanged(value: string): void {
    this.dashboardDate.setDate(value);
    // Reload service baskets when date changes to recalculate allocations
    if (this.selectedContractId) {
      this.loadServiceBasketsData(this.selectedContractId);
    }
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
  get productiveServicesQty(): number {
    // Conta serviços "Finalizado" + "Não Inspecionado" (serviços produtivos)
    return this.executedNotesQty + this.notInspectedNotesQty;
  }

  get averageServiceRevenue(): number {
    // Calcula a média dos valores reais dos serviços finalizados
    const revenueValues: number[] = [];

    this.serviceBaskets.forEach((basket) => {
      const hasStartedShift =
        basket.accountId != null ||
        (basket.account && basket.account.id != null);
      
      if (hasStartedShift && basket.orders && Array.isArray(basket.orders)) {
        basket.orders.forEach((order: any) => {
          if (!order.status || !order.serviceType) {
            return;
          }

          const statusName = order.status.name;
          let revenueValue: number | null = null;

          if (statusName === 'Finalizado') {
            // Converte string para número se necessário
            const rawValue = order.serviceType.estimatedReturnSuccess;
            revenueValue = rawValue != null ? Number(rawValue) : null;
          } else if (statusName === 'Não Inspecionado') {
            // Converte string para número se necessário
            const rawValue = order.serviceType.estimatedReturnFailure;
            revenueValue = rawValue != null ? Number(rawValue) : null;
          }

          // Adiciona apenas se o valor for válido (não null e não undefined)
          if (revenueValue != null && Number.isFinite(revenueValue) && revenueValue >= 0) {
            revenueValues.push(revenueValue);
          }
        });
      }
    });

    if (revenueValues.length === 0) {
      return 0;
    }

    const sum = revenueValues.reduce((acc, val) => acc + val, 0);
    return sum / revenueValues.length;
  }

  get teamsInFieldQty(): number {
    // Retorna apenas equipes alocadas (com cesta de serviço)
    return this.skillsEconomicData.reduce(
      (sum, skill) => sum + skill.allocatedTeams,
      0
    );
  }

  get unallocatedTeamsQty(): number {
    // Retorna equipes não alocadas
    return this.skillsEconomicData.reduce(
      (sum, skill) => sum + skill.unallocatedTeams,
      0
    );
  }

  get allocatedTeamsDailyCost(): number {
    // Custo diário das equipes alocadas (com cesta de serviço)
    let totalCost = 0;

    this.skillsEconomicData.forEach((skill) => {
      const dailyCost = this.getSkillDailyCost(skill.skillId);
      totalCost += skill.allocatedTeams * dailyCost;
    });

    return totalCost;
  }

  get unallocatedTeamsDailyCost(): number {
    // Custo diário das equipes não alocadas (sem cesta de serviço)
    let totalCost = 0;

    this.skillsEconomicData.forEach((skill) => {
      const dailyCost = this.getSkillDailyCost(skill.skillId);
      totalCost += skill.unallocatedTeams * dailyCost;
    });

    return totalCost;
  }

  get weightedDailyTeamCost(): number {
    // Custo diário médio ponderado das equipes alocadas
    const totalTeams = this.teamsInFieldQty;
    if (totalTeams === 0) return 0;

    return this.allocatedTeamsDailyCost / totalTeams;
  }

  get dailyFinancialResult(): number {
    // Usa a média real calculada dos serviços ao invés do input manual
    const avgRevenue = this.averageServiceRevenue;
    const revenue = (this.productiveServicesQty || 0) * avgRevenue;

    // Custo das equipes alocadas + custo diário da operação (equipes não alocadas)
    const allocatedCost = this.allocatedTeamsDailyCost;
    const unallocatedCost = this.unallocatedTeamsDailyCost;

    return revenue - allocatedCost - unallocatedCost;
  }

  // Service Notes Calculations
  get dispatchedNotesQty(): number {
    // Count orders from baskets where shift was started (accountId != null)
    let count = 0;
    this.serviceBaskets.forEach((basket) => {
      const hasStartedShift =
        basket.accountId != null ||
        (basket.account && basket.account.id != null);
      if (hasStartedShift && basket.orders && Array.isArray(basket.orders)) {
        count += basket.orders.length;
      }
    });
    return count;
  }

  get executedNotesQty(): number {
    // Count orders with status 'Finalizado' from dispatched baskets
    let count = 0;
    this.serviceBaskets.forEach((basket) => {
      const hasStartedShift =
        basket.accountId != null ||
        (basket.account && basket.account.id != null);
      if (hasStartedShift && basket.orders && Array.isArray(basket.orders)) {
        basket.orders.forEach((order: any) => {
          if (order.status && order.status.name === 'Finalizado') {
            count++;
          }
        });
      }
    });
    return count;
  }

  get notInspectedNotesQty(): number {
    // Count orders with status 'Não Inspecionado' from dispatched baskets
    let count = 0;
    this.serviceBaskets.forEach((basket) => {
      const hasStartedShift =
        basket.accountId != null ||
        (basket.account && basket.account.id != null);
      if (hasStartedShift && basket.orders && Array.isArray(basket.orders)) {
        basket.orders.forEach((order: any) => {
          if (order.status && order.status.name === 'Não Inspecionado') {
            count++;
          }
        });
      }
    });
    return count;
  }

  get undispatchedNotesQty(): number {
    // Count orders from baskets where no shift was started (accountId === null)
    let count = 0;
    this.serviceBaskets.forEach((basket) => {
      const hasStartedShift =
        basket.accountId != null ||
        (basket.account && basket.account.id != null);
      if (!hasStartedShift && basket.orders && Array.isArray(basket.orders)) {
        count += basket.orders.length;
      }
    });
    return count;
  }

  get idleVehiclesQty(): number {
    // Total teams minus teams with active service baskets
    return this.teams.length - this.allocatedTeamIds.size;
  }

  // Memória de cálculo
  getCalculationMemory(): {
    revenue: {
      productiveServicesQty: number;
      averageRevenue: number;
      totalRevenue: number;
      servicesBreakdown: Array<{
        status: string;
        count: number;
        totalValue: number;
      }>;
      serviceTypeBreakdown: Array<{
        serviceTypeName: string;
        serviceTypeId: string;
        status: string;
        count: number;
        unitReturn: number;
        totalReturn: number;
      }>;
    };
    costs: {
      allocatedTeams: {
        qty: number;
        dailyCost: number;
        totalCost: number;
        breakdown: Array<{
          skillName: string;
          qty: number;
          dailyCost: number;
          totalCost: number;
        }>;
      };
      unallocatedTeams: {
        qty: number;
        dailyCost: number;
        totalCost: number;
        breakdown: Array<{
          skillName: string;
          qty: number;
          dailyCost: number;
          totalCost: number;
        }>;
      };
    };
    result: number;
  } {
    // Calcular receita
    const executedCount = this.executedNotesQty;
    const notInspectedCount = this.notInspectedNotesQty;
    const productiveServicesQty = executedCount + notInspectedCount;
    const averageRevenue = this.averageServiceRevenue;
    const totalRevenue = productiveServicesQty * averageRevenue;

    // Detalhamento dos serviços
    const servicesBreakdown: Array<{
      status: string;
      count: number;
      totalValue: number;
    }> = [];

    // Detalhamento por tipo de serviço
    const serviceTypeMap = new Map<string, {
      serviceTypeName: string;
      serviceTypeId: string;
      status: string;
      count: number;
      unitReturn: number;
      totalReturn: number;
    }>();

    let executedTotal = 0;
    let notInspectedTotal = 0;

    this.serviceBaskets.forEach((basket) => {
      const hasStartedShift =
        basket.accountId != null ||
        (basket.account && basket.account.id != null);
      
      if (hasStartedShift && basket.orders && Array.isArray(basket.orders)) {
        basket.orders.forEach((order: any) => {
          if (!order.status || !order.serviceType) {
            return;
          }

          const statusName = order.status.name;
          let revenueValue: number | null = null;

          if (statusName === 'Finalizado') {
            // Converte string para número se necessário
            const rawValue = order.serviceType.estimatedReturnSuccess;
            revenueValue = rawValue != null ? Number(rawValue) : null;
            if (revenueValue != null && Number.isFinite(revenueValue) && revenueValue >= 0) {
              executedTotal += revenueValue;
              
              // Agrupar por tipo de serviço
              const key = `${order.serviceType.id}_${statusName}`;
              const existing = serviceTypeMap.get(key);
              if (existing) {
                existing.count++;
                existing.totalReturn += revenueValue;
              } else {
                serviceTypeMap.set(key, {
                  serviceTypeName: order.serviceType.name || 'Desconhecido',
                  serviceTypeId: order.serviceType.id,
                  status: statusName,
                  count: 1,
                  unitReturn: revenueValue,
                  totalReturn: revenueValue,
                });
              }
            }
          } else if (statusName === 'Não Inspecionado') {
            // Converte string para número se necessário
            const rawValue = order.serviceType.estimatedReturnFailure;
            revenueValue = rawValue != null ? Number(rawValue) : null;
            if (revenueValue != null && Number.isFinite(revenueValue) && revenueValue >= 0) {
              notInspectedTotal += revenueValue;
              
              // Agrupar por tipo de serviço
              const key = `${order.serviceType.id}_${statusName}`;
              const existing = serviceTypeMap.get(key);
              if (existing) {
                existing.count++;
                existing.totalReturn += revenueValue;
              } else {
                serviceTypeMap.set(key, {
                  serviceTypeName: order.serviceType.name || 'Desconhecido',
                  serviceTypeId: order.serviceType.id,
                  status: statusName,
                  count: 1,
                  unitReturn: revenueValue,
                  totalReturn: revenueValue,
                });
              }
            }
          }
        });
      }
    });

    if (executedCount > 0) {
      servicesBreakdown.push({
        status: 'Finalizado',
        count: executedCount,
        totalValue: executedTotal,
      });
    }

    if (notInspectedCount > 0) {
      servicesBreakdown.push({
        status: 'Não Inspecionado',
        count: notInspectedCount,
        totalValue: notInspectedTotal,
      });
    }

    // Converter map para array
    // unitReturn já está correto pois todos os serviços do mesmo tipo com o mesmo status têm o mesmo valor unitário
    const serviceTypeBreakdown = Array.from(serviceTypeMap.values());

    // Calcular custos das equipes alocadas
    const allocatedBreakdown: Array<{
      skillName: string;
      qty: number;
      dailyCost: number;
      totalCost: number;
    }> = [];

    let allocatedTotalCost = 0;
    this.skillsEconomicData.forEach((skill) => {
      if (skill.allocatedTeams > 0) {
        const dailyCost = this.getSkillDailyCost(skill.skillId);
        const totalCost = skill.allocatedTeams * dailyCost;
        allocatedTotalCost += totalCost;
        allocatedBreakdown.push({
          skillName: skill.skillName,
          qty: skill.allocatedTeams,
          dailyCost: dailyCost,
          totalCost: totalCost,
        });
      }
    });

    // Calcular custos das equipes não alocadas
    const unallocatedBreakdown: Array<{
      skillName: string;
      qty: number;
      dailyCost: number;
      totalCost: number;
    }> = [];

    let unallocatedTotalCost = 0;
    this.skillsEconomicData.forEach((skill) => {
      if (skill.unallocatedTeams > 0) {
        const dailyCost = this.getSkillDailyCost(skill.skillId);
        const totalCost = skill.unallocatedTeams * dailyCost;
        unallocatedTotalCost += totalCost;
        unallocatedBreakdown.push({
          skillName: skill.skillName,
          qty: skill.unallocatedTeams,
          dailyCost: dailyCost,
          totalCost: totalCost,
        });
      }
    });

    return {
      revenue: {
        productiveServicesQty: productiveServicesQty,
        averageRevenue: averageRevenue,
        totalRevenue: totalRevenue,
        servicesBreakdown: servicesBreakdown,
        serviceTypeBreakdown: serviceTypeBreakdown,
      },
      costs: {
        allocatedTeams: {
          qty: this.teamsInFieldQty,
          dailyCost: this.teamsInFieldQty > 0 ? allocatedTotalCost / this.teamsInFieldQty : 0,
          totalCost: allocatedTotalCost,
          breakdown: allocatedBreakdown,
        },
        unallocatedTeams: {
          qty: this.unallocatedTeamsQty,
          dailyCost: this.unallocatedTeamsQty > 0 ? unallocatedTotalCost / this.unallocatedTeamsQty : 0,
          totalCost: unallocatedTotalCost,
          breakdown: unallocatedBreakdown,
        },
      },
      result: this.dailyFinancialResult,
    };
  }

  openCalculationMemoryModal(): void {
    this.calculationMemory = this.getCalculationMemory();
    this.isCalculationMemoryModalOpen = true;
    this.isRevenueDetailsExpanded = false; // Resetar estado de expansão
  }

  closeCalculationMemoryModal(): void {
    this.isCalculationMemoryModalOpen = false;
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

  private restoreAvgRevenueForm(): void {
    try {
      const raw = localStorage.getItem('homeEconomicForm');
      if (!raw) return;
      const parsed = JSON.parse(raw);
      this.form.patchValue(
        {
          avgProductiveServiceRevenue:
            Number(parsed.avgProductiveServiceRevenue) || 0,
        },
        { emitEvent: false }
      );
    } catch {
      // ignore parse errors
    }
  }

  private autoPersistAvgRevenueForm(): void {
    // Persist only avgProductiveServiceRevenue, not skill costs (they come from backend)
    this.form
      .get('avgProductiveServiceRevenue')
      ?.valueChanges.pipe(debounceTime(300))
      .subscribe((value) => {
        try {
          const currentForm = { avgProductiveServiceRevenue: value };
          localStorage.setItem('homeEconomicForm', JSON.stringify(currentForm));
        } catch {
          // ignore storage errors
        }
      });
  }
}
