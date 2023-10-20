import { HttpClient, HttpHeaders } from '@angular/common/http'
import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core'
import { GoogleMap, MapInfoWindow } from '@angular/google-maps'
import { MarkerClusterer } from '@googlemaps/markerclusterer'
import { ButtonClickEvent } from 'src/app/ui/map-topbar/map-topbar.component'
import { bdis } from './bdis'
import { cities } from './cities'
import { colors } from './colors'
import { layers } from './layers'

// https://timdeschryver.dev/blog/google-maps-as-an-angular-component#mapmarker

interface PolygonPayload {
  name: string | undefined
}

interface MyPolygon {
  type: 'CITY' | 'LAYER'
  payload: PolygonPayload
  paths: google.maps.LatLngLiteral[]
  options: {
    fillColor: string
    strokeColor: string
    fillOpacity: number
  }
  id: number
}

interface PolylineOptionsType {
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
export class MapComponent implements OnInit, AfterViewInit {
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

  tooltipInfoWindow = new google.maps.InfoWindow()

  tooltipStyle = ''

  // @Input do map-topbar
  cityOptions!: string[]
  bdiOptions!: string[]
  layersOptions!: string[]

  clickedPolygon = -1

  polylines: PolylineOptionsType[] = []

  urls = cities[1].poligono
  markerClusterer!: MarkerClusterer

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET',
      'Access-Control-Allow-Headers': 'X-Requested-With,content-type'
    })
  }

  mousePosition!: { x: number, y: number }

  @ViewChild(GoogleMap) googleMap!: GoogleMap

  constructor (private readonly http: HttpClient) { }

  ngOnInit (): void {
    this.cityOptions = cities.map((city) => city.cidade)
    this.bdiOptions = bdis.map((bdi) => `${bdi.Cidade} ${bdi.Dia}`)
    this.layersOptions = layers.map((layer) => layer.Nome)
    this.height = window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight
    this.height -= 56
    this.zoom = 13
    this.center = {
      lat: -22.95157,
      lng: -43.2047872
    }

    this.http.get(this.url_coordenadas_ajustadas, this.httpOptions)
      .subscribe((response: any) => { this.coordenadasAjustadas = response })
  }

  ngAfterViewInit (): void {
    const map1 =
      this.googleMap?.data.getMap()

    this.googleMap?.data.addListener('mouseover', function mouseOverDataItem (mouseEvent: any) {
      const titleText = mouseEvent.feature.getProperty('propContainingTooltipText')

      if (titleText !== null) {
        map1?.getDiv().setAttribute('title', 'Teste')
      }
    })
  }

  openInfo (marker: any): void {
    document.getElementById('modal')?.classList.remove('hidden')
    this.selectedMarker = marker
    const coordenadaAjustada = this.coordenadasAjustadas.filter((item) => item.endereco_completo === marker.label)[0]
    if (coordenadaAjustada.length > 0) {
      this.coordenadaSugerida = { lat: coordenadaAjustada.lat_posterior, lng: coordenadaAjustada.lng_posterior }
    } else {
      this.coordenadaSugerida = null
    }
  }

  irParaCoordenada (coordenada: any): void {
    this.bouncingMarkers.push({
      position: {
        lat: Number(coordenada.lat),
        lng: Number(coordenada.lng)
      },
      options: { animation: google.maps.Animation.BOUNCE }
    })

    this.center = {
      lat: Number(coordenada.lat),
      lng: Number(coordenada.lng)
    }

    this.zoom = 15
  }

  polygonClick (id: number) {
    return (event: any) => {
      if (this.clickedPolygon !== id) {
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
                  lng: Number(item.lng)
                },
                label: item.num_ligacao
              })
            })
            this.changeCenter('marker')
            this.clickedPolygon = id
          })
      }
    }
  }

  resetBouncingMarkers (): void {
    this.bouncingMarkers = []
  }

  resetMapElements (): void {
    this.bouncingMarkers = []
    this.polygons = []
    this.markers = []
    this.clickedPolygon = -1
    this.bouncingMarkers = []
    this.polylines = []
  }

  initCities (selected: string): void {
    this.loading = true
    cities.forEach((item, i) => {
      if (item.cidade === selected) {
        this.index = i
      }
    })

    this.urls = cities[this.index].poligono
    const cityName = cities[this.index].cidade

    this.resetMapElements()

    this.urls.forEach((url, i) => {
      this.http.get(url, this.httpOptions)
        .subscribe((response: any) => {
          const coords = response[i].coordinates[0]
          console.log(response[i])
          const polygonCoords: google.maps.LatLngLiteral[] = []
          coords.forEach((item: any) => {
            polygonCoords.push({ lat: item[0], lng: item[1] })
          })
          this.polygons.push({
            type: 'CITY',
            payload: { name: cityName },
            paths: polygonCoords,
            options: {
              fillColor: colors[i].fillColor,
              fillOpacity: colors[i].fillOpacity,
              strokeColor: colors[i].strokeColor
            },
            id: i
          })

          this.loading = false
          if (this.markerClusterer?.getMap() !== null) this.markerClusterer = new MarkerClusterer({ map: this.googleMap.googleMap })
          this.changeCenter('polygon')
        })
    })
  }

  initMap (event: ButtonClickEvent): void {
    if (event.label === 'Roteiros') {
      this.initBdis(event.selected)
    }

    if (event.label === 'Cidades') {
      this.initCities(event.selected)
    }

    if (event.label === 'Camadas') {
      this.initLayers(event.selected)
    }
  }

  accum (accumulator: number, currentValue: number): number {
    return accumulator + currentValue
  }

  changeCenter (changeType?: string): void {
    const bounds = new google.maps.LatLngBounds()

    if (this.markers.length > 0 && (changeType === 'marker' || changeType === undefined)) {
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

  initLayers (layer: string): void {
    this.loading = true
    const selected = layers.filter((item) => item.Nome === layer)
    this.http.get(selected[0].url, this.httpOptions)
      .subscribe((response: any) => {
        let colorIndex = 0
        response.forEach((objeto: { nome: string, coordenadas: any, nom_bairro: string }, i: number) => {
          const coords = objeto.coordenadas
          const polygonCoords: google.maps.LatLngLiteral[] = []

          coords.forEach((item: any, i: number) => {
            polygonCoords.push(item)
          })

          let name = ''

          if (objeto.nome !== undefined) {
            name = objeto.nome
          }

          if (objeto.nom_bairro !== undefined) {
            name = objeto.nom_bairro
          }

          this.polygons.push({
            type: 'LAYER',
            payload: { name },
            paths: polygonCoords,
            options: {
              fillColor: colors[colorIndex].fillColor,
              fillOpacity: colors[colorIndex].fillOpacity,
              strokeColor: colors[colorIndex].strokeColor
            },
            id: i
          })

          colorIndex++

          if (colorIndex === colors.length) {
            colorIndex = 0
          }
        })

        this.loading = false
        if (this.markerClusterer?.getMap() !== null) this.markerClusterer = new MarkerClusterer({ map: this.googleMap.googleMap })
        this.changeCenter('polygon')
        this.loading = false
      })
  }

  initBdis (bdi: string): void {
    this.resetMapElements()
    const splittedBdi = bdi.split(' ')
    splittedBdi.pop()
    const bdiName = splittedBdi.join(' ')
    const selected = bdis.filter((item) => item.Cidade === bdiName)
    this.http.get(selected[0].url, this.httpOptions)
      .subscribe((response: any) => {
        let colorIndex = 0
        let newPolyLine: PolylineOptionsType = {
          path: [],
          geodesic: true,
          strokeColor: colors[colorIndex].strokeColor,
          strokeOpacity: 1.0,
          strokeWeight: 3
        }

        response.forEach((item: any, i: number) => {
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
              strokeWeight: 3
            }
          }
          newPolyLine.path.push({ lat: item.lat, lng: item.lng })
        })
        if (newPolyLine.path.length > 0) {
          this.polylines.push(newPolyLine)
        }

        response.forEach((item: any, i: any) => {
          if (i === 0) {
            this.bouncingMarkers.push({
              position: {
                lat: Number(item.lat),
                lng: Number(item.lng)
              },
              options: { animation: google.maps.Animation.BOUNCE }
            })
          }
          this.markers.push({
            position: {
              lat: Number(item.lat),
              lng: Number(item.lng)
            },
            num_ligacao: item.num_ligacao,
            bairro: item.bairro,
            cidade: item.cidade,
            endereco_completo: item.endereco_completo
          })
        })

        if (this.markerClusterer?.getMap() !== null) this.markerClusterer = new MarkerClusterer({ map: this.googleMap.googleMap })
        this.changeCenter()
      })
  }

  polygonMousemove (polygon: MyPolygon) {
    return (event: google.maps.PolyMouseEvent) => {
      if (polygon.payload.name !== null && event.latLng !== undefined) {
        const lat = event?.latLng?.lat()
        const lng = event?.latLng?.lng()

        this.tooltipInfoWindow.setPosition({
          lat: lat !== undefined ? lat * 0.99998 : 0,
          lng: lng !== undefined ? lng * 0.99998 : 0
        })

        this.tooltipInfoWindow.setContent(polygon.payload.name)
        this.tooltipInfoWindow.open(this.googleMap.data.getMap())
      }
    }
  }

  polygonMouseout (event: google.maps.PolyMouseEvent): void {
    this.tooltipInfoWindow.close()
  }

  loaded (): void {
    setTimeout(() => {
      this.loading = false
    })
  }
}
