import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BusinessPartnerModel } from 'src/app/interfaces/business-partner-model';
import { BusinessPartnerService } from 'src/app/services/business-partner/business-partner.service';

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
  selector: 'app-business-partner',
  templateUrl: './business-partner.component.html',
  styleUrl: './business-partner.component.css',
  standalone: false,
})
export class BusinessPartnerComponent implements OnInit {
  businessPartnerData: BusinessPartnerModel[] = [];
  currentPage = 1;
  itemsPerPage = 20;
  totalItems = 0;
  totalPages = 0;
  loading = false;
  hasMoreData = true;
  Math = Math; // Para usar Math no template

  constructor(
    private businessPartnerService: BusinessPartnerService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.loadBusinessPartners();
  }

  loadBusinessPartners(page: number = 1): void {
    this.loading = true;
    const skip = (page - 1) * this.itemsPerPage;
    
    this.businessPartnerService.listPaginated(skip).subscribe({
      next: (res: any) => {
        // Se for a primeira página, limpa os dados existentes
        if (page === 1) {
          this.businessPartnerData = [];
        }

        // Processa os dados recebidos
        if (res.businessPartners && res.businessPartners.length > 0) {
          res.businessPartners.forEach((item: BusinessPartnerModel) => {
            item.createdAt = formatDateBR(item.createdAt);
            item.updatedAt = formatDateBR(item.updatedAt);
            if (item.birthDate) {
              item.birthDate = formatDateBRDateOnly(item.birthDate);
            }
            this.businessPartnerData.push(item);
          });

          // Atualiza informações de paginação
          this.currentPage = page;
          this.totalItems = this.businessPartnerData.length;
          this.hasMoreData = res.businessPartners.length === this.itemsPerPage;
          this.totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
        } else {
          this.hasMoreData = false;
        }

        this.loading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar business partners:', error);
        this.loading = false;
      },
    });
  }

  editBusinessPartner(businessPartnerId: string): void {
    this.router.navigate(['/business-partners/edit', businessPartnerId]);
  }

  goToPage(page: number): void {
    if (page >= 1 && page !== this.currentPage && !this.loading) {
      this.loadBusinessPartners(page);
    }
  }

  nextPage(): void {
    if (this.hasMoreData && !this.loading) {
      this.loadBusinessPartners(this.currentPage + 1);
    }
  }

  previousPage(): void {
    if (this.currentPage > 1 && !this.loading) {
      this.loadBusinessPartners(this.currentPage - 1);
    }
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, this.currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(this.totalPages, startPage + maxVisiblePages - 1);

    // Ajusta o startPage se estivermos próximos do final
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  }
}
