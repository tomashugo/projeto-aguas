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
  ],
})
export class EditChecklistTemplateComponent implements OnInit {
  history = window.history;
  form!: FormGroup;
  contractData: ContractModel[] = [];
  isRootUser = false;
  templateId = '';
  loading = true;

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
    order = 1
  ): FormGroup {
    return this.fb.group({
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
    if (this.fields.length > 1) {
      this.fields.removeAt(index);
      this.updateFieldOrders();
    }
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

        this.form.patchValue({
          name: template.name,
          triggerMoment: template.triggerMoment,
          isRequired: template.isRequired,
          contractId: template.contractId,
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
              field.order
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
    this.isRootUser = this.userService.isRootUser();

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

      const formValue = this.form.value;

      // Prepara os campos para envio
      const fields = formValue.fields.map((field: any, index: number) => ({
        label: field.label,
        fieldType: field.fieldType,
        options:
          field.fieldType === 'LIST'
            ? field.options
                .split(',')
                .map((opt: string) => opt.trim())
                .filter((opt: string) => opt !== '')
            : [],
        order: index + 1,
      }));

      const templateData = {
        name: formValue.name,
        triggerMoment: formValue.triggerMoment,
        isRequired: formValue.isRequired,
        contractId: formValue.contractId,
        fields,
      };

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

