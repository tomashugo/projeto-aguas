import { environment } from '../../../environments/environment'

import { HttpClient, HttpHeaders } from '@angular/common/http'
import { Component, OnInit } from '@angular/core'
import { Router } from '@angular/router'

import { format } from 'date-fns'
import ptBR from 'date-fns/locale/pt-BR'
import { initFlowbite } from 'flowbite'

@Component({
  selector: 'app-route',
  templateUrl: './route.component.html',
  styleUrls: ['./route.component.css']
})
export class RouteComponent implements OnInit {
  filters!: any

  constructor (
    private readonly http: HttpClient,
    private readonly router: Router
  ) { }

  accessToken = localStorage.getItem('accessToken') as string

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET',
      'Access-Control-Allow-Headers': 'X-Requested-With,content-type',
      Authorization: `Bearer ${this.accessToken}`
    })
  }

  compareCreatedAt (item1: any, item2: any): number {
    const date1 = new Date(item1.createdAt)
    const date2 = new Date(item2.createdAt)

    return date2.getTime() - date1.getTime()
  }

  ngOnInit (): void {
    initFlowbite()
    this.http.get(`${environment.API_URL}/list-filter`, this.httpOptions).subscribe((response) => {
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

  download (file: string) {
    return (event: any) => {
      window.location.href = file
    }
  }

  async goTo (path: string): Promise<void> {
    await this.router.navigate([path])
  }
}
