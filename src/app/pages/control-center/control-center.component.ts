import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GoogleMapsModule } from '@angular/google-maps';
import { ServiceBasketService } from '../../services/service-basket/service-basket.service';
import { UserService } from '../../services/user/user.service';
import { GoogleMapsLoaderService } from '../../services/google-maps-loader/google-maps-loader.service';
import { TeamService } from '../../services/team/team.service';
import { TeamModel } from '../../interfaces/team-model';
import { OrderService } from '../../services/order/order.service';

@Component({
  standalone: true,
  templateUrl: './control-center.component.html',
  imports: [CommonModule, GoogleMapsModule],
})
export class ControlCenterComponent implements OnInit, OnDestroy {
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

  baskets: any[] = [];
  dispatchedTodayBaskets: any[] = [];
  teams: TeamModel[] = [];
  teamById = new Map<string, TeamModel>();

  selectedOrder: any = null;
  selectedBasket: any = null;
  isModalOpen = false;

  private refreshInterval: any = null;

  constructor(
    private readonly basketSvc: ServiceBasketService,
    private readonly userSvc: UserService,
    private readonly googleMapsLoader: GoogleMapsLoaderService,
    private readonly teamService: TeamService,
    private readonly orderService: OrderService
  ) {}

  ngOnInit(): void {
    // Obter localização do usuário
    this.getUserLocation();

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

  ngOnDestroy(): void {
    // Limpar intervalo quando o componente for destruído
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = null;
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

  private load(): void {
    const account = this.userSvc.getAccountData?.();
    const contractId: string | undefined = account?.contractId
      ? String(account.contractId)
      : undefined;

    // Carrega equipes para enriquecer nome/placa quando não vierem na cesta
    this.teamService.list().subscribe({
      next: (res: any) => {
        let all: TeamModel[] = res?.teams || [];
        if (contractId) {
          all = all.filter((t) => String(t.contractId) === String(contractId));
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

    this.basketSvc.listServiceBaskets(contractId).subscribe({
      next: (res: any) => {
        const all: any[] = res?.serviceBaskets || [];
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
        ' bg-amber-500 text-white ring-amber-600/20 dark:bg-amber-500 dark:text-white dark:ring-amber-400/30'
      );
    }
    // Aberta ou outros
    return (
      base +
      ' bg-slate-200 text-slate-800 ring-slate-300/80 dark:bg-slate-500 dark:text-white dark:ring-slate-500/30'
    );
  }

  getTimelineMarkerColorClass(order: any): string {
    const name: string = order?.status?.name || '';
    if (name === 'Finalizado') {
      return 'bg-green-600 dark:bg-green-600';
    }
    if (name === 'Não Inspecionado') {
      return 'bg-amber-500 dark:bg-amber-500';
    }
    // Aberta ou outros
    return 'bg-slate-400 dark:bg-slate-500';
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
    this.selectedOrder = order;
    this.selectedBasket = basket;
    this.isModalOpen = true;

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

  closeOrderModal(): void {
    this.isModalOpen = false;
    this.selectedOrder = null;
    this.selectedBasket = null;
  }

  getTeamNameFromBasket(basket: any): string {
    return this.getTeamName(basket);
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
    const date = this.formatDate(dateString);
    if (!timeString || date === '—') return date;
    return `${date} ${timeString}`;
  }

  plotBasketOrders(basket: any): void {
    if (!basket?.orders || basket.orders.length === 0) {
      console.warn('No orders to plot');
      return;
    }

    // Limpa marcadores anteriores
    this.markers = [];

    // Limpa info windows anteriores
    this.infoWindows.forEach((window) => window.close());
    this.infoWindows = [];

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

    validOrders.forEach((order: any, index: number) => {
      const lat = Number(order.consumerUnit.latitude);
      const lng = Number(order.consumerUnit.longitude);

      const statusName = order?.status?.name || '';
      let color = '#94a3b8'; // slate-500 (Aberta)

      if (statusName === 'Finalizado') {
        color = '#16a34a'; // green-600
      } else if (statusName === 'Não Inspecionado') {
        color = '#f59e0b'; // amber-500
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
}
