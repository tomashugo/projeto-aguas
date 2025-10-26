import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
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

export function fromISODate(isoString: string): string {
  if (!isoString) return '';

  const date = new Date(isoString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

@Component({
  selector: 'app-edit-contract',
  templateUrl: './edit-contract.component.html',
  styleUrl: './edit-contract.component.css',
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
export class EditContractComponent implements OnInit {
  history = window.history;

  planData: PlanModel[] = [];
  contractId: string = '';

  model = {
    id: '',
    contractor: '',
    cnpj: '',
    cpf: '',
    alias: '',
    startValidity: '',
    endValidity: '',
    statusText: 'Ativo',
    planId: '',
  };

  showToast = false;
  redirect = '';

  toastMessage!: ToastMessage;

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Contrato Atualizado',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao atualizar o contrato',
  };

  constructor(
    private contractService: ContractService,
    private planService: PlanService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    // Get contract ID from route params
    this.contractId = this.route.snapshot.paramMap.get('id') || '';

    // Load plans
    await this.planService.list().subscribe({
      next: (res: any) => {
        res.plans.forEach((item: PlanModel) => {
          this.planData.push(item);
        });
      },
    });

    // Load contract data
    this.contractService.getById(this.contractId).subscribe({
      next: (res: any) => {
        const contract = res.contract;
        this.model.id = contract.id;
        this.model.contractor = contract.contractor;
        this.model.cnpj = contract.cnpj;
        this.model.cpf = contract.cpf;
        this.model.alias = contract.alias;
        this.model.startValidity = fromISODate(contract.startValidity);
        this.model.endValidity = fromISODate(contract.endValidity);
        this.model.statusText = contract.statusText;
        this.model.planId = contract.planId;
      },
      error: (err) => {
        console.error('Error loading contract:', err);
        this.router.navigate(['/contracts']);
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
    const id = this.model.id;
    const contractor = this.model.contractor;
    const cnpj = this.model.cnpj;
    const cpf = this.model.cpf;
    const alias = this.model.alias;
    const startValidity = toISODate(this.model.startValidity);
    const endValidity = toISODate(this.model.endValidity);
    const statusText = this.model.statusText;
    const planId = this.model.planId;

    const contractData = {
      id,
      contractor,
      cnpj,
      cpf,
      alias,
      startValidity,
      endValidity,
      statusText,
      planId,
    };

    console.log(contractData);

    if (contractForm.valid) {
      this.contractService.update(this.contractId, contractData).subscribe({
        next: (res) => {
          this.toastMessage = this.successMessage;
          this.showToastMessage();
          setTimeout(() => {
            this.router.navigate(['/contracts']);
          }, 2000);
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
