import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  AccountService,
  AccountModel,
} from '../../services/account/account.service';

export function formatDateBR(isoString: string): string {
  if (!isoString) return '';

  const date = new Date(isoString);

  const dia = String(date.getDate()).padStart(2, '0');
  const mes = String(date.getMonth() + 1).padStart(2, '0');
  const ano = date.getFullYear();

  const horas = String(date.getHours()).padStart(2, '0');
  const minutos = String(date.getMinutes()).padStart(2, '0');

  return `${dia}/${mes}/${ano} às ${horas}:${minutos}`;
}

@Component({
  selector: 'app-accounts',
  templateUrl: './accounts.component.html',
  styleUrl: './accounts.component.css',
  standalone: false,
})
export class AccountsComponent implements OnInit {
  accountData: AccountModel[] = [];

  constructor(private accountService: AccountService, public router: Router) {}

  ngOnInit(): void {
    this.loadAccounts();
  }

  loadAccounts(): void {
    this.accountService.listAccounts().subscribe({
      next: (res: any) => {
        res.accounts.forEach((item: AccountModel) => {
          item.createdAt = formatDateBR(item.createdAt);
          item.updatedAt = formatDateBR(item.updatedAt);
          this.accountData.push(item);
        });
      },
      error: (error) => {
        console.error('Erro ao carregar contas:', error);
      },
    });
  }

  editAccount(accountId: string): void {
    this.router.navigate(['/accounts/edit', accountId]);
  }
}
