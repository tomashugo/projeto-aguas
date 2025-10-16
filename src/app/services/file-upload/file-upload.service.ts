import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
} from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class FileUploadService {
  constructor(private readonly http: HttpClient) {}

  accessToken = localStorage.getItem('accessToken') as string;

  httpOptions = {
    headers: new HttpHeaders({
      Authorization: `Bearer ${this.accessToken}`,
    }),
  };

  addFile(file: File, url: any, headers: any): Observable<any> {
    const formData: FormData = new FormData();
    formData.append('file', file);

    return this.http
      .post<any>(url, formData, {
        reportProgress: true,
        observe: 'events',
        ...this.httpOptions,
      })
      .pipe(catchError(this.errorMgmt));
  }

  addFileWithMapping(
    formData: FormData,
    url: any,
    headers: any
  ): Observable<any> {
    return this.http
      .post<any>(url, formData, {
        reportProgress: true,
        observe: 'events',
        ...this.httpOptions,
      })
      .pipe(catchError(this.errorMgmt));
  }

  errorMgmt(error: HttpErrorResponse): any {
    let errorMessage = '';

    if (error.error instanceof ErrorEvent) {
      errorMessage = error.error.message;
    } else {
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }

    return throwError(() => errorMessage);
  }
}
