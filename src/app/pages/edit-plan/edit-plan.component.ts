import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LucideAngularModule, CircleChevronLeft, Save } from 'lucide-angular';
import { ToastMessage } from 'src/app/interfaces/toast-message';
import { PlanService } from 'src/app/services/plan/plan.service';
import { AdmHeaderComponent } from 'src/app/ui/adm-header/adm-header.component';
import { AdmTabsModule } from 'src/app/ui/adm-tabs/adm-tabs.module';
import { ToastMessageComponent } from 'src/app/ui/toast-message/toast-message.component';

@Component({
  selector: 'app-edit-plan',
  templateUrl: './edit-plan.component.html',
  styleUrl: './edit-plan.component.css',
  standalone: true,
  imports: [
    FormsModule,
    LucideAngularModule,
    AdmHeaderComponent,
    AdmTabsModule,
    ToastMessageComponent,
  ],
})
export class EditPlanComponent implements OnInit {
  history = window.history;
  planId: string = '';

  model = { name: '' };
  showToast = false;
  redirect = '';

  toastMessage!: ToastMessage;

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Plano Atualizado',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao atualizar plano',
  };

  constructor(
    private planService: PlanService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Get plan ID from route params
    this.planId = this.route.snapshot.paramMap.get('id') || '';

    // Load plan data
    this.planService.getById(this.planId).subscribe({
      next: (res: any) => {
        const plan = res.plan;
        this.model.name = plan.name;
      },
      error: (err) => {
        console.error('Error loading plan:', err);
        this.router.navigate(['/plans']);
      },
    });
  }

  onSubmit(form: any) {
    if (form.valid) {
      const name = this.model.name;
      this.planService.update(this.planId, { name }).subscribe({
        next: (res) => {
          this.toastMessage = this.successMessage;
          this.showToast = true;
          setTimeout(() => {
            this.showToast = false;
            this.router.navigate(['/plans']);
          }, 2000);
        },
        error: (err) => {
          this.toastMessage = this.errorMessage;
          this.errorMessage.message = err.error.error;
          this.showToast = true;
          setTimeout(() => {
            this.showToast = false;
          }, 2000);
        },
      });
    } else {
      alert('Form is invalid');
    }
  }
}
