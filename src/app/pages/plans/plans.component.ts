import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { PlanModel } from 'src/app/interfaces/plan-model';
import { PlanService } from 'src/app/services/plan/plan.service';
import { AdmHeaderComponent } from 'src/app/ui/adm-header/adm-header.component';
import { AdmTabsModule } from 'src/app/ui/adm-tabs/adm-tabs.module';
import { LucideAngularModule } from 'lucide-angular';

export function formatDateBR(isoString: string): string {
  if (!isoString) return '';

  const date = new Date(isoString);

  // Ajusta para horário local
  const dia = String(date.getDate()).padStart(2, '0');
  const mes = String(date.getMonth() + 1).padStart(2, '0');
  const ano = date.getFullYear();

  const horas = String(date.getHours()).padStart(2, '0');
  const minutos = String(date.getMinutes()).padStart(2, '0');

  return `${dia}/${mes}/${ano} às ${horas}:${minutos}`;
}

@Component({
  selector: 'app-plans',
  templateUrl: './plans.component.html',
  styleUrl: './plans.component.css',
  standalone: true,
  imports: [
    CommonModule,
    AdmHeaderComponent,
    AdmTabsModule,
    LucideAngularModule,
  ],
})
export class PlansComponent implements OnInit {
  planData: PlanModel[] = [];

  constructor(public router: Router, private planService: PlanService) {}

  ngOnInit(): void {
    this.planService.list().subscribe({
      next: (res) => {
        res.plans.forEach((item: PlanModel) => {
          item.createdAt = formatDateBR(item.createdAt);
          item.updatedAt = formatDateBR(item.updatedAt);
          this.planData.push(item);
        });
      },
    });
  }

  editPlan(planId: string): void {
    this.router.navigate(['/plans/edit', planId]);
  }
}
