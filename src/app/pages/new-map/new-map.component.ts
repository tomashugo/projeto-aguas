import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GoogleMapsModule } from '@angular/google-maps';
import { HttpClient } from '@angular/common/http';
import { NavigationEnd, Router } from '@angular/router';

import { LatLng } from '../../../domain/models/lat-lng';
import { MultiRouterService } from '../../services/multi-router/multi-router.service';
import { ResponseRouteDto } from '../../../data/protocols/vroom/response-route-dto';
import { colors } from './colors';
import { GoogleMapsLoaderService } from 'src/app/services/google-maps-loader/google-maps-loader.service';
import { NewModalComponent } from '../../ui/new-modal/new-modal.component';

interface PolylineOptionsType {
  path: google.maps.LatLngLiteral[];
  geodesic: boolean;
  strokeColor: string;
  strokeOpacity: number;
  strokeWeight: number;
}

@Component({
  templateUrl: './new-map.component.html',
  standalone: true,
  imports: [CommonModule, GoogleMapsModule, NewModalComponent],
})
export class NewMapComponent implements OnInit {
  isMapReady = false;
  height!: number;
  zoom!: number;
  center!: LatLng;

  markers: any = [];
  markersData: any = [];
  polylines: any = [];
  selectedMarker!: any;
  selectedMarkerId: number = 0;
  idRoute!: string;

  constructor(
    private readonly multiRouterService: MultiRouterService,
    private readonly httpClient: HttpClient,
    private readonly router: Router,
    private readonly googleMapsLoader: GoogleMapsLoaderService
  ) {
    this.multiRouterService.setHttpClient(this.httpClient);
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.idRoute = event.url.split('/').pop() as string;
      }
    });
  }

  ngOnInit(): void {
    // Carrega o Google Maps antes de inicializar
    this.googleMapsLoader
      .load()
      .then(() => {
        this.isMapReady = true;
        this.height =
          window.innerHeight ||
          document.documentElement.clientHeight ||
          document.body.clientHeight;
        this.zoom = 13;
        this.center = {
          lat: -22.95157,
          lng: -43.2047872,
        };

        this.multiRouterService.list().subscribe((response: any) => {
          const selectedRoute = response.filter(
            (item: any) => item._id === this.idRoute
          )[0];
          this.responseOfRouterRequest(selectedRoute.body);
        });
      })
      .catch((error) => {
        console.error('Failed to load Google Maps:', error);
      });
  }

  drawRoutePath(response: any) {
    const indexColor = this.polylines.length % colors.length;

    let newPolyLine: PolylineOptionsType = {
      path: [],
      geodesic: true,
      strokeColor: colors[indexColor].strokeColor,
      strokeOpacity: 1.0,
      strokeWeight: 4,
    };

    console.log(response);

    response.routes[0].geometry.coordinates.forEach((coord: any) => {
      newPolyLine.path.push({ lat: coord[1], lng: coord[0] });
    });

    this.polylines.push(newPolyLine);
  }

  openModal(marker: any): void {
    document.getElementById('modal')?.classList.remove('hidden');
    this.selectedMarker = marker;
    this.selectedMarkerId = this.markers.findIndex(
      (x: any) => x == this.selectedMarker
    );
  }

  responseOfRouterRequest(response: ResponseRouteDto) {
    this.markers = [];
    this.markersData = [];

    let homeIcon = false;

    response.routes.forEach((route, i) => {
      const steps: string[] = [];

      route.steps.forEach((step, j) => {
        if (step.type !== 'break') {
          const lat = step.location[1];
          const lng = step.location[0];

          let color;
          let icon;

          // if (j==0 && !homeIcon) {
          //   color = 'CCC'
          //   icon = 'd_map_pin_icon&chld=home|CCC'
          //   icon = `/assets/icons/number_0.png`
          //   homeIcon = true
          // } else
          if (j != 0) {
            i = i % colors.length;
            color = colors[i].strokeColor.substring(1);
            icon = `d_map_pin_letter&chld=${j}|${color}|FFFFFF`;
            icon = `/assets/icons/number_${j}.png`;
          }

          if (j != route.steps.length - 1) {
            const description = step.description?.split(',');

            let nota;
            let instalacao;

            if (description != undefined) {
              nota = description[0];
              instalacao = description[1];
            }

            this.markersData.push({
              nota: nota,
              instalacao: instalacao,
              equipe: route.vehicle,
            });

            this.markers.push({
              position: {
                lat,
                lng,
              },
              icon: {
                // url: `https://chart.googleapis.com/chart?chst=${icon}`,
                url: icon,
                scaledSize: new google.maps.Size(32, 37),
              },
            });
          }

          steps.push(`${lng},${lat}`);
        }
      });
      const coordinatesPath = steps.reduce(
        (acc: any, currentValue: any) => acc + ';' + currentValue
      );
      this.multiRouterService
        .getRoutePath(coordinatesPath)
        .subscribe(this.drawRoutePath.bind(this));
    });

    const meanLat =
      this.markers.reduce(
        (accumulator: any, currentValue: any) =>
          accumulator + currentValue.position.lat,
        0.0
      ) / this.markers.length;
    const meanLng =
      this.markers.reduce(
        (accumulator: any, currentValue: any) =>
          accumulator + currentValue.position.lng,
        0.0
      ) / this.markers.length;

    this.center = {
      lat: meanLat,
      lng: meanLng,
    };
  }
}
