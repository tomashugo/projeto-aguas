import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { ConsumerUnitService } from '../../services/consumer-unit/consumer-unit.service';
import { ContractService } from '../../services/contract/contract.service';
import { BusinessPartnerService } from '../../services/business-partner/business-partner.service';
import { ConsumerUnitData } from '../../interfaces/consumer-unit-data';
import { ContractModel } from '../../interfaces/contract-model';
import { BusinessPartnerModel } from '../../interfaces/business-partner-model';
import { ToastMessage } from '../../interfaces/toast-message';
import { UserService } from '../../services/user/user.service';
import { AdmHeaderComponent } from '../../ui/adm-header/adm-header.component';
import { AdmTabsModule } from '../../ui/adm-tabs/adm-tabs.module';
import { ToastMessageComponent } from '../../ui/toast-message/toast-message.component';

@Component({
  selector: 'app-create-consumer-unit',
  templateUrl: './create-consumer-unit.component.html',
  styleUrl: './create-consumer-unit.component.css',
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
export class CreateConsumerUnitComponent implements OnInit {
  history = window.history;
  contractData: ContractModel[] = [];
  businessPartnerData: BusinessPartnerModel[] = [];
  filteredBusinessPartners: BusinessPartnerModel[] = [];
  isRootUser = false;

  model = {
    installation: '',
    address: '',
    cep: '',
    latitude: null as number | null,
    longitude: null as number | null,
    meter: '',
    contractId: '',
    partnerId: '',
  };

  showToast = false;
  redirect = '';

  toastMessage!: ToastMessage;

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Unidade Consumidora Criada',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao criar unidade consumidora',
  };

  constructor(
    private consumerUnitService: ConsumerUnitService,
    private contractService: ContractService,
    private businessPartnerService: BusinessPartnerService,
    private userService: UserService,
    public router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    this.isRootUser = this.userService.isRootUser();

    if (this.isRootUser) {
      await this.contractService.list().subscribe({
        next: (res: any) => {
          res.contracts.forEach((item: ContractModel) => {
            this.contractData.push(item);
          });
        },
      });
    } else {
      const accountData = this.userService.getAccountData();
      if (accountData && accountData.contractId) {
        // Pre-select contract for non-root users
        this.model.contractId = accountData.contractId;
        if (accountData.contract) {
          this.contractData.push(accountData.contract);
        } else {
          // Minimal contract entry so the select shows at least an option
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
      }
    }

    await this.businessPartnerService.list().subscribe({
      next: (res: any) => {
        res.businessPartners.forEach((item: BusinessPartnerModel) => {
          this.businessPartnerData.push(item);
        });
        // Initialize filtered partners: if non-root, filter by preselected contract
        if (!this.isRootUser && this.model.contractId) {
          this.filteredBusinessPartners = this.businessPartnerData.filter(
            (p) => p.contractId === this.model.contractId
          );
        } else {
          this.filteredBusinessPartners = this.businessPartnerData;
        }
      },
    });
  }

  onContractChange(): void {
    if (this.model.contractId) {
      this.filteredBusinessPartners = this.businessPartnerData.filter(
        (p) => p.contractId === this.model.contractId
      );
      // Reset partner when contract changes
      this.model.partnerId = '';
    } else {
      this.filteredBusinessPartners = [];
      this.model.partnerId = '';
    }
  }

  showToastMessage() {
    this.showToast = true;
    setTimeout(() => {
      this.showToast = false;
    }, 2000);
  }

  onSubmit(consumerUnitForm: any) {
    const installation = this.model.installation;
    const address = this.model.address || null;
    const cep = this.model.cep || null;
    const latitude = this.model.latitude;
    const longitude = this.model.longitude;
    const meter = this.model.meter || null;
    const contractId = this.model.contractId;
    const partnerId = this.model.partnerId || null;

    const consumerUnitData = {
      installation,
      address,
      cep,
      latitude,
      longitude,
      meter,
      contractId,
      partnerId,
    };

    if (consumerUnitForm.valid) {
      this.consumerUnitService.create(consumerUnitData).subscribe({
        next: (res) => {
          this.toastMessage = this.successMessage;
          this.showToastMessage();
          setTimeout(() => {
            this.router.navigate(['/consumer-units']);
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
