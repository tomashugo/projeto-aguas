import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { OrderModel } from 'src/app/interfaces/order-model';
import { OrderService } from 'src/app/services/order/order.service';
import { AdmHeaderComponent } from '../../ui/adm-header/adm-header.component';
import { AdmTabsModule } from '../../ui/adm-tabs/adm-tabs.module';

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
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    AdmHeaderComponent,
    AdmTabsModule,
  ],
})
export class OrdersComponent implements OnInit {
  orderData: OrderModel[] = [];
  currentPage = 1;
  itemsPerPage = 20;
  totalItems = 0;
  totalPages = 0;
  loading = false;
  hasMoreData = true;
  Math = Math; // Para usar Math no template

  constructor(private orderService: OrderService, public router: Router) {}

  ngOnInit(): void {
    this.loadTotalCount();
  }

  loadTotalCount(): void {
    this.orderService.getTotalCount().subscribe({
      next: (res: any) => {
        console.log('Count response:', res);
        this.totalItems = res.total || res.count || 0;
        this.totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
        console.log(
          'Total items:',
          this.totalItems,
          'Total pages:',
          this.totalPages
        );
        this.loadOrders(1);
      },
      error: (error) => {
        console.error('Erro ao carregar total de orders:', error);
        // Se falhar, carrega sem o total e calcula baseado nos dados retornados
        this.loadOrders(1);
      },
    });
  }

  loadOrders(page: number = 1): void {
    this.loading = true;
    const skip = (page - 1) * this.itemsPerPage;

    this.orderService.listPaginated(skip).subscribe({
      next: (res: any) => {
        // Sempre limpa os dados existentes para mostrar apenas a página atual
        this.orderData = [];

        // Processa os dados recebidos
        if (res.orders && res.orders.length > 0) {
          res.orders.forEach((item: OrderModel) => {
            item.createdAt = formatDateBR(item.createdAt);
            item.updatedAt = formatDateBR(item.updatedAt);
            this.orderData.push(item);
          });

          // Não recalcula o total aqui, já foi definido em loadTotalCount

          // Atualiza informações de paginação
          this.currentPage = page;
          this.hasMoreData = page < this.totalPages;
        } else {
          this.hasMoreData = false;
          if (this.totalItems === 0) {
            this.totalItems = 0;
          }
        }

        this.loading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar orders:', error);
        this.loading = false;
      },
    });
  }

  createOrder(): void {
    this.router.navigate(['/orders/create']);
  }

  editOrder(orderId: string): void {
    this.router.navigate(['/orders/edit', orderId]);
  }

  goToPage(page: number): void {
    if (page >= 1 && page !== this.currentPage && !this.loading) {
      this.loadOrders(page);
    }
  }

  nextPage(): void {
    if (this.hasMoreData && !this.loading) {
      this.loadOrders(this.currentPage + 1);
    }
  }

  previousPage(): void {
    if (this.currentPage > 1 && !this.loading) {
      this.loadOrders(this.currentPage - 1);
    }
  }

  getPageNumbers(): (number | string)[] {
    const pages: (number | string)[] = [];
    const totalPages = this.totalPages;
    const currentPage = this.currentPage;

    if (totalPages <= 7) {
      // Se há 7 páginas ou menos, mostra todas
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Lógica para mais de 7 páginas
      pages.push(1);

      if (currentPage <= 4) {
        // Páginas iniciais: 1, 2, 3, 4, 5, ..., última
        for (let i = 2; i <= 5; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 3) {
        // Páginas finais: 1, ..., penúltimas, última
        pages.push('...');
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        // Páginas do meio: 1, ..., atual-1, atual, atual+1, ..., última
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  }

  formatDate(dateString: string): string {
    return formatDateBRDateOnly(dateString);
  }

  formatDateTime(dateString: string | null): string {
    return formatDateTime(dateString);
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
