import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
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
  selector: 'app-edit-order',
  templateUrl: './edit-order.component.html',
  styleUrl: './edit-order.component.css',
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
export class EditOrderComponent implements OnInit {
  history = window.history;
  contractData: ContractModel[] = [];
  consumerUnitData: ConsumerUnitModel[] = [];
  serviceTypeData: ServiceTypeModel[] = [];
  statusData: StatusModel[] = [];
  orderId: string = '';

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
    message: 'Ordem de Serviço Atualizada',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao atualizar ordem de serviço',
  };

  constructor(
    private orderService: OrderService,
    private contractService: ContractService,
    private consumerUnitService: ConsumerUnitService,
    private serviceTypeService: ServiceTypeService,
    private statusService: StatusService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    // Get order ID from route params
    this.orderId = this.route.snapshot.paramMap.get('id') || '';

    // Load contracts
    await this.contractService.list().subscribe({
      next: (res: any) => {
        res.contracts.forEach((item: ContractModel) => {
          this.contractData.push(item);
        });
      },
    });

    // Load consumer units
    await this.consumerUnitService.list().subscribe({
      next: (res: any) => {
        res.consumerUnits.forEach((item: ConsumerUnitModel) => {
          this.consumerUnitData.push(item);
        });
      },
    });

    // Load service types
    await this.serviceTypeService.list().subscribe({
      next: (res: any) => {
        res.serviceTypes.forEach((item: ServiceTypeModel) => {
          this.serviceTypeData.push(item);
        });
      },
    });

    // Load statuses
    await this.statusService.list().subscribe({
      next: (res: any) => {
        res.statuses.forEach((item: StatusModel) => {
          this.statusData.push(item);
        });
      },
    });

    // Load order data
    this.orderService.getById(this.orderId).subscribe({
      next: (res: any) => {
        const order = res.order;
        this.model.number = order.number;
        this.model.openedAt = order.openedAt ? fromISODate(order.openedAt) : '';
        this.model.openedHour = order.openedHour
          ? fromISODate(order.openedHour)
          : '';
        this.model.closedAt = order.closedAt ? fromISODate(order.closedAt) : '';
        this.model.closedHour = order.closedHour
          ? fromISODate(order.closedHour)
          : '';
        this.model.origin = order.origin || '';
        this.model.note = order.note || '';
        this.model.attachments = order.attachments || [];
        this.model.contractId = order.contractId;
        this.model.consumerUnitId = order.consumerUnitId || '';
        this.model.serviceTypeId = order.serviceTypeId || '';
        this.model.statusId = order.statusId || '';
      },
      error: (err) => {
        console.error('Error loading order:', err);
        this.router.navigate(['/orders']);
      },
    });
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
      this.orderService.update(this.orderId, orderData).subscribe({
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
