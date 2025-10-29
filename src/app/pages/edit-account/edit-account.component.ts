import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AccountService } from '../../services/account/account.service';
import { ContractService } from '../../services/contract/contract.service';
import { UserType } from '../../interfaces/user-type';
import { AdmHeaderComponent } from '../../ui/adm-header/adm-header.component';
import { AdmTabsComponent } from '../../ui/adm-tabs/adm-tabs.component';

export interface ContractModel {
  id: string;
  number: string;
  contractor: string;
}

/**
 * Componente para edição de contas de usuário.
 *
 * IMPORTANTE: Manter consistência com CreateAccountComponent.
 * Os campos do formulário devem corresponder, exceto:
 * - password e passwordConfirmation são opcionais aqui e obrigatórios no create
 * - campos readonly ou desabilitados podem diferir
 *
 * Campos aceitos pelo UpdateAccountData (account.service.ts):
 * - name, email, password (opcional), root, userType, contractId
 */
@Component({
  selector: 'app-edit-account',
  templateUrl: './edit-account.component.html',
  styleUrl: './edit-account.component.css',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    AdmHeaderComponent,
    AdmTabsComponent,
  ],
})
export class EditAccountComponent implements OnInit {
  editAccountForm: FormGroup;
  contracts: ContractModel[] = [];
  loading = false;
  accountId: string = '';
  userTypes = UserType;

  constructor(
    private fb: FormBuilder,
    private accountService: AccountService,
    private contractService: ContractService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.editAccountForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: [''],
      passwordConfirmation: [''],
      root: [false],
      userType: [UserType.ADMIN, [Validators.required]],
      contractId: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.accountId = this.route.snapshot.paramMap.get('id') || '';
    this.loadContracts();
    this.loadAccount();
  }

  loadContracts(): void {
    this.contractService.list().subscribe({
      next: (res: any) => {
        this.contracts = res.contracts || [];
      },
      error: (error) => {
        console.error('Erro ao carregar contratos:', error);
      },
    });
  }

  loadAccount(): void {
    this.accountService.getAccountById(this.accountId).subscribe({
      next: (res: any) => {
        const account = res.account || res;
        this.editAccountForm.patchValue({
          name: account.name,
          email: account.email,
          root: account.root,
          userType: account.userType || UserType.ADMIN,
          contractId: account.contractId,
        });
      },
      error: (error) => {
        console.error('Erro ao carregar conta:', error);
      },
    });
  }

  onSubmit(): void {
    if (this.editAccountForm.valid) {
      this.loading = true;
      const formData = this.editAccountForm.value;

      // Remove campos vazios de senha se não foram preenchidos
      if (!formData.password) {
        delete formData.password;
        delete formData.passwordConfirmation;
      }

      // Explicitly ensure root field is included (even if false)
      const updateData = {
        ...formData,
        root: this.editAccountForm.get('root')?.value ?? false,
      };

      this.accountService.updateAccount(this.accountId, updateData).subscribe({
        next: (response) => {
          this.router.navigate(['/accounts']);
        },
        error: (error) => {
          console.error('Erro ao atualizar conta:', error);
          this.loading = false;
        },
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/accounts']);
  }
}
