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

    await this.businessPartnerService.list().subscribe({
      next: (res: any) => {
        res.businessPartners.forEach((item: BusinessPartnerModel) => {
          this.businessPartnerData.push(item);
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
