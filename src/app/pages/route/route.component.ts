import { environment } from '../../../environments/environment'

import { HttpClient, HttpParams } from '@angular/common/http'
import { Component, OnInit } from '@angular/core'
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router'
import ptBR from 'date-fns/locale/pt-BR'

import { format } from 'date-fns'
import { initFlowbite } from 'flowbite'
import { MultiRouterService } from 'src/app/services/multi-router/multi-router.service'

import { httpOptions } from 'config/http-options'
import { FrontendSetupService } from 'src/app/services/frontend-setup/frontend-setup.service'
import { switchMap } from 'rxjs/operators'


@Component({
  selector: 'app-route',
  templateUrl: './route.component.html',
  styleUrls: ['./route.component.css']
})
export class RouteComponent implements OnInit {
  filters!: any
  // route_service = 'multi'
  // company = 'Aegea'

  route_service!: string
  company!: string

  listMultiRoute!: any
  skip!: number

  constructor (
    private readonly http: HttpClient,
    private readonly router: Router,
    private readonly multiRouterService: MultiRouterService,
    private readonly frontendSetupService: FrontendSetupService,
    private readonly route: ActivatedRoute
  ) { 
    this.multiRouterService.setHttpClient(this.http)
    this.frontendSetupService.setHttpClient(this.http)

    this.skip = Number(this.route.snapshot.paramMap.get('skip'))
  }

  accessToken = localStorage.getItem('accessToken') as string

  ngOnInit() {
    this.frontendSetupService.getFrontendSetup().subscribe((response: any) => {
      response = response[0]
      this.route_service = response.route_service
      this.company = response.empresa
      console.log(this.route_service)
      this.start()
    })  
  }

  getLinkDownload(item: any) {
    return `${environment.API_URL}/download-multi-router/${item.uploadId}/${this.accessToken}`
  }

  compareCreatedAt (item1: any, item2: any): number {
    const date1 = new Date(item1.createdAt)
    const date2 = new Date(item2.createdAt)

    return date2.getTime() - date1.getTime()
  }

  async nextRoutePage() {
    await this.router.navigate(['/route', this.skip + 20])
    this.start()
  }

  async previousRoutePage() {
    await this.router.navigate(['/route', this.skip - 20])
    this.start()
  }

  start (): void {
    this.skip = Number(this.route.snapshot.paramMap.get('skip'))
    
    // if (this.company === 'Aegea') {
    //   this.route_service = 'single'
    // }

    // if (this.company === 'Light') {
    //   this.route_service = 'multi'
    // }

    initFlowbite()

    let skipParam

    if (this.skip === undefined) {
      skipParam = `0`
    } else {
      skipParam = `${this.skip}`
    }

    if (this.route_service === 'single') {
      this.http.get(`${environment.API_URL}/list-filter/${skipParam}`, httpOptions).subscribe((response) => {
        console.log(response)
        this.filters = response
  
        this.filters.sort(this.compareCreatedAt)
  
        this.filters.forEach((filter: any) => {
          // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
          filter.linkDownload = `${environment.API_URL}/download/${filter._id}/${this.accessToken}`
          filter.createdAt = format(new Date(filter.createdAt), 'dd/MM/yy HH:mm:ss', { locale: ptBR })
        })
      })
    }

    if (this.route_service === 'multi') {
      console.log('multi')
      this.multiRouterService.list().subscribe((response) => {
        this.listMultiRoute = response
        console.log(response)

        this.listMultiRoute.forEach((filter:any) => {
          filter.createdAt = format(new Date(filter.createdAt), 'dd/MM/yy HH:mm:ss', { locale: ptBR })
        })
      })  
    }
  }

  download (file: string) {
    return (event: any) => {
      window.location.href = file
    }
  }

  async goTo (path: string): Promise<void> {
    await this.router.navigate([path])
  }
}
