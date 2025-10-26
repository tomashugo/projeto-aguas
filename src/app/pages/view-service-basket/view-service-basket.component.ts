import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import {
  ServiceBasketService,
  ServiceBasketModel,
} from '../../services/service-basket/service-basket.service';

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
  selector: 'app-view-service-basket',
  templateUrl: './view-service-basket.component.html',
  styleUrl: './view-service-basket.component.css',
  standalone: true,
  imports: [CommonModule],
})
export class ViewServiceBasketComponent implements OnInit {
  serviceBasket: ServiceBasketModel | null = null;
  loading = true;
  error: string | null = null;

  constructor(
    private serviceBasketService: ServiceBasketService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadServiceBasket(id);
    } else {
      this.error = 'ID da cesta de serviço não encontrado';
      this.loading = false;
    }
  }

  loadServiceBasket(id: string): void {
    this.serviceBasketService.getById(id).subscribe({
      next: (res: any) => {
        if (res.serviceBasket) {
          const basket = res.serviceBasket;
          basket.createdAt = formatDateBR(basket.createdAt);
          basket.updatedAt = formatDateBR(basket.updatedAt);
          basket.plannedDate = formatDateBR(basket.plannedDate);
          this.serviceBasket = basket;
        } else {
          this.error = 'Cesta de serviço não encontrada';
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar cesta de serviço:', error);
        this.error = 'Erro ao carregar cesta de serviço';
        this.loading = false;
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/service-basket']);
  }

  viewOrder(orderId: string): void {
    this.router.navigate(['/orders/edit', orderId]);
  }

  getStatusBadgeClasses(statusName: string | undefined): string {
    switch (statusName) {
      case 'Aberto':
        return 'inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10 dark:bg-blue-400/10 dark:text-blue-400 dark:ring-blue-400/30';
      case 'Em Execução':
        return 'inline-flex items-center rounded-md bg-yellow-50 px-2 py-1 text-xs font-medium text-yellow-800 ring-1 ring-inset ring-yellow-600/20 dark:bg-yellow-400/10 dark:text-yellow-500 dark:ring-yellow-400/20';
      case 'Finalizado':
        return 'inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20 dark:bg-green-500/10 dark:text-green-400 dark:ring-green-500/20';
      case 'Não Inspecionado':
        return 'inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10 dark:bg-gray-400/10 dark:text-gray-400 dark:ring-gray-400/20';
      default:
        return 'inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10';
    }
  }
}
