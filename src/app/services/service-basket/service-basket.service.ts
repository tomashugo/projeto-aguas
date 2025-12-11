import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ServiceBasketModel {
  id: string;
  plannedDate: string;
  contract: {
    number: string;
    contractor: string;
  };
  account: {
    id: string;
    name: string;
    email: string;
  } | null;
  team: {
    id: string;
    identifier: string;
    carPlate: string | null;
  } | null;
  orders: any[];
  numberOfOrders: number;
  geometry?: string;
  createdAt: string;
  updatedAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class ServiceBasketService {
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

  listServiceBaskets(contractId?: string): Observable<any> {
    const endpoint = contractId
      ? `${environment.API_URL}/list-service-basket/${contractId}`
      : `${environment.API_URL}/list-service-basket`;

    return this.http.get<any>(endpoint, this.httpOptions);
  }

  getById(id: string): Observable<any> {
    return this.http.get(
      `${environment.API_URL}/load-service-basket/${id}`,
      this.httpOptions
    );
  }
}
