import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { BusinessPartnerData } from 'src/app/interfaces/business-partner-data';

@Injectable({
  providedIn: 'root',
})
export class BusinessPartnerService {
  accessToken = localStorage.getItem('accessToken') as string;

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET',
      'Access-Control-Allow-Headers': 'X-Requested-With,content-type',
      Authorization: `Bearer ${this.accessToken}`,
    }),
  };

  constructor(private http: HttpClient) {}

  create(businessPartnerData: BusinessPartnerData) {
    return this.http.post(
      `${environment.API_URL}/create-business-partner`,
      businessPartnerData,
      this.httpOptions
    );
  }

  list() {
    return this.http.get(
      `${environment.API_URL}/list-business-partner`,
      this.httpOptions
    );
  }

  listPaginated(skip: number = 0) {
    // Atualiza o token para garantir que está válido
    const currentToken = localStorage.getItem('accessToken') as string;
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'X-Requested-With,content-type',
        Authorization: `Bearer ${currentToken}`,
      }),
    };

    return this.http.get(
      `${environment.API_URL}/list-business-partner/${skip}`,
      httpOptions
    );
  }

  getById(id: string) {
    return this.http.get(
      `${environment.API_URL}/load-business-partner/${id}`,
      this.httpOptions
    );
  }

  getTotalCount() {
    // Atualiza o token para garantir que está válido
    const currentToken = localStorage.getItem('accessToken') as string;
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'X-Requested-With,content-type',
        Authorization: `Bearer ${currentToken}`,
      }),
    };

    return this.http.get(
      `${environment.API_URL}/count-business-partner`,
      httpOptions
    );
  }

  update(id: string, businessPartnerData: BusinessPartnerData) {
    return this.http.put(
      `${environment.API_URL}/edit-business-partner`,
      { id, ...businessPartnerData },
      this.httpOptions
    );
  }
}
