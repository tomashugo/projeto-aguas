import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideAngularModule, CircleChevronLeft, Save } from 'lucide-angular';
import { ContractModel } from 'src/app/interfaces/contract-model';
import { ToastMessage } from 'src/app/interfaces/toast-message';
import { BusinessPartnerService } from 'src/app/services/business-partner/business-partner.service';
import { ContractService } from 'src/app/services/contract/contract.service';
import { AdmHeaderComponent } from 'src/app/ui/adm-header/adm-header.component';
import { AdmTabsModule } from 'src/app/ui/adm-tabs/adm-tabs.module';
import { ToastMessageComponent } from 'src/app/ui/toast-message/toast-message.component';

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
  selector: 'app-create-business-partner',
  templateUrl: './create-business-partner.component.html',
  styleUrl: './create-business-partner.component.css',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LucideAngularModule,
    AdmHeaderComponent,
    AdmTabsModule,
    ToastMessageComponent,
  ],
})
export class CreateBusinessPartnerComponent implements OnInit {
  history = window.history;

  contractData: ContractModel[] = [];

  model = {
    name: '',
    cpf: '',
    cnpj: '',
    birthDate: '',
    address: '',
    cep: '',
    email: '',
    phone: '',
    contractId: '',
  };

  showToast = false;
  redirect = '';

  toastMessage!: ToastMessage;

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Parceiro de Negócio Criado',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao criar parceiro de negócio',
  };

  constructor(
    private businessPartnerService: BusinessPartnerService,
    private contractService: ContractService,
    public router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    await this.contractService.list().subscribe({
      next: (res: any) => {
        res.contracts.forEach((item: ContractModel) => {
          this.contractData.push(item);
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

  onSubmit(businessPartnerForm: any) {
    const name = this.model.name;
    const cpf = this.model.cpf || null;
    const cnpj = this.model.cnpj || null;
    const birthDate = this.model.birthDate
      ? toISODate(this.model.birthDate)
      : null;
    const address = this.model.address || null;
    const cep = this.model.cep || null;
    const email = this.model.email || null;
    const phone = this.model.phone || null;
    const contractId = this.model.contractId;

    const businessPartnerData = {
      name,
      cpf,
      cnpj,
      birthDate,
      address,
      cep,
      email,
      phone,
      contractId,
    };

    if (businessPartnerForm.valid) {
      this.businessPartnerService.create(businessPartnerData).subscribe({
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
