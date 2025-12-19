import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import {
  ChecklistTemplate,
  TRIGGER_MOMENT_LABELS,
  FIELD_TYPE_LABELS,
} from 'src/app/interfaces/checklist-template-model';
import { ChecklistService } from 'src/app/services/checklist/checklist.service';
import { ContractService } from 'src/app/services/contract/contract.service';
import { ContractModel } from 'src/app/interfaces/contract-model';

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
  selector: 'app-view-checklist-template',
  templateUrl: './view-checklist-template.component.html',
  styleUrl: './view-checklist-template.component.css',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
})
export class ViewChecklistTemplateComponent implements OnInit {
  templateId = '';
  template: ChecklistTemplate | null = null;
  loading = true;
  error = '';
  contractData: ContractModel | null = null;
  loadingContract = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private checklistService: ChecklistService,
    private contractService: ContractService
  ) {}

  ngOnInit(): void {
    this.templateId = this.route.snapshot.paramMap.get('id') || '';
    this.loadTemplate();
  }

  loadTemplate(): void {
    this.loading = true;
    this.checklistService.loadTemplate(this.templateId).subscribe({
      next: (res: any) => {
        // Verifica diferentes estruturas de resposta da API
        const templateData = res.checklistTemplate || res.template || res;

        if (!templateData || !templateData.name) {
          console.error('Template não encontrado na resposta:', res);
          this.error = 'Template não encontrado';
          this.loading = false;
          return;
        }

        this.template = {
          ...templateData,
          createdAt: formatDateBR(templateData.createdAt),
          updatedAt: formatDateBR(templateData.updatedAt),
        };

        // Ordena os campos pela ordem
        if (this.template?.fields) {
          this.template.fields.sort((a, b) => a.order - b.order);
        }

        // Carrega dados do contrato se houver contractId
        if (this.template?.contractId) {
          this.loadContractData();
        }

        this.loading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar template:', err);
        this.error = 'Erro ao carregar template';
        this.loading = false;
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/checklist-templates']);
  }

  editTemplate(): void {
    this.router.navigate(['/checklist-templates/edit', this.templateId]);
  }

  getTriggerMomentLabel(triggerMoment: string): string {
    return (
      TRIGGER_MOMENT_LABELS[
        triggerMoment as keyof typeof TRIGGER_MOMENT_LABELS
      ] || triggerMoment
    );
  }

  getFieldTypeLabel(fieldType: string): string {
    return (
      FIELD_TYPE_LABELS[fieldType as keyof typeof FIELD_TYPE_LABELS] ||
      fieldType
    );
  }

  loadContractData(): void {
    if (!this.template?.contractId) {
      return;
    }

    this.loadingContract = true;
    this.contractService.getById(this.template.contractId).subscribe({
      next: (res: any) => {
        this.contractData = res.contract;
        this.loadingContract = false;
      },
      error: (err) => {
        console.error('Erro ao carregar dados do contrato:', err);
        this.contractData = null;
        this.loadingContract = false;
      },
    });
  }
}

