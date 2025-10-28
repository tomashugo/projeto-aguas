import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { OrderService } from '../../services/order/order.service';
import { ContractService } from '../../services/contract/contract.service';
import { ConsumerUnitService } from '../../services/consumer-unit/consumer-unit.service';
import { ServiceTypeService } from '../../services/service-type/service-type.service';
import { StatusService } from '../../services/status/status.service';
import { ContractModel } from '../../interfaces/contract-model';
import { ConsumerUnitModel } from '../../interfaces/consumer-unit-model';
import { ServiceTypeModel } from '../../interfaces/service-type-model';
import { StatusModel } from '../../interfaces/status-model';
import { ToastMessage } from '../../interfaces/toast-message';
import { AdmHeaderComponent } from '../../ui/adm-header/adm-header.component';
import { AdmTabsModule } from '../../ui/adm-tabs/adm-tabs.module';
import { ToastMessageComponent } from '../../ui/toast-message/toast-message.component';
import { UserService } from '../../services/user/user.service';

export function toISODate(dateString: string): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toISOString();
}

export function fromISODate(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toISOString().split('T')[0];
}

@Component({
  selector: 'app-create-order',
  templateUrl: './create-order.component.html',
  styleUrl: './create-order.component.css',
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
export class CreateOrderComponent implements OnInit {
  history = window.history;
  contractData: ContractModel[] = [];
  consumerUnitData: ConsumerUnitModel[] = [];
  serviceTypeData: ServiceTypeModel[] = [];
  statusData: StatusModel[] = [];

  model = {
    number: '',
    openedAt: '',
    openedHour: '',
    closedAt: '',
    closedHour: '',
    origin: '',
    note: '',
    attachments: [] as string[],
    contractId: '',
    consumerUnitId: '',
    serviceTypeId: '',
    statusId: '',
  };

  showToast = false;
  redirect = '';

  toastMessage!: ToastMessage;

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Ordem de Serviço Criada',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao criar ordem de serviço',
  };

  constructor(
    private orderService: OrderService,
    private contractService: ContractService,
    private consumerUnitService: ConsumerUnitService,
    private serviceTypeService: ServiceTypeService,
    private statusService: StatusService,
    private userService: UserService,
    public router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    // Generate random order number
    this.model.number = this.generateOrderNumber();

    // Get user email from account data and set as origin
    const accountData = this.userService.getAccountData();
    if (accountData && accountData.email) {
      this.model.origin = accountData.email;
    }

    await this.contractService.list().subscribe({
      next: (res: any) => {
        res.contracts.forEach((item: ContractModel) => {
          this.contractData.push(item);
        });
      },
    });

    await this.consumerUnitService.list().subscribe({
      next: (res: any) => {
        res.consumerUnits.forEach((item: ConsumerUnitModel) => {
          this.consumerUnitData.push(item);
        });
      },
    });

    await this.serviceTypeService.list().subscribe({
      next: (res: any) => {
        res.serviceTypes.forEach((item: ServiceTypeModel) => {
          this.serviceTypeData.push(item);
        });
      },
    });

    await this.statusService.list().subscribe({
      next: (res: any) => {
        res.statuses.forEach((item: StatusModel) => {
          this.statusData.push(item);
        });

        // Set default status to "Aberto" (Open)
        const abertoStatus = this.statusData.find(
          (status) => status.name.toLowerCase() === 'aberto'
        );
        if (abertoStatus) {
          this.model.statusId = abertoStatus.id;
        }
      },
    });
  }

  generateOrderNumber(): string {
    const prefix = '1404';
    const randomDigits = Math.floor(Math.random() * 1000000)
      .toString()
      .padStart(6, '0');
    return prefix + randomDigits;
  }

  showToastMessage() {
    this.showToast = true;
    setTimeout(() => {
      this.showToast = false;
    }, 2000);
  }

  onSubmit(orderForm: any) {
    const number = this.model.number;
    const openedAt = this.model.openedAt
      ? toISODate(this.model.openedAt)
      : null;
    const openedHour = this.model.openedHour
      ? toISODate(this.model.openedHour)
      : null;
    const closedAt = this.model.closedAt
      ? toISODate(this.model.closedAt)
      : null;
    const closedHour = this.model.closedHour
      ? toISODate(this.model.closedHour)
      : null;
    const origin = this.model.origin || null;
    const note = this.model.note || null;
    const attachments = this.model.attachments;
    const contractId = this.model.contractId;
    const consumerUnitId = this.model.consumerUnitId || null;
    const serviceTypeId = this.model.serviceTypeId || null;
    const statusId = this.model.statusId || null;

    const orderData = {
      number,
      openedAt,
      openedHour,
      closedAt,
      closedHour,
      origin,
      note,
      attachments,
      contractId,
      consumerUnitId,
      serviceTypeId,
      statusId,
    };

    if (orderForm.valid) {
      this.orderService.create(orderData).subscribe({
        next: (res) => {
          this.toastMessage = this.successMessage;
          this.showToastMessage();
          setTimeout(() => {
            this.router.navigate(['/orders']);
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
