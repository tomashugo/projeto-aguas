import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LucideAngularModule, CircleChevronLeft, Save } from 'lucide-angular';
import { ContractModel } from 'src/app/interfaces/contract-model';
import { ToastMessage } from 'src/app/interfaces/toast-message';
import { BusinessPartnerService } from 'src/app/services/business-partner/business-partner.service';
import { ContractService } from 'src/app/services/contract/contract.service';
import { UserService } from 'src/app/services/user/user.service';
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

export function fromISODate(isoString: string): string {
  if (!isoString) return '';

  // Extract just the date part (YYYY-MM-DD) to avoid timezone issues
  const datePart = isoString.split('T')[0];
  return datePart;
}

@Component({
  selector: 'app-edit-business-partner',
  templateUrl: './edit-business-partner.component.html',
  styleUrl: './edit-business-partner.component.css',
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
export class EditBusinessPartnerComponent implements OnInit {
  history = window.history;

  contractData: ContractModel[] = [];
  isRootUser = false;
  businessPartnerId: string = '';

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
    message: 'Parceiro de Negócio Atualizado',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao atualizar parceiro de negócio',
  };

  constructor(
    private businessPartnerService: BusinessPartnerService,
    private contractService: ContractService,
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    // Get business partner ID from route params
    this.businessPartnerId = this.route.snapshot.paramMap.get('id') || '';

    this.isRootUser = this.userService.isRootUser();

    if (this.isRootUser) {
      // Para usuários root, carregar lista de contratos
      await this.contractService.list().subscribe({
        next: (res: any) => {
          res.contracts.forEach((item: ContractModel) => {
            this.contractData.push(item);
          });
        },
        error: (err) => {
          console.error('Erro ao carregar contratos:', err);
        },
      });
    } else {
      // Para usuários não-root, usar informações do contrato nos dados da conta
      const accountData = this.userService.getAccountData();
      if (accountData && accountData.contractId) {
        // Se houver informações completas do contrato nos dados da conta, usá-las
        if (accountData.contract) {
          this.contractData.push(accountData.contract);
        } else {
          // Caso contrário, criar um objeto mínimo com o contractId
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
      } else {
        console.error('ContractId não encontrado nos dados da conta');
        this.toastMessage = {
          title: 'Erro',
          color: 'bg-rose-500',
          message: 'ContractId não encontrado nos dados da conta',
        };
        this.showToastMessage();
      }
    }

    // Load business partner data
    this.businessPartnerService.getById(this.businessPartnerId).subscribe({
      next: (res: any) => {
        const businessPartner = res.businessPartner;
        this.model.name = businessPartner.name;
        this.model.cpf = businessPartner.cpf || '';
        this.model.cnpj = businessPartner.cnpj || '';
        this.model.birthDate = businessPartner.birthDate
          ? fromISODate(businessPartner.birthDate)
          : '';
        this.model.address = businessPartner.address || '';
        this.model.cep = businessPartner.cep || '';
        this.model.email = businessPartner.email || '';
        this.model.phone = businessPartner.phone || '';
        this.model.contractId = businessPartner.contractId;
      },
      error: (err) => {
        console.error('Error loading business partner:', err);
        this.router.navigate(['/business-partners']);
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
      this.businessPartnerService
        .update(this.businessPartnerId, businessPartnerData)
        .subscribe({
          next: (res) => {
            this.toastMessage = this.successMessage;
            this.showToastMessage();
            setTimeout(() => {
              this.router.navigate(['/business-partners']);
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
