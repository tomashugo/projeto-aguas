import { Component, OnInit } from '@angular/core'
import { CommonModule } from '@angular/common'
import { GoogleMapsModule } from '@angular/google-maps'

import { LatLng } from '../../../domain/models/lat-lng'

import { MultiRouterService } from '../../services/multi-router/multi-router.service'
import { ResponseRouteDto } from '../../../data/protocols/vroom/response-route-dto'
import { colors } from './colors'
import { ModalComponent } from '../../ui/modal/modal.component'
import { HttpClient } from '@angular/common/http'
import { NavigationEnd, Router } from '@angular/router'

interface PolylineOptionsType {
  path: google.maps.LatLngLiteral[]
  geodesic: boolean
  strokeColor: string
  strokeOpacity: number
  strokeWeight: number
}

@Component({
  selector: 'new-map',
  templateUrl: './new-map.component.html',
  styleUrls: ['./new-map.component.css']
})
export class NewMapComponent implements OnInit {
  height!: number
  zoom!: number
  center!: LatLng

  markers: any = []
  markersData: any = []
  polylines: any = []
  selectedMarker!: any
  selectedMarkerId: number = 0
  idRoute!: string

  constructor(
    private readonly multiRouterService: MultiRouterService,
    private readonly httpClient: HttpClient,
    private readonly router: Router
  ) {
    this.multiRouterService.setHttpClient(this.httpClient)
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.idRoute = event.url.split('/').pop() as string
      }
    })
    console.log(this.idRoute)
  }

  ngOnInit(): void {
    this.height = window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight
    this.zoom = 13
    this.center = {
      lat: -22.95157,
      lng: -43.2047872
    }    

    this.multiRouterService.list().subscribe((response: any )=> {
      const selectedRoute = response.filter((item: any) => item._id === this.idRoute)[0]
      console.log(selectedRoute)
      this.responseOfRouterRequest(selectedRoute.body) 
    })      
  }

  drawRoutePath(response: any) {
    const indexColor = this.polylines.length % colors.length 

    let newPolyLine: PolylineOptionsType = {
      path: [],
      geodesic: true,
      strokeColor: colors[indexColor].strokeColor,
      strokeOpacity: 1.0,
      strokeWeight: 4
    }

    response.routes[0].geometry.coordinates.forEach((coord: any) => {
      newPolyLine.path.push({ lat: coord[1], lng: coord[0] })
    })

    this.polylines.push(newPolyLine)
  }

  openModal (marker: any): void {
    document.getElementById('modal')?.classList.remove('hidden')
    this.selectedMarker = marker
    this.selectedMarkerId = this.markers.findIndex((x: any) => x == this.selectedMarker)
  }

  responseOfRouterRequest (response: ResponseRouteDto) {
    console.log(response)
    this.markers = []
    this.markersData = []
    response.routes.forEach((route, i) => {
      const steps: string[] = []
      route.steps.forEach((step, j) => {
        if (step.type !== 'break') { 
          const lat = step.location[1]
          const lng = step.location[0]

          let color
          let icon

          if (j==0) {
            color = 'CCC'
            icon = 'd_map_pin_icon&chld=home|CCC'
          } else {
            i = i % colors.length 
            color = colors[i].strokeColor.substring(1)
            icon = `d_map_pin_letter&chld=${j}|${color}|FFFFFF`
          }


          if (j != (route.steps.length-1)) {
            const description = step.description?.split(',')

            let nota
            let instalacao

            if (description != undefined) {
              nota = description[0]
              instalacao = description[1]
            }

            this.markersData.push({
              'nota': nota,
              'instalacao': instalacao,
              'equipe': route.vehicle
            })

            this.markers.push({
              position: {
                lat,
                lng
              },
              icon: {
                url: `https://chart.googleapis.com/chart?chst=${icon}`,
                scaledSize: new google.maps.Size(31, 49) 
              }
            })
          }

          steps.push(`${lng},${lat}`)
        }
      })
      const coordinatesPath = steps.reduce((acc:any, currentValue: any) => acc + ';' + currentValue)
      this.multiRouterService.getRoutePath(coordinatesPath).subscribe(this.drawRoutePath.bind(this))
    })

    const meanLat = this.markers.reduce((accumulator: any, currentValue: any) => accumulator + currentValue.position.lat, 0.0)/this.markers.length
    const meanLng = this.markers.reduce((accumulator: any, currentValue: any) => accumulator + currentValue.position.lng, 0.0)/this.markers.length

    this.center = {
      lat: meanLat,
      lng: meanLng
    }
  }
}
