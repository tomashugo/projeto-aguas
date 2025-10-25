// https://timdeschryver.dev/blog/google-maps-as-an-angular-component#mapmarker
import { environment } from '../../../environments/environment';

import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit, ViewChild } from '@angular/core';
import { GoogleMap, MapInfoWindow } from '@angular/google-maps';
import { ButtonClickEvent } from 'src/app/ui/map-topbar/map-topbar.component';
import { FilterModel } from 'src/domain/filter';
import { colors } from './colors';
import { layers } from './layers';
import { RouterPathService } from 'src/app/services/router-path/router-path.service';
import { GoogleMapsLoaderService } from 'src/app/services/google-maps-loader/google-maps-loader.service';

interface PolygonPayload {
  name: string | undefined;
}

interface MyPolygon {
  type: 'CITY' | 'LAYER';
  payload: PolygonPayload;
  paths: google.maps.LatLngLiteral[];
  options: {
    fillColor: string;
    strokeColor: string;
    fillOpacity: number;
  };
  id: number;
}

interface PolylineOptionsType {
  path: google.maps.LatLngLiteral[];
  geodesic: boolean;
  strokeColor: string;
  strokeOpacity: number;
  strokeWeight: number;
}

@Component({
  templateUrl: './map.component.html',
  standalone: false,
})
export class MapComponent implements OnInit {
  isMapReady = false;
  @ViewChild(MapInfoWindow, { static: false }) infoWindow!: MapInfoWindow;
  infoContent = '';

  selectedEvent!: any;

  clients!: any[];
  hashCrewLatLngs: any = {};

  filters!: FilterModel[];
  id!: number;
  height!: number;
  width!: number;
  zoom!: number;
  center!: google.maps.LatLngLiteral;
  markers: any[] = [];
  bouncingMarkers: any[] = [];
  selectedMarker = 0;
  index = -1;
  polygons: MyPolygon[] = [];
  loading = false;
  coordenadasAjustadas: any[] = [];
  coordenadaSugerida: any;
  changeColorStrategy = 'bdi';

  tooltipInfoWindow!: any;

  tooltipStyle = '';

  // @Input do map-topbar
  cityOptions!: string[];
  bdiOptions!: string[];
  layersOptions!: string[];

  redeDeAgua!: any | null;

  clickedPolygon = -1;

  polylines: PolylineOptionsType[] = [];

