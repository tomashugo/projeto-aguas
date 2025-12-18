import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LucideAngularModule, Plus } from 'lucide-angular';
import { StatusModel } from 'src/app/interfaces/status-model';
import { StatusService } from 'src/app/services/status/status.service';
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
  selector: 'app-statuses',
  templateUrl: './statuses.component.html',
  styleUrl: './statuses.component.css',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    AdmHeaderComponent,
    AdmTabsComponent,
  ],
})
export class StatusesComponent implements OnInit {
  statusData: StatusModel[] = [];

  constructor(private statusService: StatusService, public router: Router) {}

  ngOnInit(): void {
    this.statusService.list().subscribe({
      next: (res: any) => {
        res.statuses.forEach((item: StatusModel) => {
          item.createdAt = formatDateBR(item.createdAt);
          item.updatedAt = formatDateBR(item.updatedAt);
          this.statusData.push(item);
        });
      },
    });
  }

  createStatus(): void {
    this.router.navigate(['/statuses/create']);
  }

  editStatus(statusId: string): void {
    this.router.navigate(['/statuses/edit', statusId]);
  }

  formatDate(dateString: string): string {
    return formatDateBRDateOnly(dateString);
  }
}
