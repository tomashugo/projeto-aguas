import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  AfterViewInit,
  AfterViewChecked,
  ElementRef,
  Renderer2,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { GoogleMapsModule, GoogleMap } from '@angular/google-maps';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { ServiceBasketService } from '../../services/service-basket/service-basket.service';
import { UserService } from '../../services/user/user.service';
import { GoogleMapsLoaderService } from '../../services/google-maps-loader/google-maps-loader.service';
import { TeamService } from '../../services/team/team.service';
import { TeamModel } from '../../interfaces/team-model';
import { OrderService } from '../../services/order/order.service';
import { ContractService } from '../../services/contract/contract.service';
import { ContractModel } from '../../interfaces/contract-model';
import { TeamLocationService } from '../../services/team-location/team-location.service';
import { TeamLocation } from '../../services/team-location/team-location.service';
import { AlarmService } from '../../services/alarm/alarm.service';
import polyline from '@mapbox/polyline';
import { environment } from '../../../environments/environment';
import { of, Subscription } from 'rxjs';
import { catchError } from 'rxjs/operators';

interface PolylineOptionsType {
  path: google.maps.LatLngLiteral[];
  geodesic: boolean;
  strokeColor: string;
  strokeOpacity: number;
  strokeWeight: number;
}

interface OperatorRecommendation {
  basketId: string;
  operatorName: string;
  teamName: string;
  vehiclePlate: string;
  distanceKm: number;
  estimatedTimeMinutes: number;
  routeImpact: 'low' | 'medium' | 'high';
  subsequentOrders: Array<{
    orderNumber: string;
    priority: number;
    estimatedTime: string;
  }>;
  isRecommended: boolean;
}

