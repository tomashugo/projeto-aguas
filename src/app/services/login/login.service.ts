import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http'
import { Injectable } from '@angular/core'
import { Router } from '@angular/router'
import { Observable, catchError, throwError } from 'rxjs'

import { environment } from '../../../environments/environment'

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  constructor (
    private readonly http: HttpClient,
    private readonly route: Router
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

  login (loginData: { email: string, password: string }): Observable<any> {
    return this.http.post(`${environment.API_URL}/login`, loginData)
  }

  async getUserData (): Promise<Observable<any>> {
    const accessToken = await localStorage.getItem('accessToken') as string
    return this.http.post(`${environment.API_URL}/load-account-by-access-token`, { accessToken }, this.httpOptions)
      .pipe(catchError(this.errorMgmt))
  }

  errorMgmt (error: HttpErrorResponse): any {
    let errorMessage = ''

    if (error.error instanceof ErrorEvent) {
      errorMessage = error.error.message
    } else {
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`
    }

    return throwError(() => errorMessage)
  }

  async hasAccessToken (): Promise<boolean> {
    const accessToken = await localStorage.getItem('accessToken')

    if (accessToken !== undefined && accessToken !== null) {
      return true
    }

    return false
  }
}
