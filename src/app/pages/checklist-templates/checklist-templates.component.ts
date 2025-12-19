import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import {
  ChecklistTemplate,
  TRIGGER_MOMENT_LABELS,
} from 'src/app/interfaces/checklist-template-model';
import { ChecklistService } from 'src/app/services/checklist/checklist.service';
import { AdmHeaderComponent } from '../../ui/adm-header/adm-header.component';
import { AdmTabsComponent } from '../../ui/adm-tabs/adm-tabs.component';
import { ModalDeleteComponent } from '../../ui/modal-delete/modal-delete.component';
import { ToastMessageComponent } from '../../ui/toast-message/toast-message.component';
import { ToastMessage } from 'src/app/interfaces/toast-message';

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
  selector: 'app-checklist-templates',
  templateUrl: './checklist-templates.component.html',
  styleUrl: './checklist-templates.component.css',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    AdmHeaderComponent,
    AdmTabsComponent,
    ModalDeleteComponent,
    ToastMessageComponent,
  ],
})
export class ChecklistTemplatesComponent implements OnInit {
  templateData: ChecklistTemplate[] = [];
  loading = true;

  // Modal de delete
  selectedTemplateName = '';
  selectedTemplateId = '';

  // Toast
  showToast = false;
  redirect = '';
  toastMessage!: ToastMessage;

  successDeleteMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Template de checklist excluído com sucesso',
  };

  errorDeleteMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao excluir template de checklist',
  };

  constructor(
    private checklistService: ChecklistService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.loadTemplates();
  }

  loadTemplates(): void {
    this.loading = true;
    this.checklistService.listTemplates().subscribe({
      next: (res: any) => {
        // Verifica diferentes estruturas de resposta da API
        const templates = res.checklistTemplates || res.templates || res || [];
        
        this.templateData = (Array.isArray(templates) ? templates : []).map(
          (item: ChecklistTemplate) => ({
            ...item,
            createdAt: formatDateBR(item.createdAt),
            updatedAt: formatDateBR(item.updatedAt),
          })
        );
        this.loading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar templates:', err);
        this.loading = false;
      },
    });
  }

  getTriggerMomentLabel(triggerMoment: string): string {
    return (
      TRIGGER_MOMENT_LABELS[
        triggerMoment as keyof typeof TRIGGER_MOMENT_LABELS
      ] || triggerMoment
    );
  }

  viewTemplate(templateId: string): void {
    this.router.navigate(['/checklist-templates/view', templateId]);
  }

  editTemplate(templateId: string): void {
    this.router.navigate(['/checklist-templates/edit', templateId]);
  }

  openDeleteModal(template: ChecklistTemplate): void {
    this.selectedTemplateName = template.name;
    this.selectedTemplateId = template.id;
    document.getElementById('modal')?.classList.remove('hidden');
  }

  confirmDelete(templateId: string): void {
    this.checklistService.deleteTemplate(templateId).subscribe({
      next: () => {
        this.toastMessage = this.successDeleteMessage;
        this.showToastMessage();
        this.loadTemplates();
      },
      error: (err) => {
        this.toastMessage = {
          ...this.errorDeleteMessage,
          message: err.error?.error || 'Erro ao excluir template de checklist',
        };
        this.showToastMessage();
      },
    });
  }

  showToastMessage(): void {
    this.showToast = true;
    setTimeout(() => {
      this.showToast = false;
    }, 3000);
  }
}

