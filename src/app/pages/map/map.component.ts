import { Component, OnInit } from '@angular/core';
import { polygon } from './poly';

// https://timdeschryver.dev/blog/google-maps-as-an-angular-component#mapmarker

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.css']
})
export class MapComponent implements OnInit {
  height!: number
  width!: number
  zoom!: number
  center!: google.maps.LatLngLiteral
  markers: any[] = []

  ngOnInit (): void {
    this.height = window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight
    this.height -= 56
    this.width = window.innerWidth || document.documentElement.clientWidth || document.body.clientWidth
    this.zoom = 13
    navigator.geolocation.getCurrentPosition((position) => {
      this.center = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };
    });


    polygon.data.forEach((element, i) => {
      // console.log(element.lat);
      if (i < 50000) {
        this.markers.push({
          position: {
            lat: Number(element.lat),
            lng: Number(element.lng),
          },
        });
      }

    });
  }

  click (event: google.maps.MapMouseEvent) {
    console.log(event);
  }
}
