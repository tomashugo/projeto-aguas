import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ContactTypeModel } from 'src/app/interfaces/contact-type-model';
import { ContractModel } from 'src/app/interfaces/contract-model';
import { ToastMessage } from 'src/app/interfaces/toast-message';
import { ContactService } from 'src/app/services/contact/contact.service';
import { ContactTypeService } from 'src/app/services/contact-type/contact-type.service';
import { ContractService } from 'src/app/services/contract/contract.service';
import { AdmHeaderComponent } from 'src/app/ui/adm-header/adm-header.component';
import { AdmTabsModule } from 'src/app/ui/adm-tabs/adm-tabs.module';
import { ToastMessageComponent } from 'src/app/ui/toast-message/toast-message.component';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-edit-contact',
  templateUrl: './edit-contact.component.html',
  styleUrl: './edit-contact.component.css',
  standalone: true,
  imports: [
    FormsModule,
    AdmHeaderComponent,
    AdmTabsModule,
    ToastMessageComponent,
    LucideAngularModule,
  ],
})
export class EditContactComponent implements OnInit {
  history = window.history;

  contractData: ContractModel[] = [];
  contactTypeData: ContactTypeModel[] = [];
  contactId: string = '';

  model = {
    name: '',
    email: '',
    nickname: '',
    note: '',
    contractId: '',
    typeId: '',
  };

  showToast = false;
  redirect = '';

  toastMessage!: ToastMessage;

  successMessage: ToastMessage = {
    title: 'Sucesso',
    color: 'bg-emerald-500',
    message: 'Contato Atualizado',
  };

  errorMessage: ToastMessage = {
    title: 'Erro',
    color: 'bg-rose-500',
    message: 'Erro ao atualizar contato',
  };

  constructor(
    public router: Router,
    private contractService: ContractService,
    private contactTypeService: ContactTypeService,
    private contactService: ContactService,
    private route: ActivatedRoute
  ) {}

  async ngOnInit(): Promise<void> {
    // Get contact ID from route params
    this.contactId = this.route.snapshot.paramMap.get('id') || '';

    // Load contracts
    await this.contractService.list().subscribe({
      next: (res: any) => {
        res.contracts.forEach((item: ContractModel) => {
          this.contractData.push(item);
        });
      },
    });

    // Load contact types
    await this.contactTypeService.list().subscribe({
      next: (res: any) => {
        res.contactTypes.forEach((item: ContactTypeModel) => {
          this.contactTypeData.push(item);
        });
      },
    });

    // Load contact data
    this.contactService.getById(this.contactId).subscribe({
      next: (res: any) => {
        const contact = res.contact;
        this.model.name = contact.name;
        this.model.email = contact.email;
        this.model.nickname = contact.nickname;
        this.model.note = contact.note;
        this.model.contractId = contact.contractId;
        this.model.typeId = contact.typeId;
      },
      error: (err) => {
        console.error('Error loading contact:', err);
        this.router.navigate(['/contacts']);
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
      this.contactService.update(this.contactId, contactData).subscribe({
        next: (res) => {
          this.toastMessage = this.successMessage;
          this.showToastMessage();
          setTimeout(() => {
            this.router.navigate(['/contacts']);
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
