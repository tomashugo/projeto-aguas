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

  // Autocomplete properties
  consumerUnitSearchTerm: string = '';
  filteredConsumerUnits: ConsumerUnitModel[] = [];
  showConsumerUnitDropdown: boolean = false;

  contractSearchTerm: string = '';
  filteredContracts: ContractModel[] = [];
  showContractDropdown: boolean = false;
  selectedContractId: string = '';
  isRootUser = false;

  serviceTypeSearchTerm: string = '';
  filteredServiceTypes: ServiceTypeModel[] = [];
  showServiceTypeDropdown: boolean = false;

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
    // Check if user is root
    this.isRootUser = this.userService.isRootUser();

    // Generate random order number
    this.model.number = this.generateOrderNumber();

    // Get user email from account data and set as origin
    const accountData = this.userService.getAccountData();
    if (accountData && accountData.email) {
      this.model.origin = accountData.email;
    }

    if (this.isRootUser) {
      // Root users: load all contracts
      await this.contractService.list().subscribe({
        next: (res: any) => {
          res.contracts.forEach((item: ContractModel) => {
            this.contractData.push(item);
          });
          // Initialize filtered list
          this.filteredContracts = this.contractData;
        },
      });
    } else {
      // Non-root users: pre-fill contract from account data
      if (accountData && accountData.contractId) {
        this.model.contractId = accountData.contractId;
        this.selectedContractId = accountData.contractId;

        // If we have full contract data from account, use it
        if (accountData.contract) {
          this.contractData.push(accountData.contract);
          this.contractSearchTerm =
            accountData.contract.number +
            ' - ' +
            accountData.contract.contractor;
        } else {
          // Fetch contract details to show "number - contractor" format
          this.contractService.getById(accountData.contractId).subscribe({
            next: (res: any) => {
              const contract = res.contract;
              if (contract) {
                this.contractData.push(contract);
                this.contractSearchTerm =
                  contract.number + ' - ' + contract.contractor;
              } else {
                // Fallback minimal object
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
                this.contractSearchTerm =
                  accountData.contractId + ' - ' + accountData.contractId;
              }
              this.filteredContracts = this.contractData;
            },
            error: () => {
              // Fallback minimal object on error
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
              this.contractSearchTerm =
                accountData.contractId + ' - ' + accountData.contractId;
              this.filteredContracts = this.contractData;
            },
          });
        }
        // Initialize filtered list (for case with data in account)
        if (this.contractData.length) {
          this.filteredContracts = this.contractData;
        }
      } else {
        console.error('ContractId not found in account data');
        this.toastMessage = {
          title: 'Erro',
          color: 'bg-rose-500',
          message: 'ContractId não encontrado nos dados da conta',
        };
        this.showToastMessage();
      }
    }

    await this.consumerUnitService.list().subscribe({
      next: (res: any) => {
        res.consumerUnits.forEach((item: ConsumerUnitModel) => {
          this.consumerUnitData.push(item);
        });
        // If non-root and contract is already selected, pre-filter consumer units
        if (!this.isRootUser && this.selectedContractId) {
          this.filteredConsumerUnits = this.consumerUnitData.filter(
            (unit) => unit.contractId === this.selectedContractId
          );
        } else {
          // Initialize filtered list to empty since no contract is selected yet
          this.filteredConsumerUnits = [];
        }
      },
    });

    await this.serviceTypeService.list().subscribe({
      next: (res: any) => {
        res.serviceTypes.forEach((item: ServiceTypeModel) => {
          this.serviceTypeData.push(item);
        });
        // If non-root and contract is already selected, pre-filter service types
        if (!this.isRootUser && this.selectedContractId) {
          this.filteredServiceTypes = this.serviceTypeData.filter(
            (serviceType) => serviceType.contractId === this.selectedContractId
          );
        } else {
          // Initialize filtered list to empty since no contract is selected yet
          this.filteredServiceTypes = [];
        }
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

  // Autocomplete methods
  filterConsumerUnits(): void {
    // Only filter if a contract is selected
    if (!this.selectedContractId) {
      this.filteredConsumerUnits = [];
      this.showConsumerUnitDropdown = false;
      return;
    }

    // Filter by contract first
    const unitsForContract = this.consumerUnitData.filter(
      (unit) => unit.contractId === this.selectedContractId
    );

    if (this.consumerUnitSearchTerm.trim() === '') {
      this.filteredConsumerUnits = unitsForContract;
    } else {
      const searchLower = this.consumerUnitSearchTerm.toLowerCase();
      this.filteredConsumerUnits = unitsForContract.filter((unit) =>
        unit.installation.toLowerCase().includes(searchLower)
      );
    }
    this.showConsumerUnitDropdown =
      this.filteredConsumerUnits.length > 0 ||
      this.consumerUnitSearchTerm.trim() !== '';
  }

  // Check if consumer unit is valid
  isConsumerUnitValid(): boolean {
    if (!this.consumerUnitSearchTerm) return true; // Valid if empty (optional field)
    return this.consumerUnitData.some(
      (unit) =>
        unit.contractId === this.selectedContractId &&
        unit.installation.toLowerCase() ===
          this.consumerUnitSearchTerm.toLowerCase()
    );
  }

  selectConsumerUnit(unit: ConsumerUnitModel): void {
    this.model.consumerUnitId = unit.id;
    this.consumerUnitSearchTerm = unit.installation;
    this.showConsumerUnitDropdown = false;
  }

  onConsumerUnitFocus(): void {
    if (!this.selectedContractId) {
      this.filteredConsumerUnits = [];
      this.showConsumerUnitDropdown = false;
      return;
    }
    // Filter by contract when focusing
    this.filteredConsumerUnits = this.consumerUnitData.filter(
      (unit) => unit.contractId === this.selectedContractId
    );
    this.showConsumerUnitDropdown = true;
  }

  onConsumerUnitBlur(): void {
    setTimeout(() => {
      this.showConsumerUnitDropdown = false;
    }, 200);
  }

  // Contract autocomplete methods
  filterContracts(): void {
    if (this.contractSearchTerm.trim() === '') {
      this.filteredContracts = this.contractData;
    } else {
      const searchLower = this.contractSearchTerm.toLowerCase();
      this.filteredContracts = this.contractData.filter((contract) =>
        (contract.number + ' - ' + contract.contractor)
          .toLowerCase()
          .includes(searchLower)
      );
    }
    this.showContractDropdown =
      this.filteredContracts.length > 0 ||
      this.contractSearchTerm.trim() !== '';
  }

  selectContract(contract: ContractModel): void {
    this.model.contractId = contract.id;
    this.selectedContractId = contract.id;
    this.contractSearchTerm = contract.number + ' - ' + contract.contractor;
    this.showContractDropdown = false;

    // Clear service type when contract changes
    this.serviceTypeSearchTerm = '';
    this.model.serviceTypeId = '';

    // Clear consumer unit when contract changes
    this.consumerUnitSearchTerm = '';
    this.model.consumerUnitId = '';

    // Filter consumer units by selected contract
    this.filteredConsumerUnits = this.consumerUnitData.filter(
      (unit) => unit.contractId === this.selectedContractId
    );

    // Filter service types by selected contract
    this.filteredServiceTypes = this.serviceTypeData.filter(
      (serviceType) => serviceType.contractId === this.selectedContractId
    );
  }

  onContractFocus(): void {
    this.filteredContracts = this.contractData;
    this.showContractDropdown = true;
  }

  onContractBlur(): void {
    setTimeout(() => {
      this.showContractDropdown = false;
    }, 200);
  }

  // Check if contract is valid
  isContractValid(): boolean {
    if (!this.contractSearchTerm) return false; // Invalid if empty (required field)
    // For non-root users the contract is pre-selected and disabled
    if (!this.isRootUser) return true;
    return this.contractData.some(
      (contract) =>
        (contract.number + ' - ' + contract.contractor).toLowerCase() ===
        this.contractSearchTerm.toLowerCase()
    );
  }

  // Service Type autocomplete methods
  filterServiceTypes(): void {
    // Only filter if a contract is selected
    if (!this.selectedContractId) {
      this.filteredServiceTypes = [];
      this.showServiceTypeDropdown = false;
      return;
    }

    // Filter by contract first
    const serviceTypesForContract = this.serviceTypeData.filter(
      (serviceType) => serviceType.contractId === this.selectedContractId
    );

    if (this.serviceTypeSearchTerm.trim() === '') {
      this.filteredServiceTypes = serviceTypesForContract;
    } else {
      const searchLower = this.serviceTypeSearchTerm.toLowerCase();
      this.filteredServiceTypes = serviceTypesForContract.filter(
        (serviceType) => serviceType.name.toLowerCase().includes(searchLower)
      );
    }
    this.showServiceTypeDropdown =
      this.filteredServiceTypes.length > 0 ||
      this.serviceTypeSearchTerm.trim() !== '';
  }

  selectServiceType(serviceType: ServiceTypeModel): void {
    this.model.serviceTypeId = serviceType.id;
    this.serviceTypeSearchTerm = serviceType.name;
    this.showServiceTypeDropdown = false;
  }

  onServiceTypeFocus(): void {
    if (!this.selectedContractId) {
      this.filteredServiceTypes = [];
      this.showServiceTypeDropdown = false;
      return;
    }
    // Filter by contract when focusing
    this.filteredServiceTypes = this.serviceTypeData.filter(
      (serviceType) => serviceType.contractId === this.selectedContractId
    );
    this.showServiceTypeDropdown = true;
  }

  onServiceTypeBlur(): void {
    setTimeout(() => {
      this.showServiceTypeDropdown = false;
    }, 200);
  }

  // Check if service type is valid
  isServiceTypeValid(): boolean {
    if (!this.serviceTypeSearchTerm) return true; // Valid if empty (optional field)

    // Check if the service type exists for the selected contract
    return this.serviceTypeData.some(
      (serviceType) =>
        serviceType.contractId === this.selectedContractId &&
        serviceType.name.toLowerCase() ===
          this.serviceTypeSearchTerm.toLowerCase()
    );
  }

  // Check if service type field should be disabled
  isServiceTypeFieldDisabled(): boolean {
    return !this.selectedContractId;
  }

  // Check if consumer unit field should be disabled
  isConsumerUnitFieldDisabled(): boolean {
    return !this.selectedContractId;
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
