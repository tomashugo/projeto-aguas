import { Component, OnInit, ViewChild } from '@angular/core';
import { GoogleMap } from '@angular/google-maps';
import { GoogleMapsLoaderService } from 'src/app/services/google-maps-loader/google-maps-loader.service';

@Component({
  templateUrl: './mobile.component.html',
  standalone: false,
})
export class MobileComponent implements OnInit {
  isMapReady = false;
  @ViewChild(GoogleMap) googleMap!: GoogleMap;
  height!: number;
  width!: number;
  zoom!: number;
  center!: google.maps.LatLngLiteral;

  constructor(private readonly googleMapsLoader: GoogleMapsLoaderService) {}

  ngOnInit(): void {
    // Carrega o Google Maps antes de inicializar
    this.googleMapsLoader
      .load()
      .then(() => {
        this.isMapReady = true;
        // eslint-disable-next-line @typescript-eslint/strict-boolean-expressions
        this.height =
          window.innerHeight ||
          document.documentElement.clientHeight ||
          document.body.clientHeight;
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
}
