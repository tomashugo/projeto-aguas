import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import {
  ServiceBasketService,
  ServiceBasketModel,
} from '../../services/service-basket/service-basket.service';
import { UserService } from '../../services/user/user.service';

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

export function formatDateOnly(isoString: string): string {
  if (!isoString) return '';

  // Extrai apenas a parte da data (YYYY-MM-DD) e ignora o horário
  const datePart = isoString.split('T')[0];
  const [year, month, day] = datePart.split('-');

  return `${day}/${month}/${year}`;
}

@Component({
  selector: 'app-service-basket',
  templateUrl: './service-basket.component.html',
  styleUrl: './service-basket.component.css',
  standalone: true,
  imports: [CommonModule],
})
export class ServiceBasketComponent implements OnInit {
  serviceBasketData: ServiceBasketModel[] = [];

  constructor(
    private serviceBasketService: ServiceBasketService,
    private userService: UserService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.loadServiceBaskets();
  }

  loadServiceBaskets(): void {
    const isRoot = this.userService.isRootUser();
    const accountData = this.userService.getAccountData();
    const contractId =
      !isRoot && accountData?.contractId ? accountData.contractId : undefined;

    this.serviceBasketService.listServiceBaskets(contractId).subscribe({
      next: (res: any) => {
        res.serviceBaskets?.forEach((item: ServiceBasketModel) => {
          item.createdAt = formatDateBR(item.createdAt);
          item.updatedAt = formatDateBR(item.updatedAt);
          item.plannedDate = formatDateOnly(item.plannedDate);
          this.serviceBasketData.push(item);
        });
      },
      error: (error) => {
        console.error('Erro ao carregar cestas de serviço:', error);
      },
    });
  }

  viewServiceBasket(id: string): void {
    this.router.navigate(['/service-basket/view', id]);
  }
}
