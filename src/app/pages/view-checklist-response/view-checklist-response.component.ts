import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import {
  ChecklistResponse,
  ChecklistFieldResponse,
} from 'src/app/interfaces/checklist-response-model';
import { TRIGGER_MOMENT_LABELS } from 'src/app/interfaces/checklist-template-model';
import { ChecklistService } from 'src/app/services/checklist/checklist.service';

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
  selector: 'app-view-checklist-response',
  templateUrl: './view-checklist-response.component.html',
  styleUrl: './view-checklist-response.component.css',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
})
export class ViewChecklistResponseComponent implements OnInit {
  responseId = '';
  response: ChecklistResponse | null = null;
  loading = true;
  error = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private checklistService: ChecklistService
  ) {}

  ngOnInit(): void {
    this.responseId = this.route.snapshot.paramMap.get('id') || '';
    this.loadResponse();
  }

  loadResponse(): void {
    this.loading = true;
    this.checklistService.loadResponse(this.responseId).subscribe({
      next: (res: any) => {
        // Verifica diferentes estruturas de resposta da API
        const responseData = res.checklistResponse || res.response || res;

        if (!responseData || !responseData.id) {
          console.error('Resposta não encontrada:', res);
          this.error = 'Resposta do checklist não encontrada';
          this.loading = false;
          return;
        }

        this.response = {
          ...responseData,
          createdAt: formatDateBR(responseData.createdAt),
        };

        // Ordena as respostas pela ordem do campo
        if (this.response?.fieldResponses) {
          this.response.fieldResponses.sort(
            (a, b) =>
              (a.checklistTemplateField?.order || 0) -
              (b.checklistTemplateField?.order || 0)
          );
        }

        this.loading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar resposta:', err);
        this.error = 'Erro ao carregar resposta do checklist';
        this.loading = false;
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/checklist-responses']);
  }

  getTriggerMomentLabel(triggerMoment: string): string {
    return (
      TRIGGER_MOMENT_LABELS[
        triggerMoment as keyof typeof TRIGGER_MOMENT_LABELS
      ] || triggerMoment
    );
  }

  getBindingType(): string {
    if (!this.response) return '';
    if (this.response.serviceBasket) {
      return 'Cesta de Serviço';
    }
    if (this.response.order) {
      return 'Ordem de Serviço';
    }
    return 'Turno';
  }

  getBindingInfo(): string {
    if (!this.response) return '-';
    if (this.response.serviceBasket) {
      const date = this.response.serviceBasket.plannedDate
        ? formatDateBR(this.response.serviceBasket.plannedDate)
        : '';
      const team = this.response.serviceBasket.team?.identifier || '';
      return team ? `${team} - ${date}` : date || '-';
    }
    if (this.response.order) {
      return `Ordem #${this.response.order.number}`;
    }
    return '-';
  }

  // Formata o valor da resposta de acordo com o tipo do campo
  formatFieldValue(fieldResponse: ChecklistFieldResponse): string {
    const fieldType = fieldResponse.checklistTemplateField?.fieldType;
    const value = fieldResponse.value;

    if (fieldType === 'BOOLEAN') {
      return value === 'true' ? 'Sim' : 'Não';
    }

    return value || '-';
  }

  // Verifica se a resposta é booleana positiva
  isBooleanTrue(fieldResponse: ChecklistFieldResponse): boolean {
    return (
      fieldResponse.checklistTemplateField?.fieldType === 'BOOLEAN' &&
      fieldResponse.value === 'true'
    );
  }

  // Verifica se a resposta é booleana negativa
  isBooleanFalse(fieldResponse: ChecklistFieldResponse): boolean {
    return (
      fieldResponse.checklistTemplateField?.fieldType === 'BOOLEAN' &&
      fieldResponse.value === 'false'
    );
  }

  // Verifica se é campo de texto ou lista
  isTextOrList(fieldResponse: ChecklistFieldResponse): boolean {
    const fieldType = fieldResponse.checklistTemplateField?.fieldType;
    return fieldType === 'TEXT' || fieldType === 'LIST';
  }
}

