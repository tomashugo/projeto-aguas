import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { StatusService } from '../../services/status/status.service';
import { ContractService } from '../../services/contract/contract.service';
import { ContractModel } from '../../interfaces/contract-model';
import { ToastMessage } from '../../interfaces/toast-message';

@Component({
  selector: 'app-create-status',
  templateUrl: './create-status.component.html',
  styleUrl: './create-status.component.css',
  standalone: false,
})
export class CreateStatusComponent implements OnInit {
  history = window.history;
  contractData: ContractModel[] = [];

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
    message: 'Status de Serviço Criado',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao criar status de serviço',
  };

  constructor(
    private statusService: StatusService,
    private contractService: ContractService,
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

    if (statusForm.valid) {
      this.statusService.create(statusData).subscribe({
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
