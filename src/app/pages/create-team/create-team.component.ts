import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ContractModel } from 'src/app/interfaces/contract-model';
import { SkillModel } from 'src/app/interfaces/skill-model';
import { ToastMessage } from 'src/app/interfaces/toast-message';
import { ContractService } from 'src/app/services/contract/contract.service';
import { SkillService } from 'src/app/services/skill/skill.service';
import { TeamService } from 'src/app/services/team/team.service';

@Component({
  selector: 'app-create-team',
  templateUrl: './create-team.component.html',
  styleUrl: './create-team.component.css',
  standalone: false,
})
export class CreateTeamComponent implements OnInit {
  history = window.history;
  contractData: ContractModel[] = [];
  skillData: SkillModel[] = [];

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
      },
    });

    await this.skillService.list().subscribe({
      next: (res: any) => {
        res.skills.forEach((item: SkillModel) => {
          this.skillData.push(item);
        });
      },
    });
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
