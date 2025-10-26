import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdmHeaderComponent } from '../../ui/adm-header/adm-header.component';
import { AdmTabsComponent } from '../../ui/adm-tabs/adm-tabs.component';

@Component({
  selector: 'app-adm',
  templateUrl: './adm.component.html',
  styleUrl: './adm.component.css',
  standalone: true,
  imports: [CommonModule, AdmHeaderComponent, AdmTabsComponent],
})
export class AdmComponent {}
