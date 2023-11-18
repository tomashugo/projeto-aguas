import { Component, OnInit, ViewChild } from '@angular/core';
import { GoogleMap } from '@angular/google-maps';

@Component({
  selector: 'app-mobile',
  templateUrl: './mobile.component.html',
  styleUrls: ['./mobile.component.css']
})
export class MobileComponent implements OnInit {
  @ViewChild(GoogleMap) googleMap!: GoogleMap
  height!: number
  width!: number
  zoom!: number
  center!: google.maps.LatLngLiteral

  ngOnInit (): void {
    // eslint-disable-next-line @typescript-eslint/strict-boolean-expressions
    this.height = window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight
    this.zoom = 13
    this.center = {
      lat: -22.95157,
      lng: -43.2047872
    }

    // this.http.get(this.url_coordenadas_ajustadas, this.httpOptions)
    //   .subscribe((response: any) => { this.coordenadasAjustadas = response })
  }
}
