import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { MaterialData } from 'src/app/interfaces/material-data';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class MaterialService {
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

  create(materialData: MaterialData): Observable<any> {
    return this.http.post(
      `${environment.API_URL}/create-material`,
      { ...materialData },
      this.httpOptions
    );
  }

  list(): Observable<any> {
    return this.http.get(
      `${environment.API_URL}/list-material`,
      this.httpOptions
    );
  }

  getById(id: string): Observable<any> {
    return this.http.get(
      `${environment.API_URL}/load-material/${id}`,
      this.httpOptions
    );
  }

  update(id: string, materialData: MaterialData): Observable<any> {
    return this.http.put(
      `${environment.API_URL}/edit-material`,
      { id, ...materialData },
      this.httpOptions
    );
  }
}

