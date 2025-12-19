import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { UserService } from '../../services/user/user.service';

@Component({
  selector: 'app-adm-tabs',
  templateUrl: './adm-tabs.component.html',
  styleUrl: './adm-tabs.component.css',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
})
export class AdmTabsComponent implements OnInit {
  @Input() selecionado: string = 'Minha Conta';

  options: any[] = [];

  allOptions = [
    // { name: 'Minha Conta', route: '/adm', icon: 'user' },
    {
      name: 'Contratos',
      route: '/contracts',
      icon: 'building',
      requiresRoot: true,
    },
    {
      name: 'Usuários',
      route: '/accounts',
      icon: 'user',
      requiresRoot: true,
    },
    {
      name: 'Contatos',
      route: '/contacts',
      icon: 'users',
      requiresRoot: true,
    },
    {
      name: 'Planos',
      route: '/plans',
      icon: 'credit-card',
      requiresRoot: true,
    },
    {
      name: 'Parceiro',
      route: '/business-partners',
      icon: 'handshake',
      requiresRoot: false,
    },
    { name: 'Skill', route: '/skills', icon: 'settings', requiresRoot: false },
    {
      name: 'Veículos',
      route: '/vehicles',
      icon: 'truck',
      requiresRoot: false,
    },
    {
      name: 'UC',
      route: '/consumer-units',
      icon: 'house',
      requiresRoot: false,
    },
    {
      name: 'Serviços',
      route: '/service-types',
      icon: 'cog',
      requiresRoot: false,
    },
    {
      name: 'Status Serviço',
      route: '/statuses',
      icon: 'blocks',
      requiresRoot: true,
    },
    {
      name: 'Ordens',
      route: '/orders',
      icon: 'file-text',
      requiresRoot: false,
    },
    {
      name: 'Checklists',
      route: '/checklist-templates',
      icon: 'clipboard-list',
      requiresRoot: false,
    },
  ];

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.filterOptions();

    // Observa mudanças nos dados do usuário
    this.userService.accountData$.subscribe(() => {
      this.filterOptions();
    });
  }

  private filterOptions(): void {
    const isRoot = this.userService.isRootUser();

    this.options = this.allOptions.filter((option) => {
      if (option.requiresRoot) {
        return isRoot;
      }
      return true;
    });
  }
}
