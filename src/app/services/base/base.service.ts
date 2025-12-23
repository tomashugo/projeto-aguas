import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { BaseData } from 'src/app/interfaces/base-data';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class BaseService {
  constructor(private http: HttpClient) {}

  private getHttpOptions() {
    const accessToken = localStorage.getItem('accessToken') as string;
    return {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE',
        'Access-Control-Allow-Headers': 'X-Requested-With,content-type',
        Authorization: `Bearer ${accessToken}`,
      }),
    };
  }

  create(baseData: BaseData): Observable<any> {
    return this.http.post(
      `${environment.API_URL}/create-base`,
      { ...baseData },
      this.getHttpOptions()
    );
  }

  list(contractId?: string): Observable<any> {
    let params = new HttpParams();
    if (contractId) {
      params = params.set('contractId', contractId);
    }
    return this.http.get(
      `${environment.API_URL}/list-base`,
      {
        ...this.getHttpOptions(),
        params,
      }
    );
  }

  getById(id: string): Observable<any> {
    return this.http.get(
      `${environment.API_URL}/load-base/${id}`,
      this.getHttpOptions()
    );
  }

  update(id: string, baseData: BaseData): Observable<any> {
    return this.http.put(
      `${environment.API_URL}/edit-base`,
      { id, ...baseData },
      this.getHttpOptions()
    );
  }

  delete(id: string): Observable<any> {
    return this.http.delete(
      `${environment.API_URL}/delete-base/${id}`,
      this.getHttpOptions()
    );
  }

  geocodeAddress(addressData: {
    logradouro: string;
    numero: string;
    complemento?: string | null;
    bairro: string;
    cidade: string;
    estado: string;
    cep: string;
  }): Observable<{ latitude: number; longitude: number }> {
    return this.http.post<{ latitude: number; longitude: number }>(
      `${environment.API_URL}/geocode-address`,
      addressData,
      this.getHttpOptions()
    );
  }
}

