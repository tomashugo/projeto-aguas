import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  FormArray,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { ContractModel } from 'src/app/interfaces/contract-model';
import { ToastMessage } from 'src/app/interfaces/toast-message';
import {
  TriggerMoment,
  FieldType,
  TRIGGER_MOMENT_LABELS,
  FIELD_TYPE_LABELS,
  ChecklistTemplate,
} from 'src/app/interfaces/checklist-template-model';
import { ContractService } from 'src/app/services/contract/contract.service';
import { ChecklistService } from 'src/app/services/checklist/checklist.service';
import { UserService } from 'src/app/services/user/user.service';
import { AdmHeaderComponent } from '../../ui/adm-header/adm-header.component';
import { AdmTabsModule } from '../../ui/adm-tabs/adm-tabs.module';
import { ToastMessageComponent } from '../../ui/toast-message/toast-message.component';
import { ModalDeleteComponent } from '../../ui/modal-delete/modal-delete.component';

@Component({
  selector: 'app-edit-checklist-template',
  templateUrl: './edit-checklist-template.component.html',
  styleUrl: './edit-checklist-template.component.css',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LucideAngularModule,
    AdmHeaderComponent,
    AdmTabsModule,
    ToastMessageComponent,
    ModalDeleteComponent,
  ],
})
export class EditChecklistTemplateComponent implements OnInit {
  history = window.history;
  form!: FormGroup;
  contractData: ContractModel[] = [];
  isRootUser = false;
  templateId = '';
  loading = true;
  originalTemplate: ChecklistTemplate | null = null;
  fieldToDelete: { id: string; label: string; index: number } | null = null;

  triggerMomentOptions: { value: TriggerMoment; label: string }[] = [
    { value: 'SHIFT_START', label: TRIGGER_MOMENT_LABELS['SHIFT_START'] },
    { value: 'BEFORE_SERVICE', label: TRIGGER_MOMENT_LABELS['BEFORE_SERVICE'] },
    { value: 'AFTER_SERVICE', label: TRIGGER_MOMENT_LABELS['AFTER_SERVICE'] },
  ];

  fieldTypeOptions: { value: FieldType; label: string }[] = [
    { value: 'BOOLEAN', label: FIELD_TYPE_LABELS['BOOLEAN'] },
    { value: 'LIST', label: FIELD_TYPE_LABELS['LIST'] },
    { value: 'TEXT', label: FIELD_TYPE_LABELS['TEXT'] },
  ];

  showToast = false;
  redirect = '';

