import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdmHeaderComponent } from '../../ui/adm-header/adm-header.component';
import { MaterialsTabsComponent } from '../../ui/materials-tabs/materials-tabs.component';

@Component({
  selector: 'app-materials',
  templateUrl: './materials.component.html',
  styleUrl: './materials.component.css',
  standalone: true,
  imports: [CommonModule, AdmHeaderComponent, MaterialsTabsComponent],
})
export class MaterialsComponent {}

