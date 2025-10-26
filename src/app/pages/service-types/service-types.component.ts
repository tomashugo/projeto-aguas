import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { ServiceTypeModel } from 'src/app/interfaces/service-type-model';
import { ServiceTypeService } from 'src/app/services/service-type/service-type.service';
import { AdmHeaderComponent } from '../../ui/adm-header/adm-header.component';
import { AdmTabsComponent } from '../../ui/adm-tabs/adm-tabs.component';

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
  selector: 'app-service-types',
  templateUrl: './service-types.component.html',
  styleUrl: './service-types.component.css',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    AdmHeaderComponent,
    AdmTabsComponent,
  ],
})
export class ServiceTypesComponent implements OnInit {
  serviceTypeData: ServiceTypeModel[] = [];

  constructor(
    private serviceTypeService: ServiceTypeService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.serviceTypeService.list().subscribe({
      next: (res: any) => {
        res.serviceTypes.forEach((item: ServiceTypeModel) => {
          item.createdAt = formatDateBR(item.createdAt);
          item.updatedAt = formatDateBR(item.updatedAt);
          this.serviceTypeData.push(item);
        });
      },
    });
  }

  createServiceType(): void {
    this.router.navigate(['/service-types/create']);
  }

  editServiceType(serviceTypeId: string): void {
    this.router.navigate(['/service-types/edit', serviceTypeId]);
  }

  formatDate(dateString: string): string {
    return formatDateBRDateOnly(dateString);
  }
}
