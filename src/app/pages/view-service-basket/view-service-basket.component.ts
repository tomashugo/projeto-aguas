import { Component, OnInit } from '@angular/core';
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
  standalone: false,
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
}