@Component({
  standalone: true,
  templateUrl: './control-center.component.html',
  imports: [CommonModule, GoogleMapsModule, FormsModule],
})
export class ControlCenterComponent
  implements OnInit, OnDestroy, AfterViewInit, AfterViewChecked
{
  @ViewChild(GoogleMap) googleMap!: GoogleMap;
  @ViewChild('modalContainer') modalContainer!: ElementRef<HTMLElement>;
  @ViewChild('attachmentModalContainer')
  attachmentModalContainer!: ElementRef<HTMLElement>;

  isMapReady = false;
  mapCenter: google.maps.LatLngLiteral = { lat: -23.55052, lng: -46.633308 };
  zoom = 12;
  markers: Array<
    google.maps.MarkerOptions & {
      position: google.maps.LatLngLiteral;
      order: any;
      basket: any;
    }
  > = [];
  infoWindows: google.maps.InfoWindow[] = [];
  polylines: PolylineOptionsType[] = [];

  baskets: any[] = [];
  dispatchedTodayBaskets: any[] = [];
  teams: TeamModel[] = [];
  teamById = new Map<string, TeamModel>();

  selectedOrder: any = null;
  selectedBasket: any = null;
  isModalOpen = false;

  // Attachment viewer properties
  selectedAttachment: string | null = null;
  attachmentImageUrl: string | null = null;
  isAttachmentModalOpen = false;
  isLoadingAttachment = false;

  // Contract selection properties
  isRootUser = false;
  contractData: ContractModel[] = [];
  selectedContractId: string | null = null;
  currentContract?: ContractModel;

  // Standalone order inclusion properties
  isAddOrderModalOpen = false;
  isSelectBasketModalOpen = false;
  selectedStandaloneOrder: any | null = null;
  orderSearchTerm = '';
  availableStandaloneOrders: any[] = [];
  filteredStandaloneOrders: any[] = [];
  operatorRecommendations: OperatorRecommendation[] = [];
  selectedBasketId: string | null = null;

  // Alarm properties
  activeAlarmsCount = 0;

  private refreshInterval: any = null;
  private alarmCheckTimeout: any = null;
  private alarmCheckInterval: any = null;
  private alarmSubscription: Subscription | null = null;
  private modalElement: HTMLElement | null = null;
  private attachmentModalElement: HTMLElement | null = null;

  private shouldMoveModalToBody = false;
  private shouldMoveAttachmentModalToBody = false;
  private fullscreenElementBeforeModal: Element | null = null;

  constructor(
    private readonly basketSvc: ServiceBasketService,
    private readonly userSvc: UserService,
    private readonly googleMapsLoader: GoogleMapsLoaderService,
    private readonly teamService: TeamService,
    private readonly orderService: OrderService,
    private readonly contractService: ContractService,
    private readonly teamLocationService: TeamLocationService,
    private readonly alarmService: AlarmService,
    private readonly router: Router,
    private readonly renderer: Renderer2,
    private readonly cdr: ChangeDetectorRef,
    private readonly http: HttpClient
  ) {}

  ngOnInit(): void {
    // Initialize contract selection
    this.initializeContractSelection();

    // Obter localização do usuário
    this.getUserLocation();

    // Subscribe to alarm count updates
    this.alarmSubscription = this.alarmService.activeAlarmsCount$.subscribe(
      (count) => {
        this.activeAlarmsCount = count;
        this.cdr.detectChanges();
      }
    );

    // Configurar timer sincronizado para verificação de alarmes
    // Executa nos minutos 00, 05, 10, 15... 55
    this.setupAlarmCheckTimer();

    // Carregar alarmes do backend ao inicializar
    // O contractId será obtido do selectedContractId ou do UserService
    const initialContractId = this.selectedContractId
      ? String(this.selectedContractId)
      : (() => {
          const account = this.userSvc.getAccountData?.();
          return account?.contractId ? String(account.contractId) : undefined;
        })();
    this.alarmService.initializeAlarms(initialContractId);

    // Garantir que o script do Google Maps esteja carregado antes de renderizar
    this.googleMapsLoader
      .load()
      .then(() => {
        this.isMapReady = true;
        this.load();

        // Configurar atualização automática a cada 5 minutos (300000 ms)
        this.refreshInterval = setInterval(() => {
          this.load();
        }, 300000);
      })
      .catch(() => {
        this.isMapReady = false;
      });
  }

  ngAfterViewInit(): void {
    // Não é mais necessário configurar controle de z-index
  }

  ngAfterViewChecked(): void {
    // Tentar mover o modal para o body se necessário
    if (this.shouldMoveModalToBody && this.isModalOpen) {
      // Verificar se há fullscreen ativo
      const hasFullscreen = !!(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement
      );

      // Se há fullscreen ou se ainda não moveu, tentar mover
      if (hasFullscreen || !this.modalElement) {
        if (this.moveModalToBody()) {
          this.shouldMoveModalToBody = false;
        }
      }
    }

    // Tentar mover o modal de anexo para o body se necessário
    if (this.shouldMoveAttachmentModalToBody && this.isAttachmentModalOpen) {
      // Verificar se há fullscreen ativo
      const hasFullscreen = !!(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement
      );

      // Se há fullscreen ou se ainda não moveu, tentar mover
      if (hasFullscreen || !this.attachmentModalElement) {
        if (this.moveAttachmentModalToBody()) {
          this.shouldMoveAttachmentModalToBody = false;
        }
      }
    }
  }

  ngOnDestroy(): void {
    // Limpar intervalo quando o componente for destruído
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = null;
    }

    // Limpar timers de verificação de alarmes
    if (this.alarmCheckTimeout) {
      clearTimeout(this.alarmCheckTimeout);
      this.alarmCheckTimeout = null;
    }
    if (this.alarmCheckInterval) {
      clearInterval(this.alarmCheckInterval);
      this.alarmCheckInterval = null;
    }

    // Limpar subscription de alarmes
    if (this.alarmSubscription) {
      this.alarmSubscription.unsubscribe();
      this.alarmSubscription = null;
    }

    // Garantir que o modal seja removido do body se ainda estiver lá
    if (
      this.modalElement &&
      this.modalElement.parentElement === document.body
    ) {
      this.renderer.removeChild(document.body, this.modalElement);
      this.modalElement = null;
    }

    // Garantir que o modal de anexo seja removido do body se ainda estiver lá
    if (
      this.attachmentModalElement &&
      this.attachmentModalElement.parentElement === document.body
    ) {
      this.renderer.removeChild(document.body, this.attachmentModalElement);
      this.attachmentModalElement = null;
    }

    // Limpar blob URL se existir
    if (this.attachmentImageUrl) {
      window.URL.revokeObjectURL(this.attachmentImageUrl);
    }
  }

  private getUserLocation(): void {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.mapCenter = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          this.zoom = 14; // Zoom mais próximo quando usando localização do usuário
        },
        (error) => {
          console.warn('Erro ao obter localização do usuário:', error);
          // Mantém as coordenadas padrão (São Paulo) se não conseguir obter a localização
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0,
        }
      );
    } else {
      console.warn('Geolocalização não é suportada por este navegador');
      // Mantém as coordenadas padrão
    }
  }

  private load(contractId?: string | null): void {
    // If no contractId provided, try to get from selectedContractId or account
    const effectiveContractId: string | undefined =
      contractId || this.selectedContractId
        ? String(contractId || this.selectedContractId)
        : (() => {
            const account = this.userSvc.getAccountData?.();
            return account?.contractId ? String(account.contractId) : undefined;
          })();

    // Carrega equipes para enriquecer nome/placa quando não vierem na cesta
    this.teamService.list().subscribe({
      next: (res: any) => {
        let all: TeamModel[] = res?.teams || [];
        if (effectiveContractId) {
          all = all.filter(
            (t) => String(t.contractId) === String(effectiveContractId)
          );
        }
        this.teams = all;
        this.teamById.clear();
        this.teams.forEach((t) => this.teamById.set(String(t.id), t));
      },
      error: () => {
        this.teams = [];
        this.teamById.clear();
      },
    });

    // For root users, don't pass contractId to API call (get all contracts), filter on client side
    // For non-root users, pass contractId to API call (backend filters)
    const contractIdParam = this.isRootUser ? undefined : effectiveContractId;

    this.basketSvc.listServiceBaskets(contractIdParam).subscribe({
      next: (res: any) => {
        let all: any[] = res?.serviceBaskets || [];

        // Filter by contractId on client side if root user
        if (this.isRootUser && effectiveContractId) {
          all = all.filter(
            (basket) =>
              String(basket.contractId) === String(effectiveContractId)
          );
        }

        const todayStr = this.getTodayDateString();
        const today = new Date(todayStr);

        const onlyToday = all.filter((b) => {
          const d = b?.plannedDate ? new Date(b.plannedDate) : null;
          if (!d) return false;
          return (
            d.getFullYear() === today.getFullYear() &&
            d.getMonth() === today.getMonth() &&
            d.getDate() === today.getDate()
          );
        });

        const dispatched = onlyToday.filter((b) =>
          Boolean(b?.accountId != null || b?.account?.id != null)
        );

        this.baskets = onlyToday;
        // Ordena ordens dentro de cada cesta por sequência
        // Inclui todas as cestas do dia (alocadas e não alocadas)
        // Ordena: primeiro as alocadas, depois as não alocadas
        this.dispatchedTodayBaskets = onlyToday
          .map((b) => ({
            ...b,
            orders: this.getSortedOrders(
              Array.isArray(b?.orders) ? b.orders : []
            ),
          }))
          .sort((a, b) => {
            const aAllocated = this.isBasketAllocated(a);
            const bAllocated = this.isBasketAllocated(b);
            // Alocadas primeiro (retorna negativo), não alocadas depois (retorna positivo)
            if (aAllocated && !bAllocated) return -1;
            if (!aAllocated && bAllocated) return 1;
            return 0; // Mantém a ordem original entre cestas do mesmo tipo
          });

        // Optionally center map to first team/location if available
        // Mas só se não tivermos já definido a localização do usuário
        // (verifica se está nas coordenadas padrão de São Paulo)
        const isDefaultLocation =
          this.mapCenter.lat === -23.55052 && this.mapCenter.lng === -46.633308;

        if (isDefaultLocation) {
          const first = dispatched[0];
          const center = first?.startLocation || first?.center || null;
          if (center && Number(center.lat) && Number(center.lng)) {
            this.mapCenter = {
              lat: Number(center.lat),
              lng: Number(center.lng),
            };
          }
        }
      },
      error: () => {
        this.baskets = [];
        this.dispatchedTodayBaskets = [];
      },
    });
  }

  getOrderSequence(order: any): number | null {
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

  getOrderBadgeClass(order: any): string {
    const name: string = order?.status?.name || '';
    const base =
      'flex-1 flex items-center justify-center rounded-md h-6 text-xs font-semibold ring-1 ring-inset min-w-0';
    if (name === 'Finalizado') {
      return (
        base +
        ' bg-green-600 text-white ring-green-600/20 dark:bg-green-600 dark:text-white dark:ring-green-400/30'
      );
    }
    if (name === 'Não Inspecionado') {
      return (
        base +
        ' bg-orange-600 text-white ring-orange-600/20 dark:bg-orange-600 dark:text-white dark:ring-orange-400/30'
      );
    }
    // Aberta ou outros
    return (
      base +
      ' bg-amber-500 text-white ring-amber-600/20 dark:bg-amber-500 dark:text-white dark:ring-amber-400/30'
    );
  }

  getTimelineMarkerColorClass(order: any): string {
    const name: string = order?.status?.name || '';
    if (name === 'Finalizado') {
      return 'bg-green-600 dark:bg-green-600';
    }
    if (name === 'Não Inspecionado') {
      return 'bg-orange-600 dark:bg-orange-600';
    }
    // Aberta ou outros
    return 'bg-amber-500 dark:bg-amber-500';
  }

  getTeamName(basket: any): string {
    const inlineName = basket?.team?.identifier || basket?.team?.name;
    if (inlineName) return inlineName;
    const teamId = basket?.teamId || basket?.team?.id;
    if (teamId != null) {
      const t = this.teamById.get(String(teamId));
      if (t?.identifier) return t.identifier;
    }
    return '—';
  }

  getVehiclePlate(basket: any): string {
    const inlinePlate =
      basket?.team?.vehiclePlate ||
      basket?.vehiclePlate ||
      basket?.team?.carPlate;
    if (inlinePlate) return inlinePlate;
    const teamId = basket?.teamId || basket?.team?.id;
    if (teamId != null) {
      const t = this.teamById.get(String(teamId));
      const plate =
        (t as any)?.carPlate ||
        (t as any)?.vehiclePlate ||
        (t as any)?.vehicle?.plate;
      if (plate) return plate;
    }
    return '—';
  }

  isBasketAllocated(basket: any): boolean {
    return Boolean(basket?.accountId != null || basket?.account?.id != null);
  }

  getAccountName(basket: any): string {
    // Primeiro tenta pegar o nome do objeto account que pode vir na resposta
    const accountName = basket?.account?.name;
    if (accountName) return accountName;

    // Se não tiver account.name, mas tiver accountId, ainda mostra traço
    // (não vamos fazer chamada adicional para buscar, pois pode ser pesado)
    if (basket?.accountId || basket?.account?.id) {
      return '—';
    }

    // Se não tiver accountId nem account, a cesta não foi alocada
    return 'Não alocada';
  }

  getSortedOrders(orders: any[]): any[] {
    const seqOf = (o: any): number => {
      const direct = Number(o?.seq);
      if (Number.isFinite(direct)) return direct;
      return this.getOrderSequence(o) ?? Number.MAX_SAFE_INTEGER;
    };
    return [...orders].sort((a, b) => seqOf(a) - seqOf(b));
  }

  // Timeline methods
  getTimelinePosition(order: any, orders: any[]): number {
    if (!orders || orders.length === 0) return 0;

    const sorted = this.getSortedOrders(orders);

    // Se houver apenas uma ordem, posiciona no meio (12:00h)
    if (sorted.length === 1) {
      return (210 / 540) * 100; // 12:00h = 210 minutos desde 08:30h
    }

    const orderSeq = this.getOrderSequence(order) ?? Number.MAX_SAFE_INTEGER;

    // Encontra o índice da ordem na lista ordenada
    const index = sorted.findIndex((o) => {
      const oSeq = this.getOrderSequence(o) ?? Number.MAX_SAFE_INTEGER;
      return oSeq === orderSeq;
    });

    if (index === -1) return 0;

    // Calcula posição percentual: primeira ordem = 0%, última = 100%
    // Período: 08:30h (0%) até 17:30h (100%)
    if (index === 0) return 0;
    if (index === sorted.length - 1) return 100;

    return (index / (sorted.length - 1)) * 100;
  }

  formatTimelineHour(positionPercent: number): string {
    // Converte posição percentual (0-100%) para formato HH:mm
    // 0% = 08:30h (510 minutos), 100% = 17:30h (1050 minutos)
    // 540 minutos = 9 horas de trabalho
    const minutesFromStart = (positionPercent / 100) * 540; // minutos desde 08:30
    const totalMinutes = 510 + minutesFromStart; // 510 = 08:30h em minutos desde meia-noite
    const hours = Math.floor(totalMinutes / 60);
    const mins = Math.floor(totalMinutes % 60);
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  }

  getTimelineMarkers(
    orders: any[]
  ): Array<{ order: any; position: number; hour: string }> {
    if (!orders || orders.length === 0) return [];

    const sorted = this.getSortedOrders(orders);
    return sorted.map((order) => {
      const position = this.getTimelinePosition(order, sorted);
      const hour = this.formatTimelineHour(position);
      return { order, position, hour };
    });
  }

  getTimelineHourMarkers(): Array<{ label: string; position: number }> {
    // Marcações principais: 08:30, 10:00, 12:00, 14:00, 16:00, 17:30
    const hours = [
      { label: '08:30', position: 0 },
      { label: '10:00', position: (90 / 540) * 100 }, // 90 min / 540 min
      { label: '12:00', position: (210 / 540) * 100 }, // 210 min / 540 min
      { label: '14:00', position: (330 / 540) * 100 }, // 330 min / 540 min
      { label: '16:00', position: (450 / 540) * 100 }, // 450 min / 540 min
      { label: '17:30', position: 100 },
    ];
    return hours;
  }

  getCurrentTimePosition(): number | null {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTotalMinutes = currentHour * 60 + currentMinute;

    // Período de trabalho: 08:30h (510 min) até 17:30h (1050 min)
    const workStartMinutes = 8 * 60 + 30; // 510
    const workEndMinutes = 17 * 60 + 30; // 1050

    // Se estiver antes do início do turno ou depois do fim, não mostra
    if (
      currentTotalMinutes < workStartMinutes ||
      currentTotalMinutes > workEndMinutes
    ) {
      return null;
    }

    // Calcula a posição percentual (0% = 08:30h, 100% = 17:30h)
    const minutesSinceStart = currentTotalMinutes - workStartMinutes;
    const positionPercent = (minutesSinceStart / 540) * 100; // 540 minutos = 9 horas

    return Math.min(100, Math.max(0, positionPercent));
  }

  getCurrentTimeLabel(): string {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  shouldShowCurrentTimeMarker(): boolean {
    return this.getCurrentTimePosition() !== null;
  }

  private getTodayDateString(): string {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  get todayBr(): string {
    const t = new Date();
    const d = String(t.getDate()).padStart(2, '0');
    const m = String(t.getMonth() + 1).padStart(2, '0');
    const y = t.getFullYear();
    return `${d}/${m}/${y}`;
  }

  openOrderModal(order: any, basket: any): void {
    // Salvar referência do fullscreen antes de abrir o modal
    this.fullscreenElementBeforeModal =
      document.fullscreenElement ||
      (document as any).webkitFullscreenElement ||
      (document as any).mozFullScreenElement ||
      (document as any).msFullscreenElement ||
      null;

    // Se houver fullscreen, sair temporariamente para que o modal apareça
    if (this.fullscreenElementBeforeModal) {
      const exitFullscreen = () => {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          (document as any).webkitExitFullscreen();
        } else if ((document as any).mozCancelFullScreen) {
          (document as any).mozCancelFullScreen();
        } else if ((document as any).msExitFullscreen) {
          (document as any).msExitFullscreen();
        }
      };
      exitFullscreen();
    }

    this.selectedOrder = order;
    this.selectedBasket = basket;
    this.isModalOpen = true;
    this.shouldMoveModalToBody = true;

    // Forçar detecção de mudanças para renderizar o modal
    this.cdr.detectChanges();

    // Tentar mover em múltiplos momentos para garantir que funcione
    setTimeout(() => {
      this.moveModalToBody();
    }, 0);

    setTimeout(() => {
      this.moveModalToBody();
    }, 50);

    setTimeout(() => {
      this.moveModalToBody();
    }, 150);

    // Buscar detalhes completos da ordem se tiver ID
    if (order?.id) {
      this.orderService.getById(order.id).subscribe({
        next: (res: any) => {
          if (res?.order) {
            // Mesclar os dados completos com os dados que já temos
            this.selectedOrder = {
              ...this.selectedOrder,
              ...res.order,
            };
          }
        },
        error: (err) => {
          console.error('Erro ao buscar detalhes da ordem:', err);
          // Continua mostrando os dados parciais que já temos
        },
      });
    }
  }

  private moveModalToBody(): boolean {
    // Tentar encontrar o modal usando ViewChild primeiro
    let modal: HTMLElement | null = null;

    // Primeiro tenta ViewChild
    if (this.modalContainer?.nativeElement) {
      modal = this.modalContainer.nativeElement;
    }

    // Se não encontrou pelo ViewChild, tenta querySelector por ID primeiro
    if (!modal) {
      modal = document.getElementById('order-details-modal') as HTMLElement;
    }

    // Se ainda não encontrou, tenta pelo aria-labelledby
    if (!modal) {
      modal = document.querySelector(
        '[aria-labelledby="modal-title"]'
      ) as HTMLElement;
    }

    if (!modal) {
      return false; // Modal não encontrado ainda
    }

    // Se o modal já está no body e já foi movido, garantir estilos
    if (modal.parentElement === document.body && this.modalElement === modal) {
      this.applyModalStyles(modal);
      return true;
    }

    // Salvar o elemento antes de mover
    this.modalElement = modal;

    // Remover do parent atual se existir
    if (modal.parentElement && modal.parentElement !== document.body) {
      this.renderer.removeChild(modal.parentElement, modal);
    }

    // Mover para o body para garantir que fique acima de tudo
    this.renderer.appendChild(document.body, modal);

    // Aplicar estilos
    this.applyModalStyles(modal);

    return true; // Modal foi movido com sucesso
  }

  private applyModalStyles(modal: HTMLElement): void {
    // Garantir z-index máximo
    this.renderer.setStyle(modal, 'z-index', '2147483647');
    this.renderer.setStyle(modal, 'position', 'fixed');
    this.renderer.setStyle(modal, 'top', '0');
    this.renderer.setStyle(modal, 'left', '0');
    this.renderer.setStyle(modal, 'right', '0');
    this.renderer.setStyle(modal, 'bottom', '0');
    this.renderer.setStyle(modal, 'width', '100vw');
    this.renderer.setStyle(modal, 'height', '100vh');
    this.renderer.setStyle(modal, 'margin', '0');
    this.renderer.setStyle(modal, 'padding', '0');
    this.renderer.setStyle(modal, 'display', 'block');
    this.renderer.setStyle(modal, 'visibility', 'visible');
    this.renderer.setStyle(modal, 'opacity', '1');
    this.renderer.setStyle(modal, 'pointer-events', 'auto');

    // Verificar se há fullscreen ativo e aplicar estilos adicionais
    const hasFullscreen = !!(
      document.fullscreenElement ||
      (document as any).webkitFullscreenElement ||
      (document as any).mozFullScreenElement ||
      (document as any).msFullscreenElement
    );

    if (hasFullscreen) {
      // Quando em fullscreen, garantir que o modal esteja acima usando !important via setProperty
      this.renderer.setStyle(modal, 'z-index', '2147483647', 2); // priority 2 = important
      this.renderer.setStyle(modal, 'position', 'fixed', 2);

      // Forçar o modal a aparecer acima do fullscreen criando um novo stacking context
      this.renderer.setStyle(modal, 'transform', 'translateZ(0)');
      this.renderer.setStyle(modal, 'will-change', 'transform');
    }
  }

  private moveAttachmentModalToBody(): boolean {
    // Tentar encontrar o modal usando ViewChild primeiro
    let modal: HTMLElement | null = null;

    // Primeiro tenta ViewChild
    if (this.attachmentModalContainer?.nativeElement) {
      modal = this.attachmentModalContainer.nativeElement;
    }

    // Se não encontrou pelo ViewChild, tenta querySelector
    if (!modal) {
      modal = document.querySelector(
        '[aria-labelledby="attachment-modal-title"]'
      ) as HTMLElement;
    }

    if (!modal) {
      return false; // Modal não encontrado ainda
    }

    // Se o modal já está no body e já foi movido, garantir estilos
    if (
      modal.parentElement === document.body &&
      this.attachmentModalElement === modal
    ) {
      this.applyAttachmentModalStyles(modal);
      return true;
    }

    // Salvar o elemento antes de mover
    this.attachmentModalElement = modal;

    // Remover do parent atual se existir
    if (modal.parentElement && modal.parentElement !== document.body) {
      this.renderer.removeChild(modal.parentElement, modal);
    }

    // Mover para o body para garantir que fique acima de tudo
    this.renderer.appendChild(document.body, modal);

    // Aplicar estilos
    this.applyAttachmentModalStyles(modal);

    return true; // Modal foi movido com sucesso
  }

  private applyAttachmentModalStyles(modal: HTMLElement): void {
    // Garantir z-index máximo (maior que o modal de detalhes)
    this.renderer.setStyle(modal, 'z-index', '2147483648');
    this.renderer.setStyle(modal, 'position', 'fixed');
    this.renderer.setStyle(modal, 'top', '0');
    this.renderer.setStyle(modal, 'left', '0');
    this.renderer.setStyle(modal, 'right', '0');
    this.renderer.setStyle(modal, 'bottom', '0');
    this.renderer.setStyle(modal, 'width', '100vw');
    this.renderer.setStyle(modal, 'height', '100vh');
    this.renderer.setStyle(modal, 'margin', '0');
    this.renderer.setStyle(modal, 'padding', '0');
    this.renderer.setStyle(modal, 'display', 'block');
    this.renderer.setStyle(modal, 'visibility', 'visible');
    this.renderer.setStyle(modal, 'opacity', '1');
    this.renderer.setStyle(modal, 'pointer-events', 'auto');

    // Verificar se há fullscreen ativo e aplicar estilos adicionais
    const hasFullscreen = !!(
      document.fullscreenElement ||
      (document as any).webkitFullscreenElement ||
      (document as any).mozFullScreenElement ||
      (document as any).msFullscreenElement
    );

    if (hasFullscreen) {
      // Quando em fullscreen, garantir que o modal esteja acima usando !important via setProperty
      this.renderer.setStyle(modal, 'z-index', '2147483648', 2); // priority 2 = important
      this.renderer.setStyle(modal, 'position', 'fixed', 2);

      // Forçar o modal a aparecer acima do fullscreen criando um novo stacking context
      this.renderer.setStyle(modal, 'transform', 'translateZ(0)');
      this.renderer.setStyle(modal, 'will-change', 'transform');
    }
  }

  closeOrderModal(): void {
    // Se o modal foi movido para o body, removê-lo
    if (
      this.modalElement &&
      this.modalElement.parentElement === document.body
    ) {
      this.renderer.removeChild(document.body, this.modalElement);
      this.modalElement = null;
    }

    this.isModalOpen = false;
    this.shouldMoveModalToBody = false;
    this.selectedOrder = null;
    this.selectedBasket = null;

    // Restaurar fullscreen se estava ativo antes de abrir o modal
    if (this.fullscreenElementBeforeModal) {
      setTimeout(() => {
        const element = this.fullscreenElementBeforeModal as any;
        if (element && document.body.contains(element)) {
          if (element.requestFullscreen) {
            element.requestFullscreen();
          } else if (element.webkitRequestFullscreen) {
            element.webkitRequestFullscreen();
          } else if (element.mozRequestFullScreen) {
            element.mozRequestFullScreen();
          } else if (element.msRequestFullscreen) {
            element.msRequestFullscreen();
          }
        }
        this.fullscreenElementBeforeModal = null;
      }, 100);
    }
  }

  getTeamNameFromBasket(basket: any): string {
    return this.getTeamName(basket);
  }

  // Percentual esperado de execução (parametrizável no futuro)
  private readonly EXPECTED_PERCENTAGE = 75;

  getCompletedOrdersPercentage(): number {
    let totalOrders = 0;
    let completedOrders = 0;

    // Iterar sobre todas as cestas do dia
    const basketsToCheck =
      this.baskets.length > 0 ? this.baskets : this.dispatchedTodayBaskets;

    basketsToCheck.forEach((basket: any) => {
      const orders = Array.isArray(basket?.orders) ? basket.orders : [];

      orders.forEach((order: any) => {
        totalOrders++;
        const statusName = order?.status?.name || '';
        if (statusName === 'Finalizado') {
          completedOrders++;
        }
      });
    });

    if (totalOrders === 0) {
      return 0;
    }

    const percentage = (completedOrders / totalOrders) * 100;
    return Math.round(percentage);
  }

  getHatchedPercentage(): number {
    const completed = this.getCompletedOrdersPercentage();
    if (completed >= this.EXPECTED_PERCENTAGE) {
      return 0; // Não precisa mostrar hachurado se já passou do esperado
    }
    // Retorna quanto de hachurado mostrar (do percentual completado até o esperado)
    return this.EXPECTED_PERCENTAGE - completed;
  }

  getRemainingPercentage(): number {
    const completed = this.getCompletedOrdersPercentage();
    return 100 - completed - this.getHatchedPercentage();
  }

  formatDate(dateString: string | null): string {
    if (!dateString) return '—';
    try {
      const date = new Date(dateString);
      const d = String(date.getDate()).padStart(2, '0');
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const y = date.getFullYear();
      return `${d}/${m}/${y}`;
    } catch {
      return dateString;
    }
  }

  formatDateTime(dateString: string | null, timeString: string | null): string {
    if (!dateString) return '—';
    try {
      const date = new Date(dateString);
      const d = String(date.getDate()).padStart(2, '0');
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const y = date.getFullYear();
      const h = String(date.getHours()).padStart(2, '0');
      const min = String(date.getMinutes()).padStart(2, '0');
      
      // Se closedAt tem horário, formata com hora também
      // Verifica se o timestamp tem componentes de hora (verifica se não é meia-noite padrão ou se timeString existe)
      if (timeString) {
        return `${d}/${m}/${y} ${timeString}`;
      }
      // Se dateString é um timestamp completo (com hora), inclui a hora
      // Verifica se o horário é diferente de 00:00
      if (h !== '00' || min !== '00') {
        return `${d}/${m}/${y} ${h}:${min}`;
      }
      return `${d}/${m}/${y}`;
    } catch {
      return dateString;
    }
  }

  getAttachmentUrl(attachmentPath: string): string {
    const apiUrl = environment.API_URL;
    return `${apiUrl}/order-attachment/${attachmentPath}`;
  }

  getAttachmentFilename(attachmentPath: string): string {
    if (!attachmentPath) return '';
    const parts = attachmentPath.split('/');
    return parts[parts.length - 1];
  }

  isVideoFile(attachmentPath: string): boolean {
    if (!attachmentPath) return false;
    const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov', '.avi', '.mkv', '.flv', '.wmv'];
    const lowerPath = attachmentPath.toLowerCase();
    return videoExtensions.some(ext => lowerPath.endsWith(ext));
  }

  isImageFile(attachmentPath: string): boolean {
    if (!attachmentPath) return false;
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg'];
    const lowerPath = attachmentPath.toLowerCase();
    return imageExtensions.some(ext => lowerPath.endsWith(ext));
  }

  openAttachmentModal(attachmentPath: string): void {
    this.selectedAttachment = attachmentPath;
    this.isAttachmentModalOpen = true;
    this.isLoadingAttachment = true;
    this.attachmentImageUrl = null;
    this.shouldMoveAttachmentModalToBody = true;

    // Forçar detecção de mudanças para renderizar o modal
    this.cdr.detectChanges();

    // Tentar mover em múltiplos momentos para garantir que funcione
    setTimeout(() => {
      this.moveAttachmentModalToBody();
    }, 0);

    setTimeout(() => {
      this.moveAttachmentModalToBody();
    }, 50);

    setTimeout(() => {
      this.moveAttachmentModalToBody();
    }, 150);

    const accessToken = localStorage.getItem('accessToken') as string;
    const httpOptions = {
      headers: new HttpHeaders({
        Authorization: `Bearer ${accessToken}`,
      }),
      responseType: 'blob' as 'json',
    };

    this.http
      .get(this.getAttachmentUrl(attachmentPath), httpOptions)
      .subscribe({
        next: (blob: any) => {
          const url = window.URL.createObjectURL(blob);
          this.attachmentImageUrl = url;
          this.isLoadingAttachment = false;
        },
        error: (error) => {
          console.error('Erro ao carregar anexo:', error);
          this.isLoadingAttachment = false;
        },
      });
  }

  closeAttachmentModal(): void {
    // Se o modal foi movido para o body, removê-lo
    if (
      this.attachmentModalElement &&
      this.attachmentModalElement.parentElement === document.body
    ) {
      this.renderer.removeChild(document.body, this.attachmentModalElement);
      this.attachmentModalElement = null;
    }

    if (this.attachmentImageUrl) {
      window.URL.revokeObjectURL(this.attachmentImageUrl);
    }
    this.isAttachmentModalOpen = false;
    this.selectedAttachment = null;
    this.attachmentImageUrl = null;
    this.isLoadingAttachment = false;
  }

  /**
   * Encontra o primeiro serviço com status "Aberta" que tem a menor seq em uma cesta
   */
  findFirstOpenOrder(basket: any): any | null {
    if (!basket?.orders || !Array.isArray(basket.orders)) {
      return null;
    }

    // Filtra apenas ordens com status "Aberta" (ou "Aberto")
    const openOrders = basket.orders.filter((order: any) => {
      const statusName = order?.status?.name || '';
      return statusName === 'Aberta' || statusName === 'Aberto';
    });

    if (openOrders.length === 0) {
      return null;
    }

    // Ordena por seq e retorna a primeira (menor seq)
    const sorted = this.getSortedOrders(openOrders);
    return sorted.length > 0 ? sorted[0] : null;
  }

  /**
   * Gera uma coordenada mockada próxima à coordenada de referência
   * O offset é de aproximadamente 80-100 metros para evitar sobreposição
   */
  generateMockVehicleCoordinates(
    referenceLat: number,
    referenceLng: number
  ): { lat: number; lng: number } {
    // Offset de aproximadamente 80-100 metros
    // 1 grau de latitude ≈ 111km, então 0.0008 graus ≈ ~88 metros
    // Para longitude, o offset varia com a latitude, mas usaremos um valor similar
    const offsetLat = 0.0008; // ~88 metros
    const offsetLng = 0.0008 / Math.cos((referenceLat * Math.PI) / 180); // Ajusta para longitude

    return {
      lat: referenceLat + offsetLat,
      lng: referenceLng + offsetLng,
    };
  }

  plotBasketOrders(basket: any): void {
    if (!basket?.orders || basket.orders.length === 0) {
      console.warn('No orders to plot');
      return;
    }

    // Limpa marcadores anteriores
    this.markers = [];

    // Limpa polylines anteriores
    this.polylines = [];

    // Limpa info windows anteriores
    this.infoWindows.forEach((window) => window.close());
    this.infoWindows = [];

    // Decodifica e adiciona polyline da rota se existir
    if (basket?.geometry) {
      try {
        const coordinates = polyline.decode(basket.geometry);
        if (coordinates && coordinates.length > 0) {
          // Converte coordenadas de [lat, lng] para {lat, lng}
          const path: google.maps.LatLngLiteral[] = coordinates.map(
            (coord: [number, number]) => ({
              lat: coord[0],
              lng: coord[1],
            })
          );

          // Cria opções da polyline com tema laranja/indigo
          const polylineOptions: PolylineOptionsType = {
            path,
            geodesic: true,
            strokeColor: '#ea580c', // orange-600
            strokeOpacity: 1.0,
            strokeWeight: 4,
          };

          this.polylines.push(polylineOptions);

          // Adiciona marcadores de início e fim da rota com ícone padrão do Google Maps
          const startPosition = path[0];
          const endPosition = path[path.length - 1];

          // Marcador de início (start)
          if (startPosition) {
            const startMarker = {
              position: startPosition,
              title: 'Início da rota',
              order: null,
              basket,
              // Não define icon para usar o ícone padrão do Google Maps (balão vermelho)
            } as google.maps.MarkerOptions & {
              position: google.maps.LatLngLiteral;
              order: any;
              basket: any;
            };
            this.markers.push(startMarker);
          }

          // Marcador de fim (end)
          if (endPosition && path.length > 1) {
            const endMarker = {
              position: endPosition,
              title: 'Fim da rota',
              order: null,
              basket,
              // Não define icon para usar o ícone padrão do Google Maps (balão vermelho)
            } as google.maps.MarkerOptions & {
              position: google.maps.LatLngLiteral;
              order: any;
              basket: any;
            };
            this.markers.push(endMarker);
          }
        }
      } catch (error) {
        console.warn('Erro ao decodificar polyline da rota:', error);
      }
    }

    const validOrders = basket.orders.filter((order: any) => {
      const consumerUnit = order?.consumerUnit;
      return (
        consumerUnit &&
        consumerUnit.latitude != null &&
        consumerUnit.longitude != null &&
        Number.isFinite(Number(consumerUnit.latitude)) &&
        Number.isFinite(Number(consumerUnit.longitude))
      );
    });

    if (validOrders.length === 0) {
      console.warn('No orders with valid coordinates to plot');
      return;
    }

    // Cria marcadores para cada ordem
    const bounds = new google.maps.LatLngBounds();

    // Adiciona coordenadas da polyline aos bounds se existir
    if (this.polylines.length > 0) {
      this.polylines.forEach((poly) => {
        poly.path.forEach((point) => {
          bounds.extend(point);
        });
      });
    }

    validOrders.forEach((order: any, index: number) => {
      const lat = Number(order.consumerUnit.latitude);
      const lng = Number(order.consumerUnit.longitude);

      const statusName = order?.status?.name || '';
      let color = '#f59e0b'; // amber-500 (Aberta)

      if (statusName === 'Finalizado') {
        color = '#16a34a'; // green-600
      } else if (statusName === 'Não Inspecionado') {
        color = '#ea580c'; // orange-600
      }

      const position: google.maps.LatLngLiteral = { lat, lng };
      const marker: google.maps.MarkerOptions & {
        position: google.maps.LatLngLiteral;
        order: any;
        basket: any;
      } = {
        position,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 10,
          fillColor: color,
          fillOpacity: 1,
          strokeWeight: 2,
          strokeColor: '#ffffff',
        },
        title: `Nota: ${order.number || '-'}`,
        order,
        basket,
      };

      this.markers.push(marker);
      bounds.extend({ lat, lng });
    });

    // Adiciona marcador do veículo se a cesta tiver operador vinculado
    if (this.isBasketAllocated(basket)) {
      const firstOpenOrder = this.findFirstOpenOrder(basket);
      if (
        firstOpenOrder?.consumerUnit?.latitude != null &&
        firstOpenOrder?.consumerUnit?.longitude != null &&
        Number.isFinite(Number(firstOpenOrder.consumerUnit.latitude)) &&
        Number.isFinite(Number(firstOpenOrder.consumerUnit.longitude))
      ) {
        const referenceLat = Number(firstOpenOrder.consumerUnit.latitude);
        const referenceLng = Number(firstOpenOrder.consumerUnit.longitude);

        // Gera coordenada mockada próxima mas distinta
        const vehicleCoords = this.generateMockVehicleCoordinates(
          referenceLat,
          referenceLng
        );

        // Cria marcador do veículo com ícone diferenciado (caminhonete/pickup truck)
        // Usando a imagem pickup.png do assets
        const vehicleMarker: google.maps.MarkerOptions & {
          position: google.maps.LatLngLiteral;
          order: any;
          basket: any;
        } = {
          position: vehicleCoords,
          icon: {
            url: '/assets/images/pickup.png',
            scaledSize: new google.maps.Size(48, 48),
            anchor: new google.maps.Point(24, 48), // Ponto inferior central (a ponta do marcador tipo shield)
          },
          title: `Veículo - ${this.getAccountName(basket)}`,
          order: null,
          basket,
        };

        console.log(
          'Marcador de veículo criado:',
          vehicleMarker.position,
          vehicleMarker.icon
        );

        this.markers.push(vehicleMarker);
        bounds.extend(vehicleCoords);
      } else {
        console.warn(
          'Veículo: serviço Aberta não encontrado ou sem coordenadas válidas',
          basket
        );
      }
    }

    // Ajusta o zoom para mostrar todos os marcadores
    if (this.markers.length > 0) {
      // Apenas ajusta o mapa se houver múltiplos marcadores
      if (this.markers.length > 1) {
        // Aumenta um pouco o bounds para dar espaço
        bounds.extend(bounds.getNorthEast());
        bounds.extend(bounds.getSouthWest());

        // Seta o centro e zoom para acomodar todos os marcadores
        this.mapCenter = {
          lat: bounds.getCenter().lat(),
          lng: bounds.getCenter().lng(),
        };

        // Calcula o zoom apropriado baseado no bounds
        const ne = bounds.getNorthEast();
        const sw = bounds.getSouthWest();
        const latDiff = Math.abs(ne.lat() - sw.lat());
        const lngDiff = Math.abs(ne.lng() - sw.lng());

        if (latDiff > lngDiff) {
          this.zoom = Math.max(
            10,
            Math.min(15, Math.round(11 - Math.log2(latDiff * 2)))
          );
        } else {
          this.zoom = Math.max(
            10,
            Math.min(15, Math.round(11 - Math.log2(lngDiff * 2)))
          );
        }
      } else if (this.markers.length === 1) {
        // Se for apenas um marcador, centraliza nele e faz zoom mais próximo
        this.mapCenter = this.markers[0].position as google.maps.LatLngLiteral;
        this.zoom = 14;
      }
    }
  }

  // Contract selection methods
  private initializeContractSelection(): void {
    this.isRootUser = this.userSvc.isRootUser();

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
          const fallback = this.userSvc.getAccountData()?.contractId || null;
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
        },
        error: () => {
          // Error loading contracts, continue without contract selection
          console.error('Error loading contracts');
        },
      });
    } else {
      const accountData = this.userSvc.getAccountData();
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
      }

      // Enrich header later if full contract arrives via userService stream
      this.userSvc.accountData$.subscribe((acc) => {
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

    // Reload data with new contract
    this.load(this.selectedContractId);
  }

  // Standalone order inclusion methods
  openAddOrderModal(): void {
    this.isAddOrderModalOpen = true;
    this.orderSearchTerm = '';
    this.filteredStandaloneOrders = [];
    this.loadStandaloneOrders();
  }

  closeAddOrderModal(): void {
    this.isAddOrderModalOpen = false;
    this.orderSearchTerm = '';
    this.filteredStandaloneOrders = [];
  }

  loadStandaloneOrders(): void {
    const effectiveContractId: string | undefined = this.selectedContractId
      ? String(this.selectedContractId)
      : (() => {
          const account = this.userSvc.getAccountData?.();
          return account?.contractId ? String(account.contractId) : undefined;
        })();

    this.orderService.list().subscribe({
      next: (res: any) => {
        let allOrders: any[] = res?.orders || [];

        // Filter by contract if needed
        if (effectiveContractId) {
          allOrders = allOrders.filter(
            (order) => String(order.contractId) === String(effectiveContractId)
          );
        }

        // Get all order IDs that are in baskets
        const ordersInBaskets = new Set<string>();
        this.baskets.forEach((basket) => {
          if (Array.isArray(basket.orders)) {
            basket.orders.forEach((order: any) => {
              if (order?.id) {
                ordersInBaskets.add(String(order.id));
              }
            });
          }
        });

        // Filter out orders that are already in baskets
        this.availableStandaloneOrders = allOrders.filter(
          (order) => !ordersInBaskets.has(String(order.id))
        );

        this.filterStandaloneOrders();
      },
      error: (error) => {
        console.error('Erro ao carregar ordens avulsas:', error);
        this.availableStandaloneOrders = [];
        this.filteredStandaloneOrders = [];
      },
    });
  }

  filterStandaloneOrders(): void {
    if (!this.orderSearchTerm.trim()) {
      this.filteredStandaloneOrders = this.availableStandaloneOrders.slice(
        0,
        50
      ); // Limit to 50 for performance
      return;
    }

    const searchLower = this.orderSearchTerm.toLowerCase().trim();
    this.filteredStandaloneOrders = this.availableStandaloneOrders
      .filter((order) => {
        const number = String(order?.number || '').toLowerCase();
        const contractNumber =
          String(order?.contract?.number || '').toLowerCase();
        const contractor = String(order?.contract?.contractor || '').toLowerCase();
        const installation = String(
          order?.consumerUnit?.installation || ''
        ).toLowerCase();

        return (
          number.includes(searchLower) ||
          contractNumber.includes(searchLower) ||
          contractor.includes(searchLower) ||
          installation.includes(searchLower)
        );
      })
      .slice(0, 50); // Limit to 50 for performance
  }

  selectOrderForInclusion(order: any): void {
    this.selectedStandaloneOrder = order;
    this.closeAddOrderModal();
    this.selectedBasketId = null;
    this.operatorRecommendations = [];
    
    // Load recommendations asynchronously with real location data
    this.loadOperatorRecommendations(order);
  }

  loadOperatorRecommendations(selectedOrder: any): void {
    const todayDate = this.getTodayDateString();
    
    // Check if order has valid coordinates
    if (!selectedOrder?.consumerUnit?.latitude || !selectedOrder?.consumerUnit?.longitude) {
      // If order doesn't have coordinates, show empty recommendations
      this.operatorRecommendations = [];
      this.isSelectBasketModalOpen = true;
      return;
    }

    // Get only dispatched baskets (with operators)
    const dispatchedBaskets = this.dispatchedTodayBaskets.filter((basket) =>
      this.isBasketAllocated(basket)
    );

    if (dispatchedBaskets.length === 0) {
      this.operatorRecommendations = [];
      this.isSelectBasketModalOpen = true;
      return;
    }

    // Fetch team locations for today
    this.teamLocationService.getLatestByDate(todayDate).pipe(
      catchError((error) => {
        console.error('Error fetching team locations:', error);
        // If endpoint fails, return empty array
        return of({ teamLocations: [] });
      })
    ).subscribe((response) => {
      // Create map of locations by accountId
      const locationsByAccountId = new Map<string, TeamLocation>();
      if (response?.teamLocations) {
        response.teamLocations.forEach((location) => {
          locationsByAccountId.set(location.accountId, location);
        });
      }

      // Filter baskets that have location data
      const basketsWithLocation = dispatchedBaskets.filter((basket) => {
        const accountId = basket.accountId || basket.account?.id;
        return accountId && locationsByAccountId.has(String(accountId));
      });

      // Calculate recommendations
      const recommendations = this.calculateRecommendations(
        selectedOrder,
        basketsWithLocation,
        locationsByAccountId
      );

      this.operatorRecommendations = recommendations;
      this.isSelectBasketModalOpen = true;
    });
  }

  calculateRecommendations(
    selectedOrder: any,
    baskets: any[],
    locationsByAccountId: Map<string, TeamLocation>
  ): OperatorRecommendation[] {
    const recommendations: OperatorRecommendation[] = [];

    // Get priority of the selected order (lower number = higher priority, 0-100)
    const selectedOrderPriority = this.getOrderPriority(selectedOrder);

    // Get order coordinates
    const orderLat = Number(selectedOrder.consumerUnit.latitude);
    const orderLng = Number(selectedOrder.consumerUnit.longitude);

    // Validate order coordinates
    if (!Number.isFinite(orderLat) || !Number.isFinite(orderLng)) {
      return [];
    }

    baskets.forEach((basket) => {
      const accountId = basket.accountId || basket.account?.id;
      if (!accountId) return;

      const location = locationsByAccountId.get(String(accountId));
      if (!location) return; // Skip if no location (shouldn't happen due to filtering, but safety check)

      const operatorName = this.getAccountName(basket);
      const teamName = this.getTeamName(basket);
      const vehiclePlate = this.getVehiclePlate(basket);

      // Calculate real distance using Haversine formula
      const distanceKm = this.calculateDistance(
        orderLat,
        orderLng,
        location.latitude,
        location.longitude
      );
      const estimatedTimeMinutes = Math.round(distanceKm * 1.2); // ~1.2 min/km

      // Get subsequent orders from basket (already sorted by sequence)
      const orders = Array.isArray(basket.orders) ? basket.orders : [];
      const sortedOrders = this.getSortedOrders(orders);
      
      // Filter only non-executed orders (exclude "Finalizado" and "Não Inspecionado" as both are considered finished)
      const nonExecutedOrders = sortedOrders.filter((order: any) => {
        const statusName = order?.status?.name || '';
        return statusName !== 'Finalizado' && statusName !== 'Não Inspecionado';
      });
      
      // Get the next non-executed order (first one in the filtered list) for priority comparison
      const nextOrder = nonExecutedOrders.length > 0 ? nonExecutedOrders[0] : null;
      const nextOrderPriority = nextOrder ? this.getOrderPriority(nextOrder) : null;
      
      // Get the last non-executed orders (limit to 5 for display)
      // We want the last ones, so we take from the end of the array
      const subsequentOrders = nonExecutedOrders
        .slice(-5) // Take last 5 orders
        .map((order: any) => {
          const priority = this.getOrderPriority(order);
          
          return {
            orderNumber: order?.number || '-',
            priority: priority,
            estimatedTime: this.formatTimeFromOrder(order),
          };
        });

      // Calculate route impact based on distance, number of subsequent orders, and priority comparison
      let routeImpact: 'low' | 'medium' | 'high' = 'low';
      
      // If selected order has higher priority (lower number) than next order, it's better
      const priorityFavorable = nextOrderPriority !== null && selectedOrderPriority < nextOrderPriority;
      
      if (distanceKm > 30 || (subsequentOrders.length > 3 && !priorityFavorable)) {
        routeImpact = 'high';
      } else if (distanceKm > 15 || (subsequentOrders.length > 2 && !priorityFavorable)) {
        routeImpact = 'medium';
      } else if (priorityFavorable && distanceKm <= 15) {
        routeImpact = 'low';
      }

      recommendations.push({
        basketId: basket.id,
        operatorName,
        teamName,
        vehiclePlate,
        distanceKm: Math.round(distanceKm * 10) / 10, // Round to 1 decimal
        estimatedTimeMinutes,
        routeImpact,
        subsequentOrders,
        isRecommended: false, // Will be set below
      });
    });

    // Mark the best option as recommended
    // Consider: priority comparison, route impact, and distance
    if (recommendations.length > 0) {
      recommendations.sort((a, b) => {
        // Prioritize low route impact
        const impactOrder = { low: 0, medium: 1, high: 2 };
        const impactDiff = impactOrder[a.routeImpact] - impactOrder[b.routeImpact];
        if (impactDiff !== 0) return impactDiff;

        // Then by distance
        return a.distanceKm - b.distanceKm;
      });

      recommendations[0].isRecommended = true;
    }

    return recommendations;
  }

  private calculateDistance(
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number
  ): number {
    const R = 6371; // Raio da Terra em km
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  getOrderPriority(order: any): number {
    if (!order) return 50; // Default medium priority
    
    // Priority comes from serviceType.priority
    // Lower number = higher priority (0 is highest)
    let priority = order?.serviceType?.priority;
    
    if (priority === undefined || priority === null) {
      // Fallback to order.priority if exists
      priority = order?.priority;
    }
    
    if (priority === undefined || priority === null) {
      priority = 50; // Default medium priority
    }
    
    // Ensure priority is in valid range 0-100
    return Math.max(0, Math.min(100, Math.round(priority)));
  }

  formatTimeFromOrder(order: any): string {
    if (!order) return '—';
    const openedHour = order.openedHour || order.openedAt;
    if (!openedHour) return '—';
    // If it's a full datetime, extract time
    if (openedHour.includes('T')) {
      const timePart = openedHour.split('T')[1]?.split(':');
      if (timePart && timePart.length >= 2) {
        return `${timePart[0]}:${timePart[1]}`;
      }
    }
    // If it's already in HH:mm format
    if (openedHour.match(/^\d{2}:\d{2}/)) {
      return openedHour.substring(0, 5);
    }
    return '—';
  }

  toggleBasketSelection(basketId: string): void {
    if (this.selectedBasketId === basketId) {
      this.selectedBasketId = null;
    } else {
      this.selectedBasketId = basketId;
    }
  }

  confirmOrderInclusion(): void {
    if (!this.selectedStandaloneOrder || !this.selectedBasketId) {
      return;
    }

    // Mock API call - will be replaced by actual backend call
    console.log('Incluindo ordem', this.selectedStandaloneOrder.id, 'na cesta', this.selectedBasketId);

    // Simulate API call
    setTimeout(() => {
      // Reload data
      this.load(this.selectedContractId);
      this.closeSelectBasketModal();
      
      // Show success message (you can add toast notification here)
      alert('Ordem incluída na cesta com sucesso!');
    }, 500);
  }

  closeSelectBasketModal(): void {
    this.isSelectBasketModalOpen = false;
    this.selectedStandaloneOrder = null;
    this.selectedBasketId = null;
    this.operatorRecommendations = [];
  }

  /**
   * Configura timer sincronizado para verificação de alarmes
   * Executa nos minutos 00, 05, 10, 15... 55
   */
  private setupAlarmCheckTimer(): void {
    const now = new Date();
    const currentMinutes = now.getMinutes();
    const currentSeconds = now.getSeconds();
    const currentMs = now.getMilliseconds();

    // Calcula quantos minutos faltam para o próximo ciclo de 5 minutos
    const minutesToNextCycle = 5 - (currentMinutes % 5);

    // Calcula o tempo em ms até o próximo ciclo
    // Se estamos exatamente no minuto correto, executa imediatamente
    let msToNextCycle: number;
    if (currentMinutes % 5 === 0 && currentSeconds === 0) {
      msToNextCycle = 0;
    } else {
      msToNextCycle =
        minutesToNextCycle * 60 * 1000 -
        currentSeconds * 1000 -
        currentMs;
    }

    // Executa a primeira verificação imediatamente ao carregar
    this.runAlarmCheck();

    // Configura timeout para o próximo ciclo sincronizado
    this.alarmCheckTimeout = setTimeout(() => {
      // Executa a verificação no ciclo exato
      this.runAlarmCheck();

      // Configura intervalo de 5 minutos (300000 ms) para as próximas verificações
      this.alarmCheckInterval = setInterval(() => {
        this.runAlarmCheck();
      }, 300000);
    }, msToNextCycle);
  }

  /**
   * Executa verificação de alarmes
   */
  private runAlarmCheck(): void {
    const contractId = this.selectedContractId || undefined;
    this.alarmService.checkOperatorAlarms(contractId);
  }

  /**
   * Navega para a página de alarmes
   */
  navigateToAlarms(): void {
    this.router.navigate(['/alarmes']);
  }
}
