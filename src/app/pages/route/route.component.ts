import { HttpClient } from '@angular/common/http'
import { Component, OnInit } from '@angular/core'
import { Router } from '@angular/router'
import env from 'config/env'

import { format } from 'date-fns'
import ptBR from 'date-fns/locale/pt-BR'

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

  compareCreatedAt(item1: any, item2: any) {
    const date1 = new Date(item1.createdAt)
    const date2 = new Date(item2.createdAt)

    return date2.getTime() - date1.getTime()
  }

  ngOnInit (): void {
    this.http.get(`${env.apiUrl}/list-filter`).subscribe((response) => {
      this.filters = response

      this.filters.sort(this.compareCreatedAt)

      this.filters.forEach((filter: any) => {
        filter.linkDownload = `${env.apiUrl}/download/${filter._id}`
        filter.createdAt = format(new Date(filter.createdAt), 'dd/MM/yy HH:mm:ss', { locale: ptBR })
      })
    })
  }

  download(file: string) {
    return (event: any) => {
      window.location.href = file
    }
  }

  async goTo (path: string): Promise<void> {
    await this.router.navigate([path])
  }
}
