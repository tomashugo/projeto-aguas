import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { WarehouseData } from 'src/app/interfaces/warehouse-data';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class WarehouseService {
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

  create(warehouseData: WarehouseData): Observable<any> {
    return this.http.post(
      `${environment.API_URL}/create-warehouse`,
      { ...warehouseData },
      this.httpOptions
    );
  }

  list(): Observable<any> {
    return this.http.get(
      `${environment.API_URL}/list-warehouse`,
      this.httpOptions
    );
  }

  getById(id: string): Observable<any> {
    return this.http.get(
      `${environment.API_URL}/load-warehouse/${id}`,
      this.httpOptions
    );
  }

  update(id: string, warehouseData: WarehouseData): Observable<any> {
    return this.http.put(
      `${environment.API_URL}/edit-warehouse`,
      { id, ...warehouseData },
      this.httpOptions
    );
  }
}

