import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UserType } from '../../interfaces/user-type';

export interface AccountModel {
  id: string;
  name: string;
  email: string;
  root: boolean;
  userType: UserType;
  contractId: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Interface para criação de conta de usuário.
 * IMPORTANTE: Todos os campos aqui devem estar presentes no CreateAccountComponent.
 * Se um campo for adicionado/removido aqui, verificar:
 * - CreateAccountComponent (formulário e FormGroup)
 * - EditAccountComponent (pode diferir em campos opcionais)
 */
export interface CreateAccountData {
  name: string;
  email: string;
  password: string;
  passwordConfirmation: string;
  root: boolean;
  userType: UserType;
  contractId: string;
}

export interface UpdateAccountData {
  name?: string;
  email?: string;
  password?: string;
  root?: boolean;
  userType?: UserType;
}

@Injectable({
  providedIn: 'root',
})
export class AccountService {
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

  listAccounts(): Observable<AccountModel[]> {
    return this.http.get<AccountModel[]>(
      `${environment.API_URL}/list-accounts`,
      this.httpOptions
    );
  }

  getAccountById(id: string): Observable<AccountModel> {
    return this.http.get<AccountModel>(
      `${environment.API_URL}/load-account-by-id/${id}`,
      this.httpOptions
    );
  }

  createAccount(accountData: CreateAccountData): Observable<any> {
    return this.http.post<any>(
      `${environment.API_URL}/signup`,
      accountData,
      this.httpOptions
    );
  }

  updateAccount(id: string, accountData: UpdateAccountData): Observable<any> {
    return this.http.put<any>(
      `${environment.API_URL}/edit-account/${id}`,
      accountData,
      this.httpOptions
    );
  }

  deleteAccount(id: string): Observable<any> {
    return this.http.delete<any>(
      `${environment.API_URL}/delete-account/${id}`,
      this.httpOptions
    );
  }
}
