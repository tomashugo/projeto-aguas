import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { WarehouseService } from '../../services/warehouse/warehouse.service';
import { ContractService } from '../../services/contract/contract.service';
import { ContractModel } from '../../interfaces/contract-model';
import { ToastMessage } from '../../interfaces/toast-message';
import { UserService } from '../../services/user/user.service';
import { AdmHeaderComponent } from '../../ui/adm-header/adm-header.component';
import { MaterialsTabsModule } from '../../ui/materials-tabs/materials-tabs.module';
import { ToastMessageComponent } from '../../ui/toast-message/toast-message.component';

@Component({
  selector: 'app-edit-warehouse',
  templateUrl: './edit-warehouse.component.html',
  styleUrl: './edit-warehouse.component.css',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LucideAngularModule,
    AdmHeaderComponent,
    MaterialsTabsModule,
    ToastMessageComponent,
  ],
})
export class EditWarehouseComponent implements OnInit {
  history = window.history;
  contractData: ContractModel[] = [];
  warehouseId: string = '';
  isRootUser = false;

  model = {
    id: '',
    name: '',
    address: '',
    contractId: '',
  };

  showToast = false;
  redirect = '';

  toastMessage!: ToastMessage;

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Almoxarifado Atualizado',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao atualizar almoxarifado',
  };

  constructor(
    private warehouseService: WarehouseService,
    private contractService: ContractService,
    private userService: UserService,
    private route: ActivatedRoute,
    public router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    this.warehouseId = this.route.snapshot.paramMap.get('id') || '';
    this.isRootUser = this.userService.isRootUser();

    if (this.isRootUser) {
      await this.contractService.list().subscribe({
        next: (res: any) => {
          if (res.contracts && Array.isArray(res.contracts)) {
            res.contracts.forEach((item: ContractModel) => {
              this.contractData.push(item);
            });
          }
        },
      });
    } else {
      const accountData = this.userService.getAccountData();
      if (accountData && accountData.contractId) {
        await this.contractService.list().subscribe({
          next: (res: any) => {
            if (res.contracts && Array.isArray(res.contracts)) {
              const contract = res.contracts.find(
                (c: ContractModel) => c.id === accountData.contractId
              );
              if (contract) {
                this.contractData.push(contract);
              }
            }
          },
        });
      }
    }

    this.warehouseService.getById(this.warehouseId).subscribe({
      next: (res: any) => {
        const warehouse = res.warehouse;
        this.model.id = warehouse.id;
        this.model.name = warehouse.name || '';
        this.model.address = warehouse.address || '';
        this.model.contractId = warehouse.contractId || '';
      },
      error: (err) => {
        console.error('Error loading warehouse:', err);
        this.router.navigate(['/warehouses']);
      },
    });
  }

  showToastMessage() {
    this.showToast = true;
    setTimeout(() => {
      this.showToast = false;
    }, 2000);
  }

  onSubmit(warehouseForm: any) {
    const id = this.model.id;
    const name = this.model.name;
    const address = this.model.address || null;
    const contractId = this.model.contractId;

    const warehouseData = {
      name,
      address,
      contractId,
    };

    if (warehouseForm.valid) {
      this.warehouseService.update(this.warehouseId, warehouseData).subscribe({
        next: (res) => {
          this.toastMessage = this.successMessage;
          this.redirect = '/warehouses';
          this.showToast = true;
          setTimeout(() => {
            this.showToast = false;
            this.router.navigate(['/warehouses']);
          }, 2000);
        },
        error: (err) => {
          this.toastMessage = this.errorMessage;
          this.errorMessage.message = err.error?.error || 'Erro ao atualizar almoxarifado';
          this.redirect = '';
          this.showToast = true;
          setTimeout(() => {
            this.showToast = false;
          }, 2000);
        },
      });
    } else {
      alert('Formulário inválido');
    }
  }
}

