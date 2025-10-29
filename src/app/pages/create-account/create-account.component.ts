import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AccountService } from '../../services/account/account.service';
import { ContractService } from '../../services/contract/contract.service';
import { UserType } from '../../interfaces/user-type';
import { AdmHeaderComponent } from '../../ui/adm-header/adm-header.component';
import { AdmTabsModule } from '../../ui/adm-tabs/adm-tabs.module';

export interface ContractModel {
  id: string;
  number: string;
  contractor: string;
}

/**
 * Componente para criação de contas de usuário.
 *
 * IMPORTANTE: Manter consistência com EditAccountComponent.
 * Os campos do formulário devem corresponder, exceto:
 * - password e passwordConfirmation são obrigatórios aqui e opcionais no edit
 * - campos readonly ou desabilitados podem diferir
 *
 * Campos obrigatórios do CreateAccountData (account.service.ts):
 * - name, email, password, passwordConfirmation, root, userType, contractId
 */
@Component({
  selector: 'app-create-account',
  templateUrl: './create-account.component.html',
  styleUrl: './create-account.component.css',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    AdmHeaderComponent,
    AdmTabsModule,
  ],
})
export class CreateAccountComponent implements OnInit {
  createAccountForm: FormGroup;
  contracts: ContractModel[] = [];
  loading = false;
  userTypes = UserType;

  constructor(
    private fb: FormBuilder,
    private accountService: AccountService,
    private contractService: ContractService,
    private router: Router
  ) {
    this.createAccountForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      passwordConfirmation: ['', [Validators.required]],
      root: [false],
      userType: [UserType.ADMIN, [Validators.required]],
      contractId: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.loadContracts();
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

  onSubmit(): void {
    if (this.createAccountForm.valid) {
      this.loading = true;
      const formData = this.createAccountForm.value;

      this.accountService.createAccount(formData).subscribe({
        next: (response) => {
          console.log('Conta criada com sucesso:', response);
          this.router.navigate(['/accounts']);
        },
        error: (error) => {
          console.error('Erro ao criar conta:', error);
          this.loading = false;
        },
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/accounts']);
  }
}