  accessToken = localStorage.getItem('accessToken') as string;

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET',
      'Access-Control-Allow-Headers': 'X-Requested-With,content-type',
      Authorization: `Bearer ${this.accessToken}`,
    }),
  };

  httpOptions2 = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET',
      'Access-Control-Allow-Headers': 'X-Requested-With,content-type',
    }),
  };

  mousePosition!: { x: number; y: number };

  @ViewChild(GoogleMap) googleMap!: GoogleMap;

  constructor(
    private readonly http: HttpClient,
    private readonly routerPath: RouterPathService,
    private readonly googleMapsLoader: GoogleMapsLoaderService
  ) {
    this.routerPath.setHttpClient(http);
  }

  getCities(): void {
    this.http
      .get(`${environment.API_URL}/list-filter`, this.httpOptions)
      .subscribe((response: any) => {
        this.filters = response;
        this.cityOptions = this.filters.map((city: any) => city.nome_edicao);
        const roteirizados = this.filters.filter(
          (filter: any) => filter.roteirizado
        );
        this.bdiOptions = roteirizados.map((filter: any) => filter.nome_edicao);
      });
  }

  ngOnInit(): void {
    // Carrega o Google Maps antes de inicializar
    this.googleMapsLoader
      .load()
      .then(() => {
        this.isMapReady = true;
        // Inicializa InfoWindow após carregar Google Maps
        this.tooltipInfoWindow = new google.maps.InfoWindow();

        this.getCities();
        // this.bdiOptions = bdis.map((bdi) => `${bdi.Cidade} ${bdi.Dia}`)
        this.layersOptions = layers.map((layer) => layer.Nome);
        // eslint-disable-next-line @typescript-eslint/strict-boolean-expressions
        this.height =
          window.innerHeight ||
          document.documentElement.clientHeight ||
          document.body.clientHeight;
        this.height -= 56;
        this.zoom = 13;
        this.center = {
          lat: -22.95157,
          lng: -43.2047872,
        };
      })
      .catch((error) => {
        console.error('Failed to load Google Maps:', error);
      });
  }

  openInfo(marker: any): void {
    document.getElementById('modal')?.classList.remove('hidden');
    this.selectedMarker = marker;
    const coordenadaAjustada = this.coordenadasAjustadas.filter(
      (item) => item.endereco_completo === marker.label
    )[0];
    if (coordenadaAjustada !== undefined) {
      this.coordenadaSugerida = {
        lat: coordenadaAjustada.lat_posterior,
        lng: coordenadaAjustada.lng_posterior,
      };
    } else {
      this.coordenadaSugerida = null;
    }
  }

  irParaCoordenada(coordenada: any): void {
    this.bouncingMarkers.push({
      position: {
        lat: Number(coordenada.lat),
        lng: Number(coordenada.lng),
      },
      options: { animation: google.maps.Animation.BOUNCE },
    });

    this.center = {
      lat: Number(coordenada.lat),
      lng: Number(coordenada.lng),
    };

    this.zoom = 15;
  }

  polygonClick(id: number) {
    return (event: any) => {
      if (this.clickedPolygon !== id) {
        this.loading = true;

        setTimeout(() => {
          this.loaded();
        }, 3000);

        this.markers = [];

        this.clients.forEach((item: any) => {
          this.markers.push({
            position: {
              // eslint-disable-next-line @typescript-eslint/strict-boolean-expressions
              lat: Number(item.COD_LATITUDE)
                ? Number(item.COD_LATITUDE)
                : Number(item.lat),
              // eslint-disable-next-line @typescript-eslint/strict-boolean-expressions
              lng: Number(item.COD_LONGITUDE)
                ? Number(item.COD_LONGITUDE)
                : Number(item.lng),
            },
            // eslint-disable-next-line @typescript-eslint/strict-boolean-expressions
            label: item.num_ligacao ? item.num_ligacao : item.NUM_LIGACAO,
            crew: item.equipe ? item.equipe : item.EQUIPE,
          });
        });

        this.changeCenter('marker');
        this.clickedPolygon = id;
      }
    };
  }

  resetBouncingMarkers(): void {
    this.bouncingMarkers = [];
  }

  resetMapElements(): void {
    this.bouncingMarkers = [];
    this.polygons = [];
    this.markers = [];
    this.clickedPolygon = -1;
    this.bouncingMarkers = [];
    this.polylines = [];
  }

  clearMap(event: any): void {
    this.resetMapElements();
  }

  initCities(selected: string): void {
    this.loading = true;

    const filtered = this.filters.filter(
      (item: FilterModel) => item.nome_edicao === selected
    )[0];
    this.id = this.filters.indexOf(filtered);

    this.resetMapElements();

    this.http
      .get(
        `${environment.API_URL}/load-base-filter/${filtered._id}`,
        this.httpOptions
      )
      .subscribe((response: any) => {
        const polygonCoords = response.baseFilter.vertex;

        this.clients = response.baseFilter.clients;

        if (response.baseFilter.rede_de_agua !== undefined) {
          const redeAgua = this.layersOptions.filter(
            (item: string) => item === 'Rede de água'
          );
          if (redeAgua.length === 0) this.layersOptions.push('Rede de água');
          this.redeDeAgua = response.baseFilter.rede_de_agua;
        } else {
          this.layersOptions = this.layersOptions.filter(
            (item: string) => item != 'Rede de água'
          );
          this.layersOptions = JSON.parse(JSON.stringify(this.layersOptions));
          this.redeDeAgua = null;
        }

        this.polygons.push({
          type: 'CITY',
          payload: { name: filtered.nome_edicao },
          paths: polygonCoords,
          options: {
            fillColor: colors[this.id % 14].fillColor,
            fillOpacity: colors[this.id % 14].fillOpacity,
            strokeColor: colors[this.id % 14].strokeColor,
          },
          id: this.id,
        });

        this.loading = false;
        this.changeCenter('polygon');
      });
  }

  initMap(event: ButtonClickEvent): void {
    if (event.label === 'Roteiros') {
      this.selectedEvent = event.selected;
      this.initBdis(event.selected);
      this.layersOptions.push('Colorir Líderes');
    }

    if (event.label === 'Polígonos') {
      this.initCities(event.selected);
      this.layersOptions = this.layersOptions.filter(
        (option) => option !== 'Colorir Líderes'
      );
    }
  }

  accum(accumulator: number, currentValue: number): number {
    return accumulator + currentValue;
  }

  changeCenter(changeType?: string): void {
    const bounds = new google.maps.LatLngBounds();

    if (
      this.markers.length > 0 &&
      (changeType === 'marker' || changeType === undefined)
    ) {
      this.markers.forEach(
        (marker: { position: { lat: number; lng: number } }) => {
          const newPoint = new google.maps.LatLng(
            marker.position.lat,
            marker.position.lng
          );
          bounds.extend(newPoint);
        }
      );
    }

    if (this.polygons.length > 0 && changeType === 'polygon') {
      this.polygons.forEach((item) => {
        item.paths.forEach((subItem) => {
          const newPoint = new google.maps.LatLng(subItem.lat, subItem.lng);
          bounds.extend(newPoint);
        });
      });
    }

    if (!bounds.isEmpty()) {
      this.googleMap.fitBounds(bounds);
    }
  }

  initBdis(bdi: string): void {
    const selected = this.filters.filter((item) => item.nome_edicao === bdi)[0];
    this.http
      .get(
        `${environment.API_URL}/load-base-filter/${selected._id}`,
        this.httpOptions
      )
      .subscribe((response: any) => {
        let markerSet = {};

        response = response.baseFilter;

        let colorIndex = 0;

        let newPolyLine: PolylineOptionsType = {
          path: [],
          geodesic: true,
          strokeColor: colors[colorIndex].strokeColor,
          strokeOpacity: 1.0,
          strokeWeight: 3,
        };

        let tamanhoBdi = 0;

        for (let i = 1; i < response.roteiro.length; i++) {
          if (response.roteiro[i].coletor !== response.roteiro[i - 1].coletor) {
            tamanhoBdi = i;
            break;
          }
        }

        if (tamanhoBdi === 0 && response.roteiro.length != 0) {
          tamanhoBdi = response.roteiro.length;
        }

        colorIndex = 0;
        let baloonIndex = 0;

        response.roteiro.forEach((item: any, i: any) => {
          baloonIndex = (i % tamanhoBdi) + 1;

          if (this.changeColorStrategy === 'bdi') {
            if (i % tamanhoBdi === 0) {
              colorIndex++;
              if (colorIndex === colors.length) {
                colorIndex = 0;
              }
            }
          }

          if (this.changeColorStrategy === 'crew') {
            if (
              i !== 0 &&
              response.roteiro[i - 1].equipe != response.roteiro[i].equipe
            ) {
              colorIndex++;
              if (colorIndex === colors.length) {
                colorIndex = 0;
              }
            }
          }

          const color = colors[colorIndex].strokeColor.substring(1);

          this.markers.push({
            position: {
              lat: Number(item.lat),
              lng: Number(item.lng),
            },
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              scale: 12,
              fillColor: `#${color}`, // sua cor
              fillOpacity: 1,
              strokeWeight: 1,
              strokeColor: '#fff',
            },
            tamanhoBdi,
            color,
            num_ligacao: item.num_ligacao,
            bairro: item.bairro,
            cidade: item.cidade,
            endereco_completo: item.endereco_completo,
            crew: item.equipe,
            colector: item.coletor,
          });
        });

        this.changeCenter();

        let steps: any = [];

        this.markers.forEach((marker, i) => {
          if (i % marker.tamanhoBdi === 0 && i !== 0) {
            const coordinatesPath = steps.reduce(
              (acc: any, currentValue: any) => acc + ';' + currentValue
            );
            this.routerPath
              .getRoutePath(coordinatesPath)
              .subscribe(this.drawRoutePath.bind(this));
            steps = [];
          }

          steps.push(`${marker.position.lng},${marker.position.lat}`);
        });

        const coordinatesPath = steps.reduce(
          (acc: any, currentValue: any) => acc + ';' + currentValue
        );
        this.routerPath
          .getRoutePath(coordinatesPath)
          .subscribe(this.drawRoutePath.bind(this));
      });
  }

  drawRoutePath(response: any) {
    if (response.code !== 'Ok') {
      console.error('Erro ao obter a rota:', response.message);
      return;
    }

    // const indexColor = this.polylines.length % colors.length

    let newPolyLineBorder: PolylineOptionsType = {
      path: [],
      geodesic: true,
      strokeColor: '#000',
      strokeOpacity: 2.0,
      strokeWeight: 8,
    };

    let newPolyLine: PolylineOptionsType = {
      path: [],
      geodesic: true,
      strokeColor: '#0E60D7',
      strokeOpacity: 1.0,
      strokeWeight: 5,
    };

    response.routes[0].geometry.coordinates.forEach((coord: any) => {
      newPolyLine.path.push({ lat: coord[1], lng: coord[0] });
      newPolyLineBorder.path.push({ lat: coord[1], lng: coord[0] });
    });

    this.polylines.push(newPolyLineBorder);
    this.polylines.push(newPolyLine);
  }

  loaded(): void {
    setTimeout(() => {
      this.loading = false;
    });
  }
}
