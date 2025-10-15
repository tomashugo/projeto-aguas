import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { ServiceTypeData } from 'src/app/interfaces/service-type-data';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ServiceTypeService {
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

  create(serviceTypeData: ServiceTypeData): Observable<any> {
    return this.http.post(
      `${environment.API_URL}/create-service-type`,
      { ...serviceTypeData },
      this.httpOptions
    );
  }

  list(): Observable<any> {
    return this.http.get(
      `${environment.API_URL}/list-service-type`,
      this.httpOptions
    );
  }

  getById(id: string): Observable<any> {
    return this.http.get(
      `${environment.API_URL}/load-service-type/${id}`,
      this.httpOptions
    );
  }

  update(id: string, serviceTypeData: ServiceTypeData): Observable<any> {
    return this.http.put(
      `${environment.API_URL}/edit-service-type`,
      { id, ...serviceTypeData },
      this.httpOptions
    );
  }
}
