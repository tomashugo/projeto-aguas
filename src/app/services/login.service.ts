import { HttpClient, HttpErrorResponse } from '@angular/common/http'
import { Injectable } from '@angular/core'
import { Router } from '@angular/router'
import { Observable, catchError, throwError } from 'rxjs'

import env from 'config/env'

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  constructor (
    private readonly http: HttpClient,
    private readonly route: Router
  ) { }

  async redirect (): Promise<void> {
    await this.route.navigate(['/base'])
    window.location.reload()
  }

  async login (loginData: { email: string, password: string }): Promise<void> {
    await this.http.post(`${env.apiUrl}/login`, loginData).subscribe((response: any) => {
      const accessToken = response.accessToken as string
      console.log(`accessToken :${accessToken}`)
      localStorage.setItem('accessToken', accessToken)
    })

    if (localStorage.getItem('accessToken') !== undefined && localStorage.getItem('accessToken') !== null) {
      await this.redirect()
    }
  }

  async getUserData (): Promise<Observable<any>> {
    const accessToken = await localStorage.getItem('accessToken')
    return this.http.post(`${env.apiUrl}/load-account-by-access-token`, { accessToken }, { observe: 'events' })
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
