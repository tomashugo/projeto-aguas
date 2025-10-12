import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ToastMessage } from 'src/app/interfaces/toast-message';
import { PlanService } from 'src/app/services/plan/plan.service';

@Component({
  selector: 'app-create-plan',
  templateUrl: './create-plan.component.html',
  styleUrl: './create-plan.component.css',
  standalone: false,
})
export class CreatePlanComponent {
  history = window.history;

  model = { name: '' };
  showToast = false;
  redirect = '';

  toastMessage!: ToastMessage;

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Plano Criado',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao criar plano',
  };

  constructor(private planService: PlanService) {}

  onSubmit(form: any) {
    if (form.valid) {
      const name = this.model.name;
      this.planService.create({ name }).subscribe({
        next: (res) => {
          this.toastMessage = this.successMessage;
          this.redirect = '/plans';
          this.showToast = true;
          setTimeout(() => {
            this.showToast = false;
          }, 2000);
        },
        error: (err) => {
          this.toastMessage = this.errorMessage;
          this.errorMessage.message = err.error.error;
          this.redirect = '';
          this.showToast = true;
          setTimeout(() => {
            this.showToast = false;
          }, 2000);
        },
      });
    }
  }
}
