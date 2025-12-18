import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ContactTypeModel } from 'src/app/interfaces/contact-type-model';
import { ContractModel } from 'src/app/interfaces/contract-model';
import { PlanModel } from 'src/app/interfaces/plan-model';
import { ToastMessage } from 'src/app/interfaces/toast-message';
import { ContactTypeService } from 'src/app/services/contact-type/contact-type.service';
import { ContactService } from 'src/app/services/contact/contact.service';
import { ContractService } from 'src/app/services/contract/contract.service';
import { AdmHeaderComponent } from '../../ui/adm-header/adm-header.component';
import { AdmTabsComponent } from '../../ui/adm-tabs/adm-tabs.component';
import { ToastMessageComponent } from '../../ui/toast-message/toast-message.component';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-create-contact',
  templateUrl: './create-contact.component.html',
  styleUrl: './create-contact.component.css',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AdmHeaderComponent,
    AdmTabsComponent,
    ToastMessageComponent,
    LucideAngularModule,
  ],
})
export class CreateContactComponent implements OnInit {
  planData: PlanModel[] = [];
  contractData: ContractModel[] = [];
  contactTypeData: ContactTypeModel[] = [];

  history = window.history;

  showToast = false;
  redirect = '';

  toastMessage!: ToastMessage;

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Contato Criado',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao criar contato',
  };

  model = {
    name: '',
    email: '',
    nickname: '',
    note: '',
    contractId: '',
    typeId: '',
  };

  constructor(
    public router: Router,
    private contractService: ContractService,
    private contactTypeService: ContactTypeService,
    private contactService: ContactService
  ) {}

  async ngOnInit(): Promise<void> {
    await this.contractService.list().subscribe({
      next: (res: any) => {
        res.contracts.forEach((item: ContractModel) => {
          this.contractData.push(item);
        });
      },
    });

    await this.contactTypeService.list().subscribe({
      next: (res: any) => {
        res.contactTypes.forEach((item: ContactTypeModel) => {
          this.contactTypeData.push(item);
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

  onSubmit(contactForm: any) {
    const name = this.model.name;
    const email = this.model.email;
    const nickname = this.model.nickname;
    const note = this.model.note;
    const contractId = this.model.contractId;
    const typeId = this.model.typeId;

    const contactData = {
      name,
      email,
      nickname,
      note,
      contractId,
      typeId,
    };

    if (contactForm.valid) {
      this.contactService.create(contactData).subscribe({
        next: (res) => {
          this.toastMessage = this.successMessage;
          this.showToastMessage();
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