  toastMessage!: ToastMessage;

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Template de checklist atualizado com sucesso',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao atualizar template de checklist',
  };

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private contractService: ContractService,
    private checklistService: ChecklistService,
    private userService: UserService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.templateId = this.route.snapshot.paramMap.get('id') || '';
    this.isRootUser = this.userService.isRootUser();
    this.initForm();
    this.loadContracts();
    this.loadTemplate();
  }

  initForm(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      triggerMoment: ['SHIFT_START', Validators.required],
      isRequired: [false],
      contractId: ['', Validators.required],
      fields: this.fb.array([]),
    });
  }

  get fields(): FormArray {
    return this.form.get('fields') as FormArray;
  }

  createFieldGroup(
    label = '',
    fieldType: FieldType = 'BOOLEAN',
    options: string[] = [],
    order = 1,
    tempId?: string,
    fieldId?: string
  ): FormGroup {
    return this.fb.group({
      tempId: [tempId || `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`],
      fieldId: [fieldId || null], // ID do campo no backend (se existir)
      label: [label, Validators.required],
      fieldType: [fieldType, Validators.required],
      options: [options.join(', ')],
      order: [order],
    });
  }

  addField(): void {
    this.fields.push(this.createFieldGroup('', 'BOOLEAN', [], this.fields.length + 1));
  }

  removeField(index: number): void {
    if (this.fields.length <= 1) {
      return;
    }

    const fieldControl = this.fields.at(index);
    const fieldId = fieldControl.get('fieldId')?.value;
    const fieldLabel = fieldControl.get('label')?.value || '';

    // Se o campo tem ID (existe no backend), abre o modal de confirmação
    if (fieldId) {
      this.fieldToDelete = { id: fieldId, label: fieldLabel, index };
      // Aguarda o Angular renderizar o modal antes de remover a classe hidden
      setTimeout(() => {
        const modal = document.getElementById('modal');
        if (modal) {
          modal.classList.remove('hidden');
        }
      }, 10);
    } else {
      // Se é um campo novo (sem ID), remove diretamente do FormArray
      this.fields.removeAt(index);
      this.updateFieldOrders();
    }
  }

  onConfirmDeleteField(): void {
    if (!this.fieldToDelete) {
      return;
    }

    const fieldId = this.fieldToDelete.id;
    
    // Valida se o ID é válido
    if (!fieldId || typeof fieldId !== 'string' || fieldId.trim() === '') {
      this.toastMessage = {
        title: 'Erro',
        color: 'bg-rose-500',
        message: 'ID do campo inválido',
      };
      this.showToastMessage();
      this.fieldToDelete = null;
      return;
    }

    this.checklistService.deleteField(fieldId.trim()).subscribe({
      next: () => {
        // Encontra o campo pelo fieldId (não pelo índice, pois pode ter mudado)
        const fieldIndex = this.fields.controls.findIndex(
          (control) => control.get('fieldId')?.value === fieldId
        );

        if (fieldIndex !== -1) {
          this.fields.removeAt(fieldIndex);
          this.updateFieldOrders();
        }

        // Recarrega o template para garantir sincronização
        this.loadTemplate();

        this.toastMessage = {
          title: 'Sucesso',
          color: 'bg-emerald-500',
          message: 'Campo deletado com sucesso',
        };
        this.showToastMessage();

        this.fieldToDelete = null;
      },
      error: (err) => {
        const errorMessage = err.error?.error || err.error?.message || err.message || 'Erro ao deletar campo';
        this.toastMessage = {
          title: 'Erro',
          color: 'bg-rose-500',
          message: errorMessage,
        };
        this.showToastMessage();
        this.fieldToDelete = null;
      },
    });
  }

  moveFieldUp(index: number): void {
    if (index > 0) {
      const field = this.fields.at(index);
      this.fields.removeAt(index);
      this.fields.insert(index - 1, field);
      this.updateFieldOrders();
    }
  }

  moveFieldDown(index: number): void {
    if (index < this.fields.length - 1) {
      const field = this.fields.at(index);
      this.fields.removeAt(index);
      this.fields.insert(index + 1, field);
      this.updateFieldOrders();
    }
  }

  updateFieldOrders(): void {
    this.fields.controls.forEach((control, idx) => {
      control.patchValue({ order: idx + 1 });
    });
  }

  isListType(index: number): boolean {
    return this.fields.at(index).get('fieldType')?.value === 'LIST';
  }

  loadTemplate(): void {
    this.checklistService.loadTemplate(this.templateId).subscribe({
      next: (res: any) => {
        // Verifica diferentes estruturas de resposta da API
        const template: ChecklistTemplate = res.checklistTemplate || res.template || res;

        if (!template || !template.name) {
          console.error('Template não encontrado na resposta:', res);
          this.router.navigate(['/checklist-templates']);
          return;
        }

        // Armazena o template original
        this.originalTemplate = template;

        // Atualiza o estado do campo contractId baseado no isRootUser
        const contractIdControl = this.form.get('contractId');
        if (this.isRootUser) {
          contractIdControl?.enable({ emitEvent: false });
        } else {
          contractIdControl?.disable({ emitEvent: false });
        }

        this.form.patchValue({
          name: template.name,
          triggerMoment: template.triggerMoment,
          isRequired: template.isRequired,
          contractId: template.contractId || '',
        });

        // Limpa os campos existentes e adiciona os do template
        this.fields.clear();
        const templateFields = template.fields || [];
        const sortedFields = [...templateFields].sort((a, b) => a.order - b.order);
        
        sortedFields.forEach((field) => {
          this.fields.push(
            this.createFieldGroup(
              field.label,
              field.fieldType,
              field.options || [],
              field.order,
              field.id || `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`, // Usa o ID do campo como tempId para tracking
              field.id || undefined // fieldId para identificar campos existentes no backend
            )
          );
        });

        // Se não houver campos, adiciona um vazio
        if (this.fields.length === 0) {
          this.addField();
        }

        this.loading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar template:', err);
        this.router.navigate(['/checklist-templates']);
      },
    });
  }

  async loadContracts(): Promise<void> {
    if (this.isRootUser) {
      this.contractService.list().subscribe({
        next: (res: any) => {
          this.contractData = res.contracts;
        },
        error: (err) => {
          console.error('Erro ao carregar contratos:', err);
        },
      });
    } else {
      const accountData = this.userService.getAccountData();
      if (accountData?.contractId) {
        if (accountData.contract) {
          this.contractData.push(accountData.contract);
        } else {
          this.contractData.push({
            id: accountData.contractId,
            number: accountData.contractId,
            contractor: accountData.contractId,
            cnpj: '',
            cpf: '',
            alias: '',
            startValidity: '',
            endValidity: '',
            statusText: '',
            planId: '',
            plan: {} as any,
            createdAt: '',
            updatedAt: '',
          });
        }
      }
    }
  }

  showToastMessage(): void {
    this.showToast = true;
    setTimeout(() => {
      this.showToast = false;
    }, 2000);
  }

  onSubmit(): void {
    if (this.form.valid && this.fields.length > 0) {
      // Valida campos do tipo LIST
      const hasInvalidListField = this.fields.controls.some((control) => {
        const fieldType = control.get('fieldType')?.value;
        const options = control.get('options')?.value;
        return fieldType === 'LIST' && (!options || options.trim() === '');
      });

      if (hasInvalidListField) {
        this.toastMessage = {
          title: 'Erro',
          color: 'bg-rose-500',
          message: 'Campos do tipo Lista devem ter pelo menos uma opção',
        };
        this.showToastMessage();
        return;
      }

      // Habilita temporariamente o campo contractId para garantir que o valor seja incluído
      const contractIdControl = this.form.get('contractId');
      const wasDisabled = contractIdControl?.disabled;
      if (wasDisabled) {
        contractIdControl?.enable({ emitEvent: false });
      }

      // Usa getRawValue() para incluir campos desabilitados
      const formValue = this.form.getRawValue();

      // Restaura o estado anterior do campo
      if (wasDisabled) {
        contractIdControl?.disable({ emitEvent: false });
      }

      // Prepara os campos para envio (remove tempId e fieldId que são apenas para controle interno)
      const fields = formValue.fields.map((field: any, index: number) => {
        const { tempId, fieldId, ...fieldData } = field;
        return {
          label: fieldData.label,
          fieldType: fieldData.fieldType,
          options:
            fieldData.fieldType === 'LIST'
              ? fieldData.options
                  .split(',')
                  .map((opt: string) => opt.trim())
                  .filter((opt: string) => opt !== '')
              : [],
          order: index + 1,
        };
      });

      // Garante que o contractId seja incluído - pega do control diretamente para garantir
      let contractId = contractIdControl?.value || formValue.contractId || '';
      
      // Se ainda estiver vazio, tenta pegar do template original
      if (!contractId && this.originalTemplate) {
        contractId = this.originalTemplate.contractId || '';
      }

      // Valida se o contractId está presente
      if (!contractId || contractId.trim() === '') {
        this.toastMessage = {
          title: 'Erro',
          color: 'bg-rose-500',
          message: 'É necessário selecionar um contrato',
        };
        this.showToastMessage();
        return;
      }

      const templateData = {
        name: formValue.name,
        triggerMoment: formValue.triggerMoment,
        isRequired: formValue.isRequired,
        contractId: contractId,
        fields,
      };

      console.log('=== DEBUG CHECKLIST TEMPLATE UPDATE ===');
      console.log('Form valid:', this.form.valid);
      console.log('ContractId control value:', contractIdControl?.value);
      console.log('ContractId from getRawValue:', formValue.contractId);
      console.log('Final contractId:', contractId);
      console.log('Template data completo:', templateData);
      console.log('Is Root User:', this.isRootUser);
      console.log('======================================');

      this.checklistService.editTemplate(this.templateId, templateData).subscribe({
        next: () => {
          this.toastMessage = this.successMessage;
          this.showToastMessage();
          setTimeout(() => {
            this.router.navigate(['/checklist-templates']);
          }, 2000);
        },
        error: (err) => {
          this.toastMessage = {
            ...this.errorMessage,
            message: err.error?.error || 'Erro ao atualizar template de checklist',
          };
          this.showToastMessage();
        },
      });
    } else {
      this.toastMessage = {
        title: 'Erro',
        color: 'bg-rose-500',
        message: 'Preencha todos os campos obrigatórios e adicione pelo menos um campo',
      };
      this.showToastMessage();
    }
  }
}

