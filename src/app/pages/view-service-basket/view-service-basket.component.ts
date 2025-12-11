import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { GoogleMapsModule, GoogleMap } from '@angular/google-maps';
import {
  ServiceBasketService,
  ServiceBasketModel,
} from '../../services/service-basket/service-basket.service';
import { GoogleMapsLoaderService } from '../../services/google-maps-loader/google-maps-loader.service';
import polyline from '@mapbox/polyline';

interface PolylineOptionsType {
  path: google.maps.LatLngLiteral[];
  geodesic: boolean;
  strokeColor: string;
  strokeOpacity: number;
  strokeWeight: number;
}

export function formatDateBR(isoString: string): string {
  if (!isoString) return '';

  const date = new Date(isoString);

  const dia = String(date.getDate()).padStart(2, '0');
  const mes = String(date.getMonth() + 1).padStart(2, '0');
  const ano = date.getFullYear();

  const horas = String(date.getHours()).padStart(2, '0');
  const minutos = String(date.getMinutes()).padStart(2, '0');

  return `${dia}/${mes}/${ano} às ${horas}:${minutos}`;
}

@Component({
  selector: 'app-view-service-basket',
  templateUrl: './view-service-basket.component.html',
  styleUrl: './view-service-basket.component.css',
  standalone: true,
  imports: [CommonModule, GoogleMapsModule],
})
export class ViewServiceBasketComponent implements OnInit, AfterViewInit {
  @ViewChild(GoogleMap) googleMap!: GoogleMap;

  serviceBasket: ServiceBasketModel | null = null;
  loading = true;
  error: string | null = null;

  // Map properties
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
  polylines: PolylineOptionsType[] = [];

  constructor(
    private serviceBasketService: ServiceBasketService,
    private route: ActivatedRoute,
    private router: Router,
    private googleMapsLoader: GoogleMapsLoaderService
  ) {}

  ngOnInit(): void {
    // Garantir que o script do Google Maps esteja carregado antes de renderizar
    this.googleMapsLoader
      .load()
      .then(() => {
        this.isMapReady = true;
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
          this.loadServiceBasket(id);
        } else {
          this.error = 'ID da cesta de serviço não encontrado';
          this.loading = false;
        }
      })
      .catch(() => {
        this.isMapReady = false;
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
          this.loadServiceBasket(id);
        } else {
          this.error = 'ID da cesta de serviço não encontrado';
          this.loading = false;
        }
      });
  }

  ngAfterViewInit(): void {
    // Placeholder para futuras implementações se necessário
  }

  loadServiceBasket(id: string): void {
    this.serviceBasketService.getById(id).subscribe({
      next: (res: any) => {
        if (res.serviceBasket) {
          const basket = res.serviceBasket;
          basket.createdAt = formatDateBR(basket.createdAt);
          basket.updatedAt = formatDateBR(basket.updatedAt);
          basket.plannedDate = formatDateBR(basket.plannedDate);
          this.serviceBasket = basket;
          
          // Plotar mapa automaticamente quando a cesta for carregada
          if (this.isMapReady) {
            this.plotBasketOrders(basket);
          }
        } else {
          this.error = 'Cesta de serviço não encontrada';
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar cesta de serviço:', error);
        this.error = 'Erro ao carregar cesta de serviço';
        this.loading = false;
      },
    });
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

          // Adiciona marcadores de início e fim da rota
          const startPosition = path[0];
          const endPosition = path[path.length - 1];

          // Marcador de início (start)
          if (startPosition) {
            const startMarker = {
              position: startPosition,
              title: 'Início da rota',
              order: null,
              basket,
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

    validOrders.forEach((order: any) => {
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

    // Ajusta o zoom para mostrar todos os marcadores
    if (this.markers.length > 0) {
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

  goBack(): void {
    this.router.navigate(['/service-basket']);
  }

  viewOrder(orderId: string): void {
    this.router.navigate(['/orders/edit', orderId]);
  }

  getStatusBadgeClasses(statusName: string | undefined): string {
    switch (statusName) {
      case 'Aberto':
        return 'inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10 dark:bg-blue-400/10 dark:text-blue-400 dark:ring-blue-400/30';
      case 'Em Execução':
        return 'inline-flex items-center rounded-md bg-yellow-50 px-2 py-1 text-xs font-medium text-yellow-800 ring-1 ring-inset ring-yellow-600/20 dark:bg-yellow-400/10 dark:text-yellow-500 dark:ring-yellow-400/20';
      case 'Finalizado':
        return 'inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20 dark:bg-green-500/10 dark:text-green-400 dark:ring-green-500/20';
      case 'Não Inspecionado':
        return 'inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10 dark:bg-gray-400/10 dark:text-gray-400 dark:ring-gray-400/20';
      default:
        return 'inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10';
    }
  }
}
