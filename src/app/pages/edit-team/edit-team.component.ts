import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { ContractModel } from 'src/app/interfaces/contract-model';
import { SkillModel } from 'src/app/interfaces/skill-model';
import { ToastMessage } from 'src/app/interfaces/toast-message';
import { ContractService } from 'src/app/services/contract/contract.service';
import { SkillService } from 'src/app/services/skill/skill.service';
import { TeamService } from 'src/app/services/team/team.service';
import { UserService } from 'src/app/services/user/user.service';
import { AdmHeaderComponent } from 'src/app/ui/adm-header/adm-header.component';
import { AdmTabsComponent } from 'src/app/ui/adm-tabs/adm-tabs.component';
import { ToastMessageComponent } from 'src/app/ui/toast-message/toast-message.component';

@Component({
  selector: 'app-edit-team',
  templateUrl: './edit-team.component.html',
  styleUrl: './edit-team.component.css',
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
export class EditTeamComponent implements OnInit {
  history = window.history;
  contractData: ContractModel[] = [];
  skillData: SkillModel[] = [];
  filteredSkills: SkillModel[] = [];
  teamId: string = '';
  isRootUser = false;

  model = {
    identifier: '',
    carPlate: '',
    skillId: '',
    contractId: '',
  };

  showToast = false;
  redirect = '';

  toastMessage!: ToastMessage;

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Veículo Atualizado',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao atualizar veículo',
  };

  constructor(
    private contractService: ContractService,
    private skillService: SkillService,
    private teamService: TeamService,
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    this.teamId = this.route.snapshot.paramMap.get('id') || '';

    this.isRootUser = this.userService.isRootUser();

    if (this.isRootUser) {
      await this.contractService.list().subscribe({
        next: (res: any) => {
          res.contracts.forEach((item: ContractModel) => {
            this.contractData.push(item);
          });
        },
      });
    } else {
      // Para usuários não-root, usar informações do contrato nos dados da conta
      const accountData = this.userService.getAccountData();
      if (accountData && accountData.contractId) {
        // Se houver informações completas do contrato nos dados da conta, usá-las
        if (accountData.contract) {
          this.contractData.push(accountData.contract);
        } else {
          // Caso contrário, criar um objeto mínimo com o contractId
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
      },
    });

    this.teamService.getById(this.teamId).subscribe({
      next: (res: any) => {
        const team = res.team;
        this.model.identifier = team.identifier;
        this.model.carPlate = team.carPlate || '';
        this.model.skillId = team.skillId || '';
        this.model.contractId = team.contractId;
        // Filter skills by contract after team is loaded
        this.filterSkillsByContract(this.model.contractId);
      },
      error: (err) => {
        console.error('Error loading team:', err);
        this.router.navigate(['/vehicles']);
      },
    });
  }

  filterSkillsByContract(contractId: string): void {
    if (contractId) {
      this.filteredSkills = this.skillData.filter(
        (skill) => skill.contractId === contractId
      );
    } else {
      this.filteredSkills = [];
    }
  }

  onContractChange(): void {
    // When contract changes, filter skills by the selected contract
    this.filterSkillsByContract(this.model.contractId);
    // Clear skill selection when contract changes
    this.model.skillId = '';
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
        .update(this.teamId, {
          identifier,
          carPlate: carPlate || null,
          skillId: skillId || null,
          contractId,
        })
        .subscribe({
          next: () => {
            this.toastMessage = this.successMessage;
            this.showToastMessage();
            setTimeout(() => {
              this.router.navigate(['/vehicles']);
            }, 2000);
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
