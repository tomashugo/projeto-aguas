import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ContactData } from 'src/app/interfaces/contact-data';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ContactService {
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

  create(contactData: ContactData) {
    return this.http.post(
      `${environment.API_URL}/create-contact`,
      { ...contactData },
      this.httpOptions
    );
  }

  list() {
    return this.http.get(
      `${environment.API_URL}/list-contact`,
      this.httpOptions
    );
  }

  getById(id: string) {
    return this.http.get(
      `${environment.API_URL}/load-contact/${id}`,
      this.httpOptions
    );
  }

  update(id: string, contactData: ContactData) {
    return this.http.put(
      `${environment.API_URL}/edit-contact`,
      { id, ...contactData },
      this.httpOptions
    );
  }
}
