import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ConsumerUnitModel } from 'src/app/interfaces/consumer-unit-model';
import { ConsumerUnitService } from 'src/app/services/consumer-unit/consumer-unit.service';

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
  standalone: false,
})
export class ConsumerUnitsComponent implements OnInit {
  consumerUnitData: ConsumerUnitModel[] = [];

  constructor(
    private consumerUnitService: ConsumerUnitService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.consumerUnitService.list().subscribe({
      next: (res: any) => {
        res.consumerUnits.forEach((item: ConsumerUnitModel) => {
          item.createdAt = formatDateBR(item.createdAt);
          item.updatedAt = formatDateBR(item.updatedAt);
          this.consumerUnitData.push(item);
        });
      },
    });
  }

  createConsumerUnit(): void {
    this.router.navigate(['/consumer-units/create']);
  }

  editConsumerUnit(consumerUnitId: string): void {
    this.router.navigate(['/consumer-units/edit', consumerUnitId]);
  }

  formatDate(dateString: string): string {
    return formatDateBRDateOnly(dateString);
  }
}
