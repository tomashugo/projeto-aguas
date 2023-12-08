import { HttpClient, HttpErrorResponse } from '@angular/common/http'
import { Injectable } from '@angular/core'
import { throwError } from 'rxjs'
import { catchError } from 'rxjs/operators'
import { ResponseRouteDto } from '../../data/protocols/vroom/response-route-dto'
import { environment } from '../../environments/environment'
import { httpOptions } from '../../../config/http-options'

@Injectable({
  providedIn: 'root',
})
export class MultiRouterService {
  httpClient!: HttpClient

  setHttpClient(httpClient: HttpClient): void {
    this.httpClient = httpClient
  }

  list () {
    return this.httpClient.get<any>(`${environment.API_URL}/list-multi-router`, httpOptions).pipe(catchError(this.handleError))
  }

  getRoutePath(coordinatesPath: string) {
    return this.httpClient.get(`${environment.API_OSRM}/${coordinatesPath}`).pipe(catchError(this.handleError))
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