import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { ConsumerUnitData } from 'src/app/interfaces/consumer-unit-data';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ConsumerUnitService {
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

  create(consumerUnitData: ConsumerUnitData): Observable<any> {
    return this.http.post(
      `${environment.API_URL}/create-consumer-unit`,
      { ...consumerUnitData },
      this.httpOptions
    );
  }

  list(): Observable<any> {
    return this.http.get(
      `${environment.API_URL}/list-consumer-unit`,
      this.httpOptions
    );
  }

  listPaginated(skip: number = 0): Observable<any> {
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
      `${environment.API_URL}/list-consumer-unit/${skip}`,
      httpOptions
    );
  }

  getTotalCount(): Observable<any> {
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
      `${environment.API_URL}/count-consumer-unit`,
      httpOptions
    );
  }

  getById(id: string): Observable<any> {
    return this.http.get(
      `${environment.API_URL}/load-consumer-unit/${id}`,
      this.httpOptions
    );
  }

  update(id: string, consumerUnitData: ConsumerUnitData): Observable<any> {
    return this.http.put(
      `${environment.API_URL}/edit-consumer-unit`,
      { id, ...consumerUnitData },
      this.httpOptions
    );
  }
}
