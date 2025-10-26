import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ContactModel } from 'src/app/interfaces/contact-model';
import { ContactService } from 'src/app/services/contact/contact.service';
import { AdmHeaderComponent } from 'src/app/ui/adm-header/adm-header.component';
import { AdmTabsComponent } from 'src/app/ui/adm-tabs/adm-tabs.component';
import { LucideAngularModule } from 'lucide-angular';

export function formatDateBR(isoString: string): string {
  if (!isoString) return '';

  const date = new Date(isoString);

  const dia = String(date.getDate()).padStart(2, '0');
  const mes = String(date.getMonth() + 1).padStart(2, '0');
  const ano = date.getFullYear();

  const horas = String(date.getHours()).padStart(2, '0');
  const minutos = String(date.getMinutes()).padStart(2, '0');

  return `${dia}/${mes}/${ano} às ${horas}:${minutos}`;
}

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
  standalone: true,
  imports: [
    CommonModule,
    AdmHeaderComponent,
    AdmTabsComponent,
    LucideAngularModule,
  ],
})
export class ContactComponent implements OnInit {
  contactData: ContactModel[] = [];

  constructor(public router: Router, private contactService: ContactService) {}

  ngOnInit(): void {
    this.contactService.list().subscribe({
      next: (res: any) => {
        res.contacts.forEach((item: ContactModel) => {
          item.createdAt = formatDateBR(item.createdAt);
          item.updatedAt = formatDateBR(item.updatedAt);
          this.contactData.push(item);
        });
      },
    });
  }

  editContact(contactId: string): void {
    this.router.navigate(['/contacts/edit', contactId]);
  }
}
