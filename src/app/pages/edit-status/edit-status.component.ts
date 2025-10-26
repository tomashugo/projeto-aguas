import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { StatusService } from '../../services/status/status.service';
import { ToastMessage } from '../../interfaces/toast-message';
import { AdmHeaderComponent } from '../../ui/adm-header/adm-header.component';
import { AdmTabsModule } from '../../ui/adm-tabs/adm-tabs.module';
import { ToastMessageComponent } from '../../ui/toast-message/toast-message.component';

@Component({
  selector: 'app-edit-status',
  templateUrl: './edit-status.component.html',
  styleUrl: './edit-status.component.css',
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
export class EditStatusComponent implements OnInit {
  history = window.history;
  statusId: string = '';

  model = {
    name: '',
  };

  showToast = false;
  redirect = '';

  toastMessage!: ToastMessage;

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Status de Serviço Atualizado',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao atualizar status de serviço',
  };

  constructor(
    private statusService: StatusService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    // Get status ID from route params
    this.statusId = this.route.snapshot.paramMap.get('id') || '';

    // Load status data
    this.statusService.getById(this.statusId).subscribe({
      next: (res: any) => {
        const status = res.status;
        this.model.name = status.name;
      },
      error: (err) => {
        console.error('Error loading status:', err);
        this.router.navigate(['/statuses']);
      },
    });
  }

  showToastMessage() {
    this.showToast = true;
    setTimeout(() => {
      this.showToast = false;
    }, 2000);
  }

  onSubmit(statusForm: any) {
    const name = this.model.name;

    const statusData = {
      name,
    };

    console.log('Status ID:', this.statusId);
    console.log('Status Data:', statusData);

    if (statusForm.valid) {
      this.statusService.update(this.statusId, statusData).subscribe({
        next: (res) => {
          this.toastMessage = this.successMessage;
          this.showToastMessage();
          setTimeout(() => {
            this.router.navigate(['/statuses']);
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
