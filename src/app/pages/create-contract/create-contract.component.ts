import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { PlanModel } from 'src/app/interfaces/plan-model';
import { ToastMessage } from 'src/app/interfaces/toast-message';
import { ContractService } from 'src/app/services/contract/contract.service';
import { PlanService } from 'src/app/services/plan/plan.service';
import { AdmHeaderComponent } from 'src/app/ui/adm-header/adm-header.component';
import { AdmTabsComponent } from 'src/app/ui/adm-tabs/adm-tabs.component';
import { ToastMessageComponent } from 'src/app/ui/toast-message/toast-message.component';
import { LucideAngularModule } from 'lucide-angular';

export function toISODate(dateStr: string): string {
  if (!dateStr) return '';

  const [year, month, day] = dateStr.split('-').map(Number);

  if (!day || !month || !year) {
    throw new Error(`Data inválida: "${dateStr}"`);
  }

  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toISOString();
}

@Component({
  selector: 'app-contract',
  templateUrl: './create-contract.component.html',
  styleUrl: './create-contract.component.css',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AdmHeaderComponent,
    AdmTabsComponent,
    ToastMessageComponent,
    LucideAngularModule,
  ],
})
export class CreateContractComponent implements OnInit {
  history = window.history;

  planData: PlanModel[] = [];

  model = {
    contractor: '',
    cnpj: '',
    cpf: '',
    alias: '',
    startValidity: '',
    endValidity: '',
    statusText: '',
    planId: '',
  };

  showToast = false;
  redirect = '';

  toastMessage!: ToastMessage;

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Contrato Criado',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao criar o contrato',
  };

  constructor(
    private contractService: ContractService,
    private planService: PlanService
  ) {}

  async ngOnInit(): Promise<void> {
    await this.planService.list().subscribe({
      next: (res: any) => {
        res.plans.forEach((item: PlanModel) => {
          this.planData.push(item);
        });
      },
    });
  }

  showToastMessage() {
    this.showToast = true;
    setTimeout(() => {
      this.showToast = false;
    }, 2000);
  }

  onSubmit(contractForm: any) {
    const contractor = this.model.contractor;
    const cnpj = this.model.cnpj;
    const cpf = this.model.cpf;
    const alias = this.model.alias;
    const startValidity = toISODate(this.model.startValidity);
    const endValidity = toISODate(this.model.endValidity);
    const statusText = this.model.statusText;
    const planId = this.model.planId;

    const contractData = {
      contractor,
      cnpj,
      cpf,
      alias,
      startValidity,
      endValidity,
      statusText,
      planId,
    };

    if (contractForm.valid) {
      this.contractService.create(contractData).subscribe({
        next: (res) => {
          this.toastMessage = this.successMessage;
          this.showToastMessage();
        },
        error: (err) => {
          this.toastMessage = this.errorMessage;
          this.errorMessage.message = err.error.error;
          this.showToastMessage();
        },
      });
    } else {
      alert('Form is invalid');
    }
  }
}
