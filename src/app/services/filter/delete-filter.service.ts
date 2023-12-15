import { HttpClient, HttpErrorResponse } from '@angular/common/http'
import { Injectable } from '@angular/core'
import { httpOptions } from 'config/http-options'
import { environment } from 'src/environments/environment'

import { catchError } from 'rxjs/operators'
import { throwError } from 'rxjs'

@Injectable({
  providedIn: 'root'
})
export class DeleteFilterService {
  httpClient!: HttpClient
 
  setHttpClient(httpClient: HttpClient): void {
    this.httpClient = httpClient
  }

  delete (id: string) {
    return this.httpClient.get(`${environment.API_URL}/delete-filter-by-id/${id}`, httpOptions).pipe(catchError(this.handleError))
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
