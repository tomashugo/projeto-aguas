import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { OrderData } from 'src/app/interfaces/order-data';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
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

  create(orderData: OrderData): Observable<any> {
    return this.http.post(
      `${environment.API_URL}/create-order`,
      { ...orderData },
      this.httpOptions
    );
  }

  list(): Observable<any> {
    return this.http.get(`${environment.API_URL}/list-order`, this.httpOptions);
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
      `${environment.API_URL}/list-order/${skip}`,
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

    return this.http.get(`${environment.API_URL}/count-order`, httpOptions);
  }

  getById(id: string): Observable<any> {
    return this.http.get(
      `${environment.API_URL}/load-order/${id}`,
      this.httpOptions
    );
  }

  update(id: string, orderData: OrderData): Observable<any> {
    return this.http.put(
      `${environment.API_URL}/edit-order`,
      { id, ...orderData },
      this.httpOptions
    );
  }

  // Method to get standalone orders (orders not in any service basket)
  // Currently returns all orders - filtering should be done on backend when ready
  getStandaloneOrders(contractId?: string): Observable<any> {
    const endpoint = contractId
      ? `${environment.API_URL}/list-order?contractId=${contractId}&standalone=true`
      : `${environment.API_URL}/list-order?standalone=true`;
    
    // For now, return regular list - backend will filter standalone orders when ready
    return this.list();
  }
}
