import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LucideAngularModule, CircleChevronLeft, Save } from 'lucide-angular';
import { ServiceTypeService } from '../../services/service-type/service-type.service';
import { ContractService } from '../../services/contract/contract.service';
import { SkillService } from '../../services/skill/skill.service';
import { ContractModel } from '../../interfaces/contract-model';
import { SkillModel } from '../../interfaces/skill-model';
import { ToastMessage } from '../../interfaces/toast-message';
import { AdmHeaderComponent } from '../../ui/adm-header/adm-header.component';
import { AdmTabsModule } from '../../ui/adm-tabs/adm-tabs.module';
import { ToastMessageComponent } from '../../ui/toast-message/toast-message.component';

@Component({
  selector: 'app-edit-service-type',
  templateUrl: './edit-service-type.component.html',
  styleUrl: './edit-service-type.component.css',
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
export class EditServiceTypeComponent implements OnInit {
  history = window.history;
  contractData: ContractModel[] = [];
  skillData: SkillModel[] = [];
  serviceTypeId: string = '';

  model = {
    name: '',
    estimatedTimeMin: null as number | null,
    estimatedCost: null as number | null,
    estimatedMaterial: '',
    priority: 50,
    contractId: '',
    skillId: '',
  };

  showToast = false;
  redirect = '';

  toastMessage!: ToastMessage;

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Tipo de Serviço Atualizado',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao atualizar tipo de serviço',
  };

  constructor(
    private serviceTypeService: ServiceTypeService,
    private contractService: ContractService,
    private skillService: SkillService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    // Get service type ID from route params
    this.serviceTypeId = this.route.snapshot.paramMap.get('id') || '';

    // Load contracts
    await this.contractService.list().subscribe({
      next: (res: any) => {
        res.contracts.forEach((item: ContractModel) => {
          this.contractData.push(item);
        });
      },
    });

    // Load skills
    await this.skillService.list().subscribe({
      next: (res: any) => {
        res.skills.forEach((item: SkillModel) => {
          this.skillData.push(item);
        });
      },
    });

    // Load service type data
    this.serviceTypeService.getById(this.serviceTypeId).subscribe({
      next: (res: any) => {
        const serviceType = res.serviceType;
        this.model.name = serviceType.name;
        this.model.estimatedTimeMin = serviceType.estimatedTimeMin;
        this.model.estimatedCost = serviceType.estimatedCost;
        this.model.estimatedMaterial = serviceType.estimatedMaterial || '';
        this.model.priority = serviceType.priority || 50;
        this.model.contractId = serviceType.contractId;
        this.model.skillId = serviceType.skillId || '';
      },
      error: (err) => {
        console.error('Error loading service type:', err);
        this.router.navigate(['/service-types']);
      },
    });
  }

  showToastMessage() {
    this.showToast = true;
    setTimeout(() => {
      this.showToast = false;
    }, 2000);
  }

  onSubmit(serviceTypeForm: any) {
    const name = this.model.name;
    const estimatedTimeMin = this.model.estimatedTimeMin;
    const estimatedCost = this.model.estimatedCost;
    const estimatedMaterial = this.model.estimatedMaterial || null;
    const priority = this.model.priority;
    const contractId = this.model.contractId;
    const skillId = this.model.skillId || null;

    const serviceTypeData = {
      name,
      estimatedTimeMin,
      estimatedCost,
      estimatedMaterial,
      priority,
      contractId,
      skillId,
    };

    if (serviceTypeForm.valid) {
      this.serviceTypeService
        .update(this.serviceTypeId, serviceTypeData)
        .subscribe({
          next: (res) => {
            this.toastMessage = this.successMessage;
            this.showToastMessage();
            setTimeout(() => {
              this.router.navigate(['/service-types']);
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
