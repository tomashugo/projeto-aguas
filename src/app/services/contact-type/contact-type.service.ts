import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { ContactTypeModel } from 'src/app/interfaces/contact-type-model';

@Injectable({
  providedIn: 'root',
})
export class ContactTypeService {
  contactTypeData: ContactTypeModel[] = [];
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

  list() {
    return this.http.get(
      `${environment.API_URL}/list-contact-type`,
      this.httpOptions
    );
  }
}
