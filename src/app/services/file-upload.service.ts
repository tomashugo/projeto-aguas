import { Observable, throwError } from 'rxjs'
import { catchError } from 'rxjs/operators'

import { HttpClient, HttpErrorResponse } from '@angular/common/http'
import { Injectable } from '@angular/core'

@Injectable({
  providedIn: 'root'
})
export class FileUploadService {
  constructor (private readonly http: HttpClient) { }

  addFile (file: File, url: any): Observable<any> {
    console.log('addFile')
    const formData: FormData = new FormData()
    formData.append('file', file)

    return this.http
      .post<any>(url, formData, { reportProgress: true, observe: 'events' })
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
}
