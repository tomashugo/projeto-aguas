import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { OrderModel } from 'src/app/interfaces/order-model';
import { OrderService } from 'src/app/services/order/order.service';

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

export function formatDateBRDateOnly(isoString: string): string {
  if (!isoString) return '';

  // Extract just the date part (YYYY-MM-DD) to avoid timezone issues
  const datePart = isoString.split('T')[0];
  const [year, month, day] = datePart.split('-');

  return `${day}/${month}/${year}`;
}

export function formatDateTime(isoString: string | null): string {
  if (!isoString) return '-';

  const date = new Date(isoString);
  const dia = String(date.getDate()).padStart(2, '0');
  const mes = String(date.getMonth() + 1).padStart(2, '0');
  const ano = date.getFullYear();
  const horas = String(date.getHours()).padStart(2, '0');
  const minutos = String(date.getMinutes()).padStart(2, '0');

  return `${dia}/${mes}/${ano} ${horas}:${minutos}`;
}

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  styleUrl: './orders.component.css',
  standalone: false,
})
export class OrdersComponent implements OnInit {
  orderData: OrderModel[] = [];

  constructor(private orderService: OrderService, public router: Router) {}

  ngOnInit(): void {
    this.orderService.list().subscribe({
      next: (res: any) => {
        res.orders.forEach((item: OrderModel) => {
          item.createdAt = formatDateBR(item.createdAt);
          item.updatedAt = formatDateBR(item.updatedAt);
          this.orderData.push(item);
        });
      },
    });
  }

  createOrder(): void {
    this.router.navigate(['/orders/create']);
  }

  editOrder(orderId: string): void {
    this.router.navigate(['/orders/edit', orderId]);
  }

  formatDate(dateString: string): string {
    return formatDateBRDateOnly(dateString);
  }

  formatDateTime(dateString: string | null): string {
    return formatDateTime(dateString);
  }
}
