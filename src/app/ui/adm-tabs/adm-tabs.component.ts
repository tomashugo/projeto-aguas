import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-adm-tabs',
  templateUrl: './adm-tabs.component.html',
  styleUrl: './adm-tabs.component.css',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
})
export class AdmTabsComponent {
  @Input() selecionado: string = 'Minha Conta';
  options = [
    // { name: 'Minha Conta', route: '/adm', icon: 'user' },
    { name: 'Contratos', route: '/contracts', icon: 'building' },
    { name: 'Contatos', route: '/contacts', icon: 'users' },
    { name: 'Planos', route: '/plans', icon: 'credit-card' },
    {
      name: 'Parceiro de Negócio',
      route: '/business-partners',
      icon: 'handshake',
    },
    { name: 'Skill', route: '/skills', icon: 'settings' },
    { name: 'Equipe', route: '/teams', icon: 'users' },
    { name: 'Unidade Consumidora', route: '/consumer-units', icon: 'house' },
    { name: 'Tipo de Serviço', route: '/service-types', icon: 'cog' },
    { name: 'Status de Serviço', route: '/statuses', icon: 'blocks' },
    { name: 'Ordem de Serviço', route: '/orders', icon: 'file-text' },
  ];
}
