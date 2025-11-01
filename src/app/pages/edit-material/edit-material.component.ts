import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { MaterialService } from '../../services/material/material.service';
import { ContractService } from '../../services/contract/contract.service';
import { ContractModel } from '../../interfaces/contract-model';
import { ToastMessage } from '../../interfaces/toast-message';
import { UserService } from '../../services/user/user.service';
import { AdmHeaderComponent } from '../../ui/adm-header/adm-header.component';
import { MaterialsTabsModule } from '../../ui/materials-tabs/materials-tabs.module';
import { ToastMessageComponent } from '../../ui/toast-message/toast-message.component';

@Component({
  selector: 'app-edit-material',
  templateUrl: './edit-material.component.html',
  styleUrl: './edit-material.component.css',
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
export class EditMaterialComponent implements OnInit {
  history = window.history;
  contractData: ContractModel[] = [];
  materialId: string = '';
  isRootUser = false;

  model = {
    id: '',
    name: '',
    description: '',
    unit: '',
    contractId: '',
  };

  showToast = false;
  redirect = '';

  toastMessage!: ToastMessage;

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Material Atualizado',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao atualizar material',
  };

  constructor(
    private materialService: MaterialService,
    private contractService: ContractService,
    private userService: UserService,
    private route: ActivatedRoute,
    public router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    this.materialId = this.route.snapshot.paramMap.get('id') || '';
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

    this.materialService.getById(this.materialId).subscribe({
      next: (res: any) => {
        const material = res.material;
        this.model.id = material.id;
        this.model.name = material.name || '';
        this.model.description = material.description || '';
        this.model.unit = material.unit || '';
        this.model.contractId = material.contractId || '';
      },
      error: (err) => {
        console.error('Error loading material:', err);
        this.router.navigate(['/materials/list']);
      },
    });
  }

  showToastMessage() {
    this.showToast = true;
    setTimeout(() => {
      this.showToast = false;
    }, 2000);
  }

  onSubmit(materialForm: any) {
    const id = this.model.id;
    const name = this.model.name;
    const description = this.model.description || null;
    const unit = this.model.unit || null;
    const contractId = this.model.contractId;

    const materialData = {
      name,
      description,
      unit,
      contractId,
    };

    if (materialForm.valid) {
      this.materialService.update(this.materialId, materialData).subscribe({
        next: (res) => {
          this.toastMessage = this.successMessage;
          this.redirect = '/materials/list';
          this.showToast = true;
          setTimeout(() => {
            this.showToast = false;
            this.router.navigate(['/materials/list']);
          }, 2000);
        },
        error: (err) => {
          this.toastMessage = this.errorMessage;
          this.errorMessage.message = err.error?.error || 'Erro ao atualizar material';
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

