import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { ContractData } from 'src/app/interfaces/contract-data';

@Injectable({
  providedIn: 'root',
})
export class ContractService {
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

  create(contractData: ContractData) {
    return this.http.post(
      `${environment.API_URL}/create-contract`,
      { number: '', ...contractData },
      this.httpOptions
    );
  }

  list() {
    return this.http.get(
      `${environment.API_URL}/list-contract`,
      this.httpOptions
    );
  }

  getById(id: string) {
    return this.http.get(
      `${environment.API_URL}/load-contract/${id}`,
      this.httpOptions
    );
  }

  update(id: string, contractData: ContractData) {
    return this.http.put(
      `${environment.API_URL}/edit-contract`,
      contractData,
      this.httpOptions
    );
  }
}
