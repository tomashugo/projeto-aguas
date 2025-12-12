import { Component, Input, OnInit, AfterViewChecked, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { initFlowbite } from 'flowbite';
import { UserService } from '../../services/user/user.service';

@Component({
  selector: 'app-left-menu',
  templateUrl: './left-menu.component.html',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
})
export class LeftMenuComponent implements OnInit, AfterViewChecked {
  @Input() route!: string;
  @Input() accountData!: any;
  @Input() showMenuMap?: boolean;
  @Output() collapsedChange = new EventEmitter<boolean>();

  isCollapsed = false;
  private previousCollapsedState = false;

  constructor(private router: Router, private userService: UserService) {
    // Recuperar estado salvo do localStorage
    const savedState = localStorage.getItem('sidebarCollapsed');
    this.isCollapsed = savedState === 'true';
    this.previousCollapsedState = this.isCollapsed;
  }

  ngOnInit(): void {
    initFlowbite();
    // Emitir o estado inicial após o componente carregar
    setTimeout(() => this.collapsedChange.emit(this.isCollapsed), 0);
  }

  ngAfterViewChecked(): void {
    // Reinicializar tooltips quando o estado de colapso muda
    if (this.previousCollapsedState !== this.isCollapsed) {
      setTimeout(() => {
        initFlowbite();
      }, 0);
      this.previousCollapsedState = this.isCollapsed;
    }
  }

  toggleCollapse(): void {
    this.isCollapsed = !this.isCollapsed;
    localStorage.setItem('sidebarCollapsed', String(this.isCollapsed));
    this.collapsedChange.emit(this.isCollapsed);
  }

  navigateToAdmin(): void {
    const isRoot = this.userService.isRootUser();

    if (isRoot) {
      this.router.navigate(['/contracts']);
    } else {
      this.router.navigate(['/business-partners']);
    }
  }

  logout(): void {
    localStorage.removeItem('accessToken');
    window.location.reload();
  }
}
