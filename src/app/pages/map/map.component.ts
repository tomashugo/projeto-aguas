import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit, ViewChild } from '@angular/core';
import { MapInfoWindow } from '@angular/google-maps';
import { MarkerClusterer } from '@googlemaps/markerclusterer';
import { cities } from './cities';
import { colors } from './colors';

// https://timdeschryver.dev/blog/google-maps-as-an-angular-component#mapmarker

type MyPolygon = {
  paths: google.maps.LatLngLiteral[]
  options: {
    fillColor: string
    strokeColor: string
    fillOpacity: number
  }
  id: number
}

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.css']
})
export class MapComponent implements OnInit {
  @ViewChild(MapInfoWindow, { static: false }) infoWindow!: MapInfoWindow
  infoContent = ''

  url_coordenadas_ajustadas = 'http://tomashugo.com.s3-website-us-east-1.amazonaws.com/poligonos/coordenadas_ajustadas.json'

  height!: number
  width!: number
  zoom!: number
  center!: google.maps.LatLngLiteral
  markers: any[] = []
  bouncingMarkers: any[] = []
  selectedMarker = 0
  index = -1
  polygons: MyPolygon[] = []
  loading = false
  coordenadasAjustadas: any[] = []
  coordenadaSugerida: any
  cityOptions!: any[]

  urls = cities[1]['poligono']

  markerClusterer!: MarkerClusterer

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET',
      'Access-Control-Allow-Headers': 'X-Requested-With,content-type'
    })
  };

  @ViewChild(Map) googleMap!: google.maps.Map

  constructor (private http: HttpClient) { }

  ngOnInit (): void {
    this.cityOptions = cities.map((city) => city.cidade)
    this.height = window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight
    this.height -= 56
    this.zoom = 13
    this.center = {
      lat: -22.95157,
      lng: -43.2047872,
    };

    this.http.get(this.url_coordenadas_ajustadas, this.httpOptions)
      .subscribe((response: any) => this.coordenadasAjustadas = response)
  }

  openInfo (marker: any) {
    document.getElementById('modal')?.classList.remove('hidden')
    this.selectedMarker = marker
    const coordenadaAjustada = this.coordenadasAjustadas.filter((item) => item.endereco_completo == marker.label)[0]
    if (coordenadaAjustada) {
      this.coordenadaSugerida = { lat: coordenadaAjustada.lat_posterior, lng: coordenadaAjustada.lng_posterior }
    } else {
      this.coordenadaSugerida = null
    }
  }

  irParaCoordenada (coordenada: any) {
    this.bouncingMarkers.push({
      position: {
        lat: Number(coordenada.lat),
        lng: Number(coordenada.lng),
      },
      options: { animation: google.maps.Animation.BOUNCE },
    })

    this.center = {
      lat: Number(coordenada.lat),
      lng: Number(coordenada.lng),
    }

    this.zoom = 15
  }

  polygonClick (id: number) {
    return (event: any) => {
      this.loading = true
      setTimeout(() => {
        this.loaded()
      }, 3000)
      this.http.get(cities[this.index].clientes[id], this.httpOptions)
        .subscribe((response: any) => {
          this.markers = []
          response.forEach((item: any) => {
            this.markers.push({
              position: {
                lat: Number(item.lat),
                lng: Number(item.lng),
              },
              label: item.num_ligacao
            });
          })
        })
    }
  }

  resetBouncingMarkers () {
    this.bouncingMarkers = []
  }

  initMap (cidade: string) {
    this.loading = true
    cities.forEach((item, i) => {
      if (item.cidade === cidade) {
        this.index = i
      }
    })

    this.urls = cities[this.index]['poligono']
    this.polygons = []
    this.markers = []
    this.bouncingMarkers = []

    this.urls.forEach((url, i) => {
      this.http.get(url, this.httpOptions)
        .subscribe((response: any) => {
          const coords = response[i]['coordinates'][0]
          const polygonCoords: google.maps.LatLngLiteral[] = []
          coords.forEach((item: any) => {
            polygonCoords.push({ lat: item[0], lng: item[1] })
          })
          this.polygons.push({
            paths: polygonCoords,
            options: {
              fillColor: colors[i].fillColor,
              fillOpacity: colors[i].fillOpacity,
              strokeColor: colors[i].strokeColor
            },
            // id: Number(url?.split('-')?.pop()?.split('.')[0])
            id: i
          })

          if (!this.markerClusterer) this.markerClusterer = new MarkerClusterer({ map: this.googleMap });
          this.loading = false
        })
    })
  }

  loaded () {
    setTimeout(() => {
      this.loading = false
    })
  }
}
