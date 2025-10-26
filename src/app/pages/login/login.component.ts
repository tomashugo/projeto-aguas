import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

import { LoginService } from 'src/app/services/login/login.service';
import { environment } from 'src/environments/environment';

@Component({
  templateUrl: './login.component.html',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
})
export class LoginComponent implements OnInit {
  form: FormGroup;
  company!: string;

  constructor(
    private readonly fb: FormBuilder,
    private readonly loginService: LoginService,
    private readonly router: Router
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    });
  }

  async ngOnInit(): Promise<void> {
    this.company = environment.COMPANY;

    this.form.controls['email'].setValue(null);
    this.form.controls['password'].setValue(null);

    if (
      localStorage.getItem('accessToken') !== null &&
      localStorage.getItem('accessToken') !== undefined
    ) {
      await this.router.navigate(['/home']);
    }
  }

  async checkValidation(event: any): Promise<void> {
    event.preventDefault();
    if (
      this.form.controls['email'].valid &&
      this.form.controls['password'].valid
    ) {
      const email = this.form.controls['email'].value;
      const password = this.form.controls['password'].value;

      this.loginService.login({ email, password }).subscribe({
        // eslint-disable-next-line @typescript-eslint/no-misused-promises
        next: async (response: any) => {
          localStorage.setItem('accessToken', response.accessToken);

          // Buscar e exibir dados da conta logada
          this.loginService.getUserData().then((observable) => {
            observable.subscribe({
              next: (accountData: any) => {
                console.log('Dados da conta logada:', accountData);
              },
              error: (error: any) => {
                console.error('Erro ao buscar dados da conta:', error);
              },
            });
          });

          await this.router.navigate(['/home']);
          window.location.reload();
        },
        error: (error) => {
          alert('Login e senha inválidos');
        },
      });
    }
  }
}
