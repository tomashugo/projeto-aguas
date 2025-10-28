import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { ContractModel } from 'src/app/interfaces/contract-model';
import { SkillModel } from 'src/app/interfaces/skill-model';
import { ToastMessage } from 'src/app/interfaces/toast-message';
import { ContractService } from 'src/app/services/contract/contract.service';
import { SkillService } from 'src/app/services/skill/skill.service';
import { TeamService } from 'src/app/services/team/team.service';
import { AdmHeaderComponent } from 'src/app/ui/adm-header/adm-header.component';
import { AdmTabsComponent } from 'src/app/ui/adm-tabs/adm-tabs.component';
import { ToastMessageComponent } from 'src/app/ui/toast-message/toast-message.component';

@Component({
  selector: 'app-create-team',
  templateUrl: './create-team.component.html',
  styleUrl: './create-team.component.css',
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
export class CreateTeamComponent implements OnInit {
  history = window.history;
  contractData: ContractModel[] = [];
  skillData: SkillModel[] = [];

  // Autocomplete properties
  contractSearchTerm: string = '';
  filteredContracts: ContractModel[] = [];
  showContractDropdown: boolean = false;
  selectedContractId: string = '';

  skillSearchTerm: string = '';
  filteredSkills: SkillModel[] = [];
  showSkillDropdown: boolean = false;

  model = {
    identifier: '',
    carPlate: '',
    contractId: '',
    skillId: '',
  };

  showToast = false;
  redirect = '';

  toastMessage!: ToastMessage;

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Veículo Criado',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao criar veículo',
  };

  constructor(
    private contractService: ContractService,
    private skillService: SkillService,
    private teamService: TeamService,
    public router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    await this.contractService.list().subscribe({
      next: (res: any) => {
        res.contracts.forEach((item: ContractModel) => {
          this.contractData.push(item);
        });
        // Initialize filtered list
        this.filteredContracts = this.contractData;
      },
    });

    await this.skillService.list().subscribe({
      next: (res: any) => {
        res.skills.forEach((item: SkillModel) => {
          this.skillData.push(item);
        });
        // Initialize filtered list to empty since no contract is selected yet
        this.filteredSkills = [];
      },
    });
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

  // Check if contract is valid
  isContractValid(): boolean {
    if (!this.contractSearchTerm) return false; // Invalid if empty (required field)
    return this.contractData.some(
      (contract) =>
        (contract.number + ' - ' + contract.contractor).toLowerCase() ===
        this.contractSearchTerm.toLowerCase()
    );
  }

  // Skill autocomplete methods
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
        skill.name.toLowerCase().includes(searchLower)
      );
    }
    this.showSkillDropdown =
      this.filteredSkills.length > 0 || this.skillSearchTerm.trim() !== '';
  }

  selectSkill(skill: SkillModel): void {
    this.model.skillId = skill.id;
    this.skillSearchTerm = skill.contract.number + ' - ' + skill.name;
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

  // Check if skill is valid
  isSkillValid(): boolean {
    if (!this.skillSearchTerm) return true; // Valid if empty (optional field)

    // Check if the skill exists for the selected contract
    return this.skillData.some(
      (skill) =>
        skill.contractId === this.selectedContractId &&
        (skill.contract.number + ' - ' + skill.name).toLowerCase() ===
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

  onSubmit(form: any) {
    if (form.valid) {
      const { identifier, carPlate, skillId, contractId } = this.model;
      this.teamService
        .create({
          identifier,
          carPlate: carPlate || null,
          skillId: skillId || null,
          contractId,
        })
        .subscribe({
          next: () => {
            this.toastMessage = this.successMessage;
            this.showToastMessage();
          },
          error: (err) => {
            this.toastMessage = this.errorMessage;
            this.errorMessage.message = err.error.error;
            this.showToastMessage();
          },
        });
    }
  }
}
