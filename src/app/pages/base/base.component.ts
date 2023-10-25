import { HttpClient, HttpHeaders } from '@angular/common/http'
import { Component, OnInit } from '@angular/core'

@Component({
  selector: 'app-base',
  templateUrl: './base.component.html',
  styleUrls: ['./base.component.css']
})
export class BaseComponent implements OnInit {
  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET',
      'Access-Control-Allow-Headers': 'X-Requested-With,content-type'
    })
  }

  files!: any

  constructor (private readonly http: HttpClient) {
  }

  ngOnInit (): void {
    this.http.get('http://localhost:5050/api/list-uploads', this.httpOptions).subscribe((response: any) => { this.files = response.uploads })
  }
}
