import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { StatusData } from 'src/app/interfaces/status-data';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class StatusService {
  accessToken = localStorage.getItem('accessToken') as string;

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE',
      'Access-Control-Allow-Headers': 'X-Requested-With,content-type',
      Authorization: `Bearer ${this.accessToken}`,
    }),
  };

  constructor(private http: HttpClient) {}

  create(statusData: StatusData): Observable<any> {
    return this.http.post(
      `${environment.API_URL}/create-status`,
      { ...statusData },
      this.httpOptions
    );
  }

  list(): Observable<any> {
    return this.http.get(
      `${environment.API_URL}/list-status`,
      this.httpOptions
    );
  }

  getById(id: string): Observable<any> {
    return this.http.get(
      `${environment.API_URL}/load-status/${id}`,
      this.httpOptions
    );
  }

  update(id: string, statusData: StatusData): Observable<any> {
    return this.http.put(
      `${environment.API_URL}/edit-status`,
      { id, ...statusData },
      this.httpOptions
    );
  }
}
