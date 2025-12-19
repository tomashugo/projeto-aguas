import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { ChecklistResponse } from 'src/app/interfaces/checklist-response-model';
import {
  ChecklistTemplate,
  TRIGGER_MOMENT_LABELS,
} from 'src/app/interfaces/checklist-template-model';
import { ChecklistService } from 'src/app/services/checklist/checklist.service';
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

@Component({
  selector: 'app-checklist-responses',
  templateUrl: './checklist-responses.component.html',
  styleUrl: './checklist-responses.component.css',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LucideAngularModule,
    AdmHeaderComponent,
    AdmTabsComponent,
  ],
})
export class ChecklistResponsesComponent implements OnInit {
  responseData: ChecklistResponse[] = [];
  templateData: ChecklistTemplate[] = [];
  loading = true;

  // Filtros
  filters = {
    startDate: '',
    endDate: '',
    checklistTemplateId: '',
  };

  constructor(
    private checklistService: ChecklistService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.loadTemplates();
    this.loadResponses();
  }

  loadTemplates(): void {
    this.checklistService.listTemplates().subscribe({
      next: (res: any) => {
        // Verifica diferentes estruturas de resposta da API
        const templates = res.checklistTemplates || res.templates || res || [];
        this.templateData = Array.isArray(templates) ? templates : [];
      },
      error: (err) => {
        console.error('Erro ao carregar templates:', err);
      },
    });
  }

  loadResponses(): void {
    this.loading = true;

    const activeFilters: any = {};
    if (this.filters.startDate) {
      activeFilters.startDate = this.filters.startDate;
    }
    if (this.filters.endDate) {
      activeFilters.endDate = this.filters.endDate;
    }
    if (this.filters.checklistTemplateId) {
      activeFilters.checklistTemplateId = this.filters.checklistTemplateId;
    }

    this.checklistService.listResponses(activeFilters).subscribe({
      next: (res: any) => {
        // Verifica diferentes estruturas de resposta da API
        const responses = res.checklistResponses || res.responses || res || [];
        
        this.responseData = (Array.isArray(responses) ? responses : []).map(
          (item: ChecklistResponse) => ({
            ...item,
            createdAt: formatDateBR(item.createdAt),
          })
        );
        this.loading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar respostas:', err);
        this.loading = false;
      },
    });
  }

  applyFilters(): void {
    this.loadResponses();
  }

  clearFilters(): void {
    this.filters = {
      startDate: '',
      endDate: '',
      checklistTemplateId: '',
    };
    this.loadResponses();
  }

  getTriggerMomentLabel(triggerMoment: string): string {
    return (
      TRIGGER_MOMENT_LABELS[
        triggerMoment as keyof typeof TRIGGER_MOMENT_LABELS
      ] || triggerMoment
    );
  }

  getBindingType(response: ChecklistResponse): string {
    if (response.serviceBasket) {
      return 'Cesta de Serviço';
    }
    if (response.order) {
      return 'Ordem de Serviço';
    }
    return 'Turno';
  }

  getBindingInfo(response: ChecklistResponse): string {
    if (response.serviceBasket) {
      const date = response.serviceBasket.plannedDate
        ? formatDateBR(response.serviceBasket.plannedDate)
        : '';
      return date || '-';
    }
    if (response.order) {
      return `#${response.order.number}`;
    }
    return '-';
  }

  viewResponse(responseId: string): void {
    this.router.navigate(['/checklist-responses/view', responseId]);
  }
}

