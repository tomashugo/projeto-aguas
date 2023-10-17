import { HttpClient, HttpHeaders } from '@angular/common/http'
import { Component, OnInit, ViewChild } from '@angular/core'
import { GoogleMap, MapInfoWindow } from '@angular/google-maps'
import { MarkerClusterer } from '@googlemaps/markerclusterer'
import { ButtonClickEvent } from 'src/app/ui/map-topbar/map-topbar.component'
import { bdis } from './bdis'
import { cities } from './cities'
import { colors } from './colors'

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

type PolylineOptionsType = {
  path: google.maps.LatLngLiteral[]
  geodesic: boolean
  strokeColor: string
  strokeOpacity: number
  strokeWeight: number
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
  url_polyline = 'https://s3.us-east-1.amazonaws.com/tomashugo.com/poligonos/polyline.json'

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
  cityOptions!: string[]
  bdiOptions!: string[]
  clickedPolygon = -1

  polylines: PolylineOptionsType[] = []

  urls = cities[1]['poligono']

  markerClusterer!: MarkerClusterer

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET',
      'Access-Control-Allow-Headers': 'X-Requested-With,content-type'
    })
  }

  @ViewChild(GoogleMap) googleMap!: GoogleMap

  constructor (private http: HttpClient) { }

  ngOnInit (): void {
    this.cityOptions = cities.map((city) => city.cidade)
    this.bdiOptions = bdis.map((bdi) => `${bdi.Cidade} ${bdi.Dia}`)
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
      if (this.clickedPolygon != id) {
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
            this.changeCenter('marker')
            this.clickedPolygon = id
          })
      }
    }
  }

  resetBouncingMarkers () {
    this.bouncingMarkers = []
  }

  resetMapElements () {
    this.bouncingMarkers = []
    this.polygons = []
    this.markers = []
    this.clickedPolygon = -1
    this.bouncingMarkers = []
    this.polylines = []
  }

  initCities (selected: string) {
    this.loading = true
    cities.forEach((item, i) => {
      if (item.cidade === selected) {
        this.index = i
      }
    })

    this.urls = cities[this.index]['poligono']

    this.resetMapElements()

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
            id: i
          })

          this.loading = false
          if (!this.markerClusterer) this.markerClusterer = new MarkerClusterer({ map: this.googleMap.googleMap })
          this.changeCenter('polygon')
        })
    })
  }

  initMap (event: ButtonClickEvent) {
    if (event.label === 'Roteiros') {
      this.initBdis()
    }

    if (event.label === 'Cidades') {
      this.initCities(event.selected)
    }
  }

  accum (accumulator: number, currentValue: number) {
    return accumulator + currentValue
  }

  changeCenter (changeType?: string) {
    const bounds = new google.maps.LatLngBounds()

    if (this.markers.length > 0 && (changeType === 'marker' || !changeType)) {
      this.markers.forEach((marker: { position: { lat: number, lng: number } }) => {
        const newPoint = new google.maps.LatLng(marker.position.lat, marker.position.lng)
        bounds.extend(newPoint)
      })
    }

    if (this.polygons.length > 0 && changeType === 'polygon') {
      this.polygons.forEach((item) => {
        item.paths.forEach((subItem) => {
          const newPoint = new google.maps.LatLng(subItem.lat, subItem.lng)
          bounds.extend(newPoint)
        })
      })
    }

    if (!bounds.isEmpty()) {
      this.googleMap.fitBounds(bounds)
    }
  }

  initBdis (): void {
    this.resetMapElements()
    this.http.get(this.url_polyline, this.httpOptions)
      .subscribe((response: any) => {
        let colorIndex = 0
        let newPolyLine: PolylineOptionsType = {
          path: [],
          geodesic: true,
          strokeColor: colors[colorIndex].strokeColor,
          strokeOpacity: 1.0,
          strokeWeight: 3,
        }


        response.forEach((item: any, i: number) => {
          console.log(colorIndex)
          if (i % 14 === 0) {
            this.polylines.push(newPolyLine)
            colorIndex++
            if (colorIndex === colors.length) {
              colorIndex = 0
            }
            newPolyLine = {
              path: [],
              geodesic: true,
              strokeColor: colors[colorIndex].strokeColor,
              strokeOpacity: 1.0,
              strokeWeight: 3,
            }
          }
          newPolyLine.path.push({ 'lat': item.lat, 'lng': item.lng })
        })
        if (newPolyLine.path.length > 0)
          this.polylines.push(newPolyLine)

        response.forEach((item: any, i: any) => {
          if (i === 0) {
            this.bouncingMarkers.push({
              position: {
                lat: Number(item.lat),
                lng: Number(item.lng),
              },
              options: { animation: google.maps.Animation.BOUNCE },
            })
          }
          this.markers.push({
            position: {
              lat: Number(item.lat),
              lng: Number(item.lng),
            },
            num_ligacao: item.num_ligacao,
            bairro: item.bairro,
            cidade: item.cidade,
            endereco_completo: item.endereco_completo
          })
        })

        if (!this.markerClusterer) this.markerClusterer = new MarkerClusterer({ map: this.googleMap.googleMap })
        this.changeCenter()
      })
  }

  loaded () {
    setTimeout(() => {
      this.loading = false
    })
  }
}
