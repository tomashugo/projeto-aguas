import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { ServiceTypeService } from '../../services/service-type/service-type.service';
import { ContractService } from '../../services/contract/contract.service';
import { SkillService } from '../../services/skill/skill.service';
import { ContractModel } from '../../interfaces/contract-model';
import { SkillModel } from '../../interfaces/skill-model';
import { ToastMessage } from '../../interfaces/toast-message';
import { AdmHeaderComponent } from '../../ui/adm-header/adm-header.component';
import { AdmTabsComponent } from '../../ui/adm-tabs/adm-tabs.component';
import { ToastMessageComponent } from '../../ui/toast-message/toast-message.component';
import { UserService } from '../../services/user/user.service';

@Component({
  selector: 'app-create-service-type',
  templateUrl: './create-service-type.component.html',
  styleUrl: './create-service-type.component.css',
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
export class CreateServiceTypeComponent implements OnInit {
  history = window.history;
  contractData: ContractModel[] = [];
  skillData: SkillModel[] = [];
  isRootUser = false;

  // Autocomplete properties for contract
  contractSearchTerm: string = '';
  filteredContracts: ContractModel[] = [];
  showContractDropdown: boolean = false;
  selectedContractId: string = '';

  // Autocomplete properties for skill
  skillSearchTerm: string = '';
  filteredSkills: SkillModel[] = [];
  showSkillDropdown: boolean = false;

  model = {
    name: '',
    estimatedTimeMin: null as number | null,
    estimatedCost: null as number | null,
    estimatedMaterial: '',
    estimatedReturnSuccess: null as number | null,
    estimatedReturnFailure: null as number | null,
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
    message: 'Tipo de Serviço Criado',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao criar tipo de serviço',
  };

  constructor(
    private serviceTypeService: ServiceTypeService,
    private contractService: ContractService,
    private skillService: SkillService,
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
          // Initialize filtered list
          this.filteredContracts = this.contractData;
        },
      });
    } else {
      const accountData = this.userService.getAccountData();
      if (accountData && accountData.contractId) {
        this.model.contractId = accountData.contractId;
        this.selectedContractId = accountData.contractId;

        if (accountData.contract) {
          this.contractData.push(accountData.contract);
          this.contractSearchTerm =
            accountData.contract.number +
            ' - ' +
            accountData.contract.contractor;
          this.filteredContracts = this.contractData;
        } else {
          this.contractService.getById(accountData.contractId).subscribe({
            next: (res: any) => {
              const contract = res.contract;
              if (contract) {
                this.contractData.push(contract);
                this.contractSearchTerm =
                  contract.number + ' - ' + contract.contractor;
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
                this.contractSearchTerm =
                  accountData.contractId + ' - ' + accountData.contractId;
              }
              this.filteredContracts = this.contractData;
            },
            error: () => {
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
        if (this.contractData.length) {
          this.filteredContracts = this.contractData;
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

    await this.skillService.list().subscribe({
      next: (res: any) => {
        res.skills.forEach((item: SkillModel) => {
          this.skillData.push(item);
        });
        if (!this.isRootUser && this.selectedContractId) {
          this.filteredSkills = this.skillData.filter(
            (skill) => skill.contractId === this.selectedContractId
          );
        } else {
          // Initialize filtered list to empty since no contract is selected yet
          this.filteredSkills = [];
        }
      },
    });
  }

  // Autocomplete methods for Contract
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

    // Clear skill when contract changes
    this.skillSearchTerm = '';
    this.model.skillId = '';

    // Filter skills by selected contract
    this.filteredSkills = this.skillData.filter(
      (skill) => skill.contractId === this.selectedContractId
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

  isContractValid(): boolean {
    if (!this.contractSearchTerm) return false; // Invalid if empty (required field)
    return this.contractData.some(
      (contract) =>
        (contract.number + ' - ' + contract.contractor).toLowerCase() ===
        this.contractSearchTerm.toLowerCase()
    );
  }

  // Autocomplete methods for Skill
  filterSkills(): void {
    // Only filter if a contract is selected
    if (!this.selectedContractId) {
      this.filteredSkills = [];
      this.showSkillDropdown = false;
      return;
    }

    // Filter by contract first
    const skillsForContract = this.skillData.filter(
      (skill) => skill.contractId === this.selectedContractId
    );

    if (this.skillSearchTerm.trim() === '') {
      this.filteredSkills = skillsForContract;
    } else {
      const searchLower = this.skillSearchTerm.toLowerCase();
      this.filteredSkills = skillsForContract.filter((skill) =>
        (skill.name + ' - ' + skill.contract.number)
          .toLowerCase()
          .includes(searchLower)
      );
    }
    this.showSkillDropdown =
      this.filteredSkills.length > 0 || this.skillSearchTerm.trim() !== '';
  }

  selectSkill(skill: SkillModel): void {
    this.model.skillId = skill.id;
    this.skillSearchTerm = skill.name + ' - ' + skill.contract.number;
    this.showSkillDropdown = false;
  }

  onSkillFocus(): void {
    if (!this.selectedContractId) {
      this.filteredSkills = [];
      this.showSkillDropdown = false;
      return;
    }
    // Filter by contract when focusing
    this.filteredSkills = this.skillData.filter(
      (skill) => skill.contractId === this.selectedContractId
    );
    this.showSkillDropdown = true;
  }

  onSkillBlur(): void {
    setTimeout(() => {
      this.showSkillDropdown = false;
    }, 200);
  }

  isSkillValid(): boolean {
    if (!this.skillSearchTerm) return true; // Valid if empty (optional field)
    return this.skillData.some(
      (skill) =>
        skill.contractId === this.selectedContractId &&
        (skill.name + ' - ' + skill.contract.number).toLowerCase() ===
          this.skillSearchTerm.toLowerCase()
    );
  }

  // Check if skill field should be disabled
  isSkillFieldDisabled(): boolean {
    return !this.selectedContractId;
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
    const estimatedReturnSuccess = this.model.estimatedReturnSuccess;
    const estimatedReturnFailure = this.model.estimatedReturnFailure;
    const priority = this.model.priority;
    const contractId = this.model.contractId;
    const skillId = this.model.skillId || null;

    const serviceTypeData = {
      name,
      estimatedTimeMin,
      estimatedCost,
      estimatedMaterial,
      estimatedReturnSuccess,
      estimatedReturnFailure,
      priority,
      contractId,
      skillId,
    };

    if (serviceTypeForm.valid) {
      this.serviceTypeService.create(serviceTypeData).subscribe({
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
