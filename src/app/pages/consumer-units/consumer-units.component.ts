import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { ConsumerUnitModel } from 'src/app/interfaces/consumer-unit-model';
import { ConsumerUnitService } from 'src/app/services/consumer-unit/consumer-unit.service';
import { AdmHeaderComponent } from 'src/app/ui/adm-header/adm-header.component';
import { AdmTabsComponent } from 'src/app/ui/adm-tabs/adm-tabs.component';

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

@Component({
  selector: 'app-consumer-units',
  templateUrl: './consumer-units.component.html',
  styleUrl: './consumer-units.component.css',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    AdmHeaderComponent,
    AdmTabsComponent,
  ],
})
export class ConsumerUnitsComponent implements OnInit {
  consumerUnitData: ConsumerUnitModel[] = [];
  currentPage = 1;
  itemsPerPage = 20;
  totalItems = 0;
  totalPages = 0;
  loading = false;
  hasMoreData = true;
  Math = Math; // Para usar Math no template

  constructor(
    private consumerUnitService: ConsumerUnitService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.loadTotalCount();
  }

  loadTotalCount(): void {
    this.consumerUnitService.getTotalCount().subscribe({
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
        this.loadConsumerUnits(1);
      },
      error: (error) => {
        console.error('Erro ao carregar total de consumer units:', error);
        // Se falhar, carrega sem o total e calcula baseado nos dados retornados
        this.loadConsumerUnits(1);
      },
    });
  }

  loadConsumerUnits(page: number = 1): void {
    this.loading = true;
    const skip = (page - 1) * this.itemsPerPage;

    this.consumerUnitService.listPaginated(skip).subscribe({
      next: (res: any) => {
        // Sempre limpa os dados existentes para mostrar apenas a página atual
        this.consumerUnitData = [];

        // Processa os dados recebidos
        if (res.consumerUnits && res.consumerUnits.length > 0) {
          res.consumerUnits.forEach((item: ConsumerUnitModel) => {
            item.createdAt = formatDateBR(item.createdAt);
            item.updatedAt = formatDateBR(item.updatedAt);
            this.consumerUnitData.push(item);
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
        console.error('Erro ao carregar consumer units:', error);
        this.loading = false;
      },
    });
  }

  createConsumerUnit(): void {
    this.router.navigate(['/consumer-units/create']);
  }

  editConsumerUnit(consumerUnitId: string): void {
    this.router.navigate(['/consumer-units/edit', consumerUnitId]);
  }

  goToPage(page: number): void {
    if (page >= 1 && page !== this.currentPage && !this.loading) {
      this.loadConsumerUnits(page);
    }
  }

  nextPage(): void {
    if (this.hasMoreData && !this.loading) {
      this.loadConsumerUnits(this.currentPage + 1);
    }
  }

  previousPage(): void {
    if (this.currentPage > 1 && !this.loading) {
      this.loadConsumerUnits(this.currentPage - 1);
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
}
