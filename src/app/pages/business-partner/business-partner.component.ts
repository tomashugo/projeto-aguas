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

  constructor(
    private businessPartnerService: BusinessPartnerService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.businessPartnerService.list().subscribe({
      next: (res: any) => {
        res.businessPartners.forEach((item: BusinessPartnerModel) => {
          item.createdAt = formatDateBR(item.createdAt);
          item.updatedAt = formatDateBR(item.updatedAt);
          if (item.birthDate) {
            item.birthDate = formatDateBRDateOnly(item.birthDate);
          }
          this.businessPartnerData.push(item);
        });
      },
    });
  }

  editBusinessPartner(businessPartnerId: string): void {
    this.router.navigate(['/business-partners/edit', businessPartnerId]);
  }
}
