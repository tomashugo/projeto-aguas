import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { StatusService } from '../../services/status/status.service';
import { ContractService } from '../../services/contract/contract.service';
import { ContractModel } from '../../interfaces/contract-model';
import { ToastMessage } from '../../interfaces/toast-message';

@Component({
  selector: 'app-edit-status',
  templateUrl: './edit-status.component.html',
  styleUrl: './edit-status.component.css',
  standalone: false,
})
export class EditStatusComponent implements OnInit {
  history = window.history;
  contractData: ContractModel[] = [];
  statusId: string = '';

  model = {
    name: '',
    contractId: '',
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
    private contractService: ContractService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    // Get status ID from route params
    this.statusId = this.route.snapshot.paramMap.get('id') || '';

    // Load contracts
    await this.contractService.list().subscribe({
      next: (res: any) => {
        res.contracts.forEach((item: ContractModel) => {
          this.contractData.push(item);
        });
      },
    });

    // Load status data
    this.statusService.getById(this.statusId).subscribe({
      next: (res: any) => {
        const status = res.status;
        this.model.name = status.name;
        this.model.contractId = status.contractId;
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
    const contractId = this.model.contractId;

    const statusData = {
      name,
      contractId,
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
