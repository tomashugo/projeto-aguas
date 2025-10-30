import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { ContractModel } from 'src/app/interfaces/contract-model';
import { ToastMessage } from 'src/app/interfaces/toast-message';
import { ContractService } from 'src/app/services/contract/contract.service';
import { SkillService } from 'src/app/services/skill/skill.service';
import { UserService } from 'src/app/services/user/user.service';
import { AdmHeaderComponent } from 'src/app/ui/adm-header/adm-header.component';
import { AdmTabsComponent } from 'src/app/ui/adm-tabs/adm-tabs.component';
import { ToastMessageComponent } from 'src/app/ui/toast-message/toast-message.component';

@Component({
  selector: 'app-edit-skill',
  templateUrl: './edit-skill.component.html',
  styleUrl: './edit-skill.component.css',
  standalone: true,
  imports: [
    FormsModule,
    LucideAngularModule,
    AdmHeaderComponent,
    AdmTabsComponent,
    ToastMessageComponent,
  ],
})
export class EditSkillComponent implements OnInit {
  history = window.history;
  contractData: ContractModel[] = [];
  skillId: string = '';
  isRootUser = false;

  model = {
    name: '',
    contractId: '',
    monthlyCost: null as number | null,
  };

  showToast = false;
  redirect = '';

  toastMessage!: ToastMessage;

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Skill Atualizada',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao atualizar skill',
  };

  constructor(
    private contractService: ContractService,
    private skillService: SkillService,
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    this.skillId = this.route.snapshot.paramMap.get('id') || '';

    this.isRootUser = this.userService.isRootUser();

    if (this.isRootUser) {
      await this.contractService.list().subscribe({
        next: (res: any) => {
          res.contracts.forEach((item: ContractModel) => {
            this.contractData.push(item);
          });
        },
        error: (err) => {
          console.error('Erro ao carregar contratos:', err);
        },
      });
    } else {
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

    this.skillService.getById(this.skillId).subscribe({
      next: (res: any) => {
        const skill = res.skill;
        this.model.name = skill.name;
        this.model.contractId = skill.contractId;
        this.model.monthlyCost = skill.monthlyCost ?? null;
      },
      error: (err) => {
        console.error('Error loading skill:', err);
        this.router.navigate(['/skills']);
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
      const { name, contractId, monthlyCost } = this.model;
      this.skillService
        .update(this.skillId, { name, contractId, monthlyCost })
        .subscribe({
          next: () => {
            this.toastMessage = this.successMessage;
            this.showToastMessage();
            setTimeout(() => {
              this.router.navigate(['/skills']);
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
