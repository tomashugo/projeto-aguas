import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LucideAngularModule, CircleChevronLeft, Save } from 'lucide-angular';
import { forkJoin, of } from 'rxjs';
import { ServiceTypeService } from '../../services/service-type/service-type.service';
import { ContractService } from '../../services/contract/contract.service';
import { SkillService } from '../../services/skill/skill.service';
import { ContractModel } from '../../interfaces/contract-model';
import { SkillModel } from '../../interfaces/skill-model';
import { ToastMessage } from '../../interfaces/toast-message';
import { AdmHeaderComponent } from '../../ui/adm-header/adm-header.component';
import { AdmTabsModule } from '../../ui/adm-tabs/adm-tabs.module';
import { ToastMessageComponent } from '../../ui/toast-message/toast-message.component';
import { UserService } from '../../services/user/user.service';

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
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Get service type ID from route params
    this.serviceTypeId = this.route.snapshot.paramMap.get('id') || '';

    this.isRootUser = this.userService.isRootUser();

    // Prepare contract observable based on user type
    let contracts$;
    if (this.isRootUser) {
      contracts$ = this.contractService.list();
    } else {
      // Non-root: use user's contract from account data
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
        this.filteredContracts = this.contractData;
      } else {
        console.error('ContractId não encontrado nos dados da conta');
        this.toastMessage = {
          title: 'Erro',
          color: 'bg-rose-500',
          message: 'ContractId não encontrado nos dados da conta',
        };
        this.showToastMessage();
      }
      contracts$ = of(null); // Empty observable for non-root users
    }

    // Use forkJoin to wait for contracts, skills, and service type to load together
    // This prevents race conditions where service type data arrives before contracts are loaded
    forkJoin({
      contracts: contracts$,
      skills: this.skillService.list(),
      serviceType: this.serviceTypeService.getById(this.serviceTypeId)
    }).subscribe({
      next: ({ contracts, skills, serviceType: serviceTypeRes }) => {
        // Process contracts (only for root users)
        if (this.isRootUser && contracts) {
          (contracts as any).contracts.forEach((item: ContractModel) => {
            this.contractData.push(item);
          });
          this.filteredContracts = this.contractData;
        }

        // Process skills
        (skills as any).skills.forEach((item: SkillModel) => {
          this.skillData.push(item);
        });
        this.filteredSkills = [];

        // Process service type - NOW contracts and skills are guaranteed to be loaded
        const serviceType = (serviceTypeRes as any).serviceType;

        this.model.name = serviceType.name;
        this.model.estimatedTimeMin = serviceType.estimatedTimeMin;
        this.model.estimatedCost = serviceType.estimatedCost;
        this.model.estimatedMaterial = serviceType.estimatedMaterial || '';
        this.model.estimatedReturnSuccess = serviceType.estimatedReturnSuccess;
        this.model.estimatedReturnFailure = serviceType.estimatedReturnFailure;
        this.model.priority = serviceType.priority || 50;
        this.model.contractId = serviceType.contractId;
        this.model.skillId = serviceType.skillId || '';

        // Pre-populate contract search term
        const selectedContract = this.contractData.find(
          (c) => c.id === serviceType.contractId
        );

        if (selectedContract) {
          this.selectedContractId = selectedContract.id;
          this.contractSearchTerm =
            selectedContract.number + ' - ' + selectedContract.contractor;
        }

        // Pre-populate skill search term and filter skills by contract
        if (serviceType.skillId) {
          const selectedSkill = this.skillData.find(
            (s) => s.id === serviceType.skillId
          );
          if (selectedSkill) {
            this.skillSearchTerm =
              selectedSkill.name + ' - ' + selectedSkill.contract.number;
          }
        }

        // Filter skills by selected contract
        this.filteredSkills = this.skillData.filter(
          (skill) => skill.contractId === this.model.contractId
        );
      },
      error: (err) => {
        console.error('Error loading data:', err);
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
