import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class PlanService {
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

  create(planData: { name: string }): Observable<any> {
    return this.http.post(
      `${environment.API_URL}/create-plan`,
      { name: planData.name },
      this.httpOptions
    );
  }

  list(): Observable<any> {
    return this.http.get(`${environment.API_URL}/list-plan`, this.httpOptions);
  }
}
