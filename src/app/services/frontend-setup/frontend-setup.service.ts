import { HttpClient, HttpErrorResponse } from '@angular/common/http'
import { Injectable } from '@angular/core'

import { throwError } from 'rxjs'
import { catchError } from 'rxjs/operators'

import { httpOptions } from 'config/http-options'
import { environment } from 'src/environments/environment'

@Injectable({
  providedIn: 'root'
})
export class FrontendSetupService {
  httpClient!: HttpClient

  constructor() { }
  
  setHttpClient(httpClient: HttpClient): void {
    this.httpClient = httpClient
  }

  getFrontendSetup() {
    return this.httpClient.get(`${environment.API_URL}/load-setup`, httpOptions).pipe(catchError(this.handleError))
  }

  private handleError(error: HttpErrorResponse) {
    if (error.status === 0) {
      console.error('Ocorreu um erro:', error.error);
    } else {
      console.error(
        `O backend returnou o código ${error.status}, o corpo foi: `, error.error);
    }
    return throwError(() => new Error('Algo ruim aconteceu; por favor, tente novamente mais tarde.'));
  }
}
