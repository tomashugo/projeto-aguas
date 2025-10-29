import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { ConsumerUnitService } from '../../services/consumer-unit/consumer-unit.service';
import { ContractService } from '../../services/contract/contract.service';
import { BusinessPartnerService } from '../../services/business-partner/business-partner.service';
import { ContractModel } from '../../interfaces/contract-model';
import { BusinessPartnerModel } from '../../interfaces/business-partner-model';
import { ToastMessage } from '../../interfaces/toast-message';
import { UserService } from '../../services/user/user.service';
import { AdmHeaderComponent } from '../../ui/adm-header/adm-header.component';
import { AdmTabsComponent } from '../../ui/adm-tabs/adm-tabs.component';
import { ToastMessageComponent } from '../../ui/toast-message/toast-message.component';

@Component({
  selector: 'app-edit-consumer-unit',
  templateUrl: './edit-consumer-unit.component.html',
  styleUrl: './edit-consumer-unit.component.css',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LucideAngularModule,
    AdmHeaderComponent,
    AdmTabsComponent,
    ToastMessageComponent,
  ],
})
export class EditConsumerUnitComponent implements OnInit {
  history = window.history;
  contractData: ContractModel[] = [];
  businessPartnerData: BusinessPartnerModel[] = [];
  filteredBusinessPartners: BusinessPartnerModel[] = [];
  consumerUnitId: string = '';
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
    message: 'Unidade Consumidora Atualizada',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao atualizar unidade consumidora',
  };

  constructor(
    private consumerUnitService: ConsumerUnitService,
    private contractService: ContractService,
    private businessPartnerService: BusinessPartnerService,
    private userService: UserService,
    private route: ActivatedRoute,
    public router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    // Get consumer unit ID from route params
    this.consumerUnitId = this.route.snapshot.paramMap.get('id') || '';

    this.isRootUser = this.userService.isRootUser();

    if (this.isRootUser) {
      // Load contracts for root users
      await this.contractService.list().subscribe({
        next: (res: any) => {
          res.contracts.forEach((item: ContractModel) => {
            this.contractData.push(item);
          });
        },
      });
    } else {
      // For non-root, use contract info from account data
      const accountData = this.userService.getAccountData();
      if (accountData && accountData.contractId) {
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
      } else {
        console.error('ContractId não encontrado nos dados da conta');
      }
    }

    // Load business partners
    await this.businessPartnerService.list().subscribe({
      next: (res: any) => {
        res.businessPartners.forEach((item: BusinessPartnerModel) => {
          this.businessPartnerData.push(item);
        });
        this.filteredBusinessPartners = this.businessPartnerData;
      },
    });

    // Load consumer unit data
    this.consumerUnitService.getById(this.consumerUnitId).subscribe({
      next: (res: any) => {
        const consumerUnit = res.consumerUnit;
        this.model.installation = consumerUnit.installation;
        this.model.address = consumerUnit.address || '';
        this.model.cep = consumerUnit.cep || '';
        this.model.latitude = consumerUnit.latitude;
        this.model.longitude = consumerUnit.longitude;
        this.model.meter = consumerUnit.meter || '';
        this.model.contractId = consumerUnit.contractId;
        this.model.partnerId = consumerUnit.partnerId || '';

        // After model is set, filter partners by contract
        this.filterPartnersByContract(this.model.contractId);
      },
      error: (err) => {
        console.error('Error loading consumer unit:', err);
        this.router.navigate(['/consumer-units']);
      },
    });
  }

  filterPartnersByContract(contractId: string): void {
    if (contractId) {
      this.filteredBusinessPartners = this.businessPartnerData.filter(
        (p) => p.contractId === contractId
      );
      // If current partner is not part of filtered list, clear it
      if (
        this.model.partnerId &&
        !this.filteredBusinessPartners.some(
          (p) => p.id === this.model.partnerId
        )
      ) {
        this.model.partnerId = '';
      }
    } else {
      this.filteredBusinessPartners = [];
      this.model.partnerId = '';
    }
  }

  onContractChange(): void {
    this.filterPartnersByContract(this.model.contractId);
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
      this.consumerUnitService
        .update(this.consumerUnitId, consumerUnitData)
        .subscribe({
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
