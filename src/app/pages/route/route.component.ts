import { HttpClient } from '@angular/common/http'
import { Component, OnInit } from '@angular/core'
import { Router } from '@angular/router'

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

  ngOnInit (): void {
    this.http.get('http://localhost:5050/api/list-filter').subscribe((response) => {
      this.filters = response

      this.filters.forEach((filter: any) => {
        filter.createdAt = format(new Date(filter.createdAt), 'dd/MM/yy HH:mm:ss', { locale: ptBR })
      })
    })
  }

  async goTo (path: string): Promise<void> {
    await this.router.navigate([path])
  }
}
