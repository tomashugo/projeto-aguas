import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class RouterPathService {
  constructor() { }

  httpClient!: HttpClient

  setHttpClient(httpClient: HttpClient): void {
    this.httpClient = httpClient
  }

  getRoutePath(coordinatesPath: string) {
    console.log('URL', `${environment.API_OSRM}/osrm/route/car/${coordinatesPath}`);
    return this.httpClient.get(`${environment.API_OSRM}/route/v1/driving/${coordinatesPath}`).pipe(catchError(this.handleError))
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
