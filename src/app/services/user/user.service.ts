import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private accountDataSubject = new BehaviorSubject<any>(null);
  public accountData$ = this.accountDataSubject.asObservable();

  constructor() {
    // Carrega dados do usuário do localStorage se disponível
    const savedAccountData = localStorage.getItem('accountData');
    if (savedAccountData) {
      this.accountDataSubject.next(JSON.parse(savedAccountData));
    }
  }

  setAccountData(accountData: any): void {
    this.accountDataSubject.next(accountData);
    localStorage.setItem('accountData', JSON.stringify(accountData));
  }

  getAccountData(): any {
    return this.accountDataSubject.value;
  }

  isRootUser(): boolean {
    const accountData = this.getAccountData();

    if (!accountData) {
      return false;
    }

    // Verifica se o usuário é root baseado no campo 'root'
    return accountData.root === true;
  }

  clearAccountData(): void {
    this.accountDataSubject.next(null);
    localStorage.removeItem('accountData');
  }
}
