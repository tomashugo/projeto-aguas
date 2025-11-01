import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-materials-tabs',
  templateUrl: './materials-tabs.component.html',
  styleUrl: './materials-tabs.component.css',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
})
export class MaterialsTabsComponent {
  @Input() selecionado: string = 'Almoxarifado';

  options = [
    {
      name: 'Almoxarifado',
      route: '/warehouses',
      icon: 'building',
    },
    {
      name: 'Materiais',
      route: '/materials/list',
      icon: 'package',
    },
    {
      name: 'Utilização',
      route: '/material-usage',
      icon: 'activity',
    },
  ];
}

